import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";
import { pullRequestNumber } from "../src/pull-requests.ts";

describe("pullRequestNumber", () => {
  it.each<[string, string, Option.Option<number>]>([
    ["a squash merge", "Add Linear as Narazu's ledger (#5)", Option.some(5)],
    [
      "a squash merge with a body",
      "Add the ledger (#12)\n\n* Address the review (#3)",
      Option.some(12),
    ],
    ["a merge commit", "Merge pull request #48 from narazu/nar-6\n\nAdd deploy", Option.some(48)],
    ["a number that isn't at the end of the subject", "Fix (#5) in the ledger", Option.none()],
    ["a number only in the body", "fix: the ledger\n\nSee (#5)", Option.none()],
    ["a merge of a branch", "Merge branch 'main' into nar-6", Option.none()],
    ["a revert of a merge", 'Revert "Merge pull request #5 from narazu/nar-2"', Option.none()],
    ["a plain commit", "fix: the ledger", Option.none()],
  ])("reads %s", (_, message, expected) => {
    expect(pullRequestNumber(message)).toEqual(expected);
  });
});
