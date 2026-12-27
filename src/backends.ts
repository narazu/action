import { type Config, Context, Effect, Layer, Option } from "effect";
import { GitHubClient } from "./github/client.ts";
import { githubPublisher } from "./backends/github/publisher.ts";
import { linearIssueTracker } from "./backends/linear/issue-tracker.ts";
import { linearLedger } from "./backends/linear/ledger.ts";
import { LinearClient } from "./backends/linear/client.ts";
import type { LedgerConfiguration } from "./configuration.ts";
import { IssueTracker } from "./issue-tracker.ts";
import { Ledger, LedgerError } from "./ledger.ts";
import { Publishers } from "./publisher.ts";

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
      configuration: LedgerConfiguration,
    ) => Layer.Layer<Ledger | IssueTracker, BackendsError>;
    /**
     * The publishers, for the action that publishes. Apart from the other
     * roles, since a publisher may need inputs only that action has.
     */
    readonly publishersFor: (
      configuration: LedgerConfiguration,
    ) => Layer.Layer<Publishers, BackendsError>;
  }
>()("narazu/Backends") {
  /** The backends the configuration picks, with their real layers. */
  static readonly layer = Layer.succeed(
    Backends,
    Backends.of({
      layerFor: (configuration) => liveBackends(configuration, LinearClient.layer),
      publishersFor: (configuration) => livePublishers(configuration, GitHubClient.layer),
    }),
  );
}

/**
 * The real backends the configuration picks, talking to Linear through
 * `linearClient`.
 */
export function liveBackends(
  configuration: LedgerConfiguration,
  linearClient: Layer.Layer<LinearClient, Config.ConfigError>,
): Layer.Layer<Ledger | IssueTracker, BackendsError> {
  // Linear is the only backend, so a ledger or an issue tracker is Linear.
  const linear = configuration.backends.linear;
  const ledger = Option.match(linear, {
    // The configuration's own checks refuse a ledger that isn't set up under `backends`.
    onNone: () =>
      Layer.effect(
        Ledger,
        Effect.fail(
          new LedgerError({
            message: `The ledger \`${configuration.ledger}\` isn't set up under \`backends\`.`,
          }),
        ),
      ),
    onSome: linearLedger,
  });
  const issueTracker = Option.isSome(Option.flatMap(configuration.issueTracker, () => linear))
    ? linearIssueTracker
    : IssueTracker.none;
  return Layer.mergeAll(ledger, issueTracker).pipe(Layer.provide(linearClient));
}

/**
 * The real publishers the configuration picks, talking to GitHub through
 * `githubClient`. GitHub Releases is the only one, and can't be the ledger.
 */
export function livePublishers(
  configuration: LedgerConfiguration,
  githubClient: Layer.Layer<GitHubClient, Config.ConfigError>,
): Layer.Layer<Publishers, BackendsError> {
  if (Option.isNone(configuration.backends.github)) return Publishers.none;
  return Layer.effect(
    Publishers,
    Effect.map(githubPublisher(configuration.tagPrefix), (publisher) => [publisher]),
  ).pipe(Layer.provide(githubClient));
}
