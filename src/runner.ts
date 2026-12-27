import {
  Array,
  Cause,
  Config,
  Console,
  Context,
  Effect,
  FileSystem,
  Layer,
  Option,
  pipe,
  Predicate,
  Random,
  Ref,
  Schema,
  String,
} from "effect";

/**
 * An action's input, as the runner passes it: the `INPUT_<NAME>`
 * environment variable, trimmed. The runner sets an input that isn't given
 * to "", and Effect's environment `ConfigProvider` reads "" as missing, so
 * `Config.withDefault` and `Config.option` work on it. An input of only
 * spaces is refused: it isn't missing, and it can't name anything.
 */
export const input = (name: string) =>
  Config.schema(
    Schema.Trim.check(Schema.isNonEmpty({ message: `The \`${name}\` input is blank` })),
    `INPUT_${String.toUpperCase(name)}`,
  );

/** Where the repository is checked out. */
export const workspace = Config.String("GITHUB_WORKSPACE");

/** What the runner says about the workflow run. */
export const workflowRun = Config.all({
  workspace,
  /** The ref the run is on, such as `refs/heads/main`. */
  reference: Config.String("GITHUB_REF"),
  /** A pull request's head branch, or "" outside pull requests. */
  pullRequestHead: Config.String("GITHUB_HEAD_REF").pipe(Config.withDefault("")),
});

/**
 * The repository the workflow runs in, from `GITHUB_REPOSITORY`, which
 * GitHub sets to `owner/name`. Anything else is refused.
 */
export const repository = Config.schema(
  Schema.String.check(
    Schema.isPattern(/^[^/]+\/[^/]+$/, { message: "`GITHUB_REPOSITORY` must be `owner/name`" }),
  ),
  "GITHUB_REPOSITORY",
).pipe(
  Config.map((slug) => {
    const parts = String.split(slug, "/");
    return { owner: Array.headNonEmpty(parts), name: Array.lastNonEmpty(parts) };
  }),
);

/**
 * Where the workflow run is, as links: the repository, and the run itself.
 * GitHub Enterprise Server runs have their own server's URL.
 */
export const runLinks = Config.all({
  server: Config.String("GITHUB_SERVER_URL"),
  /** `owner/name`. */
  repository: Config.String("GITHUB_REPOSITORY"),
  runId: Config.String("GITHUB_RUN_ID"),
}).pipe(
  Config.map(({ server, repository, runId }) => ({
    repository: `${server}/${repository}`,
    run: `${server}/${repository}/actions/runs/${runId}`,
  })),
);

/** `GITHUB_OUTPUT` isn't set, so outputs have nowhere to go. */
export class OutputFileMissing extends Schema.TaggedError<OutputFileMissing>()(
  "OutputFileMissing",
  {},
) {
  override get message() {
    return "GITHUB_OUTPUT isn't set, so the action can't set outputs. Is it running in GitHub Actions?";
  }
}

/** The output's value contains the delimiter it would be written between. */
export class OutputHasDelimiter extends Schema.TaggedError<OutputHasDelimiter>()(
  "OutputHasDelimiter",
  { output: Schema.String },
) {
  override get message() {
    return `The value of the output ${this.output} contains its delimiter, so it can't be set.`;
  }
}

/** The `GITHUB_OUTPUT` file couldn't be written. */
export class OutputUnwritable extends Schema.TaggedError<OutputUnwritable>()("OutputUnwritable", {
  output: Schema.String,
  cause: Schema.Defect(),
}) {
  override get message() {
    return `Couldn't set the output ${this.output}: ${globalThis.String(this.cause)}`;
  }
}

/** The runner couldn't be told something. The reason says what went wrong. */
export class RunnerError extends Schema.TaggedError<RunnerError>()("RunnerError", {
  reason: Schema.Union([OutputFileMissing, OutputHasDelimiter, OutputUnwritable]),
}) {
  override get message() {
    return this.reason.message;
  }
}

/** Escapes a message for a workflow command such as `::notice::`. */
export function escapeCommandMessage(message: string): string {
  return pipe(
    message,
    String.replaceAll("%", "%25"),
    String.replaceAll("\r", "%0D"),
    String.replaceAll("\n", "%0A"),
  );
}

export interface RecordedRun {
  readonly outputs: Readonly<Record<string, string>>;
  readonly logs: readonly string[];
  readonly notices: readonly string[];
  readonly errors: readonly string[];
}

/** What `Runner.layerTest` recorded. */
export class RunnerRecord extends Context.Service<RunnerRecord, Ref.Ref<RecordedRun>>()(
  "narazu/RunnerRecord",
) {
  static readonly layer = Layer.effect(
    RunnerRecord,
    Ref.make<RecordedRun>({ outputs: {}, logs: [], notices: [], errors: [] }),
  );
}

/**
 * A delimiter for a multiline output: `ghadelimiter_` and 32 random hex
 * digits, like the runner's own. It comes from Effect's `Random`, so tests
 * can fix it with `Random.withSeed`. That isn't cryptographically random,
 * which is fine: the delimiter only has to differ from the value, and
 * `output` refuses a value that contains it.
 */
export const outputDelimiter = Effect.map(
  Effect.all(Array.makeBy(4, () => Random.nextIntBetween(0, 0xffff_ffff))),
  (parts) =>
    `ghadelimiter_${Array.join(
      Array.map(parts, (part) => String.padStart(part.toString(16), 8, "0")),
      "",
    )}`,
);

/** What an action tells the GitHub Actions runner. */
export class Runner extends Context.Service<
  Runner,
  {
    output(name: string, value: string): Effect.Effect<void, RunnerError>;
    /** A line in the step's log. */
    info(message: string): Effect.Effect<void>;
    /** A notice, shown in the log and the run's summary. */
    notice(message: string): Effect.Effect<void>;
    /** An error, shown in the log and the run's summary. It doesn't fail the step by itself. */
    error(message: string): Effect.Effect<void>;
  }
>()("narazu/Runner") {
  /** Writes outputs to the `GITHUB_OUTPUT` file, and workflow commands to standard output. */
  static readonly layer = Layer.effect(
    Runner,
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const outputFile = yield* Config.String("GITHUB_OUTPUT").pipe(Config.option);

      const output = Effect.fn("Runner.output")(function* (name: string, value: string) {
        if (Option.isNone(outputFile)) {
          return yield* new RunnerError({ reason: new OutputFileMissing() });
        }
        // The multiline form, so a value can hold any character but the delimiter.
        const delimiter = yield* outputDelimiter;
        if (String.includes(value, delimiter)) {
          return yield* new RunnerError({ reason: new OutputHasDelimiter({ output: name }) });
        }
        yield* fileSystem
          .writeFileString(outputFile.value, `${name}<<${delimiter}\n${value}\n${delimiter}\n`, {
            flag: "a",
          })
          .pipe(
            Effect.mapError(
              (cause) => new RunnerError({ reason: new OutputUnwritable({ output: name, cause }) }),
            ),
          );
      });

      return Runner.of({
        output,
        info: (message) => Console.log(message),
        notice: (message) => Console.log(`::notice::${escapeCommandMessage(message)}`),
        error: (message) => Console.log(`::error::${escapeCommandMessage(message)}`),
      });
    }),
  );

  /** Records everything, for tests to inspect with {@link RunnerRecord}. */
  static readonly layerTest = Layer.effect(
    Runner,
    Effect.gen(function* () {
      const record = yield* RunnerRecord;
      const append = (key: "logs" | "notices" | "errors", message: string) =>
        Ref.update(record, (current) => ({ ...current, [key]: [...current[key], message] }));
      return Runner.of({
        output: (name, value) =>
          Ref.update(record, (current) => ({
            ...current,
            outputs: { ...current.outputs, [name]: value },
          })),
        info: (message) => append("logs", message),
        notice: (message) => append("notices", message),
        error: (message) => append("errors", message),
      });
    }),
  ).pipe(Layer.provideMerge(RunnerRecord.layer));
}

/**
 * Reports an action's failure the way GitHub shows it: an expected error's
 * own message, or the whole cause for anything unexpected.
 */
export const reportFailure = <A, E, R>(self: Effect.Effect<A, E, R>) =>
  Effect.tapCause(self, (cause) =>
    Effect.gen(function* () {
      const runner = yield* Runner;
      yield* runner.error(
        Cause.findErrorOption(cause).pipe(
          Option.filter(Predicate.hasProperty("message")),
          Option.match({
            onNone: () => Cause.pretty(cause),
            onSome: (error) => globalThis.String(error.message),
          }),
        ),
      );
    }),
  );
