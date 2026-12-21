import { Array, Effect, Option, type SemVer, Stream } from "effect";
import type { Configuration } from "./configuration.ts";
import { addCommit, type Bump, type Contribution, finishBump, startBump } from "./core/bump.ts";
import { applyBump, baseVersion, highestBy, promotedVersion } from "./core/version.ts";
import { Git, type GitError } from "./git.ts";

/** The commit has a promoted version's tag. */
export interface Promoted {
  readonly _tag: "Promoted";
  readonly version: SemVer.SemVer;
  readonly tag: string;
}

/** The commit has no promoted version, so it gets a projected one. */
export interface Projected {
  readonly _tag: "Projected";
  readonly versions: { readonly projected: SemVer.SemVer; readonly base: SemVer.SemVer };
  readonly bump: Bump;
  /** The commits since `since` that make the bump, newest first. */
  readonly contributions: ReadonlyArray<Contribution>;
  /** The nearest promoted tag in the commit's history, if there's one. */
  readonly since: Option.Option<string>;
}

/** A commit's version, worked out from its history and tags. */
export type Projection = Promoted | Projected;

/**
 * The commit's version: the promoted version its tag gives it, or else its
 * projected version, from the commits since the nearest promoted tag in its
 * history. Needs the full history.
 */
export const projectVersion = Effect.fn("projectVersion")(function* (
  configuration: Configuration,
  commit: string,
): Effect.fn.Return<Projection, GitError, Git> {
  const git = yield* Git;
  const promotedTags = (tags: readonly string[]) =>
    Array.getSomes(
      Array.map(tags, (tag) =>
        Option.map(promotedVersion(tag, configuration.tagPrefix), (version) => ({ tag, version })),
      ),
    );

  const onCommit = highestBy(promotedTags(yield* git.tagsPointingAt(commit)), (tag) => tag.version);
  if (Option.isSome(onCommit)) {
    return {
      _tag: "Promoted",
      version: onCommit.value.version,
      tag: onCommit.value.tag,
    };
  }

  const allPromoted = promotedTags(yield* git.tags);
  const ancestors = promotedTags(yield* git.tagsMergedInto(commit));
  const since = Option.map(
    highestBy(ancestors, (tag) => tag.version),
    (nearest) => nearest.tag,
  );

  const progress = yield* Stream.runFold(
    git.commits(Option.map(since, tagRevision), commit),
    () => startBump(configuration.bumpRules),
    addCommit,
  );
  const { bump, contributions } = finishBump(progress);
  const base = baseVersion(
    Array.map(allPromoted, (tag) => tag.version),
    configuration.initialVersion,
  );
  return {
    _tag: "Projected",
    versions: { projected: applyBump(base, bump), base },
    bump,
    contributions,
    since,
  };
});

/** The revision of a tag, which a branch of the same name can't shadow. */
export const tagRevision = (tag: string): string => `refs/tags/${tag}`;
