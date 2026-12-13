import { describe, expect, it } from "vitest";
import { branchOf, matchOrigin, OriginError, originByName } from "../src/origin.ts";

const origins = [
  { name: "main", branch: "main" },
  { name: "hotfix", branch: "hotfix/*" },
];

describe("matchOrigin", () => {
  it.each<[string, string | null]>([
    ["main", "main"],
    ["hotfix/login", "hotfix"],
    ["hotfix/a/b", null],
    ["mainline", null],
    ["feature/x", null],
  ])("matches %j to %j", (branch, expected) => {
    expect(matchOrigin(origins, branch)?.name ?? null).toBe(expected);
  });

  it("refuses a branch that matches two origins", () => {
    const overlapping = [...origins, { name: "all-hotfixes", branch: "hotfix/**" }];
    expect(() => matchOrigin(overlapping, "hotfix/login")).toThrow(OriginError);
  });
});

describe("originByName", () => {
  it("finds an origin", () => {
    expect(originByName(origins, "hotfix")).toEqual(origins[1]);
  });

  it("names the configured origins when there's no such origin", () => {
    expect(() => originByName(origins, "release")).toThrow(/The origins are `main`, `hotfix`/);
  });
});

describe("branchOf", () => {
  const env = (vars: Record<string, string>) => (name: string) => vars[name];

  it("reads a pushed branch", () => {
    expect(branchOf(env({ GITHUB_REF: "refs/heads/hotfix/login" }))).toBe("hotfix/login");
  });

  it("reads a pull request's head branch", () => {
    expect(branchOf(env({ GITHUB_REF: "refs/pull/3/merge", GITHUB_HEAD_REF: "feature/x" }))).toBe(
      "feature/x",
    );
  });

  it("is null for a tag", () => {
    expect(branchOf(env({ GITHUB_REF: "refs/tags/v1.0.0", GITHUB_HEAD_REF: "" }))).toBeNull();
  });
});
