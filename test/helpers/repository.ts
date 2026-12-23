import { NodeServices } from "@effect/platform-node";
import { Array, Effect, FileSystem, Path, Scope, Stream, String } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

// Keep the user's and the system's Git configuration (signing, hooks, ...) out of tests.
const ENVIRONMENT = {
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: "Narazu tests",
  GIT_AUTHOR_EMAIL: "tests@narazu.invalid",
  GIT_COMMITTER_NAME: "Narazu tests",
  GIT_COMMITTER_EMAIL: "tests@narazu.invalid",
};

/**
 * Runs `git` in a folder, with `input` on its standard input, and returns its
 * output, trimmed. A failure fails the test, with Git's own error output.
 */
const runGit = Effect.fn(
  function* (directory: string, gitArguments: readonly string[], input?: string) {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
    const handle = yield* spawner.spawn(
      ChildProcess.make("git", gitArguments, {
        cwd: directory,
        env: ENVIRONMENT,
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
   * A bare repository, added as this one's `origin`, with this one's
   * branches pushed to it: what a checkout pushes tags to.
   */
  readonly addRemote: Effect.Effect<TestRepository>;
}

/** The services a {@link TestRepository} uses, from `NodeServices.layer`. */
type Services = ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem | Path.Path;

/** A new repository in a temporary folder, removed when the test's scope closes. */
export const makeTestRepository: Effect.Effect<TestRepository, never, Scope.Scope> = Effect.gen(
  function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const directory = yield* fileSystem
      .makeTempDirectoryScoped({ prefix: "narazu-test-" })
      .pipe(Effect.orDie);
    const repository = yield* repositoryIn(directory);
    yield* repository.git("init", "--quiet", "--initial-branch=main");
    return repository;
  },
).pipe(Effect.provide(NodeServices.layer));

/** A {@link TestRepository} for a folder that's already a repository, or about to be one. */
const repositoryIn = (directory: string) =>
  Effect.gen(function* () {
    const services = yield* Effect.context<Services | Scope.Scope>();
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const withServices = <A>(effect: Effect.Effect<A, never, Services | Scope.Scope>) =>
      Effect.provideContext(effect, services);
    let counter = 0;

    const git = (...gitArguments: string[]) => withServices(runGit(directory, gitArguments));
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
          yield* withServices(runGit(directory, ["commit", "--quiet", "--file", "-"], message));
          return yield* head;
        }),
      importCommits: (messages) =>
        Effect.gen(function* () {
          const branch = yield* git("symbolic-ref", "HEAD");
          const first = yield* head;
          const commands = Array.map(messages, (message, index) => {
            const from = index === 0 ? `from ${first}\n` : "";
            const data = Buffer.byteLength(message);
            return `commit ${branch}\ncommitter Narazu tests <tests@narazu.invalid> ${index} +0000\ndata ${data}\n${message}\n${from}`;
          });
          yield* withServices(
            runGit(directory, ["fast-import", "--quiet"], Array.join(commands, "\n")),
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
          runGit(directory, ["clone", "--quiet", "--depth=1", `file://${directory}`, clone]),
        );
        return yield* repositoryIn(clone);
      }).pipe(withServices),
      addRemote: Effect.gen(function* () {
        const remote = yield* fileSystem
          .makeTempDirectoryScoped({ prefix: "narazu-remote-" })
          .pipe(Effect.orDie);
        yield* withServices(runGit(remote, ["init", "--quiet", "--bare"]));
        yield* git("remote", "add", "origin", `file://${remote}`);
        yield* git("push", "--quiet", "--all", "origin");
        return yield* repositoryIn(remote);
      }).pipe(withServices),
    };
    return repository;
  });
