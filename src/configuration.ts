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
import { DEFAULT_BUMP_RULES, withDefaultBumpRules } from "./core/bump.ts";
import { parsePlainVersion } from "./core/version.ts";
import { input, Runner, workspace } from "./runner.ts";
import { describeIssue, YamlDocument } from "./yaml.ts";

/** The configuration file breaks a rule. `problem` says which, and where. */
export class ConfigurationInvalid extends Schema.TaggedError<ConfigurationInvalid>()(
  "ConfigurationInvalid",
  { source: Schema.String, problem: Schema.String },
) {
  override get message() {
    return `${this.source}: ${this.problem}`;
  }
}

/** The configuration file is there, but couldn't be read. */
export class ConfigurationUnreadable extends Schema.TaggedError<ConfigurationUnreadable>()(
  "ConfigurationUnreadable",
  { path: Schema.String, cause: Schema.Defect() },
) {
  override get message() {
    return `${this.path}: couldn't be read (${globalThis.String(this.cause)})`;
  }
}

/** The configuration names no ledger, and the action works on releases. */
export class NoLedger extends Schema.TaggedError<NoLedger>()("NoLedger", {}) {
  override get message() {
    return "The configuration names no ledger, which holds the releases this action works on. Set `ledger` to one of the `backends`.";
  }
}

export class ConfigurationError extends Schema.TaggedError<ConfigurationError>()(
  "ConfigurationError",
  { reason: Schema.Union([ConfigurationInvalid, ConfigurationUnreadable, NoLedger]) },
) {
  override get message() {
    return this.reason.message;
  }
}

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
  environments: [],
  ledger: Option.none(),
  issueTracker: Option.none(),
  backends: { linear: Option.none(), github: Option.none() },
};

/** The stage Linear moves a roadblocked release to, unless the file names another. */
export const DEFAULT_ROADBLOCKED_STAGE = "Roadblocked";

const pipelineMessage = "must be a Linear release pipeline's slug or ID";
const stageMessage = "must be the name of a stage in the origins' pipelines";
const LinearEnvironmentSettings = Schema.Struct({
  stage: Schema.NonEmptyString.annotate({ message: stageMessage }).pipe(
    Schema.annotateKey({ messageMissingKey: stageMessage }),
  ),
}).annotate({
  message: "must be a mapping with a `stage`",
  messageUnexpectedKey: "isn't an environment setting. An environment has a `stage`",
});

const LinearSettings = Schema.Struct({
  /** Origin → the scheduled pipeline that holds its releases. */
  pipelines: Schema.Record(
    Schema.String,
    Schema.NonEmptyString.annotate({ message: pipelineMessage }),
  ).pipe(Schema.withDecodingDefaultKey(Effect.succeed({}))),
  /** Environment → how Linear shows it. */
  environments: Schema.Record(Schema.String, LinearEnvironmentSettings).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed({})),
  ),
  roadblocked: Schema.NonEmptyString.annotate({ message: stageMessage }).pipe(
    Schema.withDecodingDefaultKey(Effect.succeed(DEFAULT_ROADBLOCKED_STAGE)),
  ),
}).annotate({
  message: "must be a mapping of Linear settings",
  messageUnexpectedKey:
    "isn't a Linear setting. Linear has `pipelines`, `environments` and `roadblocked`",
});

/**
 * GitHub Releases has no settings yet: `github:` alone, or `github: {}`,
 * makes it a publisher.
 */
const githubMessage = "must be empty, or `{}`: GitHub Releases has no settings yet";
const GitHubSettings = Schema.Union([
  Schema.Null,
  Schema.Record(
    Schema.String,
    Schema.Never.annotate({
      message: "isn't a GitHub Releases setting: GitHub Releases has none yet",
    }),
  ),
]).annotate({ message: githubMessage });

const environmentsMessage = "must be a list of names without repeats, such as `[dev, staging]`";

const BackendName = Schema.Literals(["linear"]).annotate({
  message: "must name a backend under `backends`, such as `linear`",
});

const quotedNames = (names: ReadonlyArray<string>) =>
  Array.join(
    Array.map(names, (name) => `\`${name}\``),
    ", ",
  );

/**
 * Every origin and every environment needs its Linear mapping, and Linear
 * maps nothing else. The ledger and the issue tracker have to be among the
 * backends.
 */
const settingsAgree = Schema.makeFilter((settings: typeof SettingsShape.Type) => {
  const issues: Array<Schema.FilterIssue> = [];
  for (const role of ["ledger", "issues"] as const) {
    const backend = settings[role];
    if (backend !== undefined && settings.backends[backend] === undefined) {
      issues.push({
        path: [role],
        issue: `names \`${backend}\`, which isn't under \`backends\``,
      });
    }
  }
  const linear = settings.backends.linear;
  if (linear !== undefined) {
    const mapping = (
      setting: "pipelines" | "environments",
      kind: "origin" | "environment",
      mapped: ReadonlyArray<string>,
      declared: ReadonlyArray<string>,
    ) => {
      for (const name of declared) {
        if (!Array.contains(mapped, name)) {
          issues.push({
            path: ["backends", "linear", setting],
            issue: `has nothing for the ${kind} \`${name}\``,
          });
        }
      }
      for (const name of mapped) {
        if (!Array.contains(declared, name)) {
          const known =
            declared.length === 0 ? `There are no ${kind}s.` : `They're ${quotedNames(declared)}.`;
          issues.push({
            path: ["backends", "linear", setting, name],
            issue: `isn't one of the ${kind}s declared at the top of the file. ${known}`,
          });
        }
      }
    };
    mapping("pipelines", "origin", Record.keys(linear.pipelines), Record.keys(settings.origins));
    mapping("environments", "environment", Record.keys(linear.environments), settings.environments);
  }
  return issues;
});

/** The file's shape. Unknown settings are refused, to catch typos. */
const SettingsShape = Schema.Struct({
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
  environments: Schema.Array(
    Schema.NonEmptyString.annotate({ message: "must be an environment's name, such as `staging`" }),
  )
    .annotate({ message: environmentsMessage })
    .check(Schema.isUnique({ message: environmentsMessage }))
    .pipe(Schema.withDecodingDefaultKey(Effect.succeed([]))),
  ledger: Schema.optionalKey(BackendName),
  issues: Schema.optionalKey(BackendName),
  backends: Schema.Struct({
    linear: Schema.optionalKey(LinearSettings),
    github: Schema.optionalKey(GitHubSettings),
  })
    .annotate({
      message: "must be a mapping of backends",
      messageUnexpectedKey: "isn't a backend Narazu knows. The backends are `linear` and `github`",
    })
    .pipe(Schema.withDecodingDefaultKey(Effect.succeed({}))),
}).annotate({
  message: "must be a mapping of settings",
  messageUnexpectedKey: "isn't a setting Narazu knows",
});

const Settings = SettingsShape.check(settingsAgree);

// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
export const Origin = Schema.Struct({
  name: Schema.String,
  /** A branch name, or a glob pattern such as `hotfix/*`. */
  branch: Schema.String,
});
export type Origin = typeof Origin.Type;

/** How the Linear backend maps Narazu's terms onto Linear. */
// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
export const LinearConfiguration = Schema.Struct({
  /** Origin → the slug or ID of its scheduled release pipeline. */
  pipelines: Schema.Record(Schema.String, Schema.String),
  /** Environment → the name of its stage, the same in every pipeline. */
  stages: Schema.Record(Schema.String, Schema.String),
  /** The name of the stage of a roadblocked release. */
  roadblockedStage: Schema.String,
});
export type LinearConfiguration = typeof LinearConfiguration.Type;

/** The parts of `.github/narazu.yaml` Narazu reads so far, with defaults for what the file leaves out. */
// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
export const Configuration = Schema.Struct({
  origins: Schema.Array(Origin),
  /** The default rules, with the file's rules on top. */
  bumpRules: Schema.Record(Schema.String, RuleBump),
  tagPrefix: Schema.String,
  initialVersion: Schema.Option(Schema.SemVer),
  environments: Schema.Array(Schema.String),
  /** The backend that's the ledger, if the file names one. */
  ledger: Schema.Option(BackendName),
  /** The backend that's the issue tracker, from the file's `issues`, if it names one. */
  issueTracker: Schema.Option(BackendName),
  // Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
  backends: Schema.Struct({
    linear: Schema.Option(LinearConfiguration),
    /** GitHub Releases, which has no settings yet. */
    github: Schema.Option(Schema.Record(Schema.String, Schema.Never)),
  }),
});
export type Configuration = typeof Configuration.Type;

/** The configuration of an action that works on releases, which live in the ledger. */
export interface LedgerConfiguration extends Omit<Configuration, "ledger"> {
  /** The backend that's the ledger. */
  readonly ledger: Option.Option.Value<Configuration["ledger"]>;
}

/** Narazu reads its configuration file, and never writes it, so nothing encodes back to YAML. */
// Stryker disable all: Narazu never encodes a configuration
const neverWritten = <Encoded, Decoded>() =>
  SchemaGetter.forbidden<Encoded, Decoded>(
    () => "Narazu reads its configuration file, but never writes it",
  );

// Stryker restore all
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
        environments: settings.environments,
        ledger: Option.fromUndefinedOr(settings.ledger),
        issueTracker: Option.fromUndefinedOr(settings.issues),
        backends: {
          linear: Option.map(Option.fromUndefinedOr(settings.backends.linear), (linear) => ({
            pipelines: linear.pipelines,
            stages: Record.map(linear.environments, (environment) => environment.stage),
            roadblockedStage: linear.roadblocked,
          })),
          // `github:` alone is null, so this keeps it.
          github: Option.map(Option.fromUndefinedOr(settings.backends.github), () => ({})),
        },
      })),
      encode: neverWritten(),
    }),
  ),
);

const decodeConfiguration = Schema.decodeUnknownResult(ConfigurationFromYaml);
/** Parses and checks the configuration file. `source` names it in error messages. */
export function parseConfiguration(
  text: string,
  source: string,
): Result.Result<Configuration, ConfigurationError> {
  return Result.mapError(
    decodeConfiguration(text, { onExcessProperty: "error", errors: "all" }),
    (error) =>
      new ConfigurationError({
        reason: new ConfigurationInvalid({ source, problem: describeIssue(error.issue) }),
      }),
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
    new ConfigurationError({ reason: new ConfigurationUnreadable({ path, cause }) });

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

/**
 * The configuration of an action that works on releases: deploy, roadblock
 * and promote. Fails if it names no ledger, since that's where releases are.
 */
export const ledgerConfiguration = Effect.gen(function* () {
  const configuration = yield* actionConfiguration;
  if (Option.isNone(configuration.ledger)) {
    return yield* new ConfigurationError({ reason: new NoLedger() });
  }
  const withLedger: LedgerConfiguration = { ...configuration, ledger: configuration.ledger.value };
  return withLedger;
});
