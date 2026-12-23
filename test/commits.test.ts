import { Option, String } from "effect";
import { describe, expect, it } from "vitest";
import { parseCommit } from "../src/core/commits.ts";

const parse = (message: string) =>
  parseCommit({ sha: String.repeat("a", 40), author: "Ada", message });

describe("parseCommit", () => {
  it.each([
    ["fix: handle empty input", "fix"],
    ["feat(api): add a route", "feat"],
    ["Feat: capitalized", "feat"],
    ["build(npm): bump yaml", "build"],
    ["chore-release: tidy", "chore-release"],
  ])("reads the type of %j", (message, type) => {
    expect(parse(message).type).toEqual(Option.some(type));
  });

  it.each([
    ["Add a route"],
    ["feat:no space"],
    ["feat: "],
    ["Merge pull request #12 from narazu/branch"],
    ["(scope): no type"],
    ["Update feat: a type later in the subject"],
  ])("finds no type in %j", (message) => {
    expect(parse(message).type).toEqual(Option.none());
  });

  it("reads only the subject for the type", () => {
    expect(parse("Add a route\n\nfeat: this is in the body").type).toEqual(Option.none());
  });

  it.each([
    ["feat!: drop Node 22"],
    ["feat(api)!: drop a route"],
    ["fix: rename\n\nBREAKING CHANGE: the option is now called `x`"],
    ["fix: rename\n\nBREAKING-CHANGE: the option is now called `x`"],
    ["Rename\n\nBREAKING CHANGE: even without a type"],
  ])("finds a breaking change in %j", (message) => {
    expect(parse(message).breaking).toBe(true);
  });

  it.each([
    ["feat: add"],
    ["fix: mention BREAKING CHANGE: in the subject"],
    ["fix: x\n\nbreaking change: lowercase isn't the footer"],
  ])("finds no breaking change in %j", (message) => {
    expect(parse(message).breaking).toBe(false);
  });

  it("reads the reverted SHA from the line `git revert` writes", () => {
    const sha = "0123456789abcdef0123456789abcdef01234567";
    const message = `Revert "feat: add a route"\n\nThis reverts commit ${sha}.`;
    expect(parse(message).reverts).toEqual(Option.some(sha));
  });

  it("takes the last such line when the message quotes others", () => {
    const quoted = String.repeat("1", 40);
    const reverted = String.repeat("2", 40);
    const message = `Revert "feat: squashed"\n\n* Revert x\n\nThis reverts commit ${quoted}.\n\nThis reverts commit ${reverted}.`;
    expect(parse(message).reverts).toEqual(Option.some(reverted));
  });

  it("reads the reverted SHA only from the start of a line", () => {
    const message = `fix: a\n\nNot like this: This reverts commit ${String.repeat("3", 40)}.`;
    expect(parse(message).reverts).toEqual(Option.none());
  });

  it("doesn't take a `revert` type for a revert", () => {
    expect(parse("revert: feat: add a route").reverts).toEqual(Option.none());
  });
});
