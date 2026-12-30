import { describe, expect, it, layer } from "@effect/vitest";
import { Array, Cause, Effect, Exit, Layer, Option, Ref } from "effect";
import { Ledger } from "../src/ledger.ts";
import {
  type FakeLinearState,
  type FakePipeline,
  type FakeRelease,
  initialLinearState,
  makeFakeLinear,
  pipeline,
} from "./helpers/linear.ts";
import { ledgerContractWith, release } from "./helpers/ledger-contract.ts";
import {
  CONTRACT_PIPELINES,
  ContractLinearClient,
  LinearPipelines,
  linearPipelinesLedger,
} from "./helpers/linear-pipelines.ts";

const { main, hotfix } = CONTRACT_PIPELINES;

/** A release that something else left in a pipeline. */
const releaseIn = (slug: string): FakeRelease => ({
  id: `release-in-${slug}`,
  pipelineId: `pipeline-${slug}`,
  name: "1.3.0",
  version: "1.3.0",
  commitSha: null,
  stageId: `${slug}-staging`,
  documents: [],
  links: [],
  issues: [],
});

/** The tests' pipelines, and one that isn't theirs, with a release that must be left alone. */
const workspace: FakeLinearState = {
  ...initialLinearState,
  pipelines: [
    pipeline("web"),
    pipeline(main.slug, { name: main.name }),
    pipeline(hotfix.slug, { name: hotfix.name }),
  ],
  releases: [releaseIn("web")],
};

/** The same, after a run that was killed. */
const withLeftovers: FakeLinearState = {
  ...workspace,
  releases: [releaseIn(main.slug), releaseIn("web"), releaseIn(hotfix.slug)],
};

/** The tests' pipelines in a fake workspace where pipelines belong to `teams`, and its state. */
const fakeRun = (initial: FakeLinearState, teams: ReadonlyArray<string> = ["NAR"]) =>
  Effect.gen(function* () {
    const { client, state } = yield* makeFakeLinear(initial);
    const contract = ContractLinearClient.layerTest({
      ContractPipeline: ({ slug }) =>
        Effect.map(Ref.get(state), (current) => {
          const found: FakePipeline = Option.getOrThrow(
            Array.findFirst(current.pipelines, (candidate) => candidate.slug === slug),
          );
          return {
            releasePipeline: {
              id: found.id,
              name: found.name,
              teams: { nodes: Array.map(teams, (key) => ({ key })) },
            },
          };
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
        Effect.gen(function* () {
          const { refusing } = yield* Ref.get(state);
          const success = !Array.contains(refusing, "ContractReleaseDelete");
          if (success) {
            yield* Ref.update(state, (current) => ({
              ...current,
              releases: Array.filter(current.releases, (candidate) => candidate.id !== id),
            }));
          }
          return { releaseDelete: { success } };
        }),
    });
    return {
      pipelines: LinearPipelines.layer.pipe(Layer.provideMerge(Layer.merge(client, contract))),
      state,
    };
  });

/** Runs `body` as a test of the suite does, and gives how it ended and the workspace after it. */
const runTest = <A, E>(
  initial: FakeLinearState,
  body: (ledger: Ledger["Service"], state: Ref.Ref<FakeLinearState>) => Effect.Effect<A, E>,
) =>
  Effect.gen(function* () {
    const { pipelines, state } = yield* fakeRun(initial);
    const exit = yield* Effect.exit(
      Ledger.use((ledger) => body(ledger, state)).pipe(
        Effect.provide(linearPipelinesLedger.pipe(Layer.provide(pipelines))),
      ),
    );
    return { exit, after: yield* Ref.get(state) };
  });

/** The message the tests fail to start with, and whether they left the workspace alone. */
const startupMessage = (initial: FakeLinearState, teams?: ReadonlyArray<string>) =>
  Effect.gen(function* () {
    const { pipelines, state } = yield* fakeRun(initial, teams);
    const error = yield* Effect.flip(
      Effect.provide(LinearPipelines.use(Effect.succeed), pipelines),
    );
    expect(yield* Ref.get(state)).toEqual(initial);
    return error.message;
  });

// The suite the way it runs against the real Linear: the tests share the two
// pipelines, so each one passes only if the last one's releases are gone.
layer(Layer.unwrap(Effect.map(fakeRun(withLeftovers), ({ pipelines }) => pipelines)))(
  "The contract tests' pipelines, over a fake Linear",
  (it) => {
    ledgerContractWith(it, "The Linear ledger", linearPipelinesLedger);
  },
);

describe("The contract tests' pipelines", () => {
  it.effect("are emptied before a test, and no other pipeline is", () =>
    Effect.gen(function* () {
      const { exit } = yield* runTest(withLeftovers, (_ledger, state) => Ref.get(state));
      expect(exit).toEqual(Exit.succeed(workspace));
    }),
  );

  it.effect("are emptied after a test", () =>
    Effect.gen(function* () {
      const { exit, after } = yield* runTest(workspace, (ledger) => ledger.open(release("main")));
      expect(Exit.isSuccess(exit)).toBe(true);
      expect(after).toEqual(workspace);
    }),
  );

  it.effect("are emptied after a test that fails", () =>
    Effect.gen(function* () {
      const { exit, after } = yield* runTest(workspace, (ledger) =>
        Effect.andThen(ledger.open(release("hotfix")), Effect.die("the test failed")),
      );
      expect(Exit.isFailure(exit)).toBe(true);
      expect(after).toEqual(workspace);
    }),
  );

  it.effect("fail the test when they can't be emptied", () =>
    Effect.gen(function* () {
      const { exit } = yield* runTest(
        { ...workspace, refusing: ["ContractReleaseDelete"] },
        (ledger) => ledger.open(release("main")),
      );
      expect(Exit.isFailure(exit) && Cause.pretty(exit.cause)).toMatch(
        /Linear refused to move the release [0-9a-f-]{36} to the trash/,
      );
    }),
  );

  it.effect("are refused with another name, and left alone", () =>
    Effect.gen(function* () {
      expect(
        yield* startupMessage({
          ...withLeftovers,
          pipelines: [pipeline(main.slug, { name: "Live" }), pipeline(hotfix.slug)],
        }),
      ).toMatchInlineSnapshot(
        `"Linear isn't set up for the contract tests: The pipeline narazu-contract-tests-main must be called "Narazu contract tests main" and belong only to the team NAR, since the tests empty it. See "Setting up Linear" in TESTING.md."`,
      );
    }),
  );

  it.effect.each([
    ["another team", ["WEB"]],
    ["a second team", ["NAR", "WEB"]],
    ["no team", []],
  ] as const)("are refused in %s, and left alone", ([, teams]) =>
    Effect.gen(function* () {
      expect(yield* startupMessage(withLeftovers, teams)).toMatch(/belong only to the team NAR/);
    }),
  );

  it.effect("aren't used when the key doesn't find the suite's issues", () =>
    Effect.gen(function* () {
      expect(yield* startupMessage({ ...withLeftovers, issues: [] })).toMatchInlineSnapshot(
        `"Linear isn't set up for the contract tests: The key finds no issue NAR-13. The key finds no issue NAR-14. See "Setting up Linear" in TESTING.md."`,
      );
    }),
  );
});
