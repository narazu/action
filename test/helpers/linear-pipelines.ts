/**
 * The pipelines the contract tests use in the real Linear: two permanent ones
 * in the Narazu team, only for these tests (TESTING.md). Each test starts and
 * ends by moving every release in them to the trash. People work in that
 * workspace, so a pipeline that isn't clearly the tests' own is refused.
 */
import {
  Array,
  Config,
  ConfigProvider,
  Context,
  Effect,
  Layer,
  Number,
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

/** The tests' pipelines: their slugs, and the names they must have. */
export const CONTRACT_PIPELINES = {
  main: { slug: "narazu-contract-tests-main", name: "Narazu contract tests main" },
  hotfix: { slug: "narazu-contract-tests-hotfix", name: "Narazu contract tests hotfix" },
};

/** The configuration a repository would have for the tests' pipelines. */
const configuration: LinearConfiguration = {
  pipelines: { main: CONTRACT_PIPELINES.main.slug, hotfix: CONTRACT_PIPELINES.hotfix.slug },
  stages: { dev: "Dev", staging: "Staging" },
  roadblockedStage: "Roadblocked",
};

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

/** Fails if the key doesn't find the issues the suite ships. */
const checkIssues = Effect.gen(function* () {
  const linear = yield* LinearClient;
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
});

/** The ID of one of the tests' pipelines. Fails if it could be anyone else's. */
export const findPipeline = Effect.fnUntraced(function* ({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  const contract = yield* ContractLinearClient;
  const { releasePipeline: pipeline } = yield* contract
    .ContractPipeline({ slug })
    .pipe(calling(`looking for the tests' pipeline ${slug}`));
  const teams = Array.map(pipeline.teams.nodes, ({ key }) => key);
  if (pipeline.name !== name || teams.length !== 1 || !Array.contains(teams, TEAM)) {
    return yield* new LinearNotSetUp({
      problems: [
        `The pipeline ${slug} must be called "${name}" and belong only to the team ${TEAM}, since the tests empty it.`,
      ],
    });
  }
  return pipeline.id;
});

/** The IDs of the tests' pipelines, checked to be theirs. */
export class LinearPipelines extends Context.Service<LinearPipelines, ReadonlyArray<string>>()(
  "narazu/test/LinearPipelines",
) {
  static readonly layer = Layer.effect(
    LinearPipelines,
    Effect.gen(function* () {
      yield* checkIssues;
      return yield* Effect.forEach(
        [CONTRACT_PIPELINES.main, CONTRACT_PIPELINES.hotfix],
        findPipeline,
      );
    }),
  );
}

/** Moves every release in the pipeline to the trash. */
export const emptyPipeline = Effect.fnUntraced(function* (pipeline: string) {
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
 * The Linear ledger on the tests' pipelines, empty, for one test. They're
 * emptied before it, in case a run was killed, and after it.
 */
export const linearPipelinesLedger = Layer.unwrap(
  Effect.gen(function* () {
    const pipelines = yield* LinearPipelines;
    const contract = yield* ContractLinearClient;
    const empty = Effect.forEach(pipelines, emptyPipeline).pipe(
      Effect.provideService(ContractLinearClient, contract),
    );
    yield* empty;
    yield* Effect.addFinalizer(() => Effect.orDie(empty));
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
