import { Glob, Option, Result, Schema } from "effect";
import type { Origin } from "./configuration.ts";

export class OriginError extends Schema.TaggedError<OriginError>()("OriginError", {
  message: Schema.String,
}) {}

const quoted = (origins: readonly Origin[]) =>
  origins.map((origin) => `\`${origin.name}\``).join(", ");

/**
 * The origin whose branch or pattern matches the branch, if one does. A
 * branch that matches none isn't an error: it just has no origin.
 */
export function matchOrigin(
  origins: readonly Origin[],
  branch: string,
): Result.Result<Option.Option<Origin>, OriginError> {
  const matches = origins.filter((origin) =>
    Glob.match(Glob.make(origin.branch, { dot: true }), branch),
  );
  if (matches.length > 1) {
    return Result.fail(
      new OriginError({
        message: `The branch \`${branch}\` matches more than one origin (${quoted(matches)}). A branch belongs to one origin at most.`,
      }),
    );
  }
  return Result.succeed(Option.fromNullishOr(matches[0]));
}

/** The origin with the given name, as an `origin` input names it. */
export function originByName(
  origins: readonly Origin[],
  name: string,
): Result.Result<Origin, OriginError> {
  const origin = origins.find((candidate) => candidate.name === name);
  if (origin !== undefined) return Result.succeed(origin);
  const known =
    origins.length === 0 ? "No origins are configured." : `The origins are ${quoted(origins)}.`;
  return Result.fail(
    new OriginError({ message: `There's no origin called \`${name}\`. ${known}` }),
  );
}

/**
 * The branch a workflow run is on: the pull request's head branch, or the
 * pushed branch. None for runs on a tag or anything else that isn't a branch.
 */
export function branchOf(reference: string, pullRequestHead: string): Option.Option<string> {
  if (pullRequestHead !== "") return Option.some(pullRequestHead);
  return reference.startsWith("refs/heads/")
    ? Option.some(reference.slice("refs/heads/".length))
    : Option.none();
}
