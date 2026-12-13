// Integration tests: `narazu/action/version` against real Git repositories.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runVersion } from "../src/actions/version.ts";
import { CliGit } from "../src/git.ts";
import { TestRepo } from "./helpers/repo.ts";
import { FakeRunner } from "./helpers/runner.ts";

const CONFIG = `
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
`;

let repo: TestRepo;

beforeEach(() => {
  repo = TestRepo.create();
});

afterEach(() => {
  repo.remove();
});

async function version(
  options: { inputs?: Record<string, string>; env?: Record<string, string>; in?: TestRepo } = {},
) {
  const target = options.in ?? repo;
  const runner = new FakeRunner({
    inputs: options.inputs ?? {},
    env: options.env ?? { GITHUB_REF: "refs/heads/main" },
  });
  const result = await runVersion({
    runner,
    git: new CliGit(target.dir),
    readFile: async (path) => readFile(join(target.dir, path), "utf8").catch(() => null),
  });
  return { result, runner };
}

describe("narazu/action/version", () => {
  it("projects the first release from 0.0.0", async () => {
    repo.commit("chore: set up");
    repo.commit("fix: first fix");
    expect((await version()).result).toMatchObject({
      version: "0.0.1",
      bump: "patch",
      baseVersion: "0.0.0",
      promoted: false,
    });

    repo.commit("feat: first feature");
    expect((await version()).result.version).toBe("0.1.0");
  });

  it("lowers the projection when a commit is reverted", async () => {
    repo.commit("fix: a");
    const feat = repo.commit("feat: b");
    expect((await version()).result.version).toBe("0.1.0");

    repo.revert(feat);
    expect((await version()).result.version).toBe("0.0.1");
  });

  it("counts only the commits since the nearest promoted tag", async () => {
    repo.commit("feat: a");
    repo.tag("v1.2.0");
    repo.commit("fix: b");
    expect((await version()).result).toMatchObject({ version: "1.2.1", baseVersion: "1.2.0" });
  });

  it("makes a revert of a promoted commit a patch", async () => {
    const feat = repo.commit("feat: a");
    repo.tag("v1.2.0");
    repo.revert(feat);
    expect((await version()).result.version).toBe("1.2.1");
  });

  it("reports a promoted commit as promoted", async () => {
    repo.commit("feat: a");
    repo.tag("v1.2.0");
    expect((await version()).result).toMatchObject({
      version: "1.2.0",
      tag: "v1.2.0",
      bump: "none",
      baseVersion: null,
      promoted: true,
    });
  });

  it("applies the bump to the highest version promoted from any origin", async () => {
    repo.commit("feat: a");
    repo.tag("v1.2.0");

    // A hotfix from 1.2.0 is promoted as 1.2.1, and isn't merged back.
    repo.branch("hotfix/login");
    repo.commit("fix: login");
    repo.tag("v1.2.1");

    // main only has fixes since 1.2.0: 1.2.1 is taken, so it projects 1.2.2.
    repo.switch("main");
    repo.commit("fix: c");
    expect((await version()).result).toMatchObject({
      version: "1.2.2",
      baseVersion: "1.2.1",
      bump: "patch",
    });
  });

  it("ignores tags in other formats and with suffixes", async () => {
    repo.commit("feat: a");
    repo.tag("v1.2.0");
    repo.commit("fix: b");
    repo.tag("v9.0.0-beta.1");
    repo.tag("latest");
    repo.tag("release-5.0.0");
    expect((await version()).result.version).toBe("1.2.1");
  });

  it("uses the configured tag prefix", async () => {
    repo.write(".github/narazu.yaml", 'tag-prefix: "release-"\n');
    repo.git("add", ".");
    repo.commit("feat: a");
    repo.tag("v3.0.0");
    repo.tag("release-1.2.0");
    repo.commit("fix: b");
    expect((await version()).result).toMatchObject({ version: "1.2.1", tag: "release-1.2.1" });
  });

  it("starts from the initial version, for repositories adopting Narazu", async () => {
    repo.write(".github/narazu.yaml", "initial-version: 2.3.0\n");
    repo.git("add", ".");
    repo.commit("fix: a");
    expect((await version()).result).toMatchObject({ version: "2.3.1", baseVersion: "2.3.0" });
  });

  it("uses the configured bump rules", async () => {
    repo.write(".github/narazu.yaml", "bump-rules:\n  deps: minor\n");
    repo.git("add", ".");
    repo.commit("deps: bump yaml");
    expect((await version()).result.version).toBe("0.1.0");
  });

  describe("origins", () => {
    beforeEach(() => {
      repo.write(".github/narazu.yaml", CONFIG);
      repo.git("add", ".");
      repo.commit("chore: configure Narazu");
    });

    it("finds the origin from the branch", async () => {
      const { result, runner } = await version({ env: { GITHUB_REF: "refs/heads/hotfix/login" } });
      expect(result.origin).toBe("hotfix");
      expect(runner.outputs.get("origin")).toBe("hotfix");
    });

    it("takes the origin from the input", async () => {
      expect((await version({ inputs: { origin: "hotfix" } })).result.origin).toBe("hotfix");
    });

    it("refuses an input naming no origin", async () => {
      await expect(version({ inputs: { origin: "release" } })).rejects.toThrow(
        /There's no origin called `release`/,
      );
    });

    it("still projects a version for a branch that matches no origin", async () => {
      const { result, runner } = await version({ env: { GITHUB_REF: "refs/heads/feature/x" } });
      expect(result).toMatchObject({ origin: null, version: "0.0.1" });
      expect(runner.notices.join()).toMatch(/matches no origin/);
    });
  });

  it("works without a configuration file, and says so", async () => {
    repo.commit("feat: a");
    const { result, runner } = await version();
    expect(result.version).toBe("0.1.0");
    expect(runner.notices.join()).toMatch(/There's no \.github\/narazu\.yaml/);
  });

  it("reads the configuration file from the `config` input", async () => {
    repo.write("narazu.yaml", 'tag-prefix: ""\n');
    repo.git("add", ".");
    repo.commit("feat: a");
    expect((await version({ inputs: { config: "narazu.yaml" } })).result.tag).toBe("0.1.0");
  });

  it("refuses a shallow clone, and says how to fix it", async () => {
    repo.commit("feat: a");
    repo.commit("fix: b");
    const clone = repo.shallowClone();
    try {
      await expect(version({ in: clone })).rejects.toThrow(/fetch-depth: 0/);
    } finally {
      clone.remove();
    }
  });

  it("sets every output", async () => {
    repo.commit("feat: a");
    repo.tag("v1.0.0");
    repo.commit("fix: b");
    const { runner } = await version();
    expect(Object.fromEntries(runner.outputs)).toEqual({
      version: "1.0.1",
      tag: "v1.0.1",
      bump: "patch",
      "base-version": "1.0.0",
      origin: "",
      promoted: "false",
    });
  });
});
