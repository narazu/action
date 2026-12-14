import { NodeServices } from "@effect/platform-node";
import { assert, describe, expect, it } from "@effect/vitest";
import { Effect, Option, Result, SemVer } from "effect";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  ConfigurationError,
  DEFAULT_CONFIGURATION,
  loadConfiguration,
  parseConfiguration,
} from "../src/configuration.ts";

const parse = (text: string) => parseConfiguration(text, "narazu.yaml");
const parsed = (text: string) => Result.getOrThrow(parse(text));
const problem = (text: string) => {
  const result = parse(text);
  assert.isTrue(Result.isFailure(result), "expected the configuration to be refused");
  return Result.isFailure(result) ? result.failure : new ConfigurationError({ message: "" });
};

describe("parseConfiguration", () => {
  it("reads a full configuration", () => {
    const configuration = parsed(`
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
bump-rules:
  build: patch
  feat: none
  perf: minor
  refactor: major
tag-prefix: release-
initial-version: 1.4.0
`);
    expect({
      ...configuration,
      initialVersion: Option.map(configuration.initialVersion, SemVer.format),
    }).toEqual({
      origins: [
        { name: "main", branch: "main" },
        { name: "hotfix", branch: "hotfix/*" },
      ],
      bumpRules: { fix: "patch", feat: "none", build: "patch", perf: "minor", refactor: "major" },
      tagPrefix: "release-",
      initialVersion: Option.some("1.4.0"),
    });
  });

  it("uses the defaults for an empty file", () => {
    expect(parsed("")).toEqual(DEFAULT_CONFIGURATION);
  });

  it("uses the defaults for a file with only comments", () => {
    expect(parsed("# Narazu's defaults are fine for now.\n")).toEqual(DEFAULT_CONFIGURATION);
  });

  it("treats an empty setting as absent", () => {
    expect(parsed("origins:\nbump-rules:")).toEqual(DEFAULT_CONFIGURATION);
  });

  it("treats an empty setting next to a set one as absent", () => {
    expect(parsed("origins:\ntag-prefix: release-")).toEqual({
      ...DEFAULT_CONFIGURATION,
      tagPrefix: "release-",
    });
  });

  it("allows an empty tag prefix", () => {
    expect(parsed('tag-prefix: ""').tagPrefix).toBe("");
  });

  it("accepts the settings later actions will read", () => {
    assert.isTrue(Result.isSuccess(parse("environments:\n  staging: {}\nbackends:\n  linear: {}")));
  });

  it("reports every problem, not just the first", () => {
    expect(problem("origins:\n  main: {}\ntag-prefix: 1").message).toBe(
      [
        "narazu.yaml: `origins.main.branch` must be a branch name or pattern, such as `main` or `hotfix/*`",
        '`tag-prefix` must be a string, such as `v` or `""`',
      ].join("\n"),
    );
  });

  it.each<[string, string, RegExp]>([
    ["invalid YAML", "origins: [", /^narazu\.yaml: isn't valid YAML: /],
    ["a list at the top", "- main", /^narazu\.yaml: must be a mapping of settings$/],
    ["a single value", "main", /^narazu\.yaml: must be a mapping of settings$/],
    ["an unknown setting", "tag_prefix: v", /`tag_prefix` isn't a setting Narazu knows/],
    [
      "an origin with no branch",
      "origins:\n  main: {}",
      /`origins.main.branch` must be a branch name/,
    ],
    [
      "an empty branch",
      "origins:\n  main:\n    branch: ''",
      /`origins.main.branch` must be a branch name/,
    ],
    ["an origin given as a string", "origins:\n  main: main", /`origins.main` must be a mapping/],
    [
      "an unknown origin setting",
      "origins:\n  main:\n    branch: main\n    pattern: x",
      /`origins.main.pattern` isn't an origin setting/,
    ],
    ["an unknown bump", "bump-rules:\n  build: tiny", /`bump-rules.build` must be one of/],
    [
      "a type that isn't one",
      "bump-rules:\n  'BREAKING CHANGE': major",
      /`bump-rules.BREAKING CHANGE` isn't a Conventional Commits type/,
    ],
    ["a non-string tag prefix", "tag-prefix: 1", /`tag-prefix` must be a string/],
    [
      "an initial version YAML reads as a number",
      "initial-version: 1.4",
      /`initial-version` must be a version/,
    ],
    [
      "an initial version with a prefix",
      "initial-version: v1.4.0",
      /`initial-version` must be a version/,
    ],
    [
      "an initial version with a suffix",
      "initial-version: 1.4.0-beta.1",
      /`initial-version` must be a version/,
    ],
  ])("refuses %s", (_, text, message) => {
    const error = problem(text);
    expect(error).toBeInstanceOf(ConfigurationError);
    expect(error.message).toMatch(/^narazu\.yaml: /);
    expect(error.message).toMatch(message);
  });
});

describe("loadConfiguration", () => {
  const withWorkspace = <A, E, R>(use: (workspace: string) => Effect.Effect<A, E, R>) =>
    Effect.acquireUseRelease(
      Effect.sync(() => mkdtempSync(join(tmpdir(), "narazu-configuration-"))),
      use,
      (workspace) => Effect.sync(() => rmSync(workspace, { recursive: true, force: true })),
    );

  it.effect("is none when there's no file", () =>
    withWorkspace((workspace) =>
      Effect.gen(function* () {
        assert.isTrue(Option.isNone(yield* loadConfiguration(workspace, ".github/narazu.yaml")));
      }),
    ).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect("reads the file relative to the workspace", () =>
    withWorkspace((workspace) =>
      Effect.gen(function* () {
        mkdirSync(join(workspace, ".github"));
        writeFileSync(join(workspace, ".github/narazu.yaml"), "tag-prefix: release-\n");
        const configuration = yield* loadConfiguration(workspace, ".github/narazu.yaml");
        expect(Option.map(configuration, (loaded) => loaded.tagPrefix)).toEqual(
          Option.some("release-"),
        );
      }),
    ).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect("fails with a ConfigurationError for an invalid file", () =>
    withWorkspace((workspace) =>
      Effect.gen(function* () {
        writeFileSync(join(workspace, "narazu.yaml"), "tag_prefix: v\n");
        const error = yield* Effect.flip(loadConfiguration(workspace, "narazu.yaml"));
        expect(error.message).toMatch(/^narazu\.yaml: `tag_prefix` isn't a setting/);
      }),
    ).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect("fails with a ConfigurationError when the file can't be read", () =>
    withWorkspace((workspace) =>
      Effect.gen(function* () {
        mkdirSync(join(workspace, "narazu.yaml"));
        const error = yield* Effect.flip(loadConfiguration(workspace, "narazu.yaml"));
        expect(error._tag).toBe("ConfigurationError");
        expect(error.message).toMatch(/^narazu\.yaml: couldn't be read \(/);
      }),
    ).pipe(Effect.provide(NodeServices.layer)),
  );
});
