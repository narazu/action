import { Context, Effect, Option, Schema, type SemVer } from "effect";
import { LinearFailure, LinearLedgerProblem } from "./backends/linear/failures.ts";
import type { Publications, Snapshot, Tip, UnpromotedRelease } from "./core/release.ts";

/** The origin has a tip already, so another release can't be opened. */
export class TipTaken extends Schema.TaggedError<TipTaken>()("TipTaken", {
  origin: Schema.String,
  /** The ledger's ID for the tip it has. */
  tip: Schema.String,
}) {
  override get message() {
    return `The origin \`${this.origin}\` already has a tip, ${this.tip}.`;
  }
}

/** The release isn't its origin's tip any more, so it can't be changed as one. */
export class NotTip extends Schema.TaggedError<NotTip>()("NotTip", {
  /** How the ledger names the release, such as its URL. */
  release: Schema.String,
  origin: Schema.String,
}) {
  override get message() {
    return `The release ${this.release} isn't the tip of \`${this.origin}\`.`;
  }
}

/** The release isn't promoted, so it has no publications. */
export class NotPromoted extends Schema.TaggedError<NotPromoted>()("NotPromoted", {
  release: Schema.String,
}) {
  override get message() {
    return `The release ${this.release} isn't promoted, so it has no publications.`;
  }
}

/** The configuration's ledger isn't set up under `backends`. */
export class LedgerNotABackend extends Schema.TaggedError<LedgerNotABackend>()(
  "LedgerNotABackend",
  {
    ledger: Schema.String,
  },
) {
  override get message() {
    return `The ledger \`${this.ledger}\` isn't set up under \`backends\`.`;
  }
}

/**
 * The ledger couldn't be read or written, refused a change, or holds
 * something Narazu can't make sense of. The reason says which, and its
 * message what to do about it.
 */
export class LedgerError extends Schema.TaggedError<LedgerError>()("LedgerError", {
  reason: Schema.Union([
    TipTaken,
    NotTip,
    NotPromoted,
    LedgerNotABackend,
    ...LinearFailure.members,
    ...LinearLedgerProblem.members,
  ]),
}) {
  override get message() {
    return this.reason.message;
  }
}

/**
 * The ledger: the one backend that holds the unpromoted releases. Narazu
 * reads the state from it, and keeps none of its own between runs. The
 * configuration's `ledger` picks the backend that provides it.
 *
 * Origins are named as in the configuration.
 */
export class Ledger extends Context.Service<
  Ledger,
  {
    /** The origin's tip, if it has one. */
    readonly tip: (origin: string) => Effect.Effect<Option.Option<Tip>, LedgerError>;
    /** Opens a release as its origin's tip. Fails if the origin has one already. */
    readonly open: (release: UnpromotedRelease) => Effect.Effect<Tip, LedgerError>;
    /** Replaces what the ledger holds about a tip. */
    readonly update: (tip: Tip) => Effect.Effect<void, LedgerError>;
    /**
     * Marks the release promoted, with its snapshot, so that it's no longer
     * its origin's tip. The snapshot is written once: marking a release
     * promoted again keeps the first one. Gives the snapshot it keeps.
     */
    readonly markPromoted: (snapshot: Snapshot) => Effect.Effect<Snapshot, LedgerError>;
    /** The snapshot of the origin's promoted release with that version, if the ledger has it. */
    readonly snapshot: (
      origin: string,
      version: SemVer.SemVer,
    ) => Effect.Effect<Option.Option<Snapshot>, LedgerError>;
    /** The promoted release's latest publications. None before any were recorded. */
    readonly publications: (snapshot: Snapshot) => Effect.Effect<Publications, LedgerError>;
    /** Replaces the promoted release's publications. */
    readonly recordPublications: (
      snapshot: Snapshot,
      publications: Publications,
    ) => Effect.Effect<void, LedgerError>;
  }
>()("narazu/Ledger") {}

/** The origin has no tip, so there's no release for the action to work on. */
export class NoTipError extends Schema.TaggedError<NoTipError>()("NoTipError", {
  origin: Schema.String,
  /** What the action would have done to the tip, such as `promote`. */
  purpose: Schema.String,
  /** The latest promoted release, when promote found it sent to every publisher already. */
  sentLatest: Schema.Option(Schema.String),
}) {
  override get message() {
    const noTip = `The origin \`${this.origin}\` has no unpromoted release, so there's nothing to ${this.purpose}`;
    return Option.match(this.sentLatest, {
      onNone: () => `${noTip}.`,
      onSome: (version) =>
        `${noTip}, and its latest promoted release, ${version}, has been sent to every publisher.`,
    });
  }
}

/**
 * The origin's tip, for an action that works on it. Fails if the origin has
 * none. `purpose` is what the action does to it, such as `promote`.
 */
export const requireTip = Effect.fnUntraced(function* (origin: string, purpose: string) {
  const tip = yield* (yield* Ledger).tip(origin);
  if (Option.isNone(tip)) {
    return yield* new NoTipError({ origin, purpose, sentLatest: Option.none() });
  }
  return tip.value;
});
