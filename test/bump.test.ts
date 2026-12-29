import { it as effectIt } from "@effect/vitest";
import { Array, Schema, String } from "effect";
import { describe, expect, it } from "vitest";
import {
  addCommit,
  type BumpRules,
  DEFAULT_BUMP_RULES,
  finishBump,
  releaseBump,
  startBump,
  withDefaultBumpRules,
} from "../src/core/bump.ts";
import type { Commit } from "../src/core/commits.ts";

let commitCount = 0;
/**
 * A new SHA each time: the count in hex, lowest digit first, so even the
 * first 7 characters (an abbreviated SHA) differ.
 */
const sha = () => {
  commitCount += 1;
  return String.padEnd(
    Array.join(Array.reverse(String.split(commitCount.toString(16), "")), ""),
    40,
    "0",
  );
};
const commit = (message: string): Commit => ({ sha: sha(), author: "Ada", message });
// As `git revert` writes it: the reverted subject, quoted, then the SHA.
const revertOf = (target: Commit): Commit =>
  commit(
    `Revert "${Array.headNonEmpty(String.split(target.message, "\n"))}"\n\nThis reverts commit ${target.sha}.`,
  );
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
    expect(bumpOf(Array.map(messages, commit))).toBe(expected);
  });

  describe("bump rules", () => {
    it("bumps a configured type", () => {
      expect(bumpOf([commit("build: bump yaml")], { ...DEFAULT_BUMP_RULES, build: "minor" })).toBe(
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

    it("puts configured rules over the defaults, ignoring case", () => {
      expect(withDefaultBumpRules({ Build: "patch", feat: "none" })).toEqual({
        fix: "patch",
        feat: "none",
        build: "patch",
      });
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

    it("keeps the other commits' bumps next to a revert of a promoted commit", () => {
      const promoted = commit("fix: a");
      expect(bumpOf([commit("feat: b"), revertOf(promoted)])).toBe("minor");
    });

    it("matches an abbreviated SHA", () => {
      const feat = commit("feat: a");
      const revert = commit(`Revert\n\nThis reverts commit ${String.slice(feat.sha, 0, 7)}.`);
      expect(bumpOf([commit("fix: b"), feat, revert])).toBe("patch");
    });

    it("cancels only the newest commit an abbreviated SHA matches", () => {
      const older = commit("feat: a");
      const newer = {
        ...commit("feat: b"),
        sha: String.slice(older.sha, 0, 7) + String.slice(sha(), 7),
      };
      const revert = commit(`Revert\n\nThis reverts commit ${String.slice(older.sha, 0, 7)}.`);
      expect(bumpOf([older, newer, revert])).toBe("minor");
    });

    it("says why each commit bumps what it does", () => {
      const feat = commit("feat: a");
      const revert = revertOf(feat);
      const { contributions } = releaseBump([revert, feat], DEFAULT_BUMP_RULES);
      expect(
        Array.map(contributions, (contribution) => [contribution.bump, contribution.reason]),
      ).toEqual([
        ["none", `reverts ${String.slice(feat.sha, 0, 7)} in this release`],
        ["none", `reverted by ${String.slice(revert.sha, 0, 7)}`],
      ]);
    });
  });

  it("says why each kind of commit bumps what it does", () => {
    const messages = ["feat!: a", "Update the README", "fix: b", "docs: c"];
    const commits = Array.map(messages, commit);
    const { contributions } = releaseBump([...commits].reverse(), DEFAULT_BUMP_RULES);
    expect(
      Array.map(contributions, (contribution) => [contribution.bump, contribution.reason]),
    ).toEqual([
      ["none", "type docs"],
      ["patch", "type fix"],
      ["none", "no type"],
      ["major", "breaking change"],
    ]);
  });

  describe("one commit at a time", () => {
    it("counts a revert as a patch until its target turns up", () => {
      const target = commit("feat: a");
      const revert = revertOf(target);
      const progress = addCommit(startBump(DEFAULT_BUMP_RULES), revert);
      expect(finishBump(progress).contributions).toEqual([
        {
          sha: revert.sha,
          bump: "patch",
          reason: `reverts ${String.slice(target.sha, 0, 7)}, already promoted`,
        },
      ]);
      expect(finishBump(addCommit(progress, target)).contributions).toEqual([
        {
          sha: revert.sha,
          bump: "none",
          reason: `reverts ${String.slice(target.sha, 0, 7)} in this release`,
        },
        { sha: target.sha, bump: "none", reason: `reverted by ${String.slice(revert.sha, 0, 7)}` },
      ]);
    });
  });

  describe("properties", () => {
    const Message = Schema.Literals([
      "fix: a",
      "feat: b",
      "chore: c",
      "feat!: d",
      "Update e",
      "build: f",
    ]);
    // Each message with a random key: sorting by the keys shuffles the messages.
    const Messages = Schema.Array(Schema.Struct({ message: Message, key: Schema.Int })).check(
      Schema.isMaxLength(12),
    );

    effectIt.prop("is the same whatever order the commits are in", [Messages], ([messages]) => {
      const shuffled = [...messages].sort((first, second) => first.key - second.key);
      expect(bumpOf(Array.map(shuffled, (entry) => commit(entry.message)))).toBe(
        bumpOf(Array.map(messages, (entry) => commit(entry.message))),
      );
    });

    effectIt.prop(
      "is unchanged by adding a commit and then its revert",
      [Messages, Message],
      ([messages, extra]) => {
        const commits = Array.map(messages, (entry) => commit(entry.message));
        const added = commit(extra);
        expect(bumpOf([...commits, added, revertOf(added)])).toBe(bumpOf(commits));
      },
    );
  });
});
