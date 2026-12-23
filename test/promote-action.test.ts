// Integration tests: `narazu/action/promote`, with a fake ledger and fake tags, and a real repository.
import { describe, expect, it } from "@effect/vitest";
import { GitHubNotAllowed } from "../src/github/errors.ts";
import { Array, DateTime, Effect, Option, Record, Ref, String } from "effect";
import { TestClock } from "effect/testing";
import { deploy as deployAction } from "../src/actions/deploy.ts";
import { promote as promoteAction } from "../src/actions/promote.ts";
import { roadblock as roadblockAction } from "../src/actions/roadblock.ts";
import { LedgerError } from "../src/ledger.ts";
import {
  CONFIGURATION,
  makeWorld,
  RUN,
  runAction,
  theTip,
  tipOf,
  type World,
} from "./helpers/action-world.ts";
import { at, release, sha, version } from "./helpers/ledger-contract.ts";
import type { TestRepository } from "./helpers/repository.ts";

const NOW = at("2026-12-17T09:00:00Z");

/** Runs the promote action, at `NOW`. */
const promote = (world: World, options: Parameters<typeof runAction>[2] = {}) =>
  TestClock.setTime(DateTime.toEpochMillis(NOW)).pipe(
    Effect.andThen(runAction(promoteAction, world, options)),
  );

/** The error the action fails with. */
const failure = (...parameters: Parameters<typeof promote>) => Effect.flip(promote(...parameters));

const deploy = (world: World) =>
  runAction(deployAction, world, { inputs: { environment: "staging" } });

/** The world's ledger, failing to mark releases promoted, as if the run stopped after the tag. */
const failingToMarkPromoted = (world: World): World => ({
  ...world,
  ledger: {
    ...world.ledger,
    ledger: {
      ...world.ledger.ledger,
      markPromoted: () => Effect.fail(new LedgerError({ message: "Linear is down." })),
    },
  },
});

/** The tags in a repository, oldest name first. */
const tags = (repository: TestRepository) =>
  Effect.map(repository.git("tag", "--list"), (list) =>
    String.isEmpty(list) ? [] : String.split(list, "\n"),
  );

/** The commit a tag is on. */
const tagged = (repository: TestRepository, tag: string) =>
  repository.git("rev-parse", `${tag}^{commit}`);

/**
 * A world where 1.2.0 is promoted, and a `fix` and a `feat` after it are
 * deployed to staging on `main`. Returns the deployed commit.
 */
const deployedWorld = Effect.gen(function* () {
  const world = yield* makeWorld();
  yield* world.repository.commit("feat: start");
  yield* world.repository.tag("v1.2.0");
  const fix = yield* world.repository.commit("fix: speed up checkout");
  const feat = yield* world.repository.commit("feat: add a cart");
  yield* deploy(world);
  return { world, fix, feat };
});

describe("narazu/action/promote", () => {
  it.effect("tags the release's commit and marks the release promoted", () =>
    Effect.gen(function* () {
      const { world, fix, feat } = yield* deployedWorld;
      const deployment = (yield* theTip(world)).release.deployments;

      const { reported } = yield* promote(world);

      expect(reported.outputs).toEqual({
        origin: "main",
        release: "release-1",
        version: "1.3.0",
        tag: "v1.3.0",
        commit: feat,
      });
      expect(reported.logs).toEqual([
        `Promoted the release release-1 as 1.3.0, with the tag v1.3.0 on ${String.slice(feat, 0, 7)}.`,
      ]);
      expect(reported.notices).toEqual([]);
      expect((yield* Ref.get(world.tags.state)).created).toEqual([
        {
          name: "v1.3.0",
          commit: feat,
          message: "Narazu promoted the release release-1 as 1.3.0.",
        },
      ]);

      const state = yield* Ref.get(world.ledger.state);
      expect(state.tips).toEqual({});
      expect(state.promoted).toEqual([
        {
          origin: "main",
          id: "release-1",
          versions: { final: version("1.3.0"), base: version("1.2.0") },
          commits: [
            { sha: fix, message: "fix: speed up checkout", author: "Narazu tests", bump: "patch" },
            { sha: feat, message: "feat: add a cart", author: "Narazu tests", bump: "minor" },
          ],
          deployments: deployment,
          roadblocks: [],
          issues: [],
          promotion: { at: NOW, commit: feat, tag: "v1.3.0", run: RUN },
        },
      ]);
    }),
  );

  it.effect("tags the release's commit, not the one the workflow checked out", () =>
    Effect.gen(function* () {
      const { world, feat } = yield* deployedWorld;
      yield* world.repository.commit("feat!: drop the old cart");

      const { reported } = yield* promote(world);

      expect(reported.outputs["version"]).toBe("1.3.0");
      expect(yield* tagged(world.repository, "v1.3.0")).toBe(feat);
    }),
  );

  it.effect("promotes a release whose roadblocks are all cleared", () =>
    Effect.gen(function* () {
      const { world } = yield* deployedWorld;
      yield* runAction(roadblockAction, world, { inputs: { reason: "Checkout is slow." } });
      yield* runAction(roadblockAction, world, { inputs: { dismiss: "1" } });

      yield* promote(world);

      const state = yield* Ref.get(world.ledger.state);
      expect(state.promoted[0]?.roadblocks).toHaveLength(1);
    }),
  );

  it.effect("works out the next version when another release took this one first", () =>
    Effect.gen(function* () {
      const { world, feat } = yield* deployedWorld;
      const start = yield* world.repository.git("rev-parse", "v1.2.0");
      yield* Ref.update(world.tags.state, (state) => ({
        ...state,
        elsewhere: { "v1.3.0": start },
      }));

      const error = yield* failure(world);
      expect(error.message).toMatchInlineSnapshot(
        `"Another release took 1.3.0 first: the repository has the tag v1.3.0 already, on another commit. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version."`,
      );
      expect(yield* tags(world.repository)).toEqual(["v1.2.0"]);
      expect(Option.isSome(yield* tipOf(world))).toBe(true);

      // A new run checks out the repository again, with its tags.
      yield* world.repository.tag("v1.3.0", start);
      const { reported } = yield* promote(world);
      expect(reported.outputs["version"]).toBe("1.4.0");
      expect(yield* tagged(world.repository, "v1.4.0")).toBe(feat);
    }),
  );

  it.effect("finishes promoting a release whose tag an earlier run pushed", () =>
    Effect.gen(function* () {
      const { world, fix, feat } = yield* deployedWorld;
      const error = yield* failure(failingToMarkPromoted(world));
      expect(error.message).toMatchInlineSnapshot(`"Linear is down."`);
      expect(yield* tagged(world.repository, "v1.3.0")).toBe(feat);

      const { reported } = yield* promote(world);

      expect(reported.outputs["tag"]).toBe("v1.3.0");
      expect(reported.notices).toEqual([
        `${String.slice(feat, 0, 7)} already has the tag v1.3.0, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`,
      ]);
      expect((yield* Ref.get(world.tags.state)).created).toHaveLength(1);
      const [snapshot] = (yield* Ref.get(world.ledger.state)).promoted;
      expect(snapshot?.versions).toEqual({ final: version("1.3.0"), base: version("1.2.0") });
      expect(Array.map(snapshot?.commits ?? [], (commit) => commit.sha)).toEqual([fix, feat]);
    }),
  );

  it.effect("finishes promoting even if a roadblock was raised after the tag was pushed", () =>
    Effect.gen(function* () {
      const { world } = yield* deployedWorld;
      yield* Effect.flip(promote(failingToMarkPromoted(world)));
      yield* runAction(roadblockAction, world, { inputs: { reason: "Too late." } });

      const { reported } = yield* promote(world);

      expect(reported.outputs["version"]).toBe("1.3.0");
    }),
  );

  it.effect("finishes promoting when the repository has the tag, but the checkout doesn't", () =>
    Effect.gen(function* () {
      const { world, feat } = yield* deployedWorld;
      yield* Ref.update(world.tags.state, (state) => ({ ...state, elsewhere: { "v1.3.0": feat } }));

      const { reported } = yield* promote(world);

      expect(reported.outputs["version"]).toBe("1.3.0");
      expect(reported.notices).toEqual([
        `${String.slice(feat, 0, 7)} already has the tag v1.3.0, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`,
      ]);
      expect((yield* Ref.get(world.ledger.state)).promoted[0]?.promotion.tag).toBe("v1.3.0");
    }),
  );

  it.effect("leaves the next deployment a new release, based on the promoted version", () =>
    Effect.gen(function* () {
      const { world } = yield* deployedWorld;
      yield* promote(world);
      yield* world.repository.commit("fix: a typo");

      yield* deploy(world);

      const tip = yield* theTip(world);
      expect(tip.id).toBe("release-2");
      expect(tip.release.versions).toEqual({
        projected: version("1.3.1"),
        base: version("1.3.0"),
      });
    }),
  );

  it.effect("takes the origin from the `origin` input", () =>
    Effect.gen(function* () {
      const { world } = yield* deployedWorld;
      const { reported } = yield* promote(world, {
        inputs: { origin: "main" },
        environment: { GITHUB_REF: "refs/tags/v1.0.0" },
      });
      expect(reported.outputs["origin"]).toBe("main");
    }),
  );

  describe("refuses", () => {
    it.effect("a roadblocked release, and lists its open roadblocks", () =>
      Effect.gen(function* () {
        const { world } = yield* deployedWorld;
        yield* runAction(roadblockAction, world, { inputs: { reason: "Checkout is slow." } });
        yield* runAction(roadblockAction, world, { inputs: { reason: "Legal." } });
        yield* runAction(roadblockAction, world, { inputs: { dismiss: "1" } });
        yield* runAction(roadblockAction, world, { inputs: { reason: "The cart is empty." } });

        const error = yield* failure(world);

        expect(error.message).toMatchInlineSnapshot(
          `"The release release-1 is roadblocked, by roadblock 2 (Legal.) and roadblock 3 (The cart is empty.), so it can't be promoted. Fix or dismiss them first."`,
        );
        expect(yield* tags(world.repository)).toEqual(["v1.2.0"]);
        expect((yield* Ref.get(world.tags.state)).created).toEqual([]);
        expect(Option.isSome(yield* tipOf(world))).toBe(true);
      }),
    );

    it.effect("an origin with no tip", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        expect((yield* failure(world)).message).toMatchInlineSnapshot(
          `"The origin \`main\` has no unpromoted release, so there's nothing to promote."`,
        );
      }),
    );

    it.effect("a release whose commit the repository doesn't have", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        yield* world.ledger.ledger.open(release("main"));
        expect((yield* failure(world)).message).toBe(
          `The repository doesn't have ${String.slice(sha("a"), 0, 7)}, the commit the release was last deployed with, so history may have been rewritten. Deploy the release again, then promote it.`,
        );
      }),
    );

    it.effect("a configuration with no ledger", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.write(
          ".github/narazu.yaml",
          String.replace(CONFIGURATION, "ledger: linear\n", ""),
        );
        yield* world.repository.commit("fix: a");
        expect((yield* failure(world)).message).toMatchInlineSnapshot(
          `"The configuration names no ledger, which holds the releases this action works on. Set \`ledger\` to one of the \`backends\`."`,
        );
      }),
    );

    it.effect("a run that isn't on a branch, without the `origin` input", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        const error = yield* failure(world, { environment: { GITHUB_REF: "refs/tags/v1.0.0" } });
        expect(error.message).toMatchInlineSnapshot(
          `"This run isn't on a branch, so it has no origin. Set the \`origin\` input."`,
        );
      }),
    );

    it.effect("a shallow clone", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        yield* world.repository.commit("fix: b");
        const clone = yield* world.repository.shallowClone;
        yield* clone.write(".github/narazu.yaml", CONFIGURATION);
        const error = yield* failure({ ...world, repository: clone });
        expect(error._tag).toBe("ShallowCloneError");
      }),
    );

    it.effect("a tag that can't be created, with why", () =>
      Effect.gen(function* () {
        const { world } = yield* deployedWorld;
        yield* Ref.update(world.tags.state, (state) => ({
          ...state,
          failing: Option.some(new GitHubNotAllowed({ status: 403 })),
        }));

        const error = yield* failure(world);

        expect(error).toMatchObject({
          _tag: "TagError",
          tag: "v1.3.0",
          reason: { _tag: "GitHubNotAllowed", status: 403 },
        });
        expect(yield* tags(world.repository)).toEqual(["v1.2.0"]);
        expect(Record.size((yield* Ref.get(world.ledger.state)).tips)).toBe(1);
      }),
    );
  });
});
