import { Array, Number, Option, String } from "effect";

/** A squash merge's subject, which GitHub ends with the pull request's number: `Add the ledger (#5)`. */
const SQUASH_SUBJECT = /\(#(\d+)\)$/;
/** A merge commit's subject, as GitHub writes it: `Merge pull request #5 from narazu/nar-2`. */
const MERGE_SUBJECT = /^Merge pull request #(\d+) from /;

/**
 * The number of the pull request a commit merged, read from the subject that
 * GitHub writes for a squash merge or a merge commit. None for any other
 * commit, such as one of a rebase merge, which names no pull request.
 */
export function pullRequestNumber(message: string): Option.Option<number> {
  const subject = Array.headNonEmpty(String.split(message, "\n"));
  return Option.firstSomeOf([
    String.match(subject, SQUASH_SUBJECT),
    String.match(subject, MERGE_SUBJECT),
  ]).pipe(
    Option.flatMap((match) => Array.get(match, 1)),
    Option.flatMap(Number.parse),
  );
}
