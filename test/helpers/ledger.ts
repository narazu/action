import { Array, Effect, Layer, Number, Option, Record, Ref, SemVer } from "effect";
import type { Snapshot, Tip } from "../../src/core/release.ts";
import { Ledger, LedgerError } from "../../src/ledger.ts";

/** Everything the fake ledger holds, for tests to inspect. */
export interface FakeLedgerState {
  /** Origin → its tip. */
  readonly tips: Record.ReadonlyRecord<string, Tip>;
  /** Oldest first. */
  readonly promoted: ReadonlyArray<Snapshot>;
}

/**
 * An in-memory ledger, and the state it keeps. It holds everything a real
 * ledger holds, and enforces the same rules: the contract tests run against
 * both.
 */
export const makeFakeLedger = Effect.gen(function* () {
  const state = yield* Ref.make<FakeLedgerState>({ tips: {}, promoted: [] });
  const nextId = yield* Ref.make(1);

  const ledger = Ledger.of({
    tip: (origin) => Effect.map(Ref.get(state), (current) => Record.get(current.tips, origin)),

    open: (release) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        if (Record.has(current.tips, release.origin)) {
          return yield* new LedgerError({
            message: `The origin \`${release.origin}\` already has a tip.`,
          });
        }
        const tip: Tip = {
          id: `release-${yield* Ref.getAndUpdate(nextId, Number.increment)}`,
          release,
        };
        yield* Ref.set(state, { ...current, tips: Record.set(current.tips, release.origin, tip) });
        return tip;
      }),

    update: (tip) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        const existing = Record.get(current.tips, tip.release.origin);
        if (Option.isNone(existing) || existing.value.id !== tip.id) {
          return yield* new LedgerError({
            message: `The release ${tip.id} isn't the tip of \`${tip.release.origin}\`.`,
          });
        }
        yield* Ref.set(state, {
          ...current,
          tips: Record.set(current.tips, tip.release.origin, tip),
        });
      }),

    markPromoted: (snapshot) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        const alreadyPromoted = Array.some(
          current.promoted,
          (promoted) => promoted.origin === snapshot.origin && promoted.id === snapshot.id,
        );
        if (alreadyPromoted) return;
        const tip = Record.get(current.tips, snapshot.origin);
        if (Option.isNone(tip) || tip.value.id !== snapshot.id) {
          return yield* new LedgerError({
            message: `The release ${snapshot.id} isn't the tip of \`${snapshot.origin}\`.`,
          });
        }
        yield* Ref.set(state, {
          tips: Record.remove(current.tips, snapshot.origin),
          promoted: Array.append(current.promoted, snapshot),
        });
      }),

    snapshot: (origin, version) =>
      Effect.map(Ref.get(state), (current) =>
        Array.findFirst(
          current.promoted,
          (promoted) =>
            promoted.origin === origin && SemVer.Equivalence(promoted.versions.final, version),
        ),
      ),
  });

  return { ledger, state };
});

/** The fake ledger as a layer, for tests that don't inspect it. */
export const fakeLedgerLayer = Layer.effect(
  Ledger,
  Effect.map(makeFakeLedger, ({ ledger }) => ledger),
);
