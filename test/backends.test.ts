import { describe, expect, it } from "@effect/vitest";
import { Array, ConfigProvider, Effect, Layer, Option } from "effect";
import { Backends, liveBackends, livePublishers } from "../src/backends.ts";
import { DEFAULT_CONFIGURATION, type LedgerConfiguration } from "../src/configuration.ts";
import { IssueTracker } from "../src/issue-tracker.ts";
import { Ledger } from "../src/ledger.ts";
import { Publishers } from "../src/publisher.ts";
import { makeFakeGitHub } from "./helpers/github.ts";
import { sha } from "./helpers/ledger-contract.ts";
import { linearConfiguration, makeFakeLinear } from "./helpers/linear.ts";

const configuration: LedgerConfiguration = {
  ...DEFAULT_CONFIGURATION,
  origins: [
    { name: "main", branch: "main" },
    { name: "hotfix", branch: "hotfix/*" },
  ],
  environments: ["dev", "staging"],
  ledger: "linear",
  issueTracker: Option.some("linear"),
  backends: { linear: Option.some(linearConfiguration), github: Option.none() },
};

/** Runs `use` with the backends the configuration picks, over a fake Linear workspace. */
const withBackends = <A, E>(
  picked: LedgerConfiguration,
  use: Effect.Effect<A, E, Ledger | IssueTracker>,
) =>
  Effect.gen(function* () {
    const { client } = yield* makeFakeLinear();
    return yield* Effect.provide(use, liveBackends(picked, client));
  });

const shippedBy = (message: string) =>
  IssueTracker.use((issueTracker) =>
    issueTracker.shipped({
      commits: [{ sha: sha("a"), author: "Ada", message }],
      pullRequests: [],
    }),
  );

describe("Backends.layer", () => {
  it.effect("gives the backends the configuration picks", () =>
    Effect.gen(function* () {
      const backends = yield* Backends;
      const error = yield* Effect.flip(
        Effect.provide(
          Ledger.use(Effect.succeed),
          backends.layerFor({
            ...configuration,
            backends: { linear: Option.none(), github: Option.none() },
          }),
        ),
      );
      expect(error.message).toMatchInlineSnapshot(
        `"The ledger \`linear\` isn't set up under \`backends\`."`,
      );
      const publishers = yield* Effect.provide(
        Publishers.use(Effect.succeed),
        backends.publishersFor({
          ...configuration,
          backends: { linear: Option.none(), github: Option.none() },
        }),
      );
      expect(publishers).toEqual([]);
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
});

describe("livePublishers", () => {
  const titlesFor = (picked: LedgerConfiguration) =>
    Effect.gen(function* () {
      const github = yield* makeFakeGitHub;
      const publishers = yield* Effect.provide(
        Publishers.use(Effect.succeed),
        livePublishers(picked, github.client),
      );
      return Array.map(publishers, (publisher) => [publisher.name, publisher.title]);
    }).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromEnv({
            env: { INPUT_TOKEN: "ghs_secret", GITHUB_REPOSITORY: "narazu/example" },
          }),
        ),
      ),
    );

  it.effect("has no publishers when the configuration has none", () =>
    Effect.gen(function* () {
      expect(yield* titlesFor(configuration)).toEqual([]);
    }),
  );

  it.effect("has GitHub Releases when it's under `backends`", () =>
    Effect.gen(function* () {
      expect(
        yield* titlesFor({
          ...configuration,
          backends: { ...configuration.backends, github: Option.some({}) },
        }),
      ).toEqual([["github", "GitHub Releases"]]);
    }),
  );
});
