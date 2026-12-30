/**
 * The pipelines the contract tests use in the real Linear, in the Narazu team
 * (TESTING.md). People work in that workspace, so a run makes its own pair,
 * with unique names, and moves only those to the trash when it ends, by ID.
 */
import {
  Array,
  Config,
  ConfigProvider,
  Context,
  DateTime,
  Effect,
  Layer,
  Number,
  Option,
  pipe,
  Random,
  Schema,
  String,
} from "effect";
import { GraphQLClient, GraphQLProtocol } from "effect/graphql";
import { FetchHttpClient } from "effect/http";
import {
  LINEAR_API_URL,
  LinearAuthorization,
  LinearClient,
} from "../../src/backends/linear/client.ts";
import { calling, succeeded } from "../../src/backends/linear/errors.ts";
import { linearLedger } from "../../src/backends/linear/ledger.ts";
import type { LinearConfiguration } from "../../src/configuration.ts";
import { shippedIssues } from "./ledger-contract.ts";
import { ContractGraphQLGroup } from "./operations/contract.graphql.ts";

/**
 * The environment variable with the contract tests' API key. It isn't
 * `LINEAR_API_KEY`, which may be set for something else: these tests write
 * to Linear, so they only run when someone asks for them.
 */
export const LINEAR_TEST_API_KEY = "LINEAR_TEST_API_KEY";

/** The key of the team the pipelines belong to, which has the issues the suite ships. */
const TEAM = "NAR";

const STAGES = { dev: "Dev", staging: "Staging" };
const ROADBLOCKED_STAGE = "Roadblocked";

const ContractLinearGroup = ContractGraphQLGroup.middleware(LinearAuthorization);

/** The operations only the contract tests send to Linear. */
export class ContractLinearClient extends Context.Service<
  ContractLinearClient,
  GraphQLClient.FromGroup<typeof ContractLinearGroup>
>()("narazu/test/ContractLinearClient") {
  /** Answers each operation from a handler. */
  static readonly layerTest = GraphQLClient.layerTest(ContractLinearClient, ContractLinearGroup);

  static readonly layer = Layer.effect(
    ContractLinearClient,
    GraphQLClient.make(ContractLinearGroup),
  ).pipe(
    Layer.provide(LinearAuthorization.layer),
    Layer.provide(GraphQLProtocol.layerHttp({ url: LINEAR_API_URL })),
    Layer.provide(FetchHttpClient.layer),
  );
}

/** Linear is missing something a person has to set up for the contract tests. */
export class LinearNotSetUp extends Schema.TaggedError<LinearNotSetUp>()("LinearNotSetUp", {
  problems: Schema.Array(Schema.String),
}) {
  override get message() {
    return `Linear isn't set up for the contract tests: ${Array.join(this.problems, " ")} See "Setting up Linear" in TESTING.md.`;
  }
}

/** Checks Linear has what the suite needs, and gives the ID of its team. */
const checkLinear = Effect.gen(function* () {
  const linear = yield* LinearClient;
  const contract = yield* ContractLinearClient;
  const { teams } = yield* contract
    .ContractTeam({ key: TEAM })
    .pipe(calling(`looking for the team ${TEAM}`));
  const team = Array.head(teams.nodes);
  if (Option.isNone(team)) {
    return yield* new LinearNotSetUp({
      problems: [`The key finds no team ${TEAM}.`],
    });
  }
  const missing = yield* Effect.filter(shippedIssues, (issue) =>
    Effect.gen(function* () {
      const number = yield* Effect.fromOption(
        Number.parse(String.slice(issue, String.length(TEAM) + 1)),
      ).pipe(Effect.orDie);
      const { issues } = yield* linear
        .IssueByNumber({ team: TEAM, number })
        .pipe(calling(`looking for the issue ${issue}`));
      return Array.isReadonlyArrayEmpty(issues.nodes);
    }),
  );
  if (Array.isReadonlyArrayNonEmpty(missing)) {
    return yield* new LinearNotSetUp({
      problems: Array.map(missing, (issue) => `The key finds no issue ${issue}.`),
    });
  }
  return team.value.id;
});

/** A run's name, with when it started, so that leftovers are easy to spot and date. */
const runName = Effect.gen(function* () {
  const started = DateTime.formatIso(yield* DateTime.now);
  const suffix = yield* Random.nextIntBetween(0x1000_0000, 0xffff_ffff);
  return `Narazu contract tests ${started} ${suffix.toString(16)}`;
});

/** Makes a scheduled pipeline with the suite's stages. It's in the trash once the scope closes. */
const makePipeline = Effect.fnUntraced(function* (name: string, teamId: string) {
  const contract = yield* ContractLinearClient;
  const id = yield* Effect.acquireRelease(
    Effect.gen(function* () {
      const { releasePipelineCreate } = yield* contract
        .ContractPipelineCreate({ name, team: teamId })
        .pipe(calling(`creating the pipeline ${name}`));
      yield* succeeded(`to create the pipeline ${name}`)(releasePipelineCreate.success);
      return releasePipelineCreate.releasePipeline.id;
    }),
    (pipeline) =>
      contract.ContractPipelineDelete({ id: pipeline }).pipe(
        calling(`moving the pipeline ${name} to the trash`),
        Effect.flatMap(({ releasePipelineDelete }) =>
          succeeded(`to move the pipeline ${name} to the trash`)(releasePipelineDelete.success),
        ),
        Effect.orDie,
      ),
  );
  yield* Effect.forEach([STAGES.dev, STAGES.staging, ROADBLOCKED_STAGE], (stage, index) =>
    contract
      .ContractStageCreate({
        pipeline: id,
        name: stage,
        // After Linear's default stages.
        position: 100 + index,
      })
      .pipe(
        calling(`creating the stage ${stage}`),
        Effect.flatMap(({ releaseStageCreate }) =>
          succeeded(`to create the stage ${stage}`)(releaseStageCreate.success),
        ),
      ),
  );
  return id;
});

/** The run's pipelines, as the configuration of a Linear ledger. */
export class LinearPipelines extends Context.Service<LinearPipelines, LinearConfiguration>()(
  "narazu/test/LinearPipelines",
) {
  /** Makes the run's pipelines, and moves them to the trash when the layer closes. */
  static readonly layer = Layer.effect(
    LinearPipelines,
    Effect.gen(function* () {
      const teamId = yield* checkLinear;
      const name = yield* runName;
      return {
        pipelines: {
          main: yield* makePipeline(`${name} main`, teamId),
          hotfix: yield* makePipeline(`${name} hotfix`, teamId),
        },
        stages: STAGES,
        roadblockedStage: ROADBLOCKED_STAGE,
      };
    }),
  );
}

/** Moves every release in the pipeline to the trash. */
const emptyPipeline = Effect.fnUntraced(function* (pipeline: string) {
  const contract = yield* ContractLinearClient;
  const { releases } = yield* contract
    .ContractReleases({ pipeline })
    .pipe(calling(`listing the releases of the pipeline ${pipeline}`));
  yield* Effect.forEach(releases.nodes, ({ id }) =>
    contract.ContractReleaseDelete({ id }).pipe(
      calling(`moving the release ${id} to the trash`),
      Effect.flatMap(({ releaseDelete }) =>
        succeeded(`to move the release ${id} to the trash`)(releaseDelete.success),
      ),
    ),
  );
});

/**
 * The Linear ledger on the run's pipelines, for one test: when the test ends,
 * the releases it made move to the trash, so the next one starts empty.
 */
export const linearPipelinesLedger = Layer.unwrap(
  Effect.gen(function* () {
    const configuration = yield* LinearPipelines;
    const contract = yield* ContractLinearClient;
    yield* Effect.addFinalizer(() =>
      pipe(
        [configuration.pipelines["main"], configuration.pipelines["hotfix"]],
        Array.filter((pipeline) => pipeline !== undefined),
        Effect.forEach(emptyPipeline),
        Effect.provideService(ContractLinearClient, contract),
        Effect.orDie,
      ),
    );
    return linearLedger(configuration);
  }),
);

/** The clients for the real Linear, with the key in `LINEAR_TEST_API_KEY` as the action's input. */
export const liveLinearClients = Layer.mergeAll(
  LinearClient.layer,
  ContractLinearClient.layer,
).pipe(
  Layer.provide(
    ConfigProvider.layer(
      Effect.map(Config.String(LINEAR_TEST_API_KEY), (key) =>
        ConfigProvider.fromEnv({ env: { "INPUT_LINEAR-API-KEY": key } }),
      ),
    ),
  ),
);
