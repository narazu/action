import { Array, Option, SemVer, String } from "effect";
import { describe, expect, it } from "vitest";
import {
  applyBump,
  baseVersion,
  highestBy,
  parsePlainVersion,
  promotedVersion,
  tagFor,
} from "../src/core/version.ts";

const version = (text: string) => SemVer.parseUnsafe(text);
/** The version as text, if there is one, so cases compare plain strings. */
const formatted = (value: Option.Option<SemVer.SemVer>) => Option.map(value, SemVer.format);

describe("promotedVersion", () => {
  it.each<[string, string, Option.Option<string>]>([
    ["v1.2.3", "v", Option.some("1.2.3")],
    ["1.2.3", "", Option.some("1.2.3")],
    ["release-1.2.3", "release-", Option.some("1.2.3")],
    ["v1.2.3-beta.1", "v", Option.none()],
    ["v1.2.3+5", "v", Option.none()],
    ["v1.2", "v", Option.none()],
    ["v01.2.3", "v", Option.none()],
    ["1.2.3", "v", Option.none()],
    ["vv1.2.3", "v", Option.none()],
    ["latest", "v", Option.none()],
  ])("reads %j with prefix %j", (tag, prefix, expected) => {
    expect(formatted(promotedVersion(tag, prefix))).toEqual(expected);
  });
});

describe("parsePlainVersion", () => {
  it.each(["1.2.3", "0.0.0", "10.20.30"])("reads %j", (text) => {
    expect(formatted(parsePlainVersion(text))).toEqual(Option.some(text));
  });

  it.each(["v1.2.3", "1.2", "1.2.3-beta.1", "1.2.3+5", "01.2.3", " 1.2.3", ""])(
    "refuses %j",
    (text) => {
      expect(Option.isNone(parsePlainVersion(text))).toBe(true);
    },
  );
});

describe("tagFor", () => {
  it("puts the prefix before the version", () => {
    expect(tagFor(version("1.2.3"), "release-")).toBe("release-1.2.3");
  });
});

describe("highestBy", () => {
  it("orders by SemVer precedence, not as text", () => {
    const tags = Array.map(["v1.9.0", "v1.10.0", "v1.2.0"], (tag) => ({
      tag,
      version: version(String.slice(tag, 1)),
    }));
    expect(
      Option.map(
        highestBy(tags, (tag) => tag.version),
        (highest) => highest.tag,
      ),
    ).toEqual(Option.some("v1.10.0"));
  });

  it("is none when there are none", () => {
    expect(Option.isNone(highestBy([], (item: SemVer.SemVer) => item))).toBe(true);
  });
});

describe("baseVersion", () => {
  it("is the highest promoted version", () => {
    expect(SemVer.format(baseVersion(Array.map(["1.2.0", "1.2.1"], version), Option.none()))).toBe(
      "1.2.1",
    );
  });

  it("is 0.0.0 when nothing is promoted", () => {
    expect(SemVer.format(baseVersion([], Option.none()))).toBe("0.0.0");
  });

  it("is the initial version when nothing is promoted", () => {
    expect(SemVer.format(baseVersion([], Option.some(version("1.4.0"))))).toBe("1.4.0");
  });

  it("is the initial version when it's higher than what's promoted", () => {
    expect(
      SemVer.format(baseVersion(Array.map(["0.3.0"], version), Option.some(version("1.4.0")))),
    ).toBe("1.4.0");
  });

  it("ignores the initial version once something higher is promoted", () => {
    expect(
      SemVer.format(baseVersion(Array.map(["1.5.0"], version), Option.some(version("1.4.0")))),
    ).toBe("1.5.0");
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
