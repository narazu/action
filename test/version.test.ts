import { SemVer } from "effect";
import { describe, expect, it } from "vitest";
import {
  applyBump,
  baseVersion,
  highestVersion,
  parsePlainVersion,
  promotedVersion,
  tagFor,
} from "../src/core/version.ts";

const version = (text: string) => SemVer.parseUnsafe(text);
const formatted = (value: SemVer.SemVer | null) => (value === null ? null : SemVer.format(value));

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
    expect(formatted(promotedVersion(tag, prefix))).toBe(expected);
  });
});

describe("parsePlainVersion", () => {
  it.each(["1.2.3", "0.0.0", "10.20.30"])("reads %j", (text) => {
    expect(formatted(parsePlainVersion(text))).toBe(text);
  });

  it.each(["v1.2.3", "1.2", "1.2.3-beta.1", "1.2.3+5", "01.2.3", " 1.2.3", ""])(
    "refuses %j",
    (text) => {
      expect(parsePlainVersion(text)).toBeNull();
    },
  );
});

describe("tagFor", () => {
  it("puts the prefix before the version", () => {
    expect(tagFor(version("1.2.3"), "release-")).toBe("release-1.2.3");
  });
});

describe("highestVersion", () => {
  it("orders by SemVer precedence, not as text", () => {
    expect(formatted(highestVersion(["1.9.0", "1.10.0", "1.2.0"].map(version)))).toBe("1.10.0");
  });

  it("is null when there are none", () => {
    expect(highestVersion([])).toBeNull();
  });
});

describe("baseVersion", () => {
  it("is the highest promoted version", () => {
    expect(SemVer.format(baseVersion(["1.2.0", "1.2.1"].map(version), null))).toBe("1.2.1");
  });

  it("is 0.0.0 when nothing is promoted", () => {
    expect(SemVer.format(baseVersion([], null))).toBe("0.0.0");
  });

  it("is the initial version when nothing is promoted", () => {
    expect(SemVer.format(baseVersion([], version("1.4.0")))).toBe("1.4.0");
  });

  it("is the initial version when it's higher than what's promoted", () => {
    expect(SemVer.format(baseVersion(["0.3.0"].map(version), version("1.4.0")))).toBe("1.4.0");
  });

  it("ignores the initial version once something higher is promoted", () => {
    expect(SemVer.format(baseVersion(["1.5.0"].map(version), version("1.4.0")))).toBe("1.5.0");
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
    expect(SemVer.format(applyBump(version(base), bump))).toBe(expected);
  });
});
