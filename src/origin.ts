import { Array, Glob, Option, Result, Schema, String } from "effect";
import type { Origin } from "./configuration.ts";

export class OriginError extends Schema.TaggedError<OriginError>()("OriginError", {
  message: Schema.String,
}) {}

const quoted = (origins: readonly Origin[]) =>
  Array.join(
    Array.map(origins, (origin) => `\`${origin.name}\``),
    ", ",
  );

/**
 * The origin whose branch or pattern matches the branch, if one does. A
 * branch that matches none isn't an error: it just has no origin.
 */
export function matchOrigin(
  origins: readonly Origin[],
  branch: string,
): Result.Result<Option.Option<Origin>, OriginError> {
  const matches = Array.filter(origins, (origin) =>
    Glob.match(Glob.make(origin.branch, { dot: true }), branch),
  );
  if (matches.length > 1) {
    return Result.fail(
      new OriginError({
        message: `The branch \`${branch}\` matches more than one origin (${quoted(matches)}). A branch belongs to one origin at most.`,
      }),
    );
  }
  return Result.succeed(Array.get(matches, 0));
}

/** The origin with the given name, as an `origin` input names it. */
export function originByName(
  origins: readonly Origin[],
  name: string,
): Result.Result<Origin, OriginError> {
  return Result.fromOption(
    Array.findFirst(origins, (origin) => origin.name === name),
    () => {
      const known =
        origins.length === 0 ? "No origins are configured." : `The origins are ${quoted(origins)}.`;
      return new OriginError({ message: `There's no origin called \`${name}\`. ${known}` });
    },
  );
}

/**
 * The branch a workflow run is on: the pull request's head branch, or the
 * pushed branch. None for runs on a tag or anything else that isn't a branch.
 */
export function branchOf(reference: string, pullRequestHead: string): Option.Option<string> {
  if (pullRequestHead !== "") return Option.some(pullRequestHead);
  return String.startsWith(reference, "refs/heads/")
    ? Option.some(String.slice(reference, "refs/heads/".length))
    : Option.none();
}
