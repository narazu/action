import {
  Array,
  Config,
  Effect,
  FileSystem,
  Option,
  Path,
  Predicate,
  Record,
  Result,
  Schema,
  SchemaGetter,
  SchemaIssue,
  SchemaTransformation,
  SemVer,
} from "effect";
import { Yaml } from "effect/encoding";
import { DEFAULT_BUMP_RULES, withDefaultBumpRules } from "./core/bump.ts";
import { parsePlainVersion } from "./core/version.ts";
import { input, Runner, workspace } from "./runner.ts";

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

// A key that fails the pattern is reported with the record's
// `messageUnexpectedKey`, so the pattern needs no message of its own.
const CommitType = Schema.String.check(Schema.isPattern(/^[A-Za-z][\w-]*$/));

const RuleBump = Schema.Literals(["major", "minor", "patch", "none"]).annotate({
  message: "must be one of `major`, `minor`, `patch` or `none`",
});

const versionMessage =
  'must be a version such as `1.4.0` (quoted if YAML reads it as a number, like "1.4")';
/** A plain MAJOR.MINOR.PATCH, decoded to a `SemVer`. */
const PlainVersion = Schema.String.annotate({ message: versionMessage }).pipe(
  Schema.decodeTo(
    Schema.SemVer,
    SchemaTransformation.transformEffect({
      decode: (text, options) =>
        Effect.mapError(
          Effect.fromOption(parsePlainVersion(text)),
          () => new SchemaIssue.InvalidValue({ message: versionMessage }, text, options),
        ),
      // Stryker disable next-line ArrowFunction: Narazu never encodes a configuration
      encode: (version) => Effect.succeed(SemVer.format(version)),
    }),
  ),
);

/** What Narazu uses for anything the file leaves out, or when there's no file. */
export const DEFAULT_CONFIGURATION: Configuration = {
  origins: [],
  bumpRules: DEFAULT_BUMP_RULES,
  tagPrefix: "v",
  initialVersion: Option.none(),
};

/** The file's shape. Unknown settings are refused, to catch typos. */
const Settings = Schema.Struct({
  origins: Schema.Record(Schema.String, OriginSettings).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed({})),
  ),
  "bump-rules": Schema.Record(CommitType, RuleBump)
    .annotate({ messageUnexpectedKey: "isn't a Conventional Commits type" })
    .pipe(Schema.withDecodingDefaultKey(Effect.succeed({}))),
  "tag-prefix": Schema.String.annotate({ message: 'must be a string, such as `v` or `""`' }).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed(DEFAULT_CONFIGURATION.tagPrefix)),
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

// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
export const Origin = Schema.Struct({
  name: Schema.String,
  /** A branch name, or a glob pattern such as `hotfix/*`. */
  branch: Schema.String,
});
export type Origin = typeof Origin.Type;

/** The parts of `.github/narazu.yaml` Narazu reads so far, with defaults for what the file leaves out. */
// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
export const Configuration = Schema.Struct({
  origins: Schema.Array(Origin),
  /** The default rules, with the file's rules on top. */
  bumpRules: Schema.Record(Schema.String, RuleBump),
  tagPrefix: Schema.String,
  initialVersion: Schema.Option(Schema.SemVer),
});
export type Configuration = typeof Configuration.Type;

/** Narazu reads its configuration file, and never writes it, so nothing encodes back to YAML. */
// Stryker disable all: Narazu never encodes a configuration
const neverWritten = <Encoded, Decoded>() =>
  SchemaGetter.forbidden<Encoded, Decoded>(
    () => "Narazu reads its configuration file, but never writes it",
  );

// Stryker restore all
/** A YAML document, parsed: like `Schema.fromJsonString`, for YAML. */
const YamlDocument = Schema.String.pipe(
  Schema.decodeTo(
    Schema.Unknown,
    SchemaTransformation.makeTransformation({
      decode: SchemaGetter.transformEffect((text: string, options) => {
        const document = Yaml.parse(text);
        return Result.isSuccess(document)
          ? Effect.succeed(document.success)
          : Effect.fail(
              new SchemaIssue.InvalidValue(
                { message: `isn't valid YAML: ${document.failure.message}` },
                text,
                options,
              ),
            );
      }),
      encode: neverWritten(),
    }),
  ),
);

/**
 * YAML reads an empty file, and a setting left empty (`origins:` with
 * nothing under it), as null. Both mean "not set", so this drops them before
 * `Settings` checks the shape. (`Schema.NullOr` would do it per setting, but
 * its errors read "Expected string | null", in place of the messages above.)
 */
const withoutEmptySettings = SchemaTransformation.makeTransformation({
  decode: SchemaGetter.transform((document: unknown): unknown => {
    if (document === null) return {};
    if (!Predicate.isObject(document)) return document;
    return Record.filter(document, (value) => value !== null);
  }),
  encode: neverWritten(),
});

/** The configuration file's text, decoded into a {@link Configuration}. */
const ConfigurationFromYaml = YamlDocument.pipe(
  Schema.decodeTo(Schema.Unknown, withoutEmptySettings),
  Schema.decodeTo(Settings),
  Schema.decodeTo(
    Configuration,
    SchemaTransformation.makeTransformation({
      decode: SchemaGetter.transform((settings: typeof Settings.Type): Configuration => ({
        origins: Record.collect(settings.origins, (name, origin) => ({
          name,
          branch: origin.branch,
        })),
        bumpRules: withDefaultBumpRules(settings["bump-rules"]),
        tagPrefix: settings["tag-prefix"],
        initialVersion: Option.fromUndefinedOr(settings["initial-version"]),
      })),
      encode: neverWritten(),
    }),
  ),
);

const decodeConfiguration = Schema.decodeUnknownResult(ConfigurationFromYaml);
const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1();

/** One line per problem, each starting with the setting it's about, such as `origins.main.branch`. */
function describeIssue(issue: SchemaIssue.Issue): string {
  const lines = Array.map(formatIssue(issue).issues, (problem) => {
    // Stryker disable next-line ArrayDeclaration: every problem has a path, if only an empty one
    const path = Array.join(Array.map(problem.path ?? [], globalThis.String), ".");
    return path === "" ? problem.message : `\`${path}\` ${problem.message}`;
  });
  return Array.join(lines, "\n");
}

/** Parses and checks the configuration file. `source` names it in error messages. */
export function parseConfiguration(
  text: string,
  source: string,
): Result.Result<Configuration, ConfigurationError> {
  return Result.mapError(
    decodeConfiguration(text, { onExcessProperty: "error", errors: "all" }),
    (error) => new ConfigurationError({ message: `${source}: ${describeIssue(error.issue)}` }),
  );
}

/**
 * Reads and parses the configuration file at `path`, relative to `workspace`.
 * None if there's no such file.
 */
export const loadConfiguration = Effect.fn("loadConfiguration")(function* (
  workspace: string,
  path: string,
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const fullPath = (yield* Path.Path).resolve(workspace, path);
  const cannotRead = (cause: unknown) =>
    new ConfigurationError({ message: `${path}: couldn't be read (${String(cause)})` });

  if (!(yield* fileSystem.exists(fullPath).pipe(Effect.mapError(cannotRead)))) {
    return Option.none<Configuration>();
  }
  const text = yield* fileSystem.readFileString(fullPath).pipe(Effect.mapError(cannotRead));
  return Option.some(yield* Effect.fromResult(parseConfiguration(text, path)));
});

/** The `config` input: the configuration file's path, from the repository's root. */
const configurationPath = input("config").pipe(Config.withDefault(".github/narazu.yaml"));

/**
 * The configuration an action works with: the file the `config` input names,
 * read from the repository's root (`GITHUB_WORKSPACE`). If there's no such
 * file, Narazu's defaults, with a notice saying so.
 */
export const actionConfiguration = Effect.gen(function* () {
  const path = yield* configurationPath;
  const configuration = yield* loadConfiguration(yield* workspace, path);
  if (Option.isNone(configuration)) {
    yield* (yield* Runner).notice(
      `There's no ${path}, so Narazu uses its defaults: no origins, tag prefix \`v\`, and the default bump rules.`,
    );
  }
  return Option.getOrElse(configuration, () => DEFAULT_CONFIGURATION);
}).pipe(Effect.withSpan("actionConfiguration"));
