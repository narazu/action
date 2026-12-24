import { Array, type DateTime, Option, Result, String } from "effect";
import type { Clearing, Roadblock, UnpromotedRelease } from "./release.ts";

/** A roadblock and its number: its place among the release's roadblocks, starting at 1. */
export interface NumberedRoadblock {
  readonly number: number;
  readonly roadblock: Roadblock;
}

/** The release's roadblocks that aren't cleared, with their numbers. */
export const numberedOpenRoadblocks = (
  release: UnpromotedRelease,
): ReadonlyArray<NumberedRoadblock> =>
  Array.filterMap(release.roadblocks, (roadblock, index) =>
    Option.isNone(roadblock.cleared)
      ? Result.succeed({ number: index + 1, roadblock })
      : Result.failVoid,
  );

/** The open roadblocks, as "roadblock 1 (reason) and roadblock 3 (reason)". None if there are none. */
export const describeOpenRoadblocks = (release: UnpromotedRelease): Option.Option<string> =>
  Option.map(
    Option.liftPredicate(numberedOpenRoadblocks(release), Array.isReadonlyArrayNonEmpty),
    (open) => {
      const described = Array.map(open, ({ number, roadblock }) =>
        Option.match(roadblock.reason, {
          onSome: (reason) => `roadblock ${number} (${reason})`,
          onNone: () => `roadblock ${number} (raised in the ledger, with no reason)`,
        }),
      );
      const others = Array.initNonEmpty(described);
      const last = Array.lastNonEmpty(described);
      return Array.isReadonlyArrayNonEmpty(others)
        ? `${Array.join(others, ", ")} and ${last}`
        : last;
    },
  );

/** What a workflow run raises. */
export interface Raising {
  readonly reason: string;
  readonly issues: ReadonlyArray<string>;
  readonly at: DateTime.Utc;
  readonly run: string;
}

export interface RaisedRoadblock {
  readonly release: UnpromotedRelease;
  /** The number of the roadblock raised. */
  readonly number: number;
}

/** Raises a roadblock on the release, as the last of its roadblocks. */
export function raiseRoadblock(release: UnpromotedRelease, raising: Raising): RaisedRoadblock {
  const roadblock: Roadblock = {
    reason: Option.some(raising.reason),
    issues: raising.issues,
    raised: raising.at,
    run: Option.some(raising.run),
    cleared: Option.none(),
  };
  return {
    release: { ...release, roadblocks: Array.append(release.roadblocks, roadblock) },
    number: release.roadblocks.length + 1,
  };
}

/** What a workflow run dismisses a roadblock with. */
export interface Dismissal {
  readonly at: DateTime.Utc;
  readonly note: Option.Option<string>;
  readonly run: string;
}

/** Why a roadblock can't be dismissed. */
export type DismissalRefusal =
  | { readonly _tag: "NoSuchRoadblock"; readonly count: number }
  | { readonly _tag: "AlreadyCleared"; readonly clearing: Clearing };

/**
 * Dismisses the roadblock with that number. Refuses a number the release has
 * no roadblock for, and a roadblock that's already cleared.
 */
export function dismissRoadblock(
  release: UnpromotedRelease,
  number: number,
  dismissal: Dismissal,
): Result.Result<UnpromotedRelease, DismissalRefusal> {
  const index = number - 1;
  return Option.match(Array.get(release.roadblocks, index), {
    onNone: () =>
      Result.fail({ _tag: "NoSuchRoadblock", count: release.roadblocks.length } as const),
    onSome: (roadblock) =>
      Option.match(roadblock.cleared, {
        onSome: (clearing) => Result.fail({ _tag: "AlreadyCleared", clearing } as const),
        onNone: () => {
          const cleared: Clearing = {
            _tag: "Dismissed",
            at: dismissal.at,
            note: dismissal.note,
            run: Option.some(dismissal.run),
          };
          return Result.succeed({
            ...release,
            roadblocks: Array.map(release.roadblocks, (each, eachIndex) =>
              eachIndex === index ? { ...roadblock, cleared: Option.some(cleared) } : each,
            ),
          });
        },
      }),
  });
}

/**
 * The issue IDs in an `issues` input: separated by commas, whitespace or new
 * lines, uppercased, without duplicates, in the order given.
 */
export const parseIssues = (input: string): ReadonlyArray<string> =>
  Array.dedupe(
    Array.map(Array.filter(String.split(input, /[\s,]/), String.isNonEmpty), String.toUpperCase),
  );
