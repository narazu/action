import { randomBytes } from "node:crypto";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { type BumpRules, DEFAULT_BUMP_RULES, releaseBump } from "../src/core/bump.ts";
import type { Commit } from "../src/core/commits.ts";

const sha = () => randomBytes(20).toString("hex");
const commit = (message: string): Commit => ({ sha: sha(), message });
// As `git revert` writes it: the reverted subject, quoted, then the SHA.
const revertOf = (target: Commit): Commit =>
  commit(`Revert "${target.message.split("\n")[0]}"\n\nThis reverts commit ${target.sha}.`);
/** Newest first, as `git log` lists them: pass commits oldest first, as they were made. */
const bumpOf = (oldestFirst: Commit[], rules: BumpRules = DEFAULT_BUMP_RULES) =>
  releaseBump([...oldestFirst].reverse(), rules).bump;

describe("releaseBump", () => {
  it.each<[string, string[], string]>([
    ["fix is a patch", ["fix: a"], "patch"],
    ["feat is a minor", ["feat: a"], "minor"],
    ["feat beats fix", ["fix: a", "feat: b", "fix: c"], "minor"],
    ["! is a major", ["feat: a", "fix!: b"], "major"],
    ["a BREAKING CHANGE footer is a major", ["fix: a\n\nBREAKING CHANGE: b"], "major"],
    ["only chore commits are a patch", ["chore: a", "docs: b"], "patch"],
    ["commits with no type are a patch", ["Update the README"], "patch"],
    ["no commits at all is a patch", [], "patch"],
  ])("%s", (_, messages, expected) => {
    expect(bumpOf(messages.map(commit))).toBe(expected);
  });

  describe("bump rules", () => {
    it("bumps a configured type", () => {
      expect(bumpOf([commit("deps: bump yaml")], { ...DEFAULT_BUMP_RULES, deps: "minor" })).toBe(
        "minor",
      );
    });

    it("lets a rule turn a default off", () => {
      expect(
        bumpOf([commit("feat: a"), commit("fix: b")], { ...DEFAULT_BUMP_RULES, feat: "none" }),
      ).toBe("patch");
    });

    it("keeps breaking changes major whatever the rules say", () => {
      expect(bumpOf([commit("chore!: drop Node 22")], { chore: "none" })).toBe("major");
    });

    it("ignores rules named after Object's own properties", () => {
      expect(bumpOf([commit("constructor: a"), commit("toString: b")])).toBe("patch");
    });
  });

  describe("reverts", () => {
    it("cancels the bump of a reverted commit in the same release", () => {
      const feat = commit("feat: a");
      expect(bumpOf([commit("fix: b"), feat, revertOf(feat)])).toBe("patch");
    });

    it("brings the bump back when the revert is reverted", () => {
      const feat = commit("feat: a");
      const revert = revertOf(feat);
      expect(bumpOf([feat, revert, revertOf(revert)])).toBe("minor");
    });

    it("cancels a breaking change too", () => {
      const breaking = commit("feat!: a");
      expect(bumpOf([commit("feat: b"), breaking, revertOf(breaking)])).toBe("minor");
    });

    it("makes a revert of an already promoted commit a patch", () => {
      const promoted = commit("feat: a");
      expect(bumpOf([revertOf(promoted)])).toBe("patch");
    });

    it("matches an abbreviated SHA", () => {
      const feat = commit("feat: a");
      const revert = commit(`Revert\n\nThis reverts commit ${feat.sha.slice(0, 7)}.`);
      expect(bumpOf([commit("fix: b"), feat, revert])).toBe("patch");
    });

    it("says why each commit bumps what it does", () => {
      const feat = commit("feat: a");
      const revert = revertOf(feat);
      const { contributions } = releaseBump([revert, feat], DEFAULT_BUMP_RULES);
      expect(contributions.map((c) => [c.bump, c.reason])).toEqual([
        ["none", `reverts ${feat.sha.slice(0, 7)} in this release`],
        ["none", `reverted by ${revert.sha.slice(0, 7)}`],
      ]);
    });
  });

  describe("properties", () => {
    const message = fc.constantFrom(
      "fix: a",
      "feat: b",
      "chore: c",
      "feat!: d",
      "Update e",
      "deps: f",
    );
    const messages = fc.array(message, { maxLength: 12 });

    it("is the same whatever order the commits are in", () => {
      const withShuffle = messages.chain((ms) =>
        fc.tuple(
          fc.constant(ms),
          fc.shuffledSubarray(ms, { minLength: ms.length, maxLength: ms.length }),
        ),
      );
      fc.assert(
        fc.property(withShuffle, ([ms, shuffled]) => {
          expect(bumpOf(shuffled.map(commit))).toBe(bumpOf(ms.map(commit)));
        }),
      );
    });

    it("is unchanged by adding a commit and then its revert", () => {
      fc.assert(
        fc.property(messages, message, (ms, extra) => {
          const commits = ms.map(commit);
          const added = commit(extra);
          expect(bumpOf([...commits, added, revertOf(added)])).toBe(bumpOf(commits));
        }),
      );
    });
  });
});
