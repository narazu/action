import semver from "semver";
import type { Bump } from "./bump.ts";

/**
 * Reads a tag as a promoted version: the prefix, then a plain
 * MAJOR.MINOR.PATCH. Tags with prerelease or build suffixes are valid
 * SemVer, but aren't promoted versions, so this returns null for them, as
 * it does for tags in any other format.
 */
export function promotedVersion(tag: string, prefix: string): string | null {
  if (!tag.startsWith(prefix)) return null;
  const rest = tag.slice(prefix.length);
  return isPlainVersion(rest) ? rest : null;
}

/** Whether a string is exactly MAJOR.MINOR.PATCH, with no suffixes. */
export function isPlainVersion(value: string): boolean {
  const parsed = semver.parse(value);
  return (
    parsed !== null &&
    parsed.version === value &&
    parsed.prerelease.length === 0 &&
    parsed.build.length === 0
  );
}

export function tagFor(version: string, prefix: string): string {
  return `${prefix}${version}`;
}

/** The highest of the given versions, by SemVer precedence, or null if there are none. */
export function highestVersion(versions: Iterable<string>): string | null {
  let highest: string | null = null;
  for (const version of versions) {
    if (highest === null || semver.gt(version, highest)) highest = version;
  }
  return highest;
}

/**
 * The base version: the highest promoted version across all origins, or the
 * initial version if that's higher (or there's nothing promoted yet), or 0.0.0.
 */
export function baseVersion(promoted: Iterable<string>, initialVersion: string | null): string {
  return highestVersion([...promoted, initialVersion ?? "0.0.0"]) ?? "0.0.0";
}

/** Applies a bump to the base version. While the major version is 0, a major bump is a minor. */
export function applyBump(base: string, bump: Bump): string {
  const effective = bump === "major" && semver.major(base) === 0 ? "minor" : bump;
  const next = semver.inc(base, effective);
  if (next === null) throw new Error(`Can't apply a ${bump} bump to ${base}.`);
  return next;
}
