// Integration tests: `narazu/action/roadblock`, with a fake ledger.
import { describe, expect, it } from "@effect/vitest";
import { DateTime, Effect, Option, String } from "effect";
import { TestClock } from "effect/testing";
import { deploy as deployAction } from "../src/actions/deploy.ts";
import { roadblock as roadblockAction } from "../src/actions/roadblock.ts";
import type { Roadblock } from "../src/core/release.ts";
import {
  CONFIGURATION,
  makeWorld,
  RUN,
  runAction,
  theTip,
  type World,
} from "./helpers/action-world.ts";
import { at, release, sha } from "./helpers/ledger-contract.ts";

const NOW = at("2026-12-16T18:00:00Z");

/** Runs the roadblock action, at `NOW`. */
const roadblock = (world: World, options: Parameters<typeof runAction>[2] = {}) =>
  TestClock.setTime(DateTime.toEpochMillis(NOW)).pipe(
    Effect.andThen(runAction(roadblockAction, world, options)),
  );

/** The error the action fails with. */
const failure = (...parameters: Parameters<typeof roadblock>) =>
  Effect.flip(roadblock(...parameters));

/** A world whose `main` origin has a tip deployed to staging, with these roadblocks. */
const worldWithTip = (roadblocks: ReadonlyArray<Roadblock> = []) =>
  Effect.gen(function* () {
    const world = yield* makeWorld();
    yield* world.ledger.ledger.open({ ...release("main"), roadblocks });
    return world;
  });

const open = (reason: string): Roadblock => ({
  reason: Option.some(reason),
  issues: [],
  raised: at("2026-12-16T16:05:00Z"),
  run: Option.none(),
  cleared: Option.none(),
});
/** One a person raised by moving the release to the roadblocked stage in the ledger. */
const raisedInLedger: Roadblock = { ...open("unused"), reason: Option.none() };
const resolved = (reason: string): Roadblock => ({
  ...open(reason),
  cleared: Option.some({ _tag: "Resolved", at: at("2026-12-16T17:00:00Z"), commit: sha("b") }),
});
const dismissedBy = (note: Option.Option<string>) =>
  Option.some({ _tag: "Dismissed" as const, at: NOW, note, run: Option.some(RUN) });

describe("narazu/action/roadblock", () => {
  it.effect("raises a roadblock on the tip, and sets every output", () =>
    Effect.gen(function* () {
      const world = yield* worldWithTip();

      const { reported } = yield* roadblock(world, {
        inputs: { reason: "Checkout is broken.", issues: "nar-12, NAR-13" },
      });

      expect(reported.outputs).toEqual({
        origin: "main",
        release: "release-1",
        roadblock: "1",
        roadblocked: "true",
        stage: "roadblocked",
      });
      expect((yield* theTip(world)).release.roadblocks).toEqual([
        {
          reason: Option.some("Checkout is broken."),
          issues: ["NAR-12", "NAR-13"],
          raised: NOW,
          run: Option.some(RUN),
          cleared: Option.none(),
        },
      ]);
      expect(reported.logs).toMatchInlineSnapshot(`
        [
          "Raised roadblock 1 on the release release-1: Checkout is broken.",
          "The release is roadblocked, by roadblock 1 (Checkout is broken.).",
        ]
      `);
    }),
  );

  it.effect("numbers a new roadblock after every earlier one, cleared or not", () =>
    Effect.gen(function* () {
      const world = yield* worldWithTip([resolved("a"), open("b")]);

      const { reported } = yield* roadblock(world, { inputs: { reason: "c" } });

      expect(reported.outputs).toMatchObject({ roadblock: "3", roadblocked: "true" });
      expect((yield* theTip(world)).release.roadblocks[2]).toMatchObject({
        reason: Option.some("c"),
        issues: [],
      });
      expect(reported.logs).toMatchInlineSnapshot(`
        [
          "Raised roadblock 3 on the release release-1: c",
          "The release is roadblocked, by roadblock 2 (b) and roadblock 3 (c).",
        ]
      `);
    }),
  );

  it.effect("dismisses a roadblock by its number, with the note and the run", () =>
    Effect.gen(function* () {
      const world = yield* worldWithTip([open("a"), open("b"), open("c"), open("d")]);

      const { reported } = yield* roadblock(world, {
        inputs: { dismiss: "2", note: "Not a problem after all." },
      });

      expect(reported.outputs).toEqual({
        origin: "main",
        release: "release-1",
        roadblock: "2",
        roadblocked: "true",
        stage: "roadblocked",
      });
      expect((yield* theTip(world)).release.roadblocks).toEqual([
        open("a"),
        { ...open("b"), cleared: dismissedBy(Option.some("Not a problem after all.")) },
        open("c"),
        open("d"),
      ]);
      expect(reported.logs).toMatchInlineSnapshot(`
        [
          "Dismissed roadblock 2 on the release release-1.",
          "The release is roadblocked, by roadblock 1 (a), roadblock 3 (c) and roadblock 4 (d).",
        ]
      `);
    }),
  );

  it.effect(
    "puts the release back in its last environment once its last roadblock is dismissed",
    () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip([resolved("a"), open("b")]);

        const { reported } = yield* roadblock(world, { inputs: { dismiss: "2" } });

        expect(reported.outputs).toMatchObject({ roadblocked: "false", stage: "staging" });
        expect((yield* theTip(world)).release.roadblocks[1]?.cleared).toEqual(
          dismissedBy(Option.none()),
        );
        expect(reported.logs).toMatchInlineSnapshot(`
          [
            "Dismissed roadblock 2 on the release release-1.",
            "The release isn't roadblocked any more: it's back in staging.",
          ]
        `);
      }),
  );

  it.effect("dismisses a roadblock raised in the ledger, which has no reason", () =>
    Effect.gen(function* () {
      const world = yield* worldWithTip([raisedInLedger, open("b")]);

      const { reported } = yield* roadblock(world, { inputs: { dismiss: "2" } });

      expect(reported.logs).toMatchInlineSnapshot(`
        [
          "Dismissed roadblock 2 on the release release-1.",
          "The release is roadblocked, by roadblock 1 (raised in the ledger, with no reason).",
        ]
      `);
    }),
  );

  it.effect("raises a roadblock that a later deployment shipping its issue resolves", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld({ issues: ["NAR-12"], pullRequests: {} });
      yield* world.repository.commit("fix: first fix");
      yield* runAction(deployAction, world, { inputs: { environment: "staging" } });

      yield* roadblock(world, { inputs: { reason: "Checkout is broken.", issues: "NAR-12" } });
      yield* world.repository.commit("fix: checkout (NAR-12)");
      const { reported } = yield* runAction(deployAction, world, {
        inputs: { environment: "dev" },
      });

      expect(reported.outputs).toMatchObject({ resolved: "1", roadblocked: "false" });
    }),
  );

  it.effect("takes the origin from the `origin` input", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.ledger.ledger.open(release("hotfix"));

      const { reported } = yield* roadblock(world, {
        inputs: { reason: "Broken.", origin: "hotfix" },
        environment: { GITHUB_REF: "refs/tags/v1.0.0" },
      });

      expect(reported.outputs).toMatchObject({ origin: "hotfix", roadblock: "1" });
    }),
  );

  describe("refuses", () => {
    it.effect("both `reason` and `dismiss`", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip([open("a")]);
        expect(yield* failure(world, { inputs: { reason: "b", dismiss: "1" } })).toMatchObject({
          _tag: "RoadblockError",
          reason: { _tag: "BothReasonAndDismiss" },
        });
      }),
    );

    it.effect("neither `reason` nor `dismiss`", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip();
        expect(yield* failure(world)).toMatchObject({
          _tag: "RoadblockError",
          reason: { _tag: "NeitherReasonNorDismiss" },
        });
      }),
    );

    it.effect("a `note` when raising", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip();
        expect(yield* failure(world, { inputs: { reason: "a", note: "b" } })).toMatchObject({
          _tag: "RoadblockError",
          reason: { _tag: "NoteWhenRaising" },
        });
      }),
    );

    it.effect("`issues` when dismissing", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip([open("a")]);
        expect(yield* failure(world, { inputs: { dismiss: "1", issues: "NAR-12" } })).toMatchObject(
          { _tag: "RoadblockError", reason: { _tag: "IssuesWhenDismissing" } },
        );
      }),
    );

    it.effect.each(["one", "0", "-1", "1.5"])(
      "`dismiss: %s`, which isn't a number from 1",
      (dismiss) =>
        Effect.gen(function* () {
          const world = yield* worldWithTip([open("a")]);
          expect(yield* failure(world, { inputs: { dismiss } })).toMatchObject({
            _tag: "RoadblockError",
            reason: { _tag: "NotARoadblockNumber", dismiss },
          });
        }),
    );

    it.effect("a number the release has no roadblock for, and lists the open ones", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip([open("a"), resolved("b")]);
        expect(yield* failure(world, { inputs: { dismiss: "3" } })).toMatchObject({
          _tag: "RoadblockError",
          reason: {
            _tag: "NoSuchRoadblock",
            number: 3,
            count: 2,
            open: Option.some("roadblock 1 (a)"),
          },
        });
      }),
    );

    it.effect("a roadblock that's already resolved", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip([resolved("a")]);
        expect(yield* failure(world, { inputs: { dismiss: "1" } })).toMatchObject({
          _tag: "RoadblockError",
          reason: {
            _tag: "RoadblockAlreadyCleared",
            number: 1,
            clearing: `resolved, by the deployment of ${String.slice(sha("b"), 0, 7)}`,
            open: Option.none(),
          },
        });
      }),
    );

    it.effect("a roadblock that's already dismissed, so a rerun fails too", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip([open("a"), open("b")]);
        yield* roadblock(world, { inputs: { dismiss: "1" } });
        expect(yield* failure(world, { inputs: { dismiss: "1" } })).toMatchObject({
          _tag: "RoadblockError",
          reason: {
            _tag: "RoadblockAlreadyCleared",
            number: 1,
            clearing: "dismissed",
            open: Option.some("roadblock 2 (b)"),
          },
        });
      }),
    );

    it.effect("an origin with no tip", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        expect(yield* failure(world, { inputs: { reason: "a" } })).toMatchObject({
          _tag: "NoTipError",
          origin: "main",
          purpose: "roadblock",
          sentLatest: Option.none(),
        });
      }),
    );

    it.effect("a configuration with no ledger", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip();
        yield* world.repository.write(
          ".github/narazu.yaml",
          String.replace(CONFIGURATION, "ledger: linear\n", ""),
        );
        expect(yield* failure(world, { inputs: { reason: "a" } })).toMatchObject({
          _tag: "ConfigurationError",
          reason: { _tag: "NoLedger" },
        });
      }),
    );

    it.effect("a run that isn't on a branch, without the `origin` input", () =>
      Effect.gen(function* () {
        const world = yield* worldWithTip();
        expect(
          yield* failure(world, {
            inputs: { reason: "a" },
            environment: { GITHUB_REF: "refs/tags/v1.0.0" },
          }),
        ).toMatchObject({ _tag: "OriginError", reason: { _tag: "NotOnBranch" } });
      }),
    );
  });
});
