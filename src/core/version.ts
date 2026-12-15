import { Array, Function, Option, Order, Result, SemVer, String } from "effect";
import type { Bump } from "./bump.ts";

/** Parses exactly MAJOR.MINOR.PATCH, with no prefix or suffix. */
export function parsePlainVersion(value: string): Option.Option<SemVer.SemVer> {
  return Result.getSuccess(SemVer.parse(value)).pipe(
    Option.filter((version) => !SemVer.isPrerelease(version) && !SemVer.hasBuild(version)),
  );
}

/**
 * Reads a tag as a promoted version: the prefix, then a plain
 * MAJOR.MINOR.PATCH. Tags with prerelease or build suffixes are valid
 * SemVer, but aren't promoted versions, so they're none, as tags in any
 * other format are.
 */
export function promotedVersion(tag: string, prefix: string): Option.Option<SemVer.SemVer> {
  return String.startsWith(tag, prefix)
    ? parsePlainVersion(String.slice(tag, prefix.length))
    : Option.none();
}

export function tagFor(version: SemVer.SemVer, prefix: string): string {
  return `${prefix}${SemVer.format(version)}`;
}

/**
 * The item with the highest version, by SemVer precedence, if there are any.
 * `versionOf` gives each item's version, such as a tag's.
 */
export function highestBy<Item>(
  items: ReadonlyArray<Item>,
  versionOf: (item: Item) => SemVer.SemVer,
): Option.Option<Item> {
  return Array.match(items, {
    onEmpty: () => Option.none(),
    onNonEmpty: (nonEmpty) =>
      Option.some(Array.max(nonEmpty, Order.mapInput(SemVer.Order, versionOf))),
  });
}

const ZERO = SemVer.make({ major: 0, minor: 0, patch: 0 });

/**
 * The base version: the highest promoted version across all origins, or the
 * initial version if that's higher (or there's nothing promoted yet), or 0.0.0.
 */
export function baseVersion(
  promoted: Iterable<SemVer.SemVer>,
  initialVersion: Option.Option<SemVer.SemVer>,
): SemVer.SemVer {
  return highestBy(
    [...promoted, Option.getOrElse(initialVersion, () => ZERO)],
    Function.identity,
  ).pipe(
    // Stryker disable next-line ArrowFunction: the list always has the initial version or 0.0.0, so there's a highest
    Option.getOrElse(() => ZERO),
  );
}

/** Applies a bump to the base version. While the major version is 0, a major bump is a minor. */
export function applyBump(base: SemVer.SemVer, bump: Bump): SemVer.SemVer {
  return SemVer.bump(base, bump === "major" && base.major === 0 ? "minor" : bump);
}
