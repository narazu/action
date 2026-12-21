/**
 * Linear as Narazu's issue tracker. A deployment ships the issues its commits
 * name, such as NAR-12, and the issues linked to its pull requests, which
 * Linear's GitHub integration links with an attachment.
 */
import { Array, Effect, Layer, Option, String } from "effect";
import { type Changes, IssueTracker } from "../../issue-tracker.ts";
import { LinearClient } from "./client.ts";
import { callingForIssues } from "./errors.ts";

/** A Linear issue's identifier: its team's key, then its number. */
export interface IssueIdentifier {
  readonly team: string;
  readonly number: number;
}

const sameIdentifier = (first: IssueIdentifier, second: IssueIdentifier): boolean =>
  first.team === second.team && first.number === second.number;

/**
 * Anything shaped like a Linear issue's identifier, such as `NAR-12`. Case is
 * ignored, as Linear ignores it, since branch names are often lowercase:
 * `Merge pull request #5 from narazu/nar-2`.
 */
const IDENTIFIER = /\b([A-Za-z][A-Za-z0-9]*)-(\d+)\b/g;

/**
 * The identifiers a commit message names, uppercased, each once. Some may not
 * be issues at all, such as `UTF-8`: only Linear can tell.
 */
export function namedIdentifiers(message: string): ReadonlyArray<IssueIdentifier> {
  return Array.dedupeWith(
    Array.map(Array.fromIterable(String.matchAll(message, IDENTIFIER)), (match) => ({
      // Stryker disable next-line StringLiteral: a match always has both groups
      team: String.toUpperCase(match[1] ?? ""),
      number: globalThis.Number(match[2]),
    })),
    sameIdentifier,
  );
}

/** How many lookups Narazu sends to Linear at once. */
const CONCURRENCY = 5;

export const linearIssueTracker = Layer.effect(
  IssueTracker,
  Effect.gen(function* () {
    const linear = yield* LinearClient;

    /** The issue's identifier as Linear has it, if it's an issue. */
    const issueNamed = ({ team, number }: IssueIdentifier) =>
      linear.IssueByNumber({ team, number }).pipe(
        callingForIssues(`looking for the issue ${team}-${number}`),
        Effect.map(({ issues }) =>
          Option.map(Array.head(issues.nodes), (issue) => issue.identifier),
        ),
      );

    /** The issues linked to a pull request. */
    const linkedTo = (pullRequest: string) =>
      linear.AttachmentsForUrl({ url: pullRequest }).pipe(
        callingForIssues(`looking for the issues linked to ${pullRequest}`),
        Effect.map(({ attachmentsForURL }) =>
          Array.map(attachmentsForURL.nodes, (attachment) => attachment.issue.identifier),
        ),
      );

    return IssueTracker.of({
      shipped: (changes: Changes) =>
        Effect.gen(function* () {
          const candidates = Array.dedupeWith(
            Array.flatMap(changes.commits, (commit) => namedIdentifiers(commit.message)),
            sameIdentifier,
          );
          const named = Array.getSomes(
            // Stryker disable next-line ObjectLiteral: concurrency changes how fast the lookups go, not what they find
            yield* Effect.forEach(candidates, issueNamed, { concurrency: CONCURRENCY }),
          );
          const linked = Array.flatten(
            // Stryker disable next-line ObjectLiteral: concurrency changes how fast the lookups go, not what they find
            yield* Effect.forEach(changes.pullRequests, linkedTo, { concurrency: CONCURRENCY }),
          );
          return Array.dedupe(Array.appendAll(named, linked));
        }),
    });
  }),
);
