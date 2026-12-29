import { Array, type SemVer } from "effect";
import type { Contribution } from "./bump.ts";
import type { Commit } from "./commits.ts";
import type { Promotion, Snapshot, Tip } from "./release.ts";

/** What promoting fixes about a release, on top of what the ledger holds. */
export interface Promoting {
  readonly versions: { readonly final: SemVer.SemVer; readonly base: SemVer.SemVer };
  /** From the base to the release's commit, newest first, as Git gives them. */
  readonly commits: ReadonlyArray<Commit>;
  /**
   * What each commit contributed to the bump, as the projection worked it
   * out: one per commit, in the same order.
   */
  readonly contributions: ReadonlyArray<Contribution>;
  readonly promotion: Promotion;
}

/**
 * The tip's release record, frozen: its snapshot. Each commit keeps the bump
 * it contributed, oldest commit first.
 */
export function takeSnapshot(tip: Tip, promoting: Promoting): Snapshot {
  return {
    origin: tip.release.origin,
    id: tip.id,
    versions: promoting.versions,
    commits: Array.reverse(
      Array.zipWith(promoting.commits, promoting.contributions, (commit, contribution) => ({
        sha: commit.sha,
        message: commit.message,
        author: commit.author,
        bump: contribution.bump,
      })),
    ),
    deployments: tip.release.deployments,
    roadblocks: tip.release.roadblocks,
    issues: tip.release.issues,
    promotion: promoting.promotion,
  };
}
