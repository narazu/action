// Integration tests: the live `Git` service against real repositories.
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Option, Stream } from "effect";
import { afterEach, beforeEach } from "vitest";
import { Git } from "../src/git.ts";
import { TestRepository } from "./helpers/repository.ts";

let repository: TestRepository;

beforeEach(() => {
  repository = TestRepository.create();
});

afterEach(() => {
  repository.remove();
});

/** Runs with the live `Git`, in the test's repository. */
const inRepository = <A, E>(use: Effect.Effect<A, E, Git>) =>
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

const commits = (fromTag: Option.Option<string>, to: string) =>
  inRepository(
    Effect.gen(function* () {
      const git = yield* Git;
      return yield* Stream.runCollect(git.commits(fromTag, to));
    }),
  );

describe("Git.commits", () => {
  it.effect("gives each commit's SHA and whole message, newest first", () =>
    Effect.gen(function* () {
      const first = repository.commit("fix: a\n\nA body,\n\nin two paragraphs.");
      const second = repository.commit("feat: b");
      expect(yield* commits(Option.none(), second)).toEqual([
        { sha: second, message: "feat: b" },
        { sha: first, message: "fix: a\n\nA body,\n\nin two paragraphs." },
      ]);
    }),
  );

  it.effect("gives only the commits after the tag", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      repository.tag("v1.0.0");
      const after = repository.commit("fix: b");
      expect(yield* commits(Option.some("v1.0.0"), after)).toEqual([
        { sha: after, message: "fix: b" },
      ]);
    }),
  );

  it.effect("keeps a commit whole when `git log`'s output cuts it into pieces", () =>
    Effect.gen(function* () {
      // Git writes each commit in one go, so output is only cut inside a
      // commit when the commit is bigger than one read from the pipe.
      const body = "A long description. ".repeat(20_000);
      const long = repository.commit(`fix: a\n\n${body}`);
      const after = repository.commit("fix: b");
      expect(yield* commits(Option.none(), after)).toEqual([
        { sha: after, message: "fix: b" },
        { sha: long, message: `fix: a\n\n${body.trimEnd()}` },
      ]);
    }),
  );

  it.effect("fails with Git's own message when Git fails", () =>
    Effect.gen(function* () {
      const head = repository.commit("feat: a");
      const error = yield* Effect.flip(commits(Option.some("v9.9.9"), head));
      expect(error._tag).toBe("GitError");
      expect(error.message).toMatch(/^`git log .*` failed with exit code 128: .*v9\.9\.9.*\S$/s);
    }),
  );
});

describe("Git", () => {
  it.effect("fails with a GitError when Git can't start", () =>
    Effect.gen(function* () {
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
      expect(error._tag).toBe("GitError");
      expect(error.message).toMatch(/^`git rev-parse HEAD` couldn't run: /);
    }),
  );
});

describe("Git's tags", () => {
  it.effect("are empty in a repository with none", () =>
    Effect.gen(function* () {
      repository.commit("feat: a");
      const tags = yield* inRepository(
        Effect.gen(function* () {
          return yield* (yield* Git).tags;
        }),
      );
      expect(tags).toEqual([]);
    }),
  );
});
