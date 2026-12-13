import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Random } from "effect";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { escapeCommandMessage, outputDelimiter, Runner } from "../src/runner.ts";

/** Runs with the live runner, writing outputs to a temporary GITHUB_OUTPUT file, and returns the file's text. */
const withOutputFile = <A, E>(use: Effect.Effect<A, E, Runner>) =>
  Effect.acquireUseRelease(
    Effect.sync(() => mkdtempSync(join(tmpdir(), "narazu-runner-"))),
    (directory) => {
      const outputFile = join(directory, "output");
      writeFileSync(outputFile, "");
      const live = Runner.layer.pipe(
        Layer.provide(NodeServices.layer),
        Layer.provide(
          ConfigProvider.layer(ConfigProvider.fromEnv({ env: { GITHUB_OUTPUT: outputFile } })),
        ),
      );
      return use.pipe(
        Effect.provide(live),
        Effect.map(() => readFileSync(outputFile, "utf8")),
      );
    },
    (directory) => Effect.sync(() => rmSync(directory, { recursive: true, force: true })),
  );

// Each run with this seed draws the same delimiters, in the same order.
const SEED = "narazu";

describe("Runner.layer", () => {
  it.effect("writes outputs in the multiline form, with a random delimiter", () =>
    Effect.gen(function* () {
      const delimiter = yield* outputDelimiter.pipe(Random.withSeed(SEED));
      expect(delimiter).toMatch(/^ghadelimiter_[0-9a-f]{32}$/);

      const written = yield* withOutputFile(
        Effect.gen(function* () {
          const runner = yield* Runner;
          yield* runner.output("version", "1.2.1");
        }),
      ).pipe(Random.withSeed(SEED));
      expect(written).toBe(`version<<${delimiter}\n1.2.1\n${delimiter}\n`);
    }),
  );

  it.effect("keeps a value with newlines whole", () =>
    Effect.gen(function* () {
      const delimiter = yield* outputDelimiter.pipe(Random.withSeed(SEED));
      const written = yield* withOutputFile(
        Effect.gen(function* () {
          const runner = yield* Runner;
          yield* runner.output("notes", "one\ntwo");
        }),
      ).pipe(Random.withSeed(SEED));
      expect(written).toBe(`notes<<${delimiter}\none\ntwo\n${delimiter}\n`);
    }),
  );

  it.effect("refuses a value that contains the delimiter", () =>
    Effect.gen(function* () {
      const delimiter = yield* outputDelimiter.pipe(Random.withSeed(SEED));
      const error = yield* withOutputFile(
        Effect.gen(function* () {
          const runner = yield* Runner;
          yield* runner.output("version", `x\n${delimiter}\ny`);
        }),
      ).pipe(Random.withSeed(SEED), Effect.flip);
      expect(error.message).toMatch(/contains its delimiter/);
    }),
  );

  it.effect("fails when GITHUB_OUTPUT isn't set", () =>
    Effect.gen(function* () {
      const runner = yield* Runner;
      const error = yield* Effect.flip(runner.output("version", "1.2.1"));
      expect(error.message).toMatch(/GITHUB_OUTPUT isn't set/);
    }).pipe(
      Effect.provide(
        Runner.layer.pipe(
          Layer.provide(NodeServices.layer),
          Layer.provide(ConfigProvider.layer(ConfigProvider.fromEnv({ env: {} }))),
        ),
      ),
    ),
  );
});

describe("escapeCommandMessage", () => {
  it("escapes what would end or break a workflow command", () => {
    expect(escapeCommandMessage("100% done\r\nnext")).toBe("100%25 done%0D%0Anext");
  });
});
