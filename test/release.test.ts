import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";
import {
  MOVED_OUT_OF_ROADBLOCKED,
  openRoadblocks,
  type Roadblock,
  stageOf,
  type UnpromotedRelease,
  withLedgerStage,
} from "../src/core/release.ts";
import { at, deployment, release, sha } from "./helpers/ledger-contract.ts";

const open = (reason: string): Roadblock => ({
  reason: Option.some(reason),
  issues: [],
  raised: at("2026-12-16T16:05:00Z"),
  run: Option.none(),
  cleared: Option.none(),
});
const resolved = (reason: string): Roadblock => ({
  ...open(reason),
  cleared: Option.some({
    _tag: "Resolved",
    at: at("2026-12-16T17:00:00Z"),
    commit: sha("b"),
  }),
});
const dismissed = (reason: string): Roadblock => ({
  ...open(reason),
  cleared: Option.some({
    _tag: "Dismissed",
    at: at("2026-12-16T17:00:00Z"),
    note: Option.none(),
    run: Option.none(),
  }),
});

/** Deployed to dev, then staging. */
const deployed = (roadblocks: ReadonlyArray<Roadblock>): UnpromotedRelease => ({
  ...release("main"),
  deployments: [
    deployment("dev", sha("a"), "2026-12-16T15:00:00Z"),
    deployment("staging", sha("b"), "2026-12-16T16:00:00Z"),
  ],
  roadblocks,
});

const now = at("2026-12-18T10:00:00Z");

describe("openRoadblocks", () => {
  it("keeps only the roadblocks that aren't cleared, in order", () => {
    const roadblocks = [open("a"), resolved("b"), dismissed("c"), open("d")];
    expect(openRoadblocks(deployed(roadblocks))).toEqual([open("a"), open("d")]);
  });
});

describe("stageOf", () => {
  it.each<[string, ReadonlyArray<Roadblock>, ReturnType<typeof stageOf>]>([
    ["no roadblocks", [], { _tag: "Deployed", environment: "staging" }],
    ["an open roadblock", [resolved("a"), open("b")], { _tag: "Roadblocked" }],
    // A cleared roadblock takes the release back to its latest deployment's environment.
    ["only a resolved roadblock", [resolved("a")], { _tag: "Deployed", environment: "staging" }],
    ["only a dismissed roadblock", [dismissed("a")], { _tag: "Deployed", environment: "staging" }],
  ])("with %s", (_, roadblocks, stage) => {
    expect(stageOf(deployed(roadblocks))).toEqual(stage);
  });

  it("follows the latest deployment, not the environment deployed to most", () => {
    const release = deployed([]);
    expect(
      stageOf({
        ...release,
        deployments: [...release.deployments, deployment("dev", sha("c"), "2026-12-16T18:00:00Z")],
      }),
    ).toEqual({ _tag: "Deployed", environment: "dev" });
  });
});

describe("withLedgerStage", () => {
  it("raises a roadblock with no reason when a person moved the release to the roadblocked stage", () => {
    const before = deployed([resolved("a")]);
    expect(withLedgerStage(before, true, now)).toEqual({
      ...before,
      roadblocks: [
        resolved("a"),
        {
          reason: Option.none(),
          issues: [],
          raised: now,
          run: Option.none(),
          cleared: Option.none(),
        },
      ],
    });
  });

  it("dismisses the open roadblocks when a person moved the release out of the roadblocked stage", () => {
    const before = deployed([resolved("a"), open("b"), open("c")]);
    const dismissal = Option.some({
      _tag: "Dismissed" as const,
      at: now,
      note: Option.some(MOVED_OUT_OF_ROADBLOCKED),
      run: Option.none(),
    });
    expect(withLedgerStage(before, false, now)).toEqual({
      ...before,
      roadblocks: [
        resolved("a"),
        { ...open("b"), cleared: dismissal },
        { ...open("c"), cleared: dismissal },
      ],
    });
  });

  it.each<[string, ReadonlyArray<Roadblock>, boolean]>([
    ["roadblocked in both", [open("a")], true],
    ["roadblocked in neither", [resolved("a")], false],
    ["roadblocked in neither, with no roadblocks", [], false],
  ])("changes nothing when the ledger agrees: %s", (_, roadblocks, roadblockedInLedger) => {
    const before = deployed(roadblocks);
    expect(withLedgerStage(before, roadblockedInLedger, now)).toEqual(before);
  });
});
