// Integration tests: `narazu/action/version` against real Git repositories.
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { Array, ConfigProvider, Effect, Layer, Option, Record, Ref, String } from "effect";
import { version as versionAction } from "../src/actions/version.ts";
import { Git } from "../src/git.ts";
import { Runner, RunnerRecord } from "../src/runner.ts";
import { makeTestRepository, type TestRepository } from "./helpers/repository.ts";

const CONFIGURATION = `
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
`;

/**
 * Runs the action in a repository, with the environment the runner would set
 * (`INPUT_<NAME>` for each input), and returns its result and what it reported.
 */
const version = (
  repository: TestRepository,
  options: {
    inputs?: Record<string, string>;
    environment?: Record<string, string>;
  } = {},
) => {
  const environment = {
    GITHUB_WORKSPACE: repository.directory,
    GITHUB_REF: "refs/heads/main",
    ...options.environment,
    ...Record.mapKeys(options.inputs ?? {}, (name) => `INPUT_${String.toUpperCase(name)}`),
  };
  return Effect.gen(function* () {
    const result = yield* versionAction;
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
const failure = (...parameters: Parameters<typeof version>) => Effect.flip(version(...parameters));

describe("narazu/action/version", () => {
  it.effect("projects the first release from 0.0.0", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("chore: set up");
      yield* repository.commit("fix: first fix");
      const { result, reported } = yield* version(repository);
      expect(result).toMatchObject({
        version: "0.0.1",
        bump: "patch",
        baseVersion: Option.some("0.0.0"),
        promoted: false,
      });
      expect(reported.logs[0]).toMatchInlineSnapshot(`"2 commit(s) since the start of history:"`);

      yield* repository.commit("feat: first feature");
      expect((yield* version(repository)).result.version).toBe("0.1.0");
    }),
  );

  it.effect("lists the newest 100 commits, and counts the rest", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* Effect.forEach(Array.range(1, 100), (number) => repository.commit(`fix: ${number}`));
      expect((yield* version(repository)).reported.logs.length).toBe(102);

      yield* repository.commit("fix: 101");
      yield* repository.commit("fix: 102");
      const { reported } = yield* version(repository);
      expect(reported.logs[0]).toBe("102 commit(s) since the start of history:");
      expect(reported.logs[101]).toBe("  and 2 more");
      expect(reported.logs.length).toBe(103);
    }),
  );

  it.effect("lowers the projection when a commit is reverted", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("fix: a");
      const feat = yield* repository.commit("feat: b");
      expect((yield* version(repository)).result.version).toBe("0.1.0");

      yield* repository.revert(feat);
      expect((yield* version(repository)).result.version).toBe("0.0.1");
    }),
  );

  it.effect("counts only the commits since the nearest promoted tag", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.2.0");
      yield* repository.commit("fix: b");
      expect((yield* version(repository)).result).toMatchObject({
        version: "1.2.1",
        baseVersion: Option.some("1.2.0"),
      });
    }),
  );

  it.effect("counts from the highest promoted tag, when there are several", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.0.0");
      yield* repository.commit("feat: b");
      yield* repository.tag("v1.1.0");
      yield* repository.commit("fix: c");
      expect((yield* version(repository)).result).toMatchObject({
        version: "1.1.1",
        bump: "patch",
      });
    }),
  );

  it.effect("logs what each commit bumps, and why", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.0.0");
      const fix = yield* repository.commit("fix: b");
      const untyped = yield* repository.commit("Update the README");
      expect((yield* version(repository)).reported.logs).toEqual([
        "2 commit(s) since v1.0.0:",
        `  ${String.slice(untyped, 0, 7)} none  (no type)`,
        `  ${String.slice(fix, 0, 7)} patch (type fix)`,
        "Projected version: 1.0.1 (patch on 1.0.0).",
      ]);
    }),
  );

  it.effect("makes a revert of a promoted commit a patch", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const feat = yield* repository.commit("feat: a");
      yield* repository.tag("v1.2.0");
      yield* repository.revert(feat);
      expect((yield* version(repository)).result.version).toBe("1.2.1");
    }),
  );

  it.effect("reports a promoted commit as promoted", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.2.0");
      const { result, reported } = yield* version(repository);
      expect(result).toMatchObject({
        version: "1.2.0",
        tag: "v1.2.0",
        bump: "none",
        baseVersion: Option.none(),
        promoted: true,
      });
      expect(reported.logs).toMatchInlineSnapshot(`
        [
          "This commit is already promoted, as 1.2.0.",
        ]
      `);
    }),
  );

  it.effect("reports the highest of several promoted tags on the commit", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      // Git lists them as text, so the highest comes in the middle.
      for (const tag of ["v0.9.0", "v1.10.0", "v1.2.0"]) yield* repository.tag(tag);
      const { result } = yield* version(repository);
      expect(result).toMatchObject({ version: "1.10.0", tag: "v1.10.0", promoted: true });
    }),
  );

  it.effect("applies the bump to the highest version promoted from any origin", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.2.0");

      // A hotfix from 1.2.0 is promoted as 1.2.1, and isn't merged back.
      yield* repository.branch("hotfix/login");
      yield* repository.commit("fix: login");
      yield* repository.tag("v1.2.1");

      // main only has fixes since 1.2.0: 1.2.1 is taken, so it projects 1.2.2.
      yield* repository.switch("main");
      yield* repository.commit("fix: c");
      expect((yield* version(repository)).result).toMatchObject({
        version: "1.2.2",
        baseVersion: Option.some("1.2.1"),
        bump: "patch",
      });
    }),
  );

  it.effect("ignores tags in other formats and with suffixes", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.2.0");
      yield* repository.commit("fix: b");
      yield* repository.tag("v9.0.0-beta.1");
      yield* repository.tag("latest");
      yield* repository.tag("release-5.0.0");
      expect((yield* version(repository)).result.version).toBe("1.2.1");
    }),
  );

  it.effect("uses the configured tag prefix", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write(".github/narazu.yaml", 'tag-prefix: "release-"\n');
      yield* repository.git("add", ".");
      yield* repository.commit("feat: a");
      yield* repository.tag("v3.0.0");
      yield* repository.tag("release-1.2.0");
      yield* repository.commit("fix: b");
      expect((yield* version(repository)).result).toMatchObject({
        version: "1.2.1",
        tag: "release-1.2.1",
      });
    }),
  );

  it.effect("starts from the initial version, for repositories adopting Narazu", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write(".github/narazu.yaml", "initial-version: 2.3.0\n");
      yield* repository.git("add", ".");
      yield* repository.commit("fix: a");
      expect((yield* version(repository)).result).toMatchObject({
        version: "2.3.1",
        baseVersion: Option.some("2.3.0"),
      });
    }),
  );

  it.effect("uses the configured bump rules", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write(".github/narazu.yaml", "bump-rules:\n  build: minor\n");
      yield* repository.git("add", ".");
      yield* repository.commit("build: bump yaml");
      expect((yield* version(repository)).result.version).toBe("0.1.0");
    }),
  );

  it.effect(
    "streams a long history",
    () =>
      Effect.gen(function* () {
        const repository = yield* makeTestRepository;
        yield* repository.commit("chore: set up");
        yield* repository.tag("v1.0.0");
        // Enough to cross many chunks of `git log` output, with a revert near each end.
        const messages = Array.makeBy(5000, (index) =>
          index % 2 === 0 ? `chore: change ${index}\n\nWith a body.` : `fix: change ${index}`,
        );
        yield* repository.importCommits(messages);
        const feat = yield* repository.commit("feat: late feature");
        yield* repository.revert(feat);
        expect((yield* version(repository)).result).toMatchObject({
          version: "1.0.1",
          bump: "patch",
        });
      }),
    60_000,
  );

  describe("origins", () => {
    /** A repository with origins configured. */
    const configuredRepository = Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write(".github/narazu.yaml", CONFIGURATION);
      yield* repository.git("add", ".");
      yield* repository.commit("chore: configure Narazu");
      return repository;
    });

    it.effect("finds the origin from the branch", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        const { result, reported } = yield* version(repository, {
          environment: { GITHUB_REF: "refs/heads/hotfix/login" },
        });
        expect(result.origin).toEqual(Option.some("hotfix"));
        expect(reported.outputs["origin"]).toBe("hotfix");
        expect(reported.notices).toEqual([]);
      }),
    );

    it.effect("finds the origin from the branch when the `origin` input is empty", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        // The runner passes an input that isn't given as "".
        const { result } = yield* version(repository, {
          inputs: { origin: "" },
          environment: { GITHUB_REF: "refs/heads/hotfix/login" },
        });
        expect(result.origin).toEqual(Option.some("hotfix"));
      }),
    );

    it.effect("finds the origin from a pull request's head branch", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        const { result } = yield* version(repository, {
          environment: { GITHUB_REF: "refs/pull/3/merge", GITHUB_HEAD_REF: "hotfix/login" },
        });
        expect(result.origin).toEqual(Option.some("hotfix"));
      }),
    );

    it.effect("takes the origin from the input", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        expect(
          (yield* version(repository, { inputs: { origin: " hotfix " } })).result.origin,
        ).toEqual(Option.some("hotfix"));
      }),
    );

    it.effect("refuses an input naming no origin", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        const error = yield* failure(repository, { inputs: { origin: "release" } });
        expect(error).toMatchObject({
          _tag: "OriginError",
          reason: { _tag: "UnknownOrigin", origin: "release" },
        });
      }),
    );

    it.effect("has no origin when the run isn't on a branch, and says so", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        const { result, reported } = yield* version(repository, {
          environment: { GITHUB_REF: "refs/tags/v1.0.0" },
        });
        expect(result).toMatchObject({ origin: Option.none(), version: "0.0.1" });
        expect(reported.notices).toMatchInlineSnapshot(`
          [
            "This run isn't on a branch, so it has no origin. The projected version doesn't depend on it.",
          ]
        `);
      }),
    );

    it.effect("still projects a version for a branch that matches no origin", () =>
      Effect.gen(function* () {
        const repository = yield* configuredRepository;
        const { result, reported } = yield* version(repository, {
          environment: { GITHUB_REF: "refs/heads/feature/x" },
        });
        expect(result).toMatchObject({ origin: Option.none(), version: "0.0.1" });
        expect(reported.notices).toMatchInlineSnapshot(`
          [
            "The branch \`feature/x\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.",
          ]
        `);
      }),
    );
  });

  it.effect("works without a configuration file, and says so", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      const { result, reported } = yield* version(repository);
      expect(result.version).toBe("0.1.0");
      expect(reported.notices).toMatchInlineSnapshot(`
        [
          "There's no .github/narazu.yaml, so Narazu uses its defaults: no origins, tag prefix \`v\`, and the default bump rules.",
          "The branch \`main\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.",
        ]
      `);
    }),
  );

  it.effect("reads .github/narazu.yaml when the `config` input is empty", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write(".github/narazu.yaml", 'tag-prefix: ""\n');
      yield* repository.git("add", ".");
      yield* repository.commit("feat: a");
      // The runner passes an input that isn't given as "".
      const { result } = yield* version(repository, { inputs: { config: "" } });
      expect(result.tag).toBe("0.1.0");
    }),
  );

  it.effect("refuses an input of only spaces", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      for (const name of ["config", "origin"]) {
        const error = yield* failure(repository, { inputs: { [name]: " \t " } });
        expect(error._tag).toBe("ConfigError");
        expect(error.message).toMatch(`The \`${name}\` input is blank`);
      }
    }),
  );

  it.effect("reads the configuration file from the `config` input", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write("narazu.yaml", 'tag-prefix: ""\n');
      yield* repository.git("add", ".");
      yield* repository.commit("feat: a");
      expect((yield* version(repository, { inputs: { config: "narazu.yaml" } })).result.tag).toBe(
        "0.1.0",
      );
    }),
  );

  it.effect("fails on an invalid configuration file", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.write(".github/narazu.yaml", "tag_prefix: v\n");
      yield* repository.git("add", ".");
      yield* repository.commit("feat: a");
      const error = yield* failure(repository);
      expect(error).toMatchObject({
        _tag: "ConfigurationError",
        reason: {
          _tag: "ConfigurationInvalid",
          problem: expect.stringMatching(/`tag_prefix` isn't a setting Narazu knows/),
        },
      });
    }),
  );

  it.effect("refuses a shallow clone, and says how to fix it", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.commit("fix: b");
      const clone = yield* repository.shallowClone;
      const error = yield* failure(clone);
      expect(error._tag).toBe("ShallowCloneError");
    }),
  );

  it.effect("fails with a GitError outside a repository", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const error = yield* failure(repository, {
        environment: { GITHUB_WORKSPACE: `${repository.directory}/missing` },
      });
      expect(error._tag).toBe("GitError");
    }),
  );

  it.effect("sets every output", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.0.0");
      yield* repository.commit("fix: b");
      const { reported } = yield* version(repository);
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
