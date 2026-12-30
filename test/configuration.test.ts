import { NodeServices } from "@effect/platform-node";
import { assert, describe, expect, it } from "@effect/vitest";
import {
  Array,
  ConfigProvider,
  Effect,
  FileSystem,
  Layer,
  Option,
  Path,
  Result,
  SemVer,
  String,
} from "effect";
import {
  ConfigurationError,
  DEFAULT_CONFIGURATION,
  ledgerConfiguration,
  loadConfiguration,
  parseConfiguration,
} from "../src/configuration.ts";
import { Runner } from "../src/runner.ts";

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
      environments: [],
      ledger: Option.none(),
      issueTracker: Option.none(),
      backends: { linear: Option.none(), github: Option.none() },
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

  const linearFile = `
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

  it("reads the environments, the ledger and Linear's mapping", () => {
    const configuration = parsed(linearFile);
    expect(configuration.environments).toEqual(["dev", "staging"]);
    expect(configuration.ledger).toEqual(Option.some("linear"));
    expect(configuration.issueTracker).toEqual(Option.some("linear"));
    expect(configuration.backends.linear).toEqual(
      Option.some({
        pipelines: { main: "web", hotfix: "web-hotfixes" },
        stages: { dev: "Dev", staging: "Staging" },
        roadblockedStage: "Roadblocked",
      }),
    );
  });

  it("reads the name of Linear's roadblocked stage", () => {
    const configuration = parsed(`${linearFile}    roadblocked: Blocked\n`);
    expect(Option.map(configuration.backends.linear, (linear) => linear.roadblockedStage)).toEqual(
      Option.some("Blocked"),
    );
  });

  it("reads a backend that isn't the ledger", () => {
    const configuration = parsed(String.replace(linearFile, "ledger: linear\n", ""));
    expect(configuration.ledger).toEqual(Option.none());
    assert.isTrue(Option.isSome(configuration.backends.linear));
  });

  it("reads a ledger with no issue tracker", () => {
    const configuration = parsed(String.replace(linearFile, "issues: linear\n", ""));
    expect(configuration.ledger).toEqual(Option.some("linear"));
    expect(configuration.issueTracker).toEqual(Option.none());
  });

  it("maps nothing in Linear when there are no origins or environments", () => {
    expect(parsed("backends:\n  linear: {}").backends.linear).toEqual(
      Option.some({ pipelines: {}, stages: {}, roadblockedStage: "Roadblocked" }),
    );
  });

  it.each(["backends:\n  github:\n", "backends:\n  github: {}\n"])(
    "makes GitHub Releases a publisher with %j",
    (text) => {
      expect(parsed(text).backends.github).toEqual(Option.some({}));
    },
  );

  it("reports every problem, not just the first", () => {
    expect(problem("origins:\n  main: {}\ntag-prefix: 1").message).toBe(
      Array.join(
        [
          "narazu.yaml: `origins.main.branch` must be a branch name or pattern, such as `main` or `hotfix/*`",
          '`tag-prefix` must be a string, such as `v` or `""`',
        ],
        "\n",
      ),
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
    [
      "environments given as a mapping",
      "environments:\n  staging: {}",
      /`environments` must be a list/,
    ],
    [
      "an environment repeated",
      "environments: [dev, dev]",
      /`environments` must be a list of names without repeats/,
    ],
    [
      "an empty environment name",
      "environments: ['']",
      /`environments.0` must be an environment's name/,
    ],
    [
      "an unknown backend",
      "backends:\n  jira: {}",
      /`backends.jira` isn't a backend Narazu knows. The backends are `linear` and `github`$/,
    ],
    ["an unknown ledger", "ledger: jira", /`ledger` must name a backend under `backends`/],
    [
      "a ledger that isn't configured",
      "ledger: linear",
      /`ledger` names `linear`, which isn't under `backends`/,
    ],
    ["an unknown issue tracker", "issues: jira", /`issues` must name a backend under `backends`/],
    [
      "an issue tracker that isn't configured",
      "issues: linear",
      /`issues` names `linear`, which isn't under `backends`/,
    ],
    [
      "an unknown Linear setting",
      "backends:\n  linear:\n    pipeline: web",
      /`backends.linear.pipeline` isn't a Linear setting/,
    ],
    [
      "an origin with no pipeline",
      String.replace(linearFile, "      hotfix: web-hotfixes\n", ""),
      /`backends.linear.pipelines` has nothing for the origin `hotfix`$/,
    ],
    [
      "a pipeline for an origin that isn't declared",
      String.replace(
        linearFile,
        "      hotfix: web-hotfixes\n",
        "      hotfix: web-hotfixes\n      beta: web-beta\n",
      ),
      /`backends.linear.pipelines.beta` isn't one of the origins declared at the top of the file. They're `main`, `hotfix`.$/,
    ],
    [
      "an empty pipeline",
      String.replace(linearFile, "main: web", "main: ''"),
      /`backends.linear.pipelines.main` must be a Linear release pipeline's slug or ID/,
    ],
    [
      "an environment with no stage mapping",
      String.replace(linearFile, "      staging:\n        stage: Staging\n", ""),
      /`backends.linear.environments` has nothing for the environment `staging`$/,
    ],
    [
      "a stage for an environment when there are none",
      "backends:\n  linear:\n    environments:\n      dev:\n        stage: Dev",
      /`backends.linear.environments.dev` isn't one of the environments declared at the top of the file. There are no environments.$/,
    ],
    [
      "an environment given as a stage name",
      String.replace(linearFile, "dev:\n        stage: Dev", "dev: Dev"),
      /`backends.linear.environments.dev` must be a mapping with a `stage`/,
    ],
    [
      "an environment with no stage",
      String.replace(linearFile, "dev:\n        stage: Dev", "dev: {}"),
      /`backends.linear.environments.dev.stage` must be the name of a stage/,
    ],
    [
      "an unknown environment setting",
      String.replace(
        linearFile,
        "dev:\n        stage: Dev",
        "dev:\n        stage: Dev\n        color: red",
      ),
      /`backends.linear.environments.dev.color` isn't an environment setting/,
    ],
    [
      "an empty roadblocked stage",
      `${linearFile}    roadblocked: ''\n`,
      /`backends.linear.roadblocked` must be the name of a stage/,
    ],
    [
      "an empty stage",
      String.replace(linearFile, "dev:\n        stage: Dev", "dev:\n        stage: ''"),
      /`backends.linear.environments.dev.stage` must be the name of a stage in the origins' pipelines/,
    ],
    [
      "Linear's settings given as a list",
      "backends:\n  linear: [web]\n",
      /`backends.linear` must be a mapping of Linear settings/,
    ],
    [
      "a setting for GitHub Releases, which has none",
      "backends:\n  github:\n    draft: true\n",
      /`backends.github.draft` isn't a GitHub Releases setting: GitHub Releases has none yet$/,
    ],
    [
      "GitHub Releases' settings given as anything but a mapping",
      "backends:\n  github: true\n",
      /`backends.github` must be empty, or `{}`: GitHub Releases has no settings yet$/,
    ],
    [
      "GitHub Releases as the ledger",
      "ledger: github\nbackends:\n  github:\n",
      /`ledger` must name a backend under `backends`, such as `linear`$/,
    ],
    [
      "backends given as a list",
      "backends: [linear]\n",
      /`backends` must be a mapping of backends/,
    ],
  ])("refuses %s", (_, text, message) => {
    const error = problem(text);
    expect(error).toBeInstanceOf(ConfigurationError);
    expect(error.message).toMatch(/^narazu\.yaml: /);
    expect(error.message).toMatch(message);
  });
});

describe("loadConfiguration", () => {
  /**
   * Runs `use` with an empty workspace folder, removed afterwards, and the
   * file system to fill it with.
   */
  const withWorkspace = <A, E>(
    use: (
      workspace: string,
      fileSystem: FileSystem.FileSystem,
      path: Path.Path,
    ) => Effect.Effect<A, E, FileSystem.FileSystem | Path.Path>,
  ) =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const workspace = yield* fileSystem.makeTempDirectoryScoped({
        prefix: "narazu-configuration-",
      });
      return yield* use(workspace, fileSystem, path);
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer));

  it.effect("is none when there's no file", () =>
    withWorkspace((workspace) =>
      Effect.gen(function* () {
        assert.isTrue(Option.isNone(yield* loadConfiguration(workspace, ".github/narazu.yaml")));
      }),
    ),
  );

  it.effect("reads the file relative to the workspace", () =>
    withWorkspace((workspace, fileSystem, path) =>
      Effect.gen(function* () {
        yield* fileSystem.makeDirectory(path.join(workspace, ".github"));
        yield* fileSystem.writeFileString(
          path.join(workspace, ".github/narazu.yaml"),
          "tag-prefix: release-\n",
        );
        const configuration = yield* loadConfiguration(workspace, ".github/narazu.yaml");
        expect(Option.map(configuration, (loaded) => loaded.tagPrefix)).toEqual(
          Option.some("release-"),
        );
      }),
    ),
  );

  it.effect("fails with a ConfigurationError for an invalid file", () =>
    withWorkspace((workspace, fileSystem, path) =>
      Effect.gen(function* () {
        yield* fileSystem.writeFileString(path.join(workspace, "narazu.yaml"), "tag_prefix: v\n");
        const error = yield* Effect.flip(loadConfiguration(workspace, "narazu.yaml"));
        expect(error.message).toMatchInlineSnapshot(
          `"narazu.yaml: \`tag_prefix\` isn't a setting Narazu knows"`,
        );
      }),
    ),
  );

  it.effect("fails with a ConfigurationError when the file can't be read", () =>
    withWorkspace((workspace, fileSystem, path) =>
      Effect.gen(function* () {
        yield* fileSystem.makeDirectory(path.join(workspace, "narazu.yaml"));
        const error = yield* Effect.flip(loadConfiguration(workspace, "narazu.yaml"));
        expect(error._tag).toBe("ConfigurationError");
        expect(error.message).toMatch(/^narazu\.yaml: couldn't be read \(/);
      }),
    ),
  );
});

describe("ledgerConfiguration", () => {
  /** Reads the configuration of an action that needs the ledger, from a workspace with this file, if any. */
  const read = (file: Option.Option<string>) =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const workspace = yield* fileSystem.makeTempDirectoryScoped({ prefix: "narazu-ledger-" });
      if (Option.isSome(file)) {
        yield* fileSystem.makeDirectory(path.join(workspace, ".github"));
        yield* fileSystem.writeFileString(path.join(workspace, ".github/narazu.yaml"), file.value);
      }
      return yield* ledgerConfiguration.pipe(
        Effect.provide(
          Layer.mergeAll(
            Runner.layerTest,
            ConfigProvider.layer(ConfigProvider.fromEnv({ env: { GITHUB_WORKSPACE: workspace } })),
          ),
        ),
      );
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer));

  it.effect("gives the configuration, with the ledger it names", () =>
    Effect.gen(function* () {
      const configuration = yield* read(
        Option.some(
          "ledger: linear\nbackends:\n  linear:\n    pipelines: {}\n    environments: {}\n",
        ),
      );
      expect(configuration.ledger).toBe("linear");
    }),
  );

  it.effect("fails when the configuration names no ledger", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(read(Option.some("tag-prefix: v\n")));
      expect(error.message).toMatchInlineSnapshot(
        `"The configuration names no ledger, which holds the releases this action works on. Set \`ledger\` to one of the \`backends\`."`,
      );
    }),
  );

  it.effect("fails when there's no configuration file", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(read(Option.none()));
      expect(error.message).toMatchInlineSnapshot(
        `"The configuration names no ledger, which holds the releases this action works on. Set \`ledger\` to one of the \`backends\`."`,
      );
    }),
  );
});
