import { describe, expect, it } from "vitest";
import { ConfigError, DEFAULT_CONFIG, parseConfig } from "../src/config.ts";

const parse = (text: string) => parseConfig(text, "narazu.yaml");

describe("parseConfig", () => {
  it("reads a full configuration", () => {
    const config = parse(`
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
bump-rules:
  deps: patch
  feat: none
tag-prefix: release-
initial-version: 1.4.0
`);
    expect(config).toEqual({
      origins: [
        { name: "main", branch: "main" },
        { name: "hotfix", branch: "hotfix/*" },
      ],
      bumpRules: { fix: "patch", feat: "none", deps: "patch" },
      tagPrefix: "release-",
      initialVersion: "1.4.0",
    });
  });

  it("uses the defaults for an empty file", () => {
    expect(parse("")).toEqual(DEFAULT_CONFIG);
  });

  it("allows an empty tag prefix", () => {
    expect(parse('tag-prefix: ""').tagPrefix).toBe("");
  });

  it("accepts the settings later actions will read", () => {
    expect(() => parse("environments:\n  staging: {}\nbackends:\n  linear: {}")).not.toThrow();
  });

  it.each<[string, string, RegExp]>([
    ["invalid YAML", "origins: [", /isn't valid YAML/],
    ["a list at the top", "- main", /must be a mapping/],
    ["an unknown setting", "tag_prefix: v", /`tag_prefix` isn't a setting Narazu knows/],
    [
      "an origin with no branch",
      "origins:\n  main: {}",
      /`origins.main.branch` must be a branch name/,
    ],
    ["an origin given as a string", "origins:\n  main: main", /`origins.main` must be a mapping/],
    [
      "an unknown origin setting",
      "origins:\n  main:\n    branch: main\n    pattern: x",
      /`origins.main.pattern` isn't an origin setting/,
    ],
    ["an unknown bump", "bump-rules:\n  deps: tiny", /`bump-rules.deps` must be one of/],
    [
      "a type that isn't one",
      "bump-rules:\n  'BREAKING CHANGE': major",
      /isn't a Conventional Commits type/,
    ],
    ["a non-string tag prefix", "tag-prefix: 1", /`tag-prefix` must be a string/],
    [
      "an initial version YAML reads as a number",
      "initial-version: 1.4",
      /`initial-version` must be a version/,
    ],
    [
      "an initial version with a prefix",
      "initial-version: v1.4.0",
      /`initial-version` must be a version/,
    ],
    [
      "an initial version with a suffix",
      "initial-version: 1.4.0-beta.1",
      /`initial-version` must be a version/,
    ],
  ])("refuses %s", (_, text, message) => {
    expect(() => parse(text)).toThrow(ConfigError);
    expect(() => parse(text)).toThrow(message);
  });
});
