import { Array, Option, Record, String } from "effect";
import { type Commit, parseCommit } from "./commits.ts";

export type Bump = "major" | "minor" | "patch";
export type RuleBump = Bump | "none";

/** Which Conventional Commits types bump what. Types not listed don't bump. */
export type BumpRules = Record.ReadonlyRecord<string, RuleBump>;

export const DEFAULT_BUMP_RULES: BumpRules = { fix: "patch", feat: "minor" };

/** The default bump rules, with the configured ones on top. */
export function withDefaultBumpRules(configured: BumpRules): BumpRules {
  return { ...DEFAULT_BUMP_RULES, ...Record.mapKeys(configured, String.toLowerCase) };
}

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

/**
 * A release's bump, part way through its commits.
 *
 * {@link addCommit} changes it in place and returns it: a fold over a long
 * history would otherwise copy it once per commit. Make a new one with
 * {@link startBump} for each release.
 */
export interface BumpInProgress {
  readonly rules: BumpRules;
  readonly contributions: Contribution[];
  /**
   * Reverts seen whose target hasn't been seen yet, by the SHA (possibly
   * abbreviated) they revert. If the target turns up, it's in the release.
   */
  readonly unmatchedReverts: Map<string, { readonly sha: string; readonly index: number }>;
}

const ORDER: Record.ReadonlyRecord<RuleBump, number> = { none: 0, patch: 1, minor: 2, major: 3 };

export function largerBump<T extends RuleBump>(first: T, second: T): T {
  // Stryker disable next-line EqualityOperator: when the two are equal, either answer is the same
  return ORDER[first] >= ORDER[second] ? first : second;
}

export function startBump(rules: BumpRules): BumpInProgress {
  return { rules, contributions: [], unmatchedReverts: new Map() };
}

/**
 * Adds the next commit to a release's bump. Commits must come newest first,
 * as `git log` lists them, so a revert is always seen before its target.
 *
 * - A breaking change is a major, whatever the rules say.
 * - A revert of a commit in the same release cancels that commit's bump.
 *   Reverting the revert brings it back.
 * - A revert is a patch, for a commit outside the release (already
 *   promoted), until its target turns up in the release.
 * - Other commits bump what the rules say for their type.
 */
export function addCommit(progress: BumpInProgress, commit: Commit): BumpInProgress {
  const parsed = parseCommit({ ...commit, sha: flatCopy(commit.sha) });
  const add = (bump: RuleBump, reason: string) =>
    progress.contributions.push({ sha: parsed.sha, bump, reason });

  const revert = takeRevertOf(progress, parsed.sha);
  if (Option.isSome(revert)) {
    // This commit is in the release, so its revert cancels it, and contributes nothing itself.
    progress.contributions[revert.value.index] = {
      sha: revert.value.sha,
      bump: "none",
      reason: `reverts ${short(parsed.sha)} in this release`,
    };
    add("none", `reverted by ${short(revert.value.sha)}`);
  } else if (Option.isSome(parsed.reverts)) {
    progress.unmatchedReverts.set(flatCopy(parsed.reverts.value), {
      sha: parsed.sha,
      index: progress.contributions.length,
    });
    add("patch", `reverts ${short(parsed.reverts.value)}, already promoted`);
  } else if (parsed.breaking) {
    add("major", "breaking change");
  } else if (Option.isNone(parsed.type)) {
    add("none", "no type");
  } else {
    const type = parsed.type.value;
    add(
      Option.getOrElse(Record.get(progress.rules, type), () => "none"),
      `type ${type}`,
    );
  }
  return progress;
}

/**
 * The release's bump, once every commit is added: the largest of its
 * commits' bumps, or a patch if none bumps.
 */
export function finishBump(progress: BumpInProgress): ReleaseBump {
  const contributions = [...progress.contributions];
  const largest = Array.reduce(contributions, "none" as RuleBump, (bump, contribution) =>
    largerBump(bump, contribution.bump),
  );
  return { bump: largest === "none" ? "patch" : largest, contributions };
}

/** A release's bump from all its commits at once, newest first. */
export function releaseBump(commits: Iterable<Commit>, rules: BumpRules): ReleaseBump {
  let progress = startBump(rules);
  for (const commit of commits) progress = addCommit(progress, commit);
  return finishBump(progress);
}

/** Finds and removes the unmatched revert of the commit with this SHA, if there is one. */
function takeRevertOf(progress: BumpInProgress, sha: string) {
  for (const [target, revert] of progress.unmatchedReverts) {
    if (String.startsWith(sha, target)) {
      progress.unmatchedReverts.delete(target);
      return Option.some(revert);
    }
  }
  return Option.none();
}

/**
 * A copy of a string that doesn't share memory with the one it was cut from.
 * JavaScript engines may keep a substring as a view of the whole original
 * string, so keeping a SHA cut out of `git log`'s output would keep that
 * output in memory too, however long the history.
 */
function flatCopy(text: string): string {
  return Array.join(Array.fromIterable(text), "");
}

function short(sha: string): string {
  return String.slice(sha, 0, 7);
}
