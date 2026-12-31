// Integration tests: the live `Git` service against real repositories.
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Option, Stream, String } from "effect";
import { Git } from "../src/git.ts";
import { makeTestRepository, type TestRepository } from "./helpers/repository.ts";

/** Runs with the live `Git`, in the repository. */
const inRepository = <A, E>(repository: TestRepository, use: Effect.Effect<A, E, Git>) =>
  use.pipe(
    Effect.provide(
      Git.layer.pipe(
        Layer.provide(NodeServices.layer),
        Layer.provide(
          ConfigProvider.layer(
            ConfigProvider.fromEnv({ env: { GITHUB_WORKSPACE: repository.directory } }),
          ),
        ),
      ),
    ),
  );

const commits = (repository: TestRepository, from: Option.Option<string>, to: string) =>
  inRepository(
    repository,
    Effect.gen(function* () {
      const git = yield* Git;
      return yield* Stream.runCollect(git.commits(from, to));
    }),
  );

const hasCommit = (repository: TestRepository, sha: string) =>
  inRepository(
    repository,
    Effect.gen(function* () {
      const git = yield* Git;
      return yield* git.hasCommit(sha);
    }),
  );

const requireFullHistory = (repository: TestRepository) =>
  inRepository(
    repository,
    Effect.gen(function* () {
      const git = yield* Git;
      return yield* git.requireFullHistory;
    }),
  );

describe("Git.requireFullHistory", () => {
  it.effect("succeeds in a full clone", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* requireFullHistory(repository);
    }),
  );

  it.effect("refuses a shallow clone, and says how to fix it", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.commit("fix: b");
      const clone = yield* repository.shallowClone;
      const error = yield* Effect.flip(requireFullHistory(clone));
      expect(error._tag).toBe("ShallowCloneError");
    }),
  );
});

describe("Git.commits", () => {
  it.effect("gives each commit's SHA and whole message, newest first", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const first = yield* repository.commit("fix: a\n\nA body,\n\nin two paragraphs.");
      const second = yield* repository.commit("feat: b");
      expect(yield* commits(repository, Option.none(), second)).toEqual([
        { sha: second, author: "Narazu tests", message: "feat: b" },
        { sha: first, author: "Narazu tests", message: "fix: a\n\nA body,\n\nin two paragraphs." },
      ]);
    }),
  );

  it.effect("gives only the commits after the tag", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      yield* repository.tag("v1.0.0");
      const after = yield* repository.commit("fix: b");
      expect(yield* commits(repository, Option.some("v1.0.0"), after)).toEqual([
        { sha: after, author: "Narazu tests", message: "fix: b" },
      ]);
    }),
  );

  it.effect("gives only the commits after another commit", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const deployed = yield* repository.commit("feat: a");
      const after = yield* repository.commit("fix: b");
      expect(yield* commits(repository, Option.some(deployed), after)).toEqual([
        { sha: after, author: "Narazu tests", message: "fix: b" },
      ]);
      expect(yield* commits(repository, Option.some(after), deployed)).toEqual([]);
    }),
  );

  it.effect("keeps a commit whole when `git log`'s output cuts it into pieces", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      // Git writes each commit in one go, so output is only cut inside a
      // commit when the commit is bigger than one read from the pipe.
      const body = String.repeat("A long description. ", 20_000);
      const long = yield* repository.commit(`fix: a\n\n${body}`);
      const after = yield* repository.commit("fix: b");
      expect(yield* commits(repository, Option.none(), after)).toEqual([
        { sha: after, author: "Narazu tests", message: "fix: b" },
        { sha: long, author: "Narazu tests", message: `fix: a\n\n${String.trimEnd(body)}` },
      ]);
    }),
  );

  it.effect("gives the author's name, not the committer's", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.git(
        "commit",
        "--quiet",
        "--allow-empty",
        "--author=Ada Lovelace <ada@narazu.invalid>",
        "--message=feat: a",
      );
      const head = yield* repository.head;
      expect(yield* commits(repository, Option.none(), head)).toEqual([
        { sha: head, author: "Ada Lovelace", message: "feat: a" },
      ]);
    }),
  );

  it.effect("fails with Git's own message when Git fails", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const head = yield* repository.commit("feat: a");
      const error = yield* Effect.flip(commits(repository, Option.some("v9.9.9"), head));
      expect(error).toMatchObject({
        _tag: "GitError",
        command: expect.stringMatching(/^git log /),
        reason: { _tag: "GitFailed", exitCode: 128, output: expect.stringContaining("v9.9.9") },
      });
    }),
  );
});

describe("Git.hasCommit", () => {
  it.effect("tells whether the repository has a commit", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const head = yield* repository.commit("feat: a");
      expect(yield* hasCommit(repository, head)).toBe(true);
      expect(yield* hasCommit(repository, String.repeat("0", 40))).toBe(false);
      // Not read as `git rev-list --all`.
      expect(yield* hasCommit(repository, "--all")).toBe(false);
    }),
  );

  it.effect("doesn't download a commit that was rewritten away into a partial clone", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const kept = yield* repository.commit("feat: a");
      const rewritten = yield* repository.commit("fix: b");
      yield* repository.git("reset", "--quiet", "--hard", kept);
      const clone = yield* repository.partialClone;
      expect(yield* hasCommit(clone, kept)).toBe(true);
      expect(yield* hasCommit(clone, rewritten)).toBe(false);
    }),
  );
});

describe("Git", () => {
  it.effect("fails with a GitError when Git can't start", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      const error = yield* Effect.flip(
        Effect.gen(function* () {
          return yield* (yield* Git).head;
        }).pipe(
          Effect.provide(
            Git.layer.pipe(
              Layer.provide(NodeServices.layer),
              Layer.provide(
                ConfigProvider.layer(
                  ConfigProvider.fromEnv({
                    env: { GITHUB_WORKSPACE: `${repository.directory}/missing` },
                  }),
                ),
              ),
            ),
          ),
        ),
      );
      expect(error).toMatchObject({
        _tag: "GitError",
        command: "git rev-parse HEAD",
        reason: { _tag: "GitCouldNotRun" },
      });
    }),
  );
});

describe("Git's tags", () => {
  it.effect("are empty in a repository with none", () =>
    Effect.gen(function* () {
      const repository = yield* makeTestRepository;
      yield* repository.commit("feat: a");
      const tags = yield* inRepository(
        repository,
        Effect.gen(function* () {
          return yield* (yield* Git).tags;
        }),
      );
      expect(tags).toEqual([]);
    }),
  );
});
