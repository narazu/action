import { Context, Effect, Layer, Schema } from "effect";
import { LinearFailure } from "./backends/linear/failures.ts";
import type { Commit } from "./core/commits.ts";

/**
 * The issue tracker couldn't be read, or answered something Narazu can't
 * make sense of. The reason says which, and its message what to do about it.
 */
export class IssueTrackerError extends Schema.TaggedError<IssueTrackerError>()(
  "IssueTrackerError",
  { reason: LinearFailure },
) {
  override get message() {
    return this.reason.message;
  }
}

/** What a deployment brings in, for the issue tracker to find the issues it ships. */
export interface Changes {
  /** The commits the deployment brings in. */
  readonly commits: ReadonlyArray<Commit>;
  /** The URLs of the pull requests those commits merged. */
  readonly pullRequests: ReadonlyArray<string>;
}

/**
 * The issue tracker: the backend that holds the issues roadblocks link to.
 * It finds the issues a deployment ships, which tell which roadblocks the
 * deployment fixes. The configuration's `issues` picks the backend.
 */
export class IssueTracker extends Context.Service<
  IssueTracker,
  {
    /**
     * The identifiers of the issues the changes ship: those their commits
     * name, and those linked to their pull requests. Each once, in the order
     * they're found.
     */
    readonly shipped: (changes: Changes) => Effect.Effect<ReadonlyArray<string>, IssueTrackerError>;
  }
>()("narazu/IssueTracker") {
  /**
   * When the configuration names no issue tracker: nothing is shipped, so a
   * deployment resolves only the roadblocks with no linked issues.
   */
  static readonly none = Layer.succeed(
    IssueTracker,
    IssueTracker.of({ shipped: () => Effect.succeed([]) }),
  );
}
