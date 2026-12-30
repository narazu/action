import { NodeServices } from "@effect/platform-node";
import { Array, ConfigProvider, Effect, Layer, Option, Record, Ref, String } from "effect";
import { Backends } from "../../src/backends.ts";
import { Git } from "../../src/git.ts";
import { IssueTracker } from "../../src/issue-tracker.ts";
import { Ledger } from "../../src/ledger.ts";
import { Publishers } from "../../src/publisher.ts";
import { Runner, RunnerRecord } from "../../src/runner.ts";
import { Tags } from "../../src/tags.ts";
import { makeFakeIssueTracker } from "./issue-tracker.ts";
import { makeFakeLedger } from "./ledger.ts";
import { makeFakePublisher } from "./publisher.ts";
import { makeFakeTags } from "./tags.ts";
import { makeTestRepository } from "./repository.ts";

export const CONFIGURATION = `
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
environments: [dev, staging]
ledger: linear
issues: linear
backends:
  linear:
    pipelines:
      main: web
      hotfix: web-hotfixes
    environments:
      dev:
        stage: Dev
      staging:
        stage: Staging
`;

/** The URL of the workflow run the actions run in. */
export const RUN = "https://github.com/narazu/example/actions/runs/7";

/**
 * A repository with the configuration file, and the fake backends the
 * actions record to: a publisher for each of `publishers`, by name and title.
 */
export const makeWorld = (
  issueTracker: Parameters<typeof makeFakeIssueTracker>[0] = { issues: [], pullRequests: {} },
  publishers: ReadonlyArray<readonly [name: string, title: string]> = [],
) =>
  Effect.gen(function* () {
    const repository = yield* makeTestRepository;
    yield* repository.write(".github/narazu.yaml", CONFIGURATION);
    return {
      repository,
      ledger: yield* makeFakeLedger,
      issueTracker: yield* makeFakeIssueTracker(issueTracker),
      tags: yield* makeFakeTags(repository),
      publishers: yield* Effect.forEach(publishers, ([name, title]) =>
        makeFakePublisher(name, title),
      ),
    };
  });
export type World = Effect.Success<ReturnType<typeof makeWorld>>;

/** The services an action can use. */
type ActionServices = Git | Runner | Backends | Tags | NodeServices.NodeServices;

/**
 * Runs an action in the world's repository, with the environment the runner
 * would set (`INPUT_<NAME>` for each input), and returns its outcome, success
 * or failure, and what it reported either way.
 */
export const runActionReporting = <A, E>(
  action: Effect.Effect<A, E, ActionServices>,
  world: World,
  options: {
    inputs?: Record<string, string>;
    environment?: Record<string, string>;
  } = {},
) => {
  const environment = {
    GITHUB_WORKSPACE: world.repository.directory,
    GITHUB_REF: "refs/heads/main",
    GITHUB_SERVER_URL: "https://github.com",
    GITHUB_REPOSITORY: "narazu/example",
    GITHUB_RUN_ID: "7",
    ...options.environment,
    ...Record.mapKeys(options.inputs ?? {}, (name) => `INPUT_${String.toUpperCase(name)}`),
  };
  const backends = Layer.succeed(
    Backends,
    Backends.of({
      layerFor: () =>
        Layer.mergeAll(
          Layer.succeed(Ledger, world.ledger.ledger),
          Layer.succeed(IssueTracker, world.issueTracker.issueTracker),
        ),
      publishersFor: () =>
        Layer.succeed(
          Publishers,
          Array.map(world.publishers, (fake) => fake.publisher),
        ),
    }),
  );
  return Effect.gen(function* () {
    const outcome = yield* Effect.result(action);
    const reported = yield* Ref.get(yield* RunnerRecord);
    return { outcome, reported };
  }).pipe(
    Effect.provide(
      Layer.mergeAll(
        Git.layer,
        Runner.layerTest,
        backends,
        Layer.succeed(Tags, world.tags.tags),
      ).pipe(
        Layer.provideMerge(NodeServices.layer),
        Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: environment }))),
      ),
    ),
  );
};

/**
 * Runs an action as `runActionReporting` does, and returns its result and
 * what it reported. Fails if the action fails.
 */
export const runAction = <A, E>(
  action: Effect.Effect<A, E, ActionServices>,
  world: World,
  options: Parameters<typeof runActionReporting>[2] = {},
) =>
  Effect.flatMap(runActionReporting(action, world, options), ({ outcome, reported }) =>
    Effect.map(Effect.fromResult(outcome), (result) => ({ result, reported })),
  );

/** The origin's tip in the fake ledger. */
export const tipOf = (world: World, origin = "main") =>
  Effect.map(Ref.get(world.ledger.state), (current) => Record.get(current.tips, origin));

/** The tip, which the test expects to be there. */
export const theTip = (world: World, origin = "main") =>
  Effect.map(tipOf(world, origin), (tip) => Option.getOrThrow(tip));
