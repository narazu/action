import { Array, Config, Effect, Match, Option, SemVer, String } from "effect";
import { actionConfiguration, type Configuration } from "../configuration.ts";
import type { Bump } from "../core/bump.ts";
import { tagFor } from "../core/version.ts";
import { Git } from "../git.ts";
import { branchOf, matchOrigin, originByName } from "../origin.ts";
import { type Projected, projectVersion } from "../projection.ts";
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

/** How many commits the log lists, newest first. A long history has too many to read. */
const LISTED_COMMITS = 100;

/** The `origin` input: the origin to report, if it's given. */
const originName = Config.option(input("origin"));

/**
 * `narazu/action/version`: prints the projected version of the checked-out
 * commit. It writes nothing.
 */
export const version = Effect.gen(function* () {
  const git = yield* Git;
  const run = yield* workflowRun;

  const settings = yield* actionConfiguration;
  const origin = yield* resolveOrigin(settings, run.reference, run.pullRequestHead);
  yield* git.requireFullHistory;

  const projection = yield* projectVersion(settings, yield* git.head);
  return yield* Match.valueTags(projection, {
    Promoted: (promoted) =>
      report({
        version: SemVer.format(promoted.version),
        tag: promoted.tag,
        bump: "none",
        baseVersion: Option.none(),
        origin,
        promoted: true,
      }),
    Projected: (projected) => reportProjected(settings.tagPrefix, origin, projected),
  });
}).pipe(Effect.withSpan("version"));

/** Reports the projected version, with the commits that make its bump. */
const reportProjected = Effect.fnUntraced(function* (
  tagPrefix: string,
  origin: Option.Option<string>,
  { versions, bump, contributions, since }: Projected,
) {
  const runner = yield* Runner;
  yield* runner.info(
    `${contributions.length} commit(s) since ${Option.getOrElse(since, () => "the start of history")}:`,
  );
  for (const contribution of Array.take(contributions, LISTED_COMMITS)) {
    yield* runner.info(
      `  ${String.slice(contribution.sha, 0, 7)} ${String.padEnd(contribution.bump, 5)} (${contribution.reason})`,
    );
  }
  if (contributions.length > LISTED_COMMITS) {
    yield* runner.info(`  and ${contributions.length - LISTED_COMMITS} more`);
  }

  return yield* report({
    version: SemVer.format(versions.projected),
    tag: tagFor(versions.projected, tagPrefix),
    bump,
    baseVersion: Option.some(SemVer.format(versions.base)),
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
