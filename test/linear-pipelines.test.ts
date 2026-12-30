import { describe, expect, it, layer } from "@effect/vitest";
import { Array, Cause, Effect, Exit, Layer, Option, Ref } from "effect";
import { Ledger } from "../src/ledger.ts";
import {
  type FakeLinearState,
  type FakePipeline,
  initialLinearState,
  makeFakeLinear,
  pipeline,
} from "./helpers/linear.ts";
import { ledgerContractWith, release } from "./helpers/ledger-contract.ts";
import {
  ContractLinearClient,
  LinearPipelines,
  linearPipelinesLedger,
} from "./helpers/linear-pipelines.ts";

/** A pipeline that isn't the run's, with a release that must be left alone. */
const someoneElses: FakeLinearState = {
  ...initialLinearState,
  pipelines: [pipeline("web")],
  releases: [
    {
      id: "release-of-web",
      pipelineId: "pipeline-web",
      name: "1.3.0",
      version: "1.3.0",
      commitSha: null,
      stageId: "web-staging",
      documents: [],
      links: [],
      issues: [],
    },
  ],
};

/** A pipeline as Linear creates it, with only its default stages. */
const createdPipeline = (id: string, name: string): FakePipeline =>
  pipeline(id, {
    id,
    name,
    stages: [
      { id: `${id}-planned`, name: "Planned", type: "planned", position: 0 },
      { id: `${id}-in-progress`, name: "In Progress", type: "started", position: 1 },
      { id: `${id}-released`, name: "Released", type: "completed", position: 2 },
      { id: `${id}-canceled`, name: "Canceled", type: "canceled", position: 3 },
    ],
  });

/** Clients for a fake workspace with a `NAR` team, and its state. */
const fakeWorkspace = (initial: FakeLinearState, teams: ReadonlyArray<string> = ["NAR"]) =>
  Effect.gen(function* () {
    const { client, state } = yield* makeFakeLinear(initial);
    const success = (operation: string) =>
      Effect.map(Ref.get(state), (current) => !Array.contains(current.refusing, operation));
    const contract = ContractLinearClient.layerTest({
      ContractTeam: ({ key }) =>
        Effect.succeed({
          teams: { nodes: Array.contains(teams, key) ? [{ id: `team-${key}` }] : [] },
        }),
      ContractPipelineCreate: ({ name }) =>
        Effect.gen(function* () {
          const id = `created-${(yield* Ref.get(state)).pipelines.length}`;
          yield* Ref.update(state, (current) => ({
            ...current,
            pipelines: Array.append(current.pipelines, createdPipeline(id, name)),
          }));
          return { releasePipelineCreate: { success: true, releasePipeline: { id } } };
        }),
      ContractStageCreate: ({ pipeline: id, name, position }) =>
        Effect.gen(function* () {
          const succeeded = yield* success("ContractStageCreate");
          if (succeeded) {
            yield* Ref.update(state, (current) => ({
              ...current,
              pipelines: Array.map(current.pipelines, (candidate) =>
                candidate.id === id
                  ? {
                      ...candidate,
                      stages: Array.append(candidate.stages, {
                        id: `${id}-${name}`,
                        name,
                        type: "started" as const,
                        position,
                      }),
                    }
                  : candidate,
              ),
            }));
          }
          return { releaseStageCreate: { success: succeeded } };
        }),
      ContractPipelineDelete: ({ id }) =>
        Effect.gen(function* () {
          const succeeded = yield* success("ContractPipelineDelete");
          if (succeeded) {
            yield* Ref.update(state, (current) => ({
              ...current,
              pipelines: Array.filter(current.pipelines, (candidate) => candidate.id !== id),
              releases: Array.filter(current.releases, (candidate) => candidate.pipelineId !== id),
            }));
          }
          return { releasePipelineDelete: { success: succeeded } };
        }),
      ContractReleases: ({ pipeline: id }) =>
        Effect.map(Ref.get(state), (current) => ({
          releases: {
            nodes: Array.map(
              Array.filter(current.releases, (candidate) => candidate.pipelineId === id),
              (candidate) => ({ id: candidate.id }),
            ),
          },
        })),
      ContractReleaseDelete: ({ id }) =>
        Effect.as(
          Ref.update(state, (current) => ({
            ...current,
            releases: Array.filter(current.releases, (candidate) => candidate.id !== id),
          })),
          { releaseDelete: { success: true } },
        ),
    });
    return { clients: Layer.merge(client, contract), state };
  });

/** A run's pipelines, made in a fake workspace. */
const fakeRun = (initial: FakeLinearState, teams?: ReadonlyArray<string>) =>
  Effect.map(fakeWorkspace(initial, teams), ({ clients, state }) => ({
    pipelines: LinearPipelines.layer.pipe(Layer.provideMerge(clients)),
    state,
  }));

/** The message a run fails to start with. */
const startupMessage = (initial: FakeLinearState, teams?: ReadonlyArray<string>) =>
  Effect.gen(function* () {
    const { pipelines } = yield* fakeRun(initial, teams);
    const error = yield* Effect.flip(
      Effect.provide(LinearPipelines.use(Effect.succeed), pipelines),
    );
    return error.message;
  });

// The suite the way it runs against the real Linear: the tests share the
// run's pipelines, so each one passes only if the last one's releases are gone.
layer(Layer.unwrap(Effect.map(fakeRun(someoneElses), ({ pipelines }) => pipelines)))(
  "The contract tests' pipelines, over a fake Linear",
  (it) => {
    ledgerContractWith(it, "The Linear ledger", linearPipelinesLedger);
  },
);

describe("LinearPipelines", () => {
  it.effect("makes two pipelines with different names, and leaves only what it didn't make", () =>
    Effect.gen(function* () {
      const { pipelines, state } = yield* fakeRun(someoneElses);
      const names = yield* Effect.gen(function* () {
        yield* Ledger.use((ledger) => ledger.open(release("main"))).pipe(
          Effect.provide(linearPipelinesLedger),
        );
        const current = yield* Ref.get(state);
        expect(current.releases).toEqual(someoneElses.releases);
        return Array.map(Array.drop(current.pipelines, 1), ({ name }) => name);
      }).pipe(Effect.provide(pipelines));
      expect(names).toHaveLength(2);
      expect(names[0]).toMatch(/^Narazu contract tests \S+ [0-9a-f]{8} main$/);
      expect(names[1]).toMatch(/^Narazu contract tests \S+ [0-9a-f]{8} hotfix$/);
      expect(yield* Ref.get(state)).toEqual(someoneElses);
    }),
  );

  it.effect("names each run's pipelines differently", () =>
    Effect.gen(function* () {
      const nameOfRun = Effect.gen(function* () {
        const { pipelines, state } = yield* fakeRun(initialLinearState);
        const { pipelines: made } = yield* Effect.provide(Ref.get(state), pipelines);
        return Option.map(Array.last(made), ({ name }) => name);
      });
      expect(yield* nameOfRun).not.toEqual(yield* nameOfRun);
    }),
  );

  it.effect("moves the pipelines to the trash when the test fails", () =>
    Effect.gen(function* () {
      const { pipelines, state } = yield* fakeRun(someoneElses);
      const exit = yield* Effect.exit(
        Ledger.use((ledger) =>
          Effect.andThen(ledger.open(release("main")), Effect.die("the test failed")),
        ).pipe(Effect.provide(linearPipelinesLedger.pipe(Layer.provide(pipelines)))),
      );
      expect(Exit.isFailure(exit)).toBe(true);
      expect(yield* Ref.get(state)).toEqual(someoneElses);
    }),
  );

  it.effect("moves a pipeline to the trash when its stages can't be made", () =>
    Effect.gen(function* () {
      const initial = { ...someoneElses, refusing: ["ContractStageCreate"] };
      const { pipelines, state } = yield* fakeRun(initial);
      const error = yield* Effect.flip(
        Effect.provide(LinearPipelines.use(Effect.succeed), pipelines),
      );
      expect(error).toMatchObject({ reason: { _tag: "LinearRefused" } });
      expect(yield* Ref.get(state)).toEqual(initial);
    }),
  );

  it.effect("fails when a pipeline can't be moved to the trash", () =>
    Effect.gen(function* () {
      const { pipelines } = yield* fakeRun({
        ...someoneElses,
        refusing: ["ContractPipelineDelete"],
      });
      const exit = yield* Effect.exit(
        Effect.provide(LinearPipelines.use(Effect.succeed), pipelines),
      );
      expect(Exit.isFailure(exit) && Cause.pretty(exit.cause)).toMatch(
        /Linear refused to move the pipeline .* to the trash/,
      );
    }),
  );

  it.effect("says when the key finds no Narazu team", () =>
    Effect.gen(function* () {
      expect(yield* startupMessage(initialLinearState, [])).toMatchInlineSnapshot(
        `"Linear isn't set up for the contract tests: The key finds no team NAR. See "Setting up Linear" in TESTING.md."`,
      );
    }),
  );

  it.effect("says which of the suite's issues the key doesn't find", () =>
    Effect.gen(function* () {
      expect(yield* startupMessage({ ...initialLinearState, issues: [] })).toMatchInlineSnapshot(
        `"Linear isn't set up for the contract tests: The key finds no issue NAR-13. The key finds no issue NAR-14. See "Setting up Linear" in TESTING.md."`,
      );
    }),
  );
});
