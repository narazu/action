import { Context, type Effect, Layer, Schema } from "effect";
import type { Snapshot } from "./core/release.ts";
import { GitHubFailure, GitHubRepositoryNotFound } from "./github/errors.ts";

/**
 * Narazu couldn't check whether the publisher has the release already, so
 * it didn't write it, to write each release once.
 */
export class ExistingReleaseUnreadable extends Schema.TaggedError<ExistingReleaseUnreadable>()(
  "ExistingReleaseUnreadable",
  { reason: GitHubFailure },
) {
  override get message() {
    return `It looks for an earlier run's release of the tag first, and couldn't: ${this.reason.message}`;
  }
}

/**
 * A publisher couldn't write the release. The reason says why. Its message,
 * which says what to do about it, is kept in the ledger as the publication's
 * problem.
 */
export class PublishError extends Schema.TaggedError<PublishError>()("PublishError", {
  /** The release's Git tag, which the publisher shows it by. */
  tag: Schema.String,
  reason: Schema.Union([
    ...GitHubFailure.members,
    GitHubRepositoryNotFound,
    ExistingReleaseUnreadable,
  ]),
}) {
  override get message() {
    return `Narazu couldn't create the release ${this.tag}. ${this.reason.message}`;
  }
}

/** A backend that promoted releases are sent to. */
export interface Publisher {
  /** The backend's name under `backends`, which the ledger keeps its publications by. */
  readonly name: string;
  /** What people know it as, for messages, such as `GitHub Releases`. */
  readonly title: string;
  /**
   * Writes the release, and gives the URL where the publisher shows it. Safe
   * to repeat: a publisher that finds the release written already succeeds
   * with what it finds, so it writes each release once.
   */
  readonly publish: (snapshot: Snapshot) => Effect.Effect<string, PublishError>;
}

/**
 * The publishers: every backend under `backends` other than the ledger,
 * among those that can publish. In the order they're configured.
 */
export class Publishers extends Context.Service<Publishers, ReadonlyArray<Publisher>>()(
  "narazu/Publishers",
) {
  /** When the configuration has no publishers. */
  static readonly none = Layer.succeed(Publishers, []);
}
