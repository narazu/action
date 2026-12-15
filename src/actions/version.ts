import { Array, Config, Effect, Option, Schema, SemVer, Stream, String } from "effect";
import { type Configuration, DEFAULT_CONFIGURATION, loadConfiguration } from "../configuration.ts";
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
  /** The version the bump applies to. None if the commit is already promoted. */
  readonly baseVersion: Option.Option<string>;
  /** The commit's origin. None if its branch matches none. */
  readonly origin: Option.Option<string>;
  readonly promoted: boolean;
}

export class ShallowCloneError extends Schema.TaggedError<ShallowCloneError>()(
  "ShallowCloneError",
  {
    message: Schema.String,
  },
) {}

/** The `config` input: where the configuration file is, from the repository's root. */
const configurationPath = input("config").pipe(Config.withDefault(".github/narazu.yaml"));

/** The `origin` input: the origin to report, if it's given. */
const originName = Config.option(input("origin"));

/**
 * `narazu/action/version`: prints the projected version of the checked-out
 * commit. It writes nothing.
 */
export const version = Effect.gen(function* () {
  const runner = yield* Runner;
  const git = yield* Git;
  const run = yield* workflowRun;

  const path = yield* configurationPath;
  const configuration = yield* loadConfiguration(run.workspace, path);
  if (Option.isNone(configuration)) {
    yield* runner.notice(
      `There's no ${path}, so Narazu uses its defaults: no origins, tag prefix \`v\`, and the default bump rules.`,
    );
  }
  const settings = Option.getOrElse(configuration, () => DEFAULT_CONFIGURATION);
  const origin = yield* resolveOrigin(settings, run.reference, run.pullRequestHead);

  if (yield* git.isShallow) {
    return yield* new ShallowCloneError({
      message:
        "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`).",
    });
  }

  const head = yield* git.head;
  const promotedTags = (tags: readonly string[]) =>
    Array.getSomes(
      Array.map(tags, (tag) =>
        Option.map(promotedVersion(tag, settings.tagPrefix), (version) => ({ tag, version })),
      ),
    );

  const onHead = highestVersion(
    Array.map(promotedTags(yield* git.tagsPointingAt(head)), (tag) => tag.version),
  );
  if (Option.isSome(onHead)) {
    return yield* report({
      version: SemVer.format(onHead.value),
      tag: tagFor(onHead.value, settings.tagPrefix),
      bump: "none",
      baseVersion: Option.none(),
      origin,
      promoted: true,
    });
  }

  const allPromoted = promotedTags(yield* git.tags);
  const ancestors = promotedTags(yield* git.tagsMergedInto(head));
  const nearestTag = highestVersion(Array.map(ancestors, (tag) => tag.version)).pipe(
    Option.flatMap((nearest) => Array.findFirst(ancestors, (tag) => tag.version === nearest)),
    Option.map((nearest) => nearest.tag),
  );

  const progress = yield* Stream.runFold(
    git.commits(nearestTag, head),
    () => startBump(settings.bumpRules),
    addCommit,
  );
  const { bump, contributions } = finishBump(progress);
  const base = baseVersion(
    Array.map(allPromoted, (tag) => tag.version),
    settings.initialVersion,
  );
  const projected = applyBump(base, bump);

  yield* runner.info(
    `${contributions.length} commit(s) since ${Option.getOrElse(nearestTag, () => "the start of history")}:`,
  );
  for (const contribution of contributions) {
    yield* runner.info(
      `  ${String.slice(contribution.sha, 0, 7)} ${String.padEnd(contribution.bump, 5)} (${contribution.reason})`,
    );
  }

  return yield* report({
    version: SemVer.format(projected),
    tag: tagFor(projected, settings.tagPrefix),
    bump,
    baseVersion: Option.some(SemVer.format(base)),
    origin,
    promoted: false,
  });
}).pipe(Effect.withSpan("version"));

/** The origin, from the `origin` input or the branch. The version doesn't depend on it. */
const resolveOrigin = Effect.fnUntraced(function* (
  configuration: Configuration,
  reference: string,
  pullRequestHead: string,
) {
  const runner = yield* Runner;
  const named = yield* originName;
  if (Option.isSome(named)) {
    const origin = yield* Effect.fromResult(originByName(configuration.origins, named.value));
    return Option.some(origin.name);
  }

  const branch = branchOf(reference, pullRequestHead);
  if (Option.isNone(branch)) {
    yield* runner.notice(
      "This run isn't on a branch, so it has no origin. The projected version doesn't depend on it.",
    );
    return Option.none<string>();
  }
  const origin = yield* Effect.fromResult(matchOrigin(configuration.origins, branch.value));
  if (Option.isNone(origin)) {
    yield* runner.notice(
      `The branch \`${branch.value}\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.`,
    );
  }
  return Option.map(origin, (match) => match.name);
});

const report = Effect.fnUntraced(function* (result: VersionResult) {
  const runner = yield* Runner;
  const orEmpty = (value: Option.Option<string>) => Option.getOrElse(value, () => "");
  yield* runner.output("version", result.version);
  yield* runner.output("tag", result.tag);
  yield* runner.output("bump", result.bump);
  yield* runner.output("base-version", orEmpty(result.baseVersion));
  yield* runner.output("origin", orEmpty(result.origin));
  yield* runner.output("promoted", globalThis.String(result.promoted));
  yield* runner.info(
    result.promoted
      ? `This commit is already promoted, as ${result.version}.`
      : `Projected version: ${result.version} (${result.bump} on ${orEmpty(result.baseVersion)}).`,
  );
  return result;
});
