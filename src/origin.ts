import picomatch from "picomatch";
import type { Origin } from "./config.ts";

export class OriginError extends Error {
  override name = "OriginError";
}

/** The origin whose branch or pattern matches the branch, or null if none does. */
export function matchOrigin(origins: readonly Origin[], branch: string): Origin | null {
  const matches = origins.filter((origin) =>
    picomatch.isMatch(branch, origin.branch, { dot: true }),
  );
  if (matches.length > 1) {
    throw new OriginError(
      `The branch \`${branch}\` matches more than one origin (${matches.map((o) => `\`${o.name}\``).join(", ")}). A branch belongs to one origin at most.`,
    );
  }
  return matches[0] ?? null;
}

/** The origin with the given name, as an `origin` input names it. */
export function originByName(origins: readonly Origin[], name: string): Origin {
  const origin = origins.find((o) => o.name === name);
  if (origin === undefined) {
    const known =
      origins.length === 0
        ? "No origins are configured."
        : `The origins are ${origins.map((o) => `\`${o.name}\``).join(", ")}.`;
    throw new OriginError(`There's no origin called \`${name}\`. ${known}`);
  }
  return origin;
}

/**
 * The branch a workflow run is on: the pull request's head branch, or the
 * pushed branch. Null for runs on a tag or anything else that isn't a branch.
 */
export function branchOf(env: (name: string) => string | undefined): string | null {
  const head = env("GITHUB_HEAD_REF");
  if (head) return head;
  const ref = env("GITHUB_REF") ?? "";
  return ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : null;
}
