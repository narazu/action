import {
  Array,
  Config,
  DateTime,
  Effect,
  Match,
  Option,
  Schema,
  SemVer,
  Stream,
  String,
} from "effect";
import { Backends } from "../backends.ts";
import { actionConfiguration, type Configuration } from "../configuration.ts";
import type { Bump } from "../core/bump.ts";
import { recordDeployment } from "../core/deploy.ts";
import {
  type Deployment,
  latestDeployment,
  openRoadblocks,
  stageOf,
  type Tip,
} from "../core/release.ts";
import { tagFor } from "../core/version.ts";
import { Git } from "../git.ts";
import { IssueTracker } from "../issue-tracker.ts";
import { Ledger } from "../ledger.ts";
import { branchOf, matchOrigin, originByName } from "../origin.ts";
import { type Projected, projectVersion, tagRevision } from "../projection.ts";
import { pullRequestNumber } from "../pull-requests.ts";
import { input, Runner, runLinks, workflowRun } from "../runner.ts";

/** The deployment can't be recorded, because of how the workflow or the configuration is set up. */
export class DeployError extends Schema.TaggedError<DeployError>()("DeployError", {
  message: Schema.String,
}) {}

export interface DeployResult {
  /** The projected version, or the promoted version if the commit is already promoted. */
  readonly version: string;
  readonly tag: string;
  /** The bump the commits make, or "none" if the commit is already promoted. */
  readonly bump: Bump | "none";
  /** The version the bump applies to. None if the commit is already promoted. */
  readonly baseVersion: Option.Option<string>;
  readonly origin: string;
  /** Whether the commit is already promoted, so nothing was recorded. */
  readonly promoted: boolean;
  /** The ledger's ID for the release. None if nothing was recorded. */
  readonly release: Option.Option<string>;
  /** Whether the deployment opened the release. */
  readonly opened: boolean;
  /** Whether the release is roadblocked after the deployment. */
  readonly roadblocked: boolean;
  /** How many roadblocks the deployment resolved. */
  readonly resolved: number;
}

/** The `environment` input: where the workflow deployed. */
const environmentName = input("environment");
/** The `origin` input: the origin to deploy, if it's given. */
const originName = Config.option(input("origin"));

const quoted = (names: ReadonlyArray<string>) =>
  Array.join(
    Array.map(names, (name) => `\`${name}\``),
    ", ",
  );

/**
 * `narazu/action/deploy`: records that the workflow deployed the checked-out
 * commit to an environment. It opens the origin's tip, or updates it, and
 * resolves the roadblocks the deployment fixes.
 */
export const deploy = Effect.gen(function* () {
  const runner = yield* Runner;
  const git = yield* Git;
  const run = yield* workflowRun;

  const settings = yield* actionConfiguration;
  const environment = yield* environmentName;
  if (!Array.contains(settings.environments, environment)) {
    const declared = Array.isReadonlyArrayNonEmpty(settings.environments)
      ? `The environments are ${quoted(settings.environments)}.`
      : "There are none: declare them under `environments`.";
    return yield* new DeployError({
      message: `The environment \`${environment}\` isn't declared in the configuration. ${declared}`,
    });
  }
  if (Option.isNone(settings.ledger)) {
    return yield* new DeployError({
      message:
        "The configuration names no ledger, so there's nowhere to record the deployment. Set `ledger` to one of the `backends`.",
    });
  }
  const origin = yield* resolveOrigin(settings, run.reference, run.pullRequestHead);
  yield* git.requireFullHistory;

  const head = yield* git.head;
  const projection = yield* projectVersion(settings, head);
  const backends = yield* Backends;
  return yield* Match.valueTags(projection, {
    Promoted: (promoted) =>
      Effect.andThen(
        runner.notice(
          `This commit is already promoted, as ${SemVer.format(promoted.version)}, so there's no release to record the deployment on.`,
        ),
        report({
          version: SemVer.format(promoted.version),
          tag: promoted.tag,
          bump: "none",
          baseVersion: Option.none(),
          origin,
          promoted: true,
          release: Option.none(),
          opened: false,
          roadblocked: false,
          resolved: 0,
        }),
      ),
    Projected: (projected) =>
      recordOnTip({ settings, environment, origin, head, projection: projected }).pipe(
        Effect.provide(backends.layerFor(settings)),
      ),
  });
}).pipe(Effect.withSpan("deploy"));

/**
 * Records the deployment of a commit with a projected version: on the
 * origin's tip, or on a new release if there's none.
 */
const recordOnTip = Effect.fnUntraced(function* ({
  settings,
  environment,
  origin,
  head,
  projection,
}: {
  readonly settings: Configuration;
  readonly environment: string;
  readonly origin: string;
  readonly head: string;
  readonly projection: Projected;
}) {
  const runner = yield* Runner;
  const git = yield* Git;
  const ledger = yield* Ledger;
  const issueTracker = yield* IssueTracker;
  const links = yield* runLinks;

  const tip = yield* ledger.tip(origin);
  const commits = yield* Stream.runCollect(
    git.commits(yield* rangeStart(tip, projection.since), head),
  );
  const pullRequests = Array.dedupe(
    Array.map(
      Array.getSomes(Array.map(commits, (commit) => pullRequestNumber(commit.message))),
      (number) => `${links.repository}/pull/${number}`,
    ),
  );
  const shipped = yield* issueTracker.shipped({ commits, pullRequests });

  const deployment: Deployment = {
    environment,
    commit: head,
    at: yield* DateTime.now,
    run: links.run,
  };
  const { release, resolved } = recordDeployment(
    Option.map(tip, (current) => current.release),
    { origin, deployment, versions: projection.versions, shipped },
  );
  const id = yield* Option.match(tip, {
    onNone: () => Effect.map(ledger.open(release), (opened) => opened.id),
    onSome: (current) => Effect.as(ledger.update({ id: current.id, release }), current.id),
  });

  yield* runner.info(
    Option.isSome(tip)
      ? `Recorded the deployment of ${String.slice(head, 0, 7)} to ${environment} on the release ${id}.`
      : `Opened the release ${id} with the deployment of ${String.slice(head, 0, 7)} to ${environment}.`,
  );
  yield* runner.info(
    Array.isReadonlyArrayNonEmpty(shipped)
      ? `It ships ${Array.join(shipped, ", ")}.`
      : "It ships no issues.",
  );
  for (const roadblock of resolved) {
    yield* runner.info(
      Option.match(roadblock.reason, {
        onSome: (reason) => `Resolved the roadblock: ${reason}`,
        onNone: () => "Resolved the roadblock raised in the ledger, which has no reason.",
      }),
    );
  }
  const waiting = Array.filter(openRoadblocks(release), (roadblock) =>
    Array.isReadonlyArrayNonEmpty(roadblock.issues),
  );
  if (Option.isNone(settings.issueTracker) && Array.isReadonlyArrayNonEmpty(waiting)) {
    yield* runner.notice(
      "The roadblocks linked to issues stay open: the configuration names no issue tracker (`issues`), so Narazu can't tell which issues a deployment ships. Dismiss them, or set `issues` to one of the `backends`.",
    );
  }

  return yield* report({
    version: SemVer.format(projection.versions.projected),
    tag: tagFor(projection.versions.projected, settings.tagPrefix),
    bump: projection.bump,
    baseVersion: Option.some(SemVer.format(projection.versions.base)),
    origin,
    promoted: false,
    release: Option.some(id),
    opened: Option.isNone(tip),
    roadblocked: stageOf(release)._tag === "Roadblocked",
    resolved: resolved.length,
  });
});

/** The origin, from the `origin` input or the branch. Fails if there's none. */
const resolveOrigin = Effect.fnUntraced(function* (
  configuration: Configuration,
  reference: string,
  pullRequestHead: string,
) {
  const named = yield* originName;
  if (Option.isSome(named)) {
    const origin = yield* Effect.fromResult(originByName(configuration.origins, named.value));
    return origin.name;
  }
  const branch = branchOf(reference, pullRequestHead);
  if (Option.isNone(branch)) {
    return yield* new DeployError({
      message:
        "This run isn't on a branch, so it has no origin. Set the `origin` input to the origin to deploy.",
    });
  }
  const origin = yield* Effect.fromResult(matchOrigin(configuration.origins, branch.value));
  if (Option.isNone(origin)) {
    return yield* new DeployError({
      message: `The branch \`${branch.value}\` matches no origin, so it can't be deployed. Add an origin for it to the configuration, or set the \`origin\` input.`,
    });
  }
  return origin.value.name;
});

/**
 * Where the commits the deployment brings in start: after the tip's latest
 * deployment, or after the nearest promoted tag for a new release. If history
 * was rewritten, and the repository no longer has the tip's commit, they
 * start after the tag too, so every issue the release ships is found again.
 */
const rangeStart = Effect.fnUntraced(function* (
  tip: Option.Option<Tip>,
  since: Option.Option<string>,
) {
  const afterTag = Option.map(since, tagRevision);
  if (Option.isNone(tip)) return afterTag;
  const deployed = latestDeployment(tip.value.release).commit;
  if (yield* (yield* Git).hasCommit(deployed)) return Option.some(deployed);
  yield* (yield* Runner).notice(
    `The repository doesn't have ${String.slice(deployed, 0, 7)}, the commit the release was last deployed with, so history may have been rewritten. Narazu looks for the issues the release ships in all of its commits.`,
  );
  return afterTag;
});

const report = Effect.fnUntraced(function* (result: DeployResult) {
  const runner = yield* Runner;
  const orEmpty = (value: Option.Option<string>) => Option.getOrElse(value, () => "");
  yield* runner.output("version", result.version);
  yield* runner.output("tag", result.tag);
  yield* runner.output("bump", result.bump);
  yield* runner.output("base-version", orEmpty(result.baseVersion));
  yield* runner.output("origin", result.origin);
  yield* runner.output("promoted", globalThis.String(result.promoted));
  yield* runner.output("release", orEmpty(result.release));
  yield* runner.output("opened", globalThis.String(result.opened));
  yield* runner.output("roadblocked", globalThis.String(result.roadblocked));
  yield* runner.output("resolved", globalThis.String(result.resolved));
  return result;
});
