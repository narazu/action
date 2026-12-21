/**
 * Turning what goes wrong in a call to Linear into an error that says what
 * Narazu was doing: a `LedgerError` for the ledger, and an
 * `IssueTrackerError` for the issue tracker.
 */
import { Array, Effect } from "effect";
import type { GraphQLClientError } from "effect/graphql";
import { IssueTrackerError } from "../../issue-tracker.ts";
import { LedgerError } from "../../ledger.ts";

/** What went wrong in a call to Linear, in words. */
function describeLinearError(error: GraphQLClientError.GraphQLClientError): string {
  const reason = error.reason;
  if (reason._tag === "ResponseError") {
    const messages = Array.join(
      Array.map(reason.errors, (graphQLError) => graphQLError.message),
      "; ",
    );
    const authentication = Array.some(
      reason.errors,
      (graphQLError) => graphQLError.extensions?.["code"] === "AUTHENTICATION_ERROR",
    );
    return authentication
      ? `${messages}. Check the \`linear-api-key\` input: it must be a Linear API key that can read issues, and read and write releases. Keep the key in a repository secret, and set the input from it in your workflow, such as \`linear-api-key: \${{ secrets.LINEAR_API_KEY }}\`.`
      : messages;
  }
  if (reason._tag === "DecodeError") {
    return `Linear's answer isn't what Narazu expects (${reason.message}). Linear may have changed its API.`;
  }
  return reason.message;
}

/** The helpers for calls to Linear, failing with the errors `makeError` makes. */
const failingWith = <E>(makeError: (message: string) => E) => ({
  /** Runs a call to Linear, turning its errors into ones that say what Narazu was doing. */
  calling:
    (doing: string) =>
    <A, R>(effect: Effect.Effect<A, GraphQLClientError.GraphQLClientError, R>) =>
      Effect.mapError(effect, (error) =>
        makeError(`Linear failed while ${doing}: ${describeLinearError(error)}`),
      ),
  /** Fails if Linear answered a mutation with `success: false`, which it does without an error. */
  succeeded:
    (doing: string) =>
    (success: boolean): Effect.Effect<void, E> =>
      success
        ? Effect.void
        : Effect.fail(makeError(`Linear refused ${doing}, without saying why.`)),
});

/** For the ledger. */
export const { calling, succeeded } = failingWith((message) => new LedgerError({ message }));

/** For the issue tracker, which only reads. */
export const { calling: callingForIssues } = failingWith(
  (message) => new IssueTrackerError({ message }),
);
