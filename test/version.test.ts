import { describe, expect, it } from "vitest";
import { applyBump, baseVersion, highestVersion, promotedVersion } from "../src/core/version.ts";

describe("promotedVersion", () => {
  it.each<[string, string, string | null]>([
    ["v1.2.3", "v", "1.2.3"],
    ["1.2.3", "", "1.2.3"],
    ["release-1.2.3", "release-", "1.2.3"],
    ["v1.2.3-beta.1", "v", null],
    ["v1.2.3+5", "v", null],
    ["v1.2", "v", null],
    ["v01.2.3", "v", null],
    ["1.2.3", "v", null],
    ["vv1.2.3", "v", null],
    ["latest", "v", null],
  ])("reads %j with prefix %j as %j", (tag, prefix, expected) => {
    expect(promotedVersion(tag, prefix)).toBe(expected);
  });
});

describe("highestVersion", () => {
  it("orders by SemVer precedence, not as text", () => {
    expect(highestVersion(["1.9.0", "1.10.0", "1.2.0"])).toBe("1.10.0");
  });

  it("is null when there are none", () => {
    expect(highestVersion([])).toBeNull();
  });
});

describe("baseVersion", () => {
  it("is the highest promoted version", () => {
    expect(baseVersion(["1.2.0", "1.2.1"], null)).toBe("1.2.1");
  });

  it("is 0.0.0 when nothing is promoted", () => {
    expect(baseVersion([], null)).toBe("0.0.0");
  });

  it("is the initial version when nothing is promoted", () => {
    expect(baseVersion([], "1.4.0")).toBe("1.4.0");
  });

  it("is the initial version when it's higher than what's promoted", () => {
    expect(baseVersion(["0.3.0"], "1.4.0")).toBe("1.4.0");
  });

  it("ignores the initial version once something higher is promoted", () => {
    expect(baseVersion(["1.5.0"], "1.4.0")).toBe("1.5.0");
  });
});

describe("applyBump", () => {
  it.each<[string, "major" | "minor" | "patch", string]>([
    ["1.2.3", "patch", "1.2.4"],
    ["1.2.3", "minor", "1.3.0"],
    ["1.2.3", "major", "2.0.0"],
    ["0.0.0", "patch", "0.0.1"],
    ["0.0.0", "minor", "0.1.0"],
    ["0.4.2", "major", "0.5.0"],
  ])("%s with a %s is %s", (base, bump, expected) => {
    expect(applyBump(base, bump)).toBe(expected);
  });
});
