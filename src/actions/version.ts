import { Effect, Schema, SemVer, Stream } from "effect";
import {
  type Configuration,
  DEFAULT_CONFIGURATION,
  DEFAULT_CONFIGURATION_PATH,
  loadConfiguration,
} from "../configuration.ts";
import { addCommit, type Bump, finishBump, startBump } from "../core/bump.ts";
import {
  applyBump,
  baseVersion,
  highestVersion,
  promotedVersion,
  tagFor,
} from "../core/version.ts";
import { Git } from "../git.ts";
import { branchOf, matchOrigin, originByName } from "../origin.ts";
import { input, Runner, workflowRun } from "../runner.ts";

export interface VersionResult {
  /** The projected version, or the promoted version if the commit is already promoted. */
  readonly version: string;
  readonly tag: string;
  /** The bump the commits make, or "none" if the commit is already promoted. */
  readonly bump: Bump | "none";
  /** The version the bump applies to. Null if the commit is already promoted. */
  readonly baseVersion: string | null;
  /** The commit's origin, or null if its branch matches none. */
  readonly origin: string | null;
  readonly promoted: boolean;
}

export class ShallowCloneError extends Schema.TaggedError<ShallowCloneError>()(
  "ShallowCloneError",
  {
    message: Schema.String,
  },
) {}

/**
 * `narazu/action/version`: prints the projected version of the checked-out
 * commit. It writes nothing.
 */
export const version = Effect.fn("version")(function* () {
  const runner = yield* Runner;
  const git = yield* Git;
  const run = yield* workflowRun;

  const configurationPath = (yield* input("config")) || DEFAULT_CONFIGURATION_PATH;
  const configuration = yield* loadConfiguration(run.workspace, configurationPath);
  if (configuration === null) {
    yield* runner.notice(
      `There's no ${configurationPath}, so Narazu uses its defaults: no origins, tag prefix \`v\`, and the default bump rules.`,
    );
  }
  const settings = configuration ?? DEFAULT_CONFIGURATION;
  const origin = yield* resolveOrigin(settings, run.reference, run.pullRequestHead);

  if (yield* git.isShallow) {
    return yield* new ShallowCloneError({
      message:
        "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`).",
    });
  }

  const head = yield* git.head;
  const promotedTags = (tags: readonly string[]) =>
    tags.flatMap((tag) => {
      const promoted = promotedVersion(tag, settings.tagPrefix);
      return promoted === null ? [] : [{ tag, version: promoted }];
    });

  const onHead = highestVersion(
    promotedTags(yield* git.tagsPointingAt(head)).map((tag) => tag.version),
  );
  if (onHead !== null) {
    return yield* report({
      version: SemVer.format(onHead),
      tag: tagFor(onHead, settings.tagPrefix),
      bump: "none",
      baseVersion: null,
      origin,
      promoted: true,
    });
  }

  const allPromoted = promotedTags(yield* git.tags);
  const ancestors = promotedTags(yield* git.tagsMergedInto(head));
  const nearestVersion = highestVersion(ancestors.map((tag) => tag.version));
  const nearest = ancestors.find((tag) => tag.version === nearestVersion) ?? null;

  const progress = yield* Stream.runFold(
    git.commits(nearest?.tag ?? null, head),
    () => startBump(settings.bumpRules),
    addCommit,
  );
  const { bump, contributions } = finishBump(progress);
  const base = baseVersion(
    allPromoted.map((tag) => tag.version),
    settings.initialVersion,
  );
  const projected = applyBump(base, bump);

  yield* runner.info(
    `${contributions.length} commit(s) since ${nearest?.tag ?? "the start of history"}:`,
  );
  for (const contribution of contributions) {
    yield* runner.info(
      `  ${contribution.sha.slice(0, 7)} ${contribution.bump.padEnd(5)} (${contribution.reason})`,
    );
  }

  return yield* report({
    version: SemVer.format(projected),
    tag: tagFor(projected, settings.tagPrefix),
    bump,
    baseVersion: SemVer.format(base),
    origin,
    promoted: false,
  });
});

/** The origin, from the `origin` input or the branch. The version doesn't depend on it. */
const resolveOrigin = Effect.fnUntraced(function* (
  configuration: Configuration,
  reference: string,
  pullRequestHead: string,
) {
  const runner = yield* Runner;
  const named = yield* input("origin");
  if (named !== "")
    return (yield* Effect.fromResult(originByName(configuration.origins, named))).name;

  const branch = branchOf(reference, pullRequestHead);
  const origin =
    branch === null ? null : yield* Effect.fromResult(matchOrigin(configuration.origins, branch));
  if (origin === null) {
    yield* runner.notice(
      branch === null
        ? "This run isn't on a branch, so it has no origin. The projected version doesn't depend on it."
        : `The branch \`${branch}\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.`,
    );
  }
  return origin?.name ?? null;
});

const report = Effect.fnUntraced(function* (result: VersionResult) {
  const runner = yield* Runner;
  yield* runner.output("version", result.version);
  yield* runner.output("tag", result.tag);
  yield* runner.output("bump", result.bump);
  yield* runner.output("base-version", result.baseVersion ?? "");
  yield* runner.output("origin", result.origin ?? "");
  yield* runner.output("promoted", String(result.promoted));
  yield* runner.info(
    result.promoted
      ? `This commit is already promoted, as ${result.version}.`
      : `Projected version: ${result.version} (${result.bump} on ${result.baseVersion}).`,
  );
  return result;
});
