import { isMap, isScalar, parseDocument } from "yaml";
import { type BumpRules, DEFAULT_BUMP_RULES, type RuleBump } from "./core/bump.ts";
import { isPlainVersion } from "./core/version.ts";

export const DEFAULT_CONFIG_PATH = ".github/narazu.yaml";

export interface Origin {
  readonly name: string;
  /** A branch name, or a glob pattern such as `hotfix/*`. */
  readonly branch: string;
}

/** The parts of `.github/narazu.yaml` Narazu reads so far. */
export interface Config {
  readonly origins: readonly Origin[];
  /** The default rules, with the file's rules on top. */
  readonly bumpRules: BumpRules;
  readonly tagPrefix: string;
  readonly initialVersion: string | null;
}

export const DEFAULT_CONFIG: Config = {
  origins: [],
  bumpRules: DEFAULT_BUMP_RULES,
  tagPrefix: "v",
  initialVersion: null,
};

export class ConfigError extends Error {
  override name = "ConfigError";
}

const RULE_BUMPS: readonly RuleBump[] = ["major", "minor", "patch", "none"];

// Declared in the glossary, but read by actions that don't exist yet.
// They're accepted, and not checked, until those actions do.
const RESERVED_KEYS = ["environments", "backends"];
const KNOWN_KEYS = ["origins", "bump-rules", "tag-prefix", "initial-version", ...RESERVED_KEYS];

/** Parses and checks the configuration file. `source` names it in error messages. */
export function parseConfig(text: string, source: string): Config {
  const doc = parseDocument(text);
  if (doc.errors.length > 0) {
    throw new ConfigError(`${source} isn't valid YAML: ${doc.errors[0]?.message}`);
  }
  if (doc.contents === null) return DEFAULT_CONFIG;
  if (!isMap(doc.contents)) throw new ConfigError(`${source} must be a mapping of settings.`);

  const raw: unknown = doc.toJS();
  const settings = raw as Record<string, unknown>;
  const fail = (path: string, problem: string): never => {
    throw new ConfigError(`${source}: \`${path}\` ${problem}`);
  };

  for (const key of Object.keys(settings)) {
    if (!KNOWN_KEYS.includes(key))
      fail(
        key,
        `isn't a setting Narazu knows. The settings are ${KNOWN_KEYS.map((k) => `\`${k}\``).join(", ")}.`,
      );
  }

  const origins: Origin[] = [];
  if (settings.origins !== undefined && settings.origins !== null) {
    if (!isRecord(settings.origins))
      fail("origins", "must map each origin's name to its settings.");
    for (const [name, value] of Object.entries(settings.origins as Record<string, unknown>)) {
      if (!isRecord(value)) fail(`origins.${name}`, "must be a mapping with a `branch`.");
      const { branch, ...rest } = value as Record<string, unknown>;
      for (const key of Object.keys(rest))
        fail(`origins.${name}.${key}`, "isn't an origin setting. An origin has a `branch`.");
      if (typeof branch !== "string" || branch === "")
        fail(
          `origins.${name}.branch`,
          "must be a branch name or pattern, such as `main` or `hotfix/*`.",
        );
      origins.push({ name, branch: branch as string });
    }
  }

  const bumpRules: Record<string, RuleBump> = { ...DEFAULT_BUMP_RULES };
  if (settings["bump-rules"] !== undefined && settings["bump-rules"] !== null) {
    if (!isRecord(settings["bump-rules"]))
      fail("bump-rules", "must map commit types to bumps, such as `deps: patch`.");
    for (const [type, bump] of Object.entries(settings["bump-rules"] as Record<string, unknown>)) {
      if (!/^[A-Za-z][\w-]*$/.test(type))
        fail(`bump-rules.${type}`, "isn't a Conventional Commits type.");
      if (typeof bump !== "string" || !RULE_BUMPS.includes(bump as RuleBump)) {
        fail(
          `bump-rules.${type}`,
          `must be one of ${RULE_BUMPS.map((b) => `\`${b}\``).join(", ")}.`,
        );
      }
      bumpRules[type.toLowerCase()] = bump as RuleBump;
    }
  }

  let tagPrefix = DEFAULT_CONFIG.tagPrefix;
  if (settings["tag-prefix"] !== undefined) {
    if (typeof settings["tag-prefix"] !== "string")
      fail("tag-prefix", 'must be a string, such as `v` or `""`.');
    tagPrefix = settings["tag-prefix"] as string;
  }

  let initialVersion: string | null = null;
  if (settings["initial-version"] !== undefined && settings["initial-version"] !== null) {
    const node = doc.get("initial-version", true);
    const value = isScalar(node)
      ? (node.source ?? String(node.value))
      : settings["initial-version"];
    if (typeof value !== "string" || !isPlainVersion(value)) {
      fail("initial-version", "must be a version such as `1.4.0`, with no prefix or suffix.");
    }
    initialVersion = value as string;
  }

  return { origins, bumpRules, tagPrefix, initialVersion };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
