import { Option, Result } from "effect";
import { describe, expect, it } from "vitest";
import { branchOf, matchOrigin, OriginError, originByName } from "../src/origin.ts";

const origins = [
  { name: "main", branch: "main" },
  { name: "hotfix", branch: "hotfix/*" },
];

describe("matchOrigin", () => {
  it.each<[string, Option.Option<string>]>([
    ["main", Option.some("main")],
    ["hotfix/login", Option.some("hotfix")],
    ["hotfix/a/b", Option.none()],
    ["hotfix/.hidden", Option.some("hotfix")],
    ["mainline", Option.none()],
    ["feature/x", Option.none()],
  ])("matches %j", (branch, expected) => {
    const origin = Result.getOrThrow(matchOrigin(origins, branch));
    expect(Option.map(origin, (match) => match.name)).toEqual(expected);
  });

  it("refuses a branch that matches two origins", () => {
    const overlapping = [...origins, { name: "all-hotfixes", branch: "hotfix/**" }];
    const result = matchOrigin(overlapping, "hotfix/login");
    expect(Result.isFailure(result) && result.failure).toBeInstanceOf(OriginError);
    expect(Result.isFailure(result) && result.failure.message).toMatchInlineSnapshot(
      `"The branch \`hotfix/login\` matches more than one origin (\`hotfix\`, \`all-hotfixes\`). A branch belongs to one origin at most."`,
    );
  });
});

describe("originByName", () => {
  it("finds an origin", () => {
    expect(Result.getOrThrow(originByName(origins, "hotfix"))).toEqual(origins[1]);
  });

  it("names the configured origins when there's no such origin", () => {
    const result = originByName(origins, "release");
    expect(Result.isFailure(result) && result.failure.message).toMatchInlineSnapshot(
      `"There's no origin called \`release\`. The origins are \`main\`, \`hotfix\`."`,
    );
  });

  it("says when no origins are configured", () => {
    const result = originByName([], "release");
    expect(Result.isFailure(result) && result.failure.message).toMatchInlineSnapshot(
      `"There's no origin called \`release\`. No origins are configured."`,
    );
  });
});

describe("branchOf", () => {
  it("reads a pushed branch", () => {
    expect(branchOf("refs/heads/hotfix/login", "")).toEqual(Option.some("hotfix/login"));
  });

  it("reads a pull request's head branch", () => {
    expect(branchOf("refs/pull/3/merge", "feature/x")).toEqual(Option.some("feature/x"));
  });

  it("is none for a tag", () => {
    expect(branchOf("refs/tags/v1.0.0", "")).toEqual(Option.none());
  });
});
