/**
 * Turning what goes wrong in a call to Linear into an error that says what
 * Narazu was doing: a `LedgerError` for the ledger, and an
 * `IssueTrackerError` for the issue tracker.
 */
import { Effect } from "effect";
import type { GraphQLClientError } from "effect/graphql";
import { IssueTrackerError } from "../../issue-tracker.ts";
import { LedgerError } from "../../ledger.ts";
import { type LinearFailure, LinearRefused, linearFailure } from "./failures.ts";

/** The helpers for calls to Linear, failing with the errors `makeError` makes. */
const failingWith = <E>(makeError: (reason: LinearFailure) => E) => ({
  /** Runs a call to Linear, turning its errors into ones that say what Narazu was doing. */
  calling:
    (doing: string) =>
    <A, R>(effect: Effect.Effect<A, GraphQLClientError.GraphQLClientError, R>) =>
      Effect.mapError(effect, (error) => makeError(linearFailure(doing, error))),
  /** Fails if Linear answered a mutation with `success: false`, which it does without an error. */
  succeeded:
    (doing: string) =>
    (success: boolean): Effect.Effect<void, E> =>
      success ? Effect.void : Effect.fail(makeError(new LinearRefused({ doing }))),
});

/** For the ledger. */
export const { calling, succeeded } = failingWith((reason) => new LedgerError({ reason }));

/** For the issue tracker, which only reads. */
export const { calling: callingForIssues } = failingWith(
  (reason) => new IssueTrackerError({ reason }),
);
