import { Result, SemVer } from "effect";
import type { Bump } from "./bump.ts";

/** Parses exactly MAJOR.MINOR.PATCH, with no prefix or suffix, or returns null. */
export function parsePlainVersion(value: string): SemVer.SemVer | null {
  const parsed = SemVer.parse(value);
  if (Result.isFailure(parsed)) return null;
  const version = parsed.success;
  return SemVer.isPrerelease(version) || SemVer.hasBuild(version) ? null : version;
}

/**
 * Reads a tag as a promoted version: the prefix, then a plain
 * MAJOR.MINOR.PATCH. Tags with prerelease or build suffixes are valid
 * SemVer, but aren't promoted versions, so this returns null for them, as
 * it does for tags in any other format.
 */
export function promotedVersion(tag: string, prefix: string): SemVer.SemVer | null {
  return tag.startsWith(prefix) ? parsePlainVersion(tag.slice(prefix.length)) : null;
}

export function tagFor(version: SemVer.SemVer, prefix: string): string {
  return `${prefix}${SemVer.format(version)}`;
}

/** The highest of the given versions, by SemVer precedence, or null if there are none. */
export function highestVersion(versions: Iterable<SemVer.SemVer>): SemVer.SemVer | null {
  let highest: SemVer.SemVer | null = null;
  for (const version of versions) {
    if (highest === null || SemVer.isGreaterThan(version, highest)) highest = version;
  }
  return highest;
}

const ZERO = SemVer.make({ major: 0, minor: 0, patch: 0 });

/**
 * The base version: the highest promoted version across all origins, or the
 * initial version if that's higher (or there's nothing promoted yet), or 0.0.0.
 */
export function baseVersion(
  promoted: Iterable<SemVer.SemVer>,
  initialVersion: SemVer.SemVer | null,
): SemVer.SemVer {
  return highestVersion([...promoted, initialVersion ?? ZERO]) ?? ZERO;
}

/** Applies a bump to the base version. While the major version is 0, a major bump is a minor. */
export function applyBump(base: SemVer.SemVer, bump: Bump): SemVer.SemVer {
  return SemVer.bump(base, bump === "major" && base.major === 0 ? "minor" : bump);
}
