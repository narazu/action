import { Array, Config, Effect, Glob, Option, Result, Schema, String } from "effect";
import type { Configuration, Origin } from "./configuration.ts";
import { input } from "./runner.ts";

const quoted = (names: ReadonlyArray<string>) =>
  Array.join(
    Array.map(names, (name) => `\`${name}\``),
    ", ",
  );

const namesOf = (origins: readonly Origin[]) => Array.map(origins, (origin) => origin.name);

/** The branch matches more than one origin's branch or pattern. */
export class BranchInSeveralOrigins extends Schema.TaggedError<BranchInSeveralOrigins>()(
  "BranchInSeveralOrigins",
  { branch: Schema.String, origins: Schema.Array(Schema.String) },
) {
  override get message() {
    return `The branch \`${this.branch}\` matches more than one origin (${quoted(this.origins)}). A branch belongs to one origin at most.`;
  }
}

/** The `origin` input names an origin the configuration doesn't have. */
export class UnknownOrigin extends Schema.TaggedError<UnknownOrigin>()("UnknownOrigin", {
  /** The origin the input names. */
  origin: Schema.String,
  origins: Schema.Array(Schema.String),
}) {
  override get message() {
    const known = Array.isReadonlyArrayNonEmpty(this.origins)
      ? `The origins are ${quoted(this.origins)}.`
      : "No origins are configured.";
    return `There's no origin called \`${this.origin}\`. ${known}`;
  }
}

/** The run isn't on a branch, and the `origin` input isn't set. */
export class NotOnBranch extends Schema.TaggedError<NotOnBranch>()("NotOnBranch", {}) {
  override get message() {
    return "This run isn't on a branch, so it has no origin. Set the `origin` input.";
  }
}

/** The run's branch matches no origin, and the `origin` input isn't set. */
export class BranchWithoutOrigin extends Schema.TaggedError<BranchWithoutOrigin>()(
  "BranchWithoutOrigin",
  { branch: Schema.String },
) {
  override get message() {
    return `The branch \`${this.branch}\` matches no origin. Add an origin for it to the configuration, or set the \`origin\` input.`;
  }
}

export class OriginError extends Schema.TaggedError<OriginError>()("OriginError", {
  reason: Schema.Union([BranchInSeveralOrigins, UnknownOrigin, NotOnBranch, BranchWithoutOrigin]),
}) {
  override get message() {
    return this.reason.message;
  }
}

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
        reason: new BranchInSeveralOrigins({ branch, origins: namesOf(matches) }),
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
    () =>
      new OriginError({ reason: new UnknownOrigin({ origin: name, origins: namesOf(origins) }) }),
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

/** The `origin` input: the origin to act on, if it's given. */
export const originInput = Config.option(input("origin"));

/**
 * The name of the origin a run acts on: the `origin` input's, or else the
 * origin the run's branch matches. Fails if there's neither.
 */
export const requireOrigin = Effect.fnUntraced(function* (
  configuration: Pick<Configuration, "origins">,
  reference: string,
  pullRequestHead: string,
) {
  const named = yield* originInput;
  if (Option.isSome(named)) {
    const origin = yield* Effect.fromResult(originByName(configuration.origins, named.value));
    return origin.name;
  }
  const branch = branchOf(reference, pullRequestHead);
  if (Option.isNone(branch)) {
    return yield* new OriginError({ reason: new NotOnBranch() });
  }
  const origin = yield* Effect.fromResult(matchOrigin(configuration.origins, branch.value));
  if (Option.isNone(origin)) {
    return yield* new OriginError({ reason: new BranchWithoutOrigin({ branch: branch.value }) });
  }
  return origin.value.name;
});
