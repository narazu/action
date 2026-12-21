import { Array, Effect, Ref, String } from "effect";
import { type Changes, IssueTracker } from "../../src/issue-tracker.ts";

/** What the fake issue tracker knows, and what it was asked, for tests to set up and inspect. */
export interface FakeIssueTrackerState {
  /** The identifiers of its issues. A commit ships one by naming it. */
  readonly issues: ReadonlyArray<string>;
  /** Pull request URL → the issues linked to it. */
  readonly pullRequests: Readonly<Record<string, ReadonlyArray<string>>>;
  /** The changes it was asked about, oldest first. */
  readonly asked: ReadonlyArray<Changes>;
}

/** An in-memory issue tracker, and its state. */
export const makeFakeIssueTracker = (
  initial: Omit<FakeIssueTrackerState, "asked"> = { issues: [], pullRequests: {} },
) =>
  Effect.gen(function* () {
    const state = yield* Ref.make<FakeIssueTrackerState>({ ...initial, asked: [] });
    const issueTracker = IssueTracker.of({
      shipped: (changes) =>
        Effect.gen(function* () {
          const current = yield* Ref.updateAndGet(state, (before) => ({
            ...before,
            asked: Array.append(before.asked, changes),
          }));
          const named = Array.filter(current.issues, (issue) =>
            Array.some(changes.commits, (commit) => String.includes(commit.message, issue)),
          );
          const linked = Array.flatMap(
            changes.pullRequests,
            (pullRequest) => current.pullRequests[pullRequest] ?? [],
          );
          return Array.dedupe(Array.appendAll(named, linked));
        }),
    });
    return { issueTracker, state };
  });
