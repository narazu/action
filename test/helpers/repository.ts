import { NodeServices } from "@effect/platform-node";
import { Array, Effect, FileSystem, Path, Scope, Stream, String } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

/** Who a repository's commits are by. */
export interface GitAuthor {
  readonly name: string;
  readonly email: string;
}

/** The author of commits that never leave the machine. */
const LOCAL_AUTHOR: GitAuthor = { name: "Narazu tests", email: "tests@narazu.invalid" };

// Keep the user's and the system's Git configuration (signing, hooks, ...) out of tests.
const environmentFor = (author: GitAuthor) => ({
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: author.name,
  GIT_AUTHOR_EMAIL: author.email,
  GIT_COMMITTER_NAME: author.name,
  GIT_COMMITTER_EMAIL: author.email,
});

/**
 * Runs `git` in a folder, with `input` on its standard input, and returns its
 * output, trimmed. A failure fails the test, with Git's own error output.
 */
const runGit = Effect.fn(
  function* (
    author: GitAuthor,
    directory: string,
    gitArguments: readonly string[],
    input?: string,
  ) {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
    const handle = yield* spawner.spawn(
      ChildProcess.make("git", gitArguments, {
        cwd: directory,
        env: environmentFor(author),
        extendEnv: true,
        stdin: input === undefined ? "ignore" : Stream.encodeText(Stream.make(input)),
      }),
    );
    // Read both outputs alongside, so a full pipe can't block Git.
    const [output, errorOutput, exitCode] = yield* Effect.all(
      [
        Stream.mkString(Stream.decodeText(handle.stdout)),
        Stream.mkString(Stream.decodeText(handle.stderr)),
        handle.exitCode,
      ],
      { concurrency: "unbounded" },
    );
    if (Number(exitCode) !== 0) {
      return yield* Effect.die(
        `\`git ${Array.join(gitArguments, " ")}\` failed with exit code ${exitCode}: ${errorOutput}`,
      );
    }
    return String.trim(output);
  },
  Effect.scoped,
  Effect.orDie,
);

/** A throwaway Git repository in a temporary folder. */
export interface TestRepository {
  readonly directory: string;
  git(...gitArguments: string[]): Effect.Effect<string>;
  /** Commits a change to a file, so every commit has a diff (which `git revert` needs). Returns the SHA. */
  commit(message: string): Effect.Effect<string>;
  /**
   * Adds many commits on top of `HEAD` at once, much faster than `commit`.
   * They change no files, and the working tree isn't updated.
   */
  importCommits(messages: readonly string[]): Effect.Effect<void>;
  /** Reverts a commit the way `git revert` does, with its `This reverts commit` line. Returns the SHA. */
  revert(sha: string): Effect.Effect<string>;
  tag(name: string, ref?: string): Effect.Effect<void>;
  branch(name: string, from?: string): Effect.Effect<void>;
  switch(name: string): Effect.Effect<void>;
  merge(branch: string): Effect.Effect<void>;
  readonly head: Effect.Effect<string>;
  write(path: string, content: string): Effect.Effect<void>;
  /** A shallow clone of this repository, as `actions/checkout` makes by default. */
  readonly shallowClone: Effect.Effect<TestRepository>;
  /**
   * A clone without old versions of files, as `actions/checkout` makes with
   * `filter: blob:none`. As with GitHub, Git can download from this repository
   * any object the clone lacks, even one that no branch has.
   */
  readonly partialClone: Effect.Effect<TestRepository>;
}

/** The services a {@link TestRepository} uses, from `NodeServices.layer`. */
type Services = ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem | Path.Path;

/** A new repository in a temporary folder, with commits by `author`, removed when the test's scope closes. */
export const makeTestRepositoryBy: (
  author: GitAuthor,
) => Effect.Effect<TestRepository, never, Scope.Scope> = Effect.fnUntraced(function* (author) {
  const fileSystem = yield* FileSystem.FileSystem;
  const directory = yield* fileSystem
    .makeTempDirectoryScoped({ prefix: "narazu-test-" })
    .pipe(Effect.orDie);
  const repository = yield* repositoryIn(author, directory);
  yield* repository.git("init", "--quiet", "--initial-branch=main");
  return repository;
}, Effect.provide(NodeServices.layer));

/** {@link makeTestRepositoryBy}, for commits that never leave the machine. */
export const makeTestRepository = makeTestRepositoryBy(LOCAL_AUTHOR);

/** A {@link TestRepository} for a folder that's already a repository, or about to be one. */
const repositoryIn = (author: GitAuthor, directory: string) =>
  Effect.gen(function* () {
    const services = yield* Effect.context<Services | Scope.Scope>();
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const withServices = <A>(effect: Effect.Effect<A, never, Services | Scope.Scope>) =>
      Effect.provideContext(effect, services);
    let counter = 0;

    const git = (...gitArguments: string[]) =>
      withServices(runGit(author, directory, gitArguments));
    const head = git("rev-parse", "HEAD");
    const write = (file: string, content: string) =>
      Effect.gen(function* () {
        const full = path.join(directory, file);
        yield* fileSystem.makeDirectory(path.dirname(full), { recursive: true });
        yield* fileSystem.writeFileString(full, content);
      }).pipe(Effect.orDie);

    const repository: TestRepository = {
      directory,
      git,
      head,
      write,
      commit: (message) =>
        Effect.gen(function* () {
          counter += 1;
          yield* write(`file-${counter}.txt`, message);
          yield* git("add", ".");
          // On standard input, since Linux limits one argument to 128 KiB, and a test needs a longer message.
          yield* withServices(
            runGit(author, directory, ["commit", "--quiet", "--file", "-"], message),
          );
          return yield* head;
        }),
      importCommits: (messages) =>
        Effect.gen(function* () {
          const branch = yield* git("symbolic-ref", "HEAD");
          const first = yield* head;
          const commands = Array.map(messages, (message, index) => {
            const from = index === 0 ? `from ${first}\n` : "";
            const data = Buffer.byteLength(message);
            return `commit ${branch}\ncommitter ${author.name} <${author.email}> ${index} +0000\ndata ${data}\n${message}\n${from}`;
          });
          yield* withServices(
            runGit(author, directory, ["fast-import", "--quiet"], Array.join(commands, "\n")),
          );
        }),
      revert: (sha) => Effect.andThen(git("revert", "--no-edit", sha), head),
      tag: (name, ref = "HEAD") => Effect.asVoid(git("tag", name, ref)),
      branch: (name, from = "HEAD") =>
        Effect.asVoid(git("switch", "--quiet", "--create", name, from)),
      switch: (name) => Effect.asVoid(git("switch", "--quiet", name)),
      merge: (branch) => Effect.asVoid(git("merge", "--quiet", "--no-ff", "--no-edit", branch)),
      shallowClone: Effect.gen(function* () {
        const clone = yield* fileSystem
          .makeTempDirectoryScoped({ prefix: "narazu-clone-" })
          .pipe(Effect.orDie);
        yield* withServices(
          runGit(author, directory, [
            "clone",
            "--quiet",
            "--depth=1",
            `file://${directory}`,
            clone,
          ]),
        );
        return yield* repositoryIn(author, clone);
      }).pipe(withServices),
      partialClone: Effect.gen(function* () {
        const clone = yield* fileSystem
          .makeTempDirectoryScoped({ prefix: "narazu-clone-" })
          .pipe(Effect.orDie);
        yield* git("config", "uploadpack.allowFilter", "true");
        yield* git("config", "uploadpack.allowAnySHA1InWant", "true");
        yield* withServices(
          runGit(author, directory, [
            "clone",
            "--quiet",
            "--filter=blob:none",
            `file://${directory}`,
            clone,
          ]),
        );
        return yield* repositoryIn(author, clone);
      }).pipe(withServices),
    };
    return repository;
  });
