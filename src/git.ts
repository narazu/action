import { Context, Effect, Fiber, Layer, Option, Schema, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import type { Commit } from "./core/commits.ts";
import { workflowRun } from "./runner.ts";

export class GitError extends Schema.TaggedError<GitError>()("GitError", {
  message: Schema.String,
}) {}

/** What Narazu needs from Git. Tests use a real repository, so there's only the live layer. */
export class Git extends Context.Service<
  Git,
  {
    /** Whether the clone is shallow, which hides the commits and tags Narazu needs. */
    readonly isShallow: Effect.Effect<boolean, GitError>;
    /** The SHA of `HEAD`. */
    readonly head: Effect.Effect<string, GitError>;
    /** Every tag's name. */
    readonly tags: Effect.Effect<readonly string[], GitError>;
    /** The tags reachable from a commit: those on it or its ancestors. */
    tagsMergedInto(sha: string): Effect.Effect<readonly string[], GitError>;
    /** The tags on exactly this commit. */
    tagsPointingAt(sha: string): Effect.Effect<readonly string[], GitError>;
    /**
     * The commits after the tag `fromTag` up to `to`, newest first, as they
     * come out of `git log`. All of `to`'s history if there's no `fromTag`.
     */
    commits(fromTag: Option.Option<string>, to: string): Stream.Stream<Commit, GitError>;
  }
>()("narazu/Git") {
  /** Runs `git` in the workspace. */
  static readonly layer = Layer.effect(
    Git,
    Effect.gen(function* () {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
      const { workspace } = yield* workflowRun;

      /** `git`'s standard output, as it arrives. Fails if `git` exits with an error. */
      const output = (gitArguments: readonly string[]): Stream.Stream<string, GitError> => {
        const command = `git ${gitArguments.join(" ")}`;
        const failure = (cause: unknown) =>
          new GitError({ message: `\`${command}\` couldn't run: ${String(cause)}` });
        return Effect.gen(function* () {
          const handle = yield* spawner.spawn(
            ChildProcess.make("git", gitArguments, { cwd: workspace }),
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
              const message = (yield* Fiber.join(errorOutput)).trim();
              return yield* new GitError({
                message: `\`${command}\` failed with exit code ${exitCode}: ${message}`,
              });
            }
          });
          return handle.stdout.pipe(
            Stream.decodeText(),
            Stream.concat(Stream.fromEffectDrain(checkExitCode)),
          );
        }).pipe(
          Stream.unwrap,
          Stream.mapError((cause) => (cause instanceof GitError ? cause : failure(cause))),
        );
      };

      const text = (gitArguments: readonly string[]) => Stream.mkString(output(gitArguments));
      const lines = (gitArguments: readonly string[]) =>
        Effect.map(text(gitArguments), (all) => all.split("\n").filter((line) => line !== ""));

      return Git.of({
        isShallow: Effect.map(
          text(["rev-parse", "--is-shallow-repository"]),
          (all) => all.trim() === "true",
        ),
        head: Effect.map(text(["rev-parse", "HEAD"]), (all) => all.trim()),
        tags: lines(["tag", "--list"]),
        tagsMergedInto: (sha) => lines(["tag", "--list", "--merged", sha]),
        tagsPointingAt: (sha) => lines(["tag", "--list", "--points-at", sha]),
        commits: (fromTag, to) =>
          // -z ends each commit with a NUL, which no commit message contains.
          output([
            "log",
            "-z",
            "--format=%H%n%B",
            Option.match(fromTag, {
              onNone: () => to,
              onSome: (tag) => `refs/tags/${tag}..${to}`,
            }),
            "--",
          ]).pipe(splitOn("\0"), Stream.map(parseLogRecord)),
      });
    }),
  );
}

/** Splits a stream of text into the pieces between separators, however the text is chunked. */
function splitOn(separator: string) {
  return <E, R>(self: Stream.Stream<string, E, R>): Stream.Stream<string, E, R> =>
    Stream.mapAccum(
      self,
      () => "",
      (pending: string, chunk: string) => {
        const pieces = (pending + chunk).split(separator);
        const rest = pieces.pop() ?? "";
        return [rest, pieces] as const;
      },
      { onHalt: (rest) => (rest === "" ? [] : [rest]) },
    );
}

/** One commit from `git log -z --format=%H%n%B`: its SHA on the first line, then its message. */
function parseLogRecord(record: string): Commit {
  const newline = record.indexOf("\n");
  const sha = newline === -1 ? record : record.slice(0, newline);
  const message = newline === -1 ? "" : record.slice(newline + 1);
  return { sha: sha.trim(), message: message.trimEnd() };
}
