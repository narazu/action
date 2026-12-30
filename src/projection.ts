import { Array, Effect, Option, type SemVer, Stream } from "effect";
import type { Configuration } from "./configuration.ts";
import { addCommit, type Bump, type Contribution, finishBump, startBump } from "./core/bump.ts";
import { applyBump, baseVersion, highestBy, promotedVersion } from "./core/version.ts";
import { Git, type GitError, tagRevision } from "./git.ts";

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

/** The settings a projection reads. */
type VersionSettings = Pick<Configuration, "tagPrefix" | "bumpRules" | "initialVersion">;

const promotedTags = (configuration: Pick<Configuration, "tagPrefix">, tags: readonly string[]) =>
  Array.getSomes(
    Array.map(tags, (tag) =>
      Option.map(promotedVersion(tag, configuration.tagPrefix), (version) => ({ tag, version })),
    ),
  );

/**
 * The commit's version: the promoted version its tag gives it, or else its
 * projected version, from the commits since the nearest promoted tag in its
 * history. Needs the full history.
 */
export const projectVersion = Effect.fn("projectVersion")(function* (
  configuration: VersionSettings,
  commit: string,
): Effect.fn.Return<Projection, GitError, Git> {
  const git = yield* Git;
  const tagsOnCommit = yield* git.tagsPointingAt(commit);
  const onCommit = highestBy(promotedTags(configuration, tagsOnCommit), (tag) => tag.version);
  if (Option.isSome(onCommit)) {
    return {
      _tag: "Promoted",
      version: onCommit.value.version,
      tag: onCommit.value.tag,
    };
  }
  // None of its tags are promoted ones, so leaving them out changes nothing.
  return yield* projectIgnoring(configuration, commit, tagsOnCommit);
});

/**
 * The commit's projection as it was before it was promoted: its own tags are
 * left out, so its base version and commits are the ones it was promoted
 * with. Needs the full history.
 */
export const projectBeforePromotion = Effect.fn("projectBeforePromotion")(function* (
  configuration: VersionSettings,
  commit: string,
): Effect.fn.Return<Projected, GitError, Git> {
  const git = yield* Git;
  return yield* projectIgnoring(configuration, commit, yield* git.tagsPointingAt(commit));
});

/**
 * The latest promoted version in the commit's history: the highest promoted
 * tag on it or its ancestors, with its version. None before anything was
 * promoted.
 */
export const latestPromotedIn = Effect.fn("latestPromotedIn")(function* (
  configuration: Pick<Configuration, "tagPrefix">,
  commit: string,
) {
  const git = yield* Git;
  return highestBy(
    promotedTags(configuration, yield* git.tagsMergedInto(commit)),
    (tag) => tag.version,
  );
});

/** The commit's projected version, as if the `ignored` tags weren't there. */
const projectIgnoring = Effect.fnUntraced(function* (
  configuration: VersionSettings,
  commit: string,
  ignored: readonly string[],
): Effect.fn.Return<Projected, GitError, Git> {
  const git = yield* Git;
  const counted = (tags: readonly string[]) =>
    promotedTags(
      configuration,
      Array.filter(tags, (tag) => !Array.contains(ignored, tag)),
    );

  const allPromoted = counted(yield* git.tags);
  const ancestors = counted(yield* git.tagsMergedInto(commit));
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
