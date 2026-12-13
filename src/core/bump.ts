import { type Commit, parseCommit } from "./commits.ts";

export type Bump = "major" | "minor" | "patch";
export type RuleBump = Bump | "none";

/** Which Conventional Commits types bump what. Types not listed don't bump. */
export type BumpRules = Readonly<Record<string, RuleBump>>;

export const DEFAULT_BUMP_RULES: BumpRules = { fix: "patch", feat: "minor" };

/** What one commit contributed to its release's bump. */
export interface Contribution {
  readonly sha: string;
  readonly bump: RuleBump;
  /** Why the commit bumps what it does, for logs and changelogs. */
  readonly reason: string;
}

export interface ReleaseBump {
  /** The largest bump of the release's commits, or a patch if none bumps. */
  readonly bump: Bump;
  /** One per commit, newest first. */
  readonly contributions: readonly Contribution[];
}

const ORDER: Record<RuleBump, number> = { none: 0, patch: 1, minor: 2, major: 3 };

export function largerBump<T extends RuleBump>(a: T, b: T): T {
  return ORDER[a] >= ORDER[b] ? a : b;
}

/**
 * Works out a release's bump from its commits: the ones since the nearest
 * promoted tag, newest first, as `git log` lists them.
 *
 * - A breaking change is a major, whatever the rules say.
 * - A revert of a commit in the same release cancels that commit's bump.
 *   Reverting the revert brings it back.
 * - A revert of a commit outside the release (already promoted) is a patch.
 * - Other commits bump what the rules say for their type.
 * - A release with no bumping commits is a patch.
 */
export function releaseBump(commits: readonly Commit[], rules: BumpRules): ReleaseBump {
  const parsed = commits.map(parseCommit);
  const inRelease = (sha: string) => parsed.find((c) => c.sha.startsWith(sha));

  // Newest first, so a commit's reverts are all seen before it is.
  const cancelledBy = new Map<string, string>();
  const contributions = parsed.map((commit): Contribution => {
    const canceller = cancelledBy.get(commit.sha);
    if (canceller !== undefined) {
      return { sha: commit.sha, bump: "none", reason: `reverted by ${short(canceller)}` };
    }
    if (commit.reverts !== null) {
      const target = inRelease(commit.reverts);
      if (target !== undefined) {
        cancelledBy.set(target.sha, commit.sha);
        return {
          sha: commit.sha,
          bump: "none",
          reason: `reverts ${short(target.sha)} in this release`,
        };
      }
      return {
        sha: commit.sha,
        bump: "patch",
        reason: `reverts ${short(commit.reverts)}, already promoted`,
      };
    }
    if (commit.breaking) {
      return { sha: commit.sha, bump: "major", reason: "breaking change" };
    }
    const bump =
      (commit.type !== null && Object.hasOwn(rules, commit.type)
        ? rules[commit.type]
        : undefined) ?? "none";
    return {
      sha: commit.sha,
      bump,
      reason: commit.type === null ? "no type" : `type ${commit.type}`,
    };
  });

  const largest = contributions.reduce<RuleBump>((acc, c) => largerBump(acc, c.bump), "none");
  return { bump: largest === "none" ? "patch" : largest, contributions };
}

function short(sha: string): string {
  return sha.slice(0, 7);
}
