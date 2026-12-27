import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import {
  ConfigProvider,
  Console,
  Effect,
  Exit,
  FileSystem,
  Layer,
  Path,
  Random,
  Ref,
  Schema,
} from "effect";
import {
  escapeCommandMessage,
  outputDelimiter,
  reportFailure,
  repository,
  Runner,
  OutputHasDelimiter,
  RunnerError,
  RunnerRecord,
} from "../src/runner.ts";

/** Runs with the live runner, writing outputs to a temporary GITHUB_OUTPUT file, and returns the file's text. */
const withOutputFile = <A, E>(use: Effect.Effect<A, E, Runner>) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = yield* fileSystem.makeTempDirectoryScoped({ prefix: "narazu-runner-" });
    const outputFile = path.join(directory, "output");
    yield* fileSystem.writeFileString(outputFile, "");
    yield* use.pipe(Effect.provide(runnerWith({ GITHUB_OUTPUT: outputFile })));
    return yield* fileSystem.readFileString(outputFile);
  }).pipe(Effect.scoped, Effect.provide(NodeServices.layer));

/** The live runner, with the given environment. */
const runnerWith = (environment: Record<string, string>) =>
  Runner.layer.pipe(
    Layer.provide(NodeServices.layer),
    Layer.provide(ConfigProvider.layer(ConfigProvider.fromEnv({ env: environment }))),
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

  it.effect("adds each output to the file, keeping the earlier ones", () =>
    Effect.gen(function* () {
      const written = yield* withOutputFile(
        Effect.gen(function* () {
          const runner = yield* Runner;
          yield* runner.output("version", "1.2.1");
          yield* runner.output("tag", "v1.2.1");
        }),
      );
      expect(written).toMatch(/^version<<(\S+)\n1\.2\.1\n\1\ntag<<(\S+)\nv1\.2\.1\n\2\n$/);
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
      expect(error).toMatchObject({ reason: { _tag: "OutputHasDelimiter", output: "version" } });
    }),
  );

  it.effect("fails when the output can't be written", () =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      // A folder, which can't be written to as a file.
      const folder = yield* fileSystem.makeTempDirectoryScoped({ prefix: "narazu-runner-" });
      const error = yield* Effect.flip(
        Effect.gen(function* () {
          const runner = yield* Runner;
          return yield* runner.output("version", "1.2.1");
        }).pipe(Effect.provide(runnerWith({ GITHUB_OUTPUT: folder }))),
      );
      expect(error).toMatchObject({ reason: { _tag: "OutputUnwritable", output: "version" } });
    }).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect("prints log lines, and notices and errors as workflow commands", () =>
    Effect.gen(function* () {
      const printed: unknown[] = [];
      const recording: Console.Console = Object.assign(Object.create(console), {
        log: (...parts: readonly unknown[]) => printed.push(...parts),
      });
      yield* withOutputFile(
        Effect.gen(function* () {
          const runner = yield* Runner;
          yield* runner.info("1 commit(s) since v1.0.0:");
          yield* runner.notice("There's no .github/narazu.yaml.\nNarazu uses its defaults.");
          yield* runner.error("100% wrong");
        }),
      ).pipe(Effect.provideService(Console.Console, recording));
      expect(printed).toEqual([
        "1 commit(s) since v1.0.0:",
        "::notice::There's no .github/narazu.yaml.%0ANarazu uses its defaults.",
        "::error::100%25 wrong",
      ]);
    }),
  );

  it.effect("fails when GITHUB_OUTPUT isn't set", () =>
    Effect.gen(function* () {
      const runner = yield* Runner;
      const error = yield* Effect.flip(runner.output("version", "1.2.1"));
      expect(error).toMatchObject({ reason: { _tag: "OutputFileMissing" } });
    }).pipe(Effect.provide(runnerWith({}))),
  );
});

describe("outputDelimiter", () => {
  it.effect.prop("is always 32 hex digits, leading zeros included", [Schema.String], ([seed]) =>
    Effect.gen(function* () {
      expect(yield* outputDelimiter.pipe(Random.withSeed(seed))).toMatch(
        /^ghadelimiter_[0-9a-f]{32}$/,
      );
    }),
  );
});

describe("escapeCommandMessage", () => {
  it("escapes what would end or break a workflow command", () => {
    expect(escapeCommandMessage("100% done\r\nnext")).toBe("100%25 done%0D%0Anext");
  });
});

describe("reportFailure", () => {
  /** Runs `action` through `reportFailure`, and returns how it ended and the errors it reported. */
  const reported = <A, E>(action: Effect.Effect<A, E>) =>
    Effect.gen(function* () {
      const exit = yield* Effect.exit(reportFailure(action));
      return { exit, errors: (yield* Ref.get(yield* RunnerRecord)).errors };
    }).pipe(Effect.provide(Runner.layerTest));

  it.effect("reports an expected error's own message, and still fails", () =>
    Effect.gen(function* () {
      const { exit, errors } = yield* reported(
        new RunnerError({ reason: new OutputHasDelimiter({ output: "version" }) }),
      );
      expect(errors).toMatchInlineSnapshot(`
        [
          "The value of the output version contains its delimiter, so it can't be set.",
        ]
      `);
      expect(Exit.isFailure(exit)).toBe(true);
    }),
  );

  it.effect("reports the whole cause of a defect", () =>
    Effect.gen(function* () {
      const { errors } = yield* reported(Effect.die(new Error("a bug")));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatch(/Error: a bug\n\s+at /);
    }),
  );

  it.effect("reports the whole cause of an error without a message", () =>
    Effect.gen(function* () {
      const { errors } = yield* reported(Effect.fail("not an object"));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toMatch(/not an object/);
    }),
  );

  it.effect("reports nothing when the action succeeds", () =>
    Effect.gen(function* () {
      const { exit, errors } = yield* reported(Effect.succeed("done"));
      expect(errors).toEqual([]);
      expect(exit).toEqual(Exit.succeed("done"));
    }),
  );
});

describe("repository", () => {
  const read = (value: string) =>
    Effect.result(
      Effect.provide(
        repository,
        ConfigProvider.layer(ConfigProvider.fromEnv({ env: { GITHUB_REPOSITORY: value } })),
      ),
    );

  it.effect("is the owner and the name GitHub sets", () =>
    Effect.gen(function* () {
      expect(yield* read("narazu/example")).toMatchObject({
        success: { owner: "narazu", name: "example" },
      });
    }),
  );

  it.effect("says what it must be", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(Effect.fromResult(yield* read("narazu")));
      expect(error.message).toMatchInlineSnapshot(`
        "SchemaError(\`GITHUB_REPOSITORY\` must be \`owner/name\`
          at ["GITHUB_REPOSITORY"])"
      `);
    }),
  );

  it.effect.each(["narazu", "narazu/", "/example", "narazu/example/extra"])(
    "refuses %j, which isn't `owner/name`",
    (value) =>
      Effect.gen(function* () {
        expect(yield* read(value)).toMatchObject({ failure: { _tag: "ConfigError" } });
      }),
  );
});
