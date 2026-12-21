import { type Config, Context, Effect, Layer, Option } from "effect";
import { linearIssueTracker } from "./backends/linear/issue-tracker.ts";
import { linearLedger } from "./backends/linear/ledger.ts";
import { LinearClient } from "./backends/linear/client.ts";
import type { Configuration } from "./configuration.ts";
import { IssueTracker } from "./issue-tracker.ts";
import { Ledger, LedgerError } from "./ledger.ts";

/** What building the backends can fail with: a backend's own check, or an input it reads. */
export type BackendsError = LedgerError | Config.ConfigError;

/**
 * The backends the configuration picks, in the roles it gives them. An
 * action reads its configuration first, and then asks for them.
 */
export class Backends extends Context.Service<
  Backends,
  {
    /** The ledger, and the issue tracker or `IssueTracker.none`. */
    readonly layerFor: (
      configuration: Configuration,
    ) => Layer.Layer<Ledger | IssueTracker, BackendsError>;
  }
>()("narazu/Backends") {
  /** The backends the configuration picks, with their real layers. */
  static readonly layer = Layer.succeed(
    Backends,
    Backends.of({ layerFor: (configuration) => liveBackends(configuration, LinearClient.layer) }),
  );
}

/**
 * The real backends the configuration picks, talking to Linear through
 * `linearClient`. Fails if the configuration names no ledger.
 */
export function liveBackends(
  configuration: Configuration,
  linearClient: Layer.Layer<LinearClient, Config.ConfigError>,
): Layer.Layer<Ledger | IssueTracker, BackendsError> {
  // Linear is the only backend, so a ledger or an issue tracker is Linear.
  const linear = configuration.backends.linear;
  const ledger = Option.match(
    Option.flatMap(configuration.ledger, () => linear),
    {
      onNone: () =>
        Layer.effect(
          Ledger,
          Effect.fail(
            new LedgerError({
              message:
                "The configuration names no ledger, so there's nowhere to record releases. Set `ledger` to one of the `backends`.",
            }),
          ),
        ),
      onSome: linearLedger,
    },
  );
  const issueTracker = Option.isSome(Option.flatMap(configuration.issueTracker, () => linear))
    ? linearIssueTracker
    : IssueTracker.none;
  return Layer.mergeAll(ledger, issueTracker).pipe(Layer.provide(linearClient));
}
