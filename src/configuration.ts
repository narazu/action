import { Effect, FileSystem, Path, Predicate, Result, Schema, SchemaIssue, SemVer } from "effect";
import { Yaml } from "effect/encoding";
import { type BumpRules, DEFAULT_BUMP_RULES, withDefaultBumpRules } from "./core/bump.ts";
import { parsePlainVersion } from "./core/version.ts";

export const DEFAULT_CONFIGURATION_PATH = ".github/narazu.yaml";

export interface Origin {
  readonly name: string;
  /** A branch name, or a glob pattern such as `hotfix/*`. */
  readonly branch: string;
}

/** The parts of `.github/narazu.yaml` Narazu reads so far. */
export interface Configuration {
  readonly origins: readonly Origin[];
  /** The default rules, with the file's rules on top. */
  readonly bumpRules: BumpRules;
  readonly tagPrefix: string;
  readonly initialVersion: SemVer.SemVer | null;
}

export const DEFAULT_CONFIGURATION: Configuration = {
  origins: [],
  bumpRules: DEFAULT_BUMP_RULES,
  tagPrefix: "v",
  initialVersion: null,
};

export class ConfigurationError extends Schema.TaggedError<ConfigurationError>()(
  "ConfigurationError",
  { message: Schema.String },
) {}

const branchMessage = "must be a branch name or pattern, such as `main` or `hotfix/*`";
const OriginSettings = Schema.Struct({
  branch: Schema.NonEmptyString.annotate({ message: branchMessage }).pipe(
    Schema.annotateKey({ messageMissingKey: branchMessage }),
  ),
}).annotate({
  message: "must be a mapping with a `branch`",
  messageUnexpectedKey: "isn't an origin setting. An origin has a `branch`",
});

const commitTypeMessage = "isn't a Conventional Commits type";
const CommitType = Schema.String.check(
  Schema.isPattern(/^[A-Za-z][\w-]*$/, { message: commitTypeMessage }),
);

const RuleBump = Schema.Literals(["major", "minor", "patch", "none"]).annotate({
  message: "must be one of `major`, `minor`, `patch` or `none`",
});

const versionMessage =
  'must be a version such as `1.4.0` (quoted if YAML reads it as a number, like "1.4")';
const PlainVersion = Schema.String.annotate({ message: versionMessage }).check(
  Schema.makeFilter((value: string) => parsePlainVersion(value) !== null, {
    message: versionMessage,
  }),
);

/** The file's shape. Unknown settings are refused, to catch typos. */
const Settings = Schema.Struct({
  origins: Schema.optionalKey(Schema.Record(Schema.String, OriginSettings)),
  "bump-rules": Schema.optionalKey(
    Schema.Record(CommitType, RuleBump).annotate({ messageUnexpectedKey: commitTypeMessage }),
  ),
  "tag-prefix": Schema.optionalKey(
    Schema.String.annotate({ message: 'must be a string, such as `v` or `""`' }),
  ),
  "initial-version": Schema.optionalKey(PlainVersion),
  // Declared in the glossary, but read by actions that don't exist yet.
  // They're accepted, and not checked, until those actions do.
  environments: Schema.optionalKey(Schema.Unknown),
  backends: Schema.optionalKey(Schema.Unknown),
}).annotate({
  message: "must be a mapping of settings",
  messageUnexpectedKey: "isn't a setting Narazu knows",
});

const decodeSettings = Schema.decodeUnknownResult(Settings);
const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1();

/** One line per problem, each starting with the setting it's about, such as `origins.main.branch`. */
function describeIssue(issue: SchemaIssue.Issue): string {
  return formatIssue(issue)
    .issues.map((problem) => {
      const path = (problem.path ?? []).map(String).join(".");
      return path === "" ? problem.message : `\`${path}\` ${problem.message}`;
    })
    .join("\n");
}

/** Parses and checks the configuration file. `source` names it in error messages. */
export function parseConfiguration(
  text: string,
  source: string,
): Result.Result<Configuration, ConfigurationError> {
  const fail = (problem: string) =>
    Result.fail(new ConfigurationError({ message: `${source}: ${problem}` }));

  const yaml = Yaml.parse(text);
  if (Result.isFailure(yaml)) return fail(`isn't valid YAML: ${yaml.failure.message}`);
  if (yaml.success === null || yaml.success === undefined)
    return Result.succeed(DEFAULT_CONFIGURATION);

  // An empty setting (`origins:` with nothing under it) reads as null: treat it as absent.
  const raw =
    Predicate.isObject(yaml.success) && !Array.isArray(yaml.success)
      ? Object.fromEntries(Object.entries(yaml.success).filter(([, value]) => value !== null))
      : yaml.success;

  const settings = decodeSettings(raw, { onExcessProperty: "error", errors: "all" });
  if (Result.isFailure(settings)) return fail(describeIssue(settings.failure.issue));

  const decoded = settings.success;
  const initialVersion = decoded["initial-version"];
  return Result.succeed({
    origins: Object.entries(decoded.origins ?? {}).map(([name, origin]) => ({
      name,
      branch: origin.branch,
    })),
    bumpRules: withDefaultBumpRules(decoded["bump-rules"] ?? {}),
    tagPrefix: decoded["tag-prefix"] ?? DEFAULT_CONFIGURATION.tagPrefix,
    initialVersion: initialVersion === undefined ? null : parsePlainVersion(initialVersion),
  });
}

/**
 * Reads and parses the configuration file at `path`, relative to `workspace`.
 * Returns null if there's no such file.
 */
export const loadConfiguration = Effect.fn("loadConfiguration")(function* (
  workspace: string,
  path: string,
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const fullPath = (yield* Path.Path).resolve(workspace, path);
  const cannotRead = (cause: unknown) =>
    new ConfigurationError({ message: `${path}: couldn't be read (${String(cause)})` });

  if (!(yield* fileSystem.exists(fullPath).pipe(Effect.mapError(cannotRead)))) return null;
  const text = yield* fileSystem.readFileString(fullPath).pipe(Effect.mapError(cannotRead));
  return yield* Effect.fromResult(parseConfiguration(text, path));
});
