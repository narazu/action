import { describe, expect, it } from "@effect/vitest";
import type { Commit } from "../src/core/commits.ts";
import { takeSnapshot } from "../src/core/promote.ts";
import type { Promotion } from "../src/core/release.ts";
import { at, fullRelease, sha, version } from "./helpers/ledger-contract.ts";

const commit = (character: string, message: string, author = "Ada Lovelace"): Commit => ({
  sha: sha(character),
  author,
  message,
});

const promotion: Promotion = {
  at: at("2026-12-17T09:00:00Z"),
  commit: sha("c"),
  tag: "v1.3.0",
  run: "https://github.com/narazu/example/actions/runs/9",
};

describe("takeSnapshot", () => {
  const tip = { id: "release-1", release: fullRelease("main") };
  const snapshot = takeSnapshot(tip, {
    versions: { final: version("1.3.0"), base: version("1.2.0") },
    commits: [
      commit("c", "chore: tidy up", "Grace Hopper"),
      commit("b", "fix: speed up checkout"),
      commit("a", "feat: add checkout"),
    ],
    contributions: [
      { sha: sha("c"), bump: "none", reason: "type chore" },
      { sha: sha("b"), bump: "patch", reason: "type fix" },
      { sha: sha("a"), bump: "minor", reason: "type feat" },
    ],
    promotion,
  });

  it("keeps each commit with its author and the bump it contributed, oldest first", () => {
    expect(snapshot.commits).toEqual([
      { sha: sha("a"), message: "feat: add checkout", author: "Ada Lovelace", bump: "minor" },
      { sha: sha("b"), message: "fix: speed up checkout", author: "Ada Lovelace", bump: "patch" },
      { sha: sha("c"), message: "chore: tidy up", author: "Grace Hopper", bump: "none" },
    ]);
  });

  it("freezes the release's record as the ledger holds it, with the final version and the promotion", () => {
    expect(snapshot).toEqual({
      origin: "main",
      id: "release-1",
      versions: { final: version("1.3.0"), base: version("1.2.0") },
      commits: snapshot.commits,
      deployments: tip.release.deployments,
      roadblocks: tip.release.roadblocks,
      issues: tip.release.issues,
      promotion,
    });
  });
});
