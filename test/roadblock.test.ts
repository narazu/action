import { describe, expect, it } from "@effect/vitest";
import { Array, Option, Result } from "effect";
import type { Clearing, Roadblock, UnpromotedRelease } from "../src/core/release.ts";
import {
  type Dismissal,
  dismissRoadblock,
  numberedOpenRoadblocks,
  parseIssues,
  raiseRoadblock,
} from "../src/core/roadblock.ts";
import { at, release, sha } from "./helpers/ledger-contract.ts";

const RUN = "https://github.com/narazu/example/actions/runs/7";

const open = (reason: string): Roadblock => ({
  reason: Option.some(reason),
  issues: [],
  raised: at("2026-12-16T16:05:00Z"),
  run: Option.none(),
  cleared: Option.none(),
});
const resolution: Clearing = { _tag: "Resolved", at: at("2026-12-16T17:00:00Z"), commit: sha("b") };
const resolved = (reason: string): Roadblock => ({
  ...open(reason),
  cleared: Option.some(resolution),
});

const withRoadblocks = (roadblocks: ReadonlyArray<Roadblock>): UnpromotedRelease => ({
  ...release("main"),
  roadblocks,
});

const dismissal: Dismissal = {
  at: at("2026-12-16T18:00:00Z"),
  note: Option.some("Not a problem after all."),
  run: RUN,
};

describe("numberedOpenRoadblocks", () => {
  it("numbers the open roadblocks by their place among all of them, from 1", () => {
    const roadblocks = [resolved("a"), open("b"), resolved("c"), open("d")];
    expect(numberedOpenRoadblocks(withRoadblocks(roadblocks))).toEqual([
      { number: 2, roadblock: open("b") },
      { number: 4, roadblock: open("d") },
    ]);
  });
});

describe("raiseRoadblock", () => {
  it.each([0, 1, 3])("raises it after %i roadblocks, as the next number", (count) => {
    const before = withRoadblocks(Array.take([resolved("a"), resolved("b"), resolved("c")], count));
    const raised = raiseRoadblock(before, {
      reason: "Checkout is broken.",
      issues: ["NAR-12"],
      at: at("2026-12-16T18:00:00Z"),
      run: RUN,
    });
    expect(raised).toEqual({
      number: count + 1,
      release: {
        ...before,
        roadblocks: [
          ...before.roadblocks,
          {
            reason: Option.some("Checkout is broken."),
            issues: ["NAR-12"],
            raised: at("2026-12-16T18:00:00Z"),
            run: Option.some(RUN),
            cleared: Option.none(),
          },
        ],
      },
    });
  });
});

describe("dismissRoadblock", () => {
  it("dismisses the roadblock with that number, and no other", () => {
    const before = withRoadblocks([open("a"), open("b"), open("c")]);
    expect(dismissRoadblock(before, 2, dismissal)).toEqual(
      Result.succeed(
        withRoadblocks([
          open("a"),
          {
            ...open("b"),
            cleared: Option.some({
              _tag: "Dismissed",
              at: dismissal.at,
              note: dismissal.note,
              run: Option.some(RUN),
            }),
          },
          open("c"),
        ]),
      ),
    );
  });

  it.each([0, 4, 5])("refuses number %i, which the release has no roadblock for", (number) => {
    const before = withRoadblocks([open("a"), open("b"), open("c")]);
    expect(dismissRoadblock(before, number, dismissal)).toEqual(
      Result.fail({ _tag: "NoSuchRoadblock", count: 3 }),
    );
  });

  it("refuses a roadblock that's already cleared, and says how", () => {
    const before = withRoadblocks([open("a"), resolved("b")]);
    expect(dismissRoadblock(before, 2, dismissal)).toEqual(
      Result.fail({ _tag: "AlreadyCleared", clearing: resolution }),
    );
  });
});

describe("parseIssues", () => {
  it.each<[string, string, ReadonlyArray<string>]>([
    ["one issue", "NAR-12", ["NAR-12"]],
    ["commas", "NAR-12,NAR-13", ["NAR-12", "NAR-13"]],
    ["commas and spaces", "NAR-12, NAR-13 ,NAR-14", ["NAR-12", "NAR-13", "NAR-14"]],
    ["new lines", "NAR-12\nNAR-13\n", ["NAR-12", "NAR-13"]],
    ["spaces only", "NAR-12 NAR-13", ["NAR-12", "NAR-13"]],
    ["lowercase", "nar-12", ["NAR-12"]],
    ["duplicates, in either case", "NAR-12, nar-12, NAR-13, NAR-12", ["NAR-12", "NAR-13"]],
    ["empty items", ", NAR-12,,", ["NAR-12"]],
  ])("reads %s", (_, input, expected) => {
    expect(parseIssues(input)).toEqual(expected);
  });
});
