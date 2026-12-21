import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Option } from "effect";
import { Backends, liveBackends } from "../src/backends.ts";
import type { Configuration } from "../src/configuration.ts";
import { DEFAULT_CONFIGURATION } from "../src/configuration.ts";
import { IssueTracker } from "../src/issue-tracker.ts";
import { Ledger } from "../src/ledger.ts";
import { sha } from "./helpers/ledger-contract.ts";
import { linearConfiguration, makeFakeLinear } from "./helpers/linear.ts";

const configuration: Configuration = {
  ...DEFAULT_CONFIGURATION,
  origins: [
    { name: "main", branch: "main" },
    { name: "hotfix", branch: "hotfix/*" },
  ],
  environments: ["dev", "staging"],
  ledger: Option.some("linear"),
  issueTracker: Option.some("linear"),
  backends: { linear: Option.some(linearConfiguration) },
};

/** Runs `use` with the backends the configuration picks, over a fake Linear workspace. */
const withBackends = <A, E>(
  picked: Configuration,
  use: Effect.Effect<A, E, Ledger | IssueTracker>,
) =>
  Effect.gen(function* () {
    const { client } = yield* makeFakeLinear();
    return yield* Effect.provide(use, liveBackends(picked, client));
  });

const shippedBy = (message: string) =>
  IssueTracker.use((issueTracker) =>
    issueTracker.shipped({ commits: [{ sha: sha("a"), message }], pullRequests: [] }),
  );

describe("Backends.layer", () => {
  it.effect("gives the backends the configuration picks", () =>
    Effect.gen(function* () {
      const backends = yield* Backends;
      const error = yield* Effect.flip(
        Effect.provide(
          Ledger.use(Effect.succeed),
          backends.layerFor({ ...configuration, ledger: Option.none() }),
        ),
      );
      expect(error.message).toMatch(/^The configuration names no ledger/);
    }).pipe(
      Effect.provide(
        Layer.merge(
          Backends.layer,
          ConfigProvider.layer(ConfigProvider.fromEnv({ env: { "INPUT_LINEAR-API-KEY": "key" } })),
        ),
      ),
    ),
  );
});

describe("liveBackends", () => {
  it.effect("gives Linear as the ledger and the issue tracker", () =>
    withBackends(
      configuration,
      Effect.gen(function* () {
        expect(yield* Ledger.use((ledger) => ledger.tip("main"))).toEqual(Option.none());
        expect(yield* shippedBy("fix: NAR-12")).toEqual(["NAR-12"]);
      }),
    ),
  );

  it.effect("gives no issue tracker when the configuration names none", () =>
    withBackends(
      { ...configuration, issueTracker: Option.none() },
      Effect.gen(function* () {
        expect(yield* shippedBy("fix: NAR-12")).toEqual([]);
      }),
    ),
  );

  it.effect("fails when the configuration names no ledger", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        withBackends({ ...configuration, ledger: Option.none() }, Ledger.use(Effect.succeed)),
      );
      expect(error.message).toBe(
        "The configuration names no ledger, so there's nowhere to record releases. Set `ledger` to one of the `backends`.",
      );
    }),
  );
});
