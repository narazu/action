import { Array, type DateTime, Option, type Record, type SemVer } from "effect";
import type { RuleBump } from "./bump.ts";

/** A record that a workflow deployed a commit of a release to an environment. */
export interface Deployment {
  readonly environment: string;
  readonly commit: string;
  readonly at: DateTime.Utc;
  /** The URL of the workflow run that deployed it. */
  readonly run: string;
}

/** How a roadblock was cleared. */
export type Clearing =
  | {
      readonly _tag: "Resolved";
      readonly at: DateTime.Utc;
      /** The commit of the fix: the deployment that resolved it. */
      readonly commit: string;
    }
  | {
      readonly _tag: "Dismissed";
      readonly at: DateTime.Utc;
      readonly note: Option.Option<string>;
      /** The URL of the workflow run that dismissed it. None if it was dismissed in the ledger. */
      readonly run: Option.Option<string>;
    };

/**
 * A problem raised against an unpromoted release. Its number is its place
 * among the release's roadblocks, starting at 1: they're never removed, so it
 * doesn't change.
 */
export interface Roadblock {
  /** None for a roadblock raised in the ledger without one. */
  readonly reason: Option.Option<string>;
  /** The issues a fix has to reference. With none, any deployment resolves it. */
  readonly issues: ReadonlyArray<string>;
  /** When it was raised. */
  readonly raised: DateTime.Utc;
  /** The URL of the workflow run that raised it. None if it was raised in the ledger. */
  readonly run: Option.Option<string>;
  readonly cleared: Option.Option<Clearing>;
}

/** What the ledger keeps about an unpromoted release. */
export interface UnpromotedRelease {
  readonly origin: string;
  readonly versions: {
    readonly projected: SemVer.SemVer;
    readonly base: SemVer.SemVer;
  };
  /** Oldest first. A release opens with its first deployment. */
  readonly deployments: Array.NonEmptyReadonlyArray<Deployment>;
  /** Oldest first, cleared ones included. */
  readonly roadblocks: ReadonlyArray<Roadblock>;
  /** The issues it ships, as the issue tracker found them, in the order they were found. */
  readonly issues: ReadonlyArray<string>;
}

/** An origin's tip: its unpromoted release, with the ledger's ID for it. */
export interface Tip {
  readonly id: string;
  readonly release: UnpromotedRelease;
}

/** Where an unpromoted release is. Promoted releases aren't tips. */
export type Stage =
  | { readonly _tag: "Deployed"; readonly environment: string }
  | { readonly _tag: "Roadblocked" };

/** A commit in a promoted release, as its snapshot keeps it. */
export interface ReleaseCommit {
  readonly sha: string;
  readonly message: string;
  readonly author: string;
  readonly bump: RuleBump;
}

export interface Promotion {
  readonly at: DateTime.Utc;
  readonly commit: string;
  readonly tag: string;
  /** The URL of the workflow run that promoted it. */
  readonly run: string;
}

/** The release record, frozen when the release is promoted. */
export interface Snapshot {
  readonly origin: string;
  /** The ledger's ID for the release. */
  readonly id: string;
  readonly versions: {
    readonly final: SemVer.SemVer;
    readonly base: SemVer.SemVer;
  };
  /** From the base to the release's commit, oldest first. */
  readonly commits: ReadonlyArray<ReleaseCommit>;
  readonly deployments: Array.NonEmptyReadonlyArray<Deployment>;
  readonly roadblocks: ReadonlyArray<Roadblock>;
  /** The issues it ships, as the issue tracker found them. */
  readonly issues: ReadonlyArray<string>;
  readonly promotion: Promotion;
}

/**
 * The result of sending a promoted release to one publisher. Running
 * `narazu/action/promote` again retries the failed ones.
 */
export type Publication =
  | {
      readonly _tag: "Succeeded";
      readonly at: DateTime.Utc;
      /** The URL of the workflow run that published it. */
      readonly run: string;
      /** Where the publisher shows the release. */
      readonly url: string;
    }
  | {
      readonly _tag: "Failed";
      readonly at: DateTime.Utc;
      /** The URL of the workflow run that tried. */
      readonly run: string;
      /** What went wrong, as the publisher said. */
      readonly problem: string;
    };

/** A promoted release's latest publication to each publisher, by the publisher's name. */
export type Publications = Record.ReadonlyRecord<string, Publication>;

export const isCleared = (roadblock: Roadblock): boolean => Option.isSome(roadblock.cleared);

/** The roadblocks that block promotion: the ones not cleared yet. */
export const openRoadblocks = (release: UnpromotedRelease): ReadonlyArray<Roadblock> =>
  Array.filter(release.roadblocks, (roadblock) => !isCleared(roadblock));

/** The release's latest deployment, whose commit is the release's commit. */
export const latestDeployment = (release: UnpromotedRelease): Deployment =>
  Array.lastNonEmpty(release.deployments);

/**
 * The release's stage: roadblocked while any roadblock isn't cleared, and
 * otherwise the environment of its latest deployment. So a release whose
 * roadblocks are cleared goes back to the last environment it was deployed
 * to: a dismissed roadblock leaves it where it was, and a fix, being a
 * deployment, takes it to the fix's environment.
 */
export function stageOf(release: UnpromotedRelease): Stage {
  return Array.isReadonlyArrayNonEmpty(openRoadblocks(release))
    ? { _tag: "Roadblocked" }
    : { _tag: "Deployed", environment: latestDeployment(release).environment };
}

/** The note on roadblocks that a person dismissed by moving the release out of the roadblocked stage. */
export const MOVED_OUT_OF_ROADBLOCKED = "Moved out of the roadblocked stage in the ledger.";

/**
 * Takes in what a person changed by moving the release between stages in the
 * ledger's own UI, which Narazu's record doesn't know about yet:
 *
 * - Moved to the roadblocked stage: a roadblock with no reason and no linked
 *   issues, raised `now`, which any deployment resolves.
 * - Moved out of it: the open roadblocks are dismissed `now`.
 *
 * Moves between environments aren't taken in: deployments decide those.
 */
export function withLedgerStage(
  release: UnpromotedRelease,
  roadblockedInLedger: boolean,
  now: DateTime.Utc,
): UnpromotedRelease {
  const roadblocked = Array.isReadonlyArrayNonEmpty(openRoadblocks(release));
  if (roadblockedInLedger && !roadblocked) {
    const roadblock: Roadblock = {
      reason: Option.none(),
      issues: [],
      raised: now,
      run: Option.none(),
      cleared: Option.none(),
    };
    return { ...release, roadblocks: Array.append(release.roadblocks, roadblock) };
  }
  if (!roadblockedInLedger && roadblocked) {
    const dismissal: Clearing = {
      _tag: "Dismissed",
      at: now,
      note: Option.some(MOVED_OUT_OF_ROADBLOCKED),
      run: Option.none(),
    };
    return {
      ...release,
      roadblocks: Array.map(release.roadblocks, (roadblock) =>
        isCleared(roadblock) ? roadblock : { ...roadblock, cleared: Option.some(dismissal) },
      ),
    };
  }
  return release;
}
