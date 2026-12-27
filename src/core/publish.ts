import { Array, Option, Record } from "effect";
import type { Publication, Publications } from "./release.ts";

/**
 * The publishers a promoted release still has to be sent to, out of
 * `publishers`: the ones it hasn't been sent to, and the ones whose last
 * publication failed.
 */
export function unpublished(
  publishers: ReadonlyArray<string>,
  publications: Publications,
): ReadonlyArray<string> {
  return Array.filter(
    publishers,
    (publisher) =>
      !Option.exists(Record.get(publications, publisher), (found) => found._tag === "Succeeded"),
  );
}

/** Where the publisher shows the release, for a publication that succeeded. */
export const publishedUrl = (publication: Publication): Option.Option<string> =>
  publication._tag === "Succeeded" ? Option.some(publication.url) : Option.none();
