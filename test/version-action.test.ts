// Integration tests: `narazu/action/version` against real Git repositories.
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Option, Ref } from "effect";
import { afterEach, beforeEach } from "vitest";
import { version as versionAction } from "../src/actions/version.ts";
import { Git } from "../src/git.ts";
import { Runner, RunnerRecord } from "../src/runner.ts";
import { TestRepository } from "./helpers/repository.ts";

const CONFIGURATION = `
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
`;

let repository: TestRepository;

beforeEach(() => {
  repository = TestRepository.create();
});

afterEach(() => {
  repository.remove();
});

/**
 * Runs the action in a repository, with the environment the runner would set
 * (`INPUT_<NAME>` for each input), and returns its result and what it reported.
 */
const version = (
  options: {
    inputs?: Record<string, string>;
    environment?: Record<string, string>;
    in?: TestRepository;
  } = {},
) => {
  const target = options.in ?? repository;
  const environment = {
    GITHUB_WORKSPACE: target.directory,
    GITHUB_REF: "refs/heads/main",
    ...options.environment,
    ...Object.fromEntries(
      Object.entries(options.inputs ?? {}).map(([name, value]) => [
        `INPUT_${name.toUpperCase()}`,
        value,
      ]),
    ),
  };
  return Effect.gen(function* () {
    const result = yield* versionAction();
    const reported = yield* Ref.get(yield* RunnerRecord);
    return { result, reported };
  }).pipe(
    Effect.provide(
      Layer.mergeAll(Git.layer, Runner.layerTest).pipe(
        Layer.provideMerge(NodeServices.layer),
        Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: environment }))),
      ),
    ),
  );
};

/** The error the action fails with. */
const failure = (options: Parameters<typeof version>[0] = {}) => Effect.flip(version(options));

describe("narazu/action/version", () => {
  it.effect("projects the first release from 0.0.0", () =>
    Effect.gen(function* () {
      repository.commit("chore: set up");
      repository.commit("fix: first fix");
      const { result, reported } = yield* version();
      expect(result).toMatchObject({
        version: "0.0.1",
        bump: "patch",
        baseVersion: Option.some("0.0.0"),
        promoted: false,
      });
      expect(reported.logs[0]).toBe("2 commit(s) since the start of history:");

      repository.commit("feat: first feature");
      expect((yield* version()).result.version).toBe("0.1.0");
    }),
  );

  it.effect("lowers the projection when a commit is reverted", () =>
    Effect.gen(function* () {
      repository.commit("fix: a");
      const feat = repository.commit("feat: b");
      expect((yield* version()).result.version).toBe("0.1.0");

      repository.revert(feat);
      expect((yield* version()).result.version).toBe("0.0.1");
    }),
  );

  it.effect("counts only the commits since the nearest promoted tag", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.2.0");
      repository.commit("fix: b");
      expect((yield* version()).result).toMatchObject({
        version: "1.2.1",
        baseVersion: Option.some("1.2.0"),
      });
    }),
  );

  it.effect("counts from the highest promoted tag, when there are several", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.0.0");
      repository.commit("feat: b");
      repository.tag("v1.1.0");
      repository.commit("fix: c");
      expect((yield* version()).result).toMatchObject({ version: "1.1.1", bump: "patch" });
    }),
  );

  it.effect("logs what each commit bumps, and why", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.0.0");
      const fix = repository.commit("fix: b");
      const untyped = repository.commit("Update the README");
      expect((yield* version()).reported.logs).toEqual([
        "2 commit(s) since v1.0.0:",
        `  ${untyped.slice(0, 7)} none  (no type)`,
        `  ${fix.slice(0, 7)} patch (type fix)`,
        "Projected version: 1.0.1 (patch on 1.0.0).",
      ]);
    }),
  );

  it.effect("makes a revert of a promoted commit a patch", () =>
    Effect.gen(function* () {
      const feat = repository.commit("feat: a");
      repository.tag("v1.2.0");
      repository.revert(feat);
      expect((yield* version()).result.version).toBe("1.2.1");
    }),
  );

  it.effect("reports a promoted commit as promoted", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.2.0");
      const { result, reported } = yield* version();
      expect(result).toMatchObject({
        version: "1.2.0",
        tag: "v1.2.0",
        bump: "none",
        baseVersion: Option.none(),
        promoted: true,
      });
      expect(reported.logs).toEqual(["This commit is already promoted, as 1.2.0."]);
    }),
  );

  it.effect("applies the bump to the highest version promoted from any origin", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.2.0");

      // A hotfix from 1.2.0 is promoted as 1.2.1, and isn't merged back.
      repository.branch("hotfix/login");
      repository.commit("fix: login");
      repository.tag("v1.2.1");

      // main only has fixes since 1.2.0: 1.2.1 is taken, so it projects 1.2.2.
      repository.switch("main");
      repository.commit("fix: c");
      expect((yield* version()).result).toMatchObject({
        version: "1.2.2",
        baseVersion: Option.some("1.2.1"),
        bump: "patch",
      });
    }),
  );

  it.effect("ignores tags in other formats and with suffixes", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.2.0");
      repository.commit("fix: b");
      repository.tag("v9.0.0-beta.1");
      repository.tag("latest");
      repository.tag("release-5.0.0");
      expect((yield* version()).result.version).toBe("1.2.1");
    }),
  );

  it.effect("uses the configured tag prefix", () =>
    Effect.gen(function* () {
      repository.write(".github/narazu.yaml", 'tag-prefix: "release-"\n');
      repository.git("add", ".");
      repository.commit("feat: a");
      repository.tag("v3.0.0");
      repository.tag("release-1.2.0");
      repository.commit("fix: b");
      expect((yield* version()).result).toMatchObject({ version: "1.2.1", tag: "release-1.2.1" });
    }),
  );

  it.effect("starts from the initial version, for repositories adopting Narazu", () =>
    Effect.gen(function* () {
      repository.write(".github/narazu.yaml", "initial-version: 2.3.0\n");
      repository.git("add", ".");
      repository.commit("fix: a");
      expect((yield* version()).result).toMatchObject({
        version: "2.3.1",
        baseVersion: Option.some("2.3.0"),
      });
    }),
  );

  it.effect("uses the configured bump rules", () =>
    Effect.gen(function* () {
      repository.write(".github/narazu.yaml", "bump-rules:\n  build: minor\n");
      repository.git("add", ".");
      repository.commit("build: bump yaml");
      expect((yield* version()).result.version).toBe("0.1.0");
    }),
  );

  it.effect(
    "streams a long history",
    () =>
      Effect.gen(function* () {
        repository.commit("chore: set up");
        repository.tag("v1.0.0");
        // Enough to cross many chunks of `git log` output, with a revert near each end.
        const messages = Array.from({ length: 5000 }, (_, index) =>
          index % 2 === 0 ? `chore: change ${index}\n\nWith a body.` : `fix: change ${index}`,
        );
        repository.importCommits(messages);
        const feat = repository.commit("feat: late feature");
        repository.revert(feat);
        expect((yield* version()).result).toMatchObject({ version: "1.0.1", bump: "patch" });
      }),
    60_000,
  );

  describe("origins", () => {
    beforeEach(() => {
      repository.write(".github/narazu.yaml", CONFIGURATION);
      repository.git("add", ".");
      repository.commit("chore: configure Narazu");
    });

    it.effect("finds the origin from the branch", () =>
      Effect.gen(function* () {
        const { result, reported } = yield* version({
          environment: { GITHUB_REF: "refs/heads/hotfix/login" },
        });
        expect(result.origin).toEqual(Option.some("hotfix"));
        expect(reported.outputs["origin"]).toBe("hotfix");
        expect(reported.notices).toEqual([]);
      }),
    );

    it.effect("finds the origin from a pull request's head branch", () =>
      Effect.gen(function* () {
        const { result } = yield* version({
          environment: { GITHUB_REF: "refs/pull/3/merge", GITHUB_HEAD_REF: "hotfix/login" },
        });
        expect(result.origin).toEqual(Option.some("hotfix"));
      }),
    );

    it.effect("takes the origin from the input", () =>
      Effect.gen(function* () {
        expect((yield* version({ inputs: { origin: " hotfix " } })).result.origin).toEqual(
          Option.some("hotfix"),
        );
      }),
    );

    it.effect("refuses an input naming no origin", () =>
      Effect.gen(function* () {
        const error = yield* failure({ inputs: { origin: "release" } });
        expect(error._tag).toBe("OriginError");
        expect(error.message).toMatch(/There's no origin called `release`/);
      }),
    );

    it.effect("has no origin when the run isn't on a branch, and says so", () =>
      Effect.gen(function* () {
        const { result, reported } = yield* version({
          environment: { GITHUB_REF: "refs/tags/v1.0.0" },
        });
        expect(result).toMatchObject({ origin: Option.none(), version: "0.0.1" });
        expect(reported.notices).toEqual([
          "This run isn't on a branch, so it has no origin. The projected version doesn't depend on it.",
        ]);
      }),
    );

    it.effect("still projects a version for a branch that matches no origin", () =>
      Effect.gen(function* () {
        const { result, reported } = yield* version({
          environment: { GITHUB_REF: "refs/heads/feature/x" },
        });
        expect(result).toMatchObject({ origin: Option.none(), version: "0.0.1" });
        expect(reported.notices.join()).toMatch(/matches no origin/);
      }),
    );
  });

  it.effect("works without a configuration file, and says so", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      const { result, reported } = yield* version();
      expect(result.version).toBe("0.1.0");
      expect(reported.notices.join()).toMatch(/There's no \.github\/narazu\.yaml/);
    }),
  );

  it.effect("reads the configuration file from the `config` input", () =>
    Effect.gen(function* () {
      repository.write("narazu.yaml", 'tag-prefix: ""\n');
      repository.git("add", ".");
      repository.commit("feat: a");
      expect((yield* version({ inputs: { config: "narazu.yaml" } })).result.tag).toBe("0.1.0");
    }),
  );

  it.effect("fails on an invalid configuration file", () =>
    Effect.gen(function* () {
      repository.write(".github/narazu.yaml", "tag_prefix: v\n");
      repository.git("add", ".");
      repository.commit("feat: a");
      const error = yield* failure();
      expect(error._tag).toBe("ConfigurationError");
      expect(error.message).toMatch(/`tag_prefix` isn't a setting Narazu knows/);
    }),
  );

  it.effect("refuses a shallow clone, and says how to fix it", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.commit("fix: b");
      const clone = repository.shallowClone();
      const error = yield* failure({ in: clone }).pipe(
        Effect.ensuring(Effect.sync(() => clone.remove())),
      );
      expect(error._tag).toBe("ShallowCloneError");
      expect(error.message).toMatch(/fetch-depth: 0/);
    }),
  );

  it.effect("fails with a GitError outside a repository", () =>
    Effect.gen(function* () {
      const error = yield* failure({
        environment: { GITHUB_WORKSPACE: `${repository.directory}/missing` },
      });
      expect(error._tag).toBe("GitError");
    }),
  );

  it.effect("sets every output", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.0.0");
      repository.commit("fix: b");
      const { reported } = yield* version();
      expect(reported.outputs).toEqual({
        version: "1.0.1",
        tag: "v1.0.1",
        bump: "patch",
        "base-version": "1.0.0",
        origin: "",
        promoted: "false",
      });
    }),
  );
});
