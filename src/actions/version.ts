import { type Config, DEFAULT_CONFIG, DEFAULT_CONFIG_PATH, parseConfig } from "../config.ts";
import { type Bump, releaseBump } from "../core/bump.ts";
import {
  applyBump,
  baseVersion,
  highestVersion,
  promotedVersion,
  tagFor,
} from "../core/version.ts";
import type { Git } from "../git.ts";
import { branchOf, matchOrigin, originByName } from "../origin.ts";
import type { Runner } from "../runner.ts";

export interface VersionDeps {
  readonly runner: Runner;
  readonly git: Git;
  /** Reads a file from the repository, or returns null if it doesn't exist. */
  readonly readFile: (path: string) => Promise<string | null>;
}

export interface VersionResult {
  /** The projected version, or the promoted version if the commit is already promoted. */
  readonly version: string;
  readonly tag: string;
  /** The bump the commits make, or "none" if the commit is already promoted. */
  readonly bump: Bump | "none";
  /** The version the bump applies to. Null if the commit is already promoted. */
  readonly baseVersion: string | null;
  /** The commit's origin, or null if its branch matches none. */
  readonly origin: string | null;
  readonly promoted: boolean;
}

export class VersionError extends Error {
  override name = "VersionError";
}

/**
 * `narazu/action/version`: prints the projected version of the checked-out
 * commit. It writes nothing.
 */
export async function runVersion({ runner, git, readFile }: VersionDeps): Promise<VersionResult> {
  const config = await loadConfig(runner, readFile);
  const origin = resolveOrigin(runner, config);

  if (await git.isShallow()) {
    throw new VersionError(
      "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`).",
    );
  }

  const head = await git.head();
  const promotedTags = (tags: string[]) =>
    tags.flatMap((tag) => {
      const version = promotedVersion(tag, config.tagPrefix);
      return version === null ? [] : [{ tag, version }];
    });

  const onHead = highestVersion(promotedTags(await git.tagsPointingAt(head)).map((t) => t.version));
  if (onHead !== null) {
    return report(runner, {
      version: onHead,
      tag: tagFor(onHead, config.tagPrefix),
      bump: "none",
      baseVersion: null,
      origin,
      promoted: true,
    });
  }

  const all = promotedTags(await git.tags());
  const ancestors = promotedTags(await git.tagsMergedInto(head));
  const nearestVersion = highestVersion(ancestors.map((t) => t.version));
  const nearest = ancestors.find((t) => t.version === nearestVersion) ?? null;

  const commits = await git.commits(nearest?.tag ?? null, head);
  const { bump, contributions } = releaseBump(commits, config.bumpRules);
  const base = baseVersion(
    all.map((t) => t.version),
    config.initialVersion,
  );
  const version = applyBump(base, bump);

  runner.info(`${commits.length} commit(s) since ${nearest?.tag ?? "the start of history"}:`);
  for (const c of contributions)
    runner.info(`  ${c.sha.slice(0, 7)} ${c.bump.padEnd(5)} (${c.reason})`);

  return report(runner, {
    version,
    tag: tagFor(version, config.tagPrefix),
    bump,
    baseVersion: base,
    origin,
    promoted: false,
  });
}

async function loadConfig(runner: Runner, readFile: VersionDeps["readFile"]): Promise<Config> {
  const path = runner.input("config") || DEFAULT_CONFIG_PATH;
  const text = await readFile(path);
  if (text === null) {
    runner.notice(
      `There's no ${path}, so Narazu uses its defaults: no origins, tag prefix \`v\`, and the default bump rules.`,
    );
    return DEFAULT_CONFIG;
  }
  return parseConfig(text, path);
}

/** The origin, from the `origin` input or the branch. The version doesn't depend on it. */
function resolveOrigin(runner: Runner, config: Config): string | null {
  const named = runner.input("origin");
  if (named) return originByName(config.origins, named).name;

  const branch = branchOf((name) => runner.env(name));
  const origin = branch === null ? null : matchOrigin(config.origins, branch);
  if (origin === null) {
    runner.notice(
      branch === null
        ? "This run isn't on a branch, so it has no origin. The projected version doesn't depend on it."
        : `The branch \`${branch}\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.`,
    );
  }
  return origin?.name ?? null;
}

function report(runner: Runner, result: VersionResult): VersionResult {
  runner.output("version", result.version);
  runner.output("tag", result.tag);
  runner.output("bump", result.bump);
  runner.output("base-version", result.baseVersion ?? "");
  runner.output("origin", result.origin ?? "");
  runner.output("promoted", String(result.promoted));
  runner.info(
    result.promoted
      ? `This commit is already promoted, as ${result.version}.`
      : `Projected version: ${result.version} (${result.bump} on ${result.baseVersion}).`,
  );
  return result;
}
