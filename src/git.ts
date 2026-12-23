import { Array, Context, Effect, Fiber, Layer, Option, Schema, Stream, String } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import type { Commit } from "./core/commits.ts";
import { workspace } from "./runner.ts";

export class GitError extends Schema.TaggedError<GitError>()("GitError", {
  message: Schema.String,
}) {}

export class ShallowCloneError extends Schema.TaggedError<ShallowCloneError>()(
  "ShallowCloneError",
  { message: Schema.String },
) {}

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
    /**
     * Makes an annotated tag on a commit, with github-actions[bot] as its
     * tagger: a runner has no Git identity of its own.
     */
    createTag(name: string, commit: string, message: string): Effect.Effect<void, GitError>;
    /**
     * Pushes a tag to `origin`, with the credentials `actions/checkout` left.
     * Fails if `origin` has a tag of that name already.
     */
    pushTag(name: string): Effect.Effect<void, GitError>;
    deleteTag(name: string): Effect.Effect<void, GitError>;
    /** Whether `origin` has a tag of that name. */
    remoteHasTag(name: string): Effect.Effect<boolean, GitError>;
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
          new GitError({ message: `\`${command}\` couldn't run: ${globalThis.String(cause)}` });
        return Effect.gen(function* () {
          const handle = yield* spawner.spawn(
            ChildProcess.make("git", gitArguments, { cwd: directory }),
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
              const message = String.trim(yield* Fiber.join(errorOutput));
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
            return yield* new ShallowCloneError({
              message:
                "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`).",
            });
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
        createTag: (name, commit, message) =>
          Effect.asVoid(
            text([
              "-c",
              `user.name=${TAGGER.name}`,
              "-c",
              `user.email=${TAGGER.email}`,
              "tag",
              "--annotate",
              "--message",
              message,
              "--end-of-options",
              name,
              commit,
            ]),
          ),
        pushTag: (name) => Effect.asVoid(text(["push", "--quiet", "origin", tagRevision(name)])),
        deleteTag: (name) => Effect.asVoid(text(["tag", "--delete", "--end-of-options", name])),
        remoteHasTag: (name) =>
          Effect.map(text(["ls-remote", "--tags", "origin", tagRevision(name)]), (found) =>
            String.isNonEmpty(String.trim(found)),
          ),
      });
    }),
  );
}

/** The tagger of the tags Narazu makes: GitHub's own bot for workflows. */
const TAGGER = {
  name: "github-actions[bot]",
  email: "41898282+github-actions[bot]@users.noreply.github.com",
};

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
