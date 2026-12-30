import { Array, Effect, Layer, Number, Option, Record, Ref, SemVer } from "effect";
import type { Publications, Snapshot, Tip } from "../../src/core/release.ts";
import { Ledger, LedgerError, NotPromoted, NotTip, TipTaken } from "../../src/ledger.ts";

/** Everything the fake ledger holds, for tests to inspect. */
export interface FakeLedgerState {
  /** Origin → its tip. */
  readonly tips: Record.ReadonlyRecord<string, Tip>;
  /** Oldest first. */
  readonly promoted: ReadonlyArray<Snapshot>;
  /** A promoted release's ID → its publications. */
  readonly publications: Record.ReadonlyRecord<string, Publications>;
}

/**
 * An in-memory ledger, and the state it keeps. It holds everything a real
 * ledger holds, and enforces the same rules: the contract tests run against
 * both.
 */
const promotedRelease = (current: FakeLedgerState, snapshot: Snapshot) =>
  Array.findFirst(
    current.promoted,
    (promoted) => promoted.origin === snapshot.origin && promoted.id === snapshot.id,
  );

const requirePromoted = (current: FakeLedgerState, snapshot: Snapshot) =>
  Option.isSome(promotedRelease(current, snapshot))
    ? Effect.void
    : Effect.fail(new LedgerError({ reason: new NotPromoted({ release: snapshot.id }) }));

export const makeFakeLedger = Effect.gen(function* () {
  const state = yield* Ref.make<FakeLedgerState>({ tips: {}, promoted: [], publications: {} });
  const nextId = yield* Ref.make(1);

  const ledger = Ledger.of({
    tip: (origin) => Effect.map(Ref.get(state), (current) => Record.get(current.tips, origin)),

    open: (release) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        const existing = Record.get(current.tips, release.origin);
        if (Option.isSome(existing)) {
          return yield* new LedgerError({
            reason: new TipTaken({ origin: release.origin, tip: existing.value.id }),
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
            reason: new NotTip({ release: tip.id, origin: tip.release.origin }),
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
        const kept = promotedRelease(current, snapshot);
        if (Option.isSome(kept)) return kept.value;
        const tip = Record.get(current.tips, snapshot.origin);
        if (Option.isNone(tip) || tip.value.id !== snapshot.id) {
          return yield* new LedgerError({
            reason: new NotTip({ release: snapshot.id, origin: snapshot.origin }),
          });
        }
        yield* Ref.set(state, {
          ...current,
          tips: Record.remove(current.tips, snapshot.origin),
          promoted: Array.append(current.promoted, snapshot),
        });
        return snapshot;
      }),

    snapshot: (origin, version) =>
      Effect.map(Ref.get(state), (current) =>
        Array.findFirst(
          current.promoted,
          (promoted) =>
            promoted.origin === origin && SemVer.Equivalence(promoted.versions.final, version),
        ),
      ),

    publications: (snapshot) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        yield* requirePromoted(current, snapshot);
        return Option.getOrElse(Record.get(current.publications, snapshot.id), () => ({}));
      }),

    recordPublications: (snapshot, publications) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        yield* requirePromoted(current, snapshot);
        yield* Ref.set(state, {
          ...current,
          publications: Record.set(current.publications, snapshot.id, publications),
        });
      }),
  });

  return { ledger, state };
});

/** The fake ledger as a layer, for tests that don't inspect it. */
export const fakeLedgerLayer = Layer.effect(
  Ledger,
  Effect.map(makeFakeLedger, ({ ledger }) => ledger),
);
