import { Array, Context, Effect, Fiber, Layer, Option, Schema, Stream, String } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import type { Commit } from "./core/commits.ts";
import { workspace } from "./runner.ts";

/** `git` couldn't be started, or its output couldn't be read. */
export class GitCouldNotRun extends Schema.TaggedError<GitCouldNotRun>()("GitCouldNotRun", {
  cause: Schema.Defect(),
}) {
  override get message() {
    return `couldn't run: ${globalThis.String(this.cause)}`;
  }
}

/** `git` ran, and exited with an error. */
export class GitFailed extends Schema.TaggedError<GitFailed>()("GitFailed", {
  exitCode: Schema.Int,
  /** What it wrote to its error output, trimmed. */
  output: Schema.String,
}) {
  override get message() {
    return `failed with exit code ${this.exitCode}: ${this.output}`;
  }
}

/** A `git` command failed. The reason says how. */
export class GitError extends Schema.TaggedError<GitError>()("GitError", {
  /** The command, such as `git rev-parse HEAD`. */
  command: Schema.String,
  reason: Schema.Union([GitCouldNotRun, GitFailed]),
}) {
  override get message() {
    return `\`${this.command}\` ${this.reason.message}`;
  }
}

export class ShallowCloneError extends Schema.TaggedError<ShallowCloneError>()(
  "ShallowCloneError",
  {},
) {
  override get message() {
    return "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`).";
  }
}

/** What Narazu needs from Git. Tests use a real repository, so there's only the live layer. */
export class Git extends Context.Service<
  Git,
  {
    /**
     * Fails if the clone is shallow, which hides the commits and tags Narazu
     * needs. Every action that reads history calls it first.
     */
    readonly requireFullHistory: Effect.Effect<void, ShallowCloneError | GitError>;
    /** The SHA of `HEAD`. */
    readonly head: Effect.Effect<string, GitError>;
    /** Every tag's name. */
    readonly tags: Effect.Effect<readonly string[], GitError>;
    /** The tags reachable from a commit: those on it or its ancestors. */
    tagsMergedInto(sha: string): Effect.Effect<readonly string[], GitError>;
    /** The tags on exactly this commit. */
    tagsPointingAt(sha: string): Effect.Effect<readonly string[], GitError>;
    /** Whether the repository has the commit, which a force-push can take away. */
    hasCommit(sha: string): Effect.Effect<boolean, GitError>;
    /**
     * The commits in `to`'s history that aren't in `from`'s, newest first, as
     * they come out of `git log`. All of `to`'s history if there's no `from`.
     * Both are revisions, such as a SHA or `refs/tags/v1.2.0`.
     */
    commits(from: Option.Option<string>, to: string): Stream.Stream<Commit, GitError>;
  }
>()("narazu/Git") {
  /** Runs `git` in the workspace. */
  static readonly layer = Layer.effect(
    Git,
    Effect.gen(function* () {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
      const directory = yield* workspace;

      /** `git`'s standard output, as it arrives. Fails if `git` exits with an error. */
      const output = (gitArguments: readonly string[]): Stream.Stream<string, GitError> => {
        const command = `git ${Array.join(gitArguments, " ")}`;
        const failure = (cause: unknown) =>
          new GitError({ command, reason: new GitCouldNotRun({ cause }) });
        return Effect.gen(function* () {
          const handle = yield* spawner.spawn(
            ChildProcess.make("git", gitArguments, {
              cwd: directory,
              // In a partial clone, Git downloads any object it's asked for and
              // doesn't have. GitHub still serves commits that a force-push
              // removed, so `hasCommit` would find them. Git older than 2.45
              // ignores this.
              env: { GIT_NO_LAZY_FETCH: "1" },
              extendEnv: true,
            }),
          );
          // Read the error output alongside, so a full pipe can't block git.
          const errorOutput = yield* handle.stderr.pipe(
            Stream.decodeText(),
            Stream.mkString,
            Effect.forkScoped,
          );
          const checkExitCode = Effect.gen(function* () {
            const exitCode = yield* handle.exitCode;
            if (Number(exitCode) !== 0) {
              return yield* new GitError({
                command,
                reason: new GitFailed({
                  exitCode: Number(exitCode),
                  output: String.trim(yield* Fiber.join(errorOutput)),
                }),
              });
            }
          });
          return handle.stdout.pipe(
            Stream.decodeText(),
            Stream.concat(Stream.fromEffectDrain(checkExitCode)),
          );
        }).pipe(
          Stream.unwrap,
          Stream.mapError((cause) => (Schema.is(GitError)(cause) ? cause : failure(cause))),
        );
      };

      const text = (gitArguments: readonly string[]) => Stream.mkString(output(gitArguments));
      const lines = (gitArguments: readonly string[]) =>
        Effect.map(text(gitArguments), (all) =>
          Array.filter(String.split(all, "\n"), String.isNonEmpty),
        );

      return Git.of({
        requireFullHistory: Effect.gen(function* () {
          const shallow = yield* text(["rev-parse", "--is-shallow-repository"]);
          if (String.trim(shallow) === "true") {
            return yield* new ShallowCloneError();
          }
        }),
        head: Effect.map(text(["rev-parse", "HEAD"]), String.trim),
        tags: lines(["tag", "--list"]),
        tagsMergedInto: (sha) => lines(["tag", "--list", "--merged", sha]),
        tagsPointingAt: (sha) => lines(["tag", "--list", "--points-at", sha]),
        hasCommit: (sha) =>
          // Prints the commit if the repository has it, and nothing if it doesn't, without failing.
          Effect.map(
            text(["rev-list", "--no-walk", "--ignore-missing", "--end-of-options", sha]),
            (found) => String.isNonEmpty(String.trim(found)),
          ),
        commits: (from, to) =>
          // -z ends each commit with a NUL, which no commit message contains.
          output([
            "log",
            "-z",
            "--format=%H%n%an%n%B",
            Option.match(from, {
              onNone: () => to,
              onSome: (revision) => `${revision}..${to}`,
            }),
            "--",
          ]).pipe(splitOn("\0"), Stream.map(parseLogRecord)),
      });
    }),
  );
}

/** The revision of a tag, which a branch of the same name can't shadow. */
export const tagRevision = (tag: string): string => `refs/tags/${tag}`;

/** Splits a stream of text into the pieces between separators, however the text is chunked. */
function splitOn(separator: string) {
  return <E, R>(self: Stream.Stream<string, E, R>): Stream.Stream<string, E, R> =>
    Stream.mapAccum(
      self,
      () => "",
      (pending: string, chunk: string) => {
        const [pieces, rest] = Array.unappend(String.split(pending + chunk, separator));
        return [rest, pieces] as const;
      },
      // Stryker disable next-line ConditionalExpression,ArrayDeclaration,ObjectLiteral: `git log -z` ends its last commit with a NUL too, so nothing is left. This is in case it ever isn't
      { onHalt: (rest) => (rest === "" ? [] : [rest]) },
    );
}

/**
 * One commit from `git log -z --format=%H%n%an%n%B`: its SHA on the first
 * line, its author's name on the second, then its message. The format always
 * puts a newline after the SHA and the name.
 */
function parseLogRecord(record: string): Commit {
  const lines = String.split(record, "\n");
  return {
    sha: Array.headNonEmpty(lines),
    // Stryker disable next-line ArrowFunction,StringLiteral: the format always has the line
    author: Option.getOrElse(Array.get(lines, 1), () => ""),
    message: String.trimEnd(Array.join(Array.drop(lines, 2), "\n")),
  };
}
