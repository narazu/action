// Integration tests: `narazu/action/deploy` against real Git repositories, with fake backends.
import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import {
  Array,
  ConfigProvider,
  DateTime,
  Effect,
  Layer,
  Option,
  Record,
  Ref,
  String,
} from "effect";
import { TestClock } from "effect/testing";
import { deploy as deployAction } from "../src/actions/deploy.ts";
import { Backends } from "../src/backends.ts";
import type { Roadblock, Tip } from "../src/core/release.ts";
import { Git } from "../src/git.ts";
import { IssueTracker } from "../src/issue-tracker.ts";
import { Ledger } from "../src/ledger.ts";
import { Runner, RunnerRecord } from "../src/runner.ts";
import { makeFakeIssueTracker } from "./helpers/issue-tracker.ts";
import { makeFakeLedger } from "./helpers/ledger.ts";
import { at, sha, version } from "./helpers/ledger-contract.ts";
import { makeTestRepository } from "./helpers/repository.ts";

const CONFIGURATION = `
origins:
  main:
    branch: main
  hotfix:
    branch: "hotfix/*"
environments: [dev, staging]
ledger: linear
issues: linear
backends:
  linear:
    pipelines:
      main: web
      hotfix: web-hotfixes
    environments:
      dev:
        stage: Dev
      staging:
        stage: Staging
`;

const RUN = "https://github.com/narazu/example/actions/runs/7";
const pullRequest = (number: number) => `https://github.com/narazu/example/pull/${number}`;

/** A repository with the configuration file, and the fake backends the action records to. */
const makeWorld = (
  issueTracker: Parameters<typeof makeFakeIssueTracker>[0] = { issues: [], pullRequests: {} },
) =>
  Effect.gen(function* () {
    const repository = yield* makeTestRepository;
    yield* repository.write(".github/narazu.yaml", CONFIGURATION);
    return {
      repository,
      ledger: yield* makeFakeLedger,
      issueTracker: yield* makeFakeIssueTracker(issueTracker),
    };
  });
type World = Effect.Success<ReturnType<typeof makeWorld>>;

/**
 * Runs the action in the world's repository, with the environment the runner
 * would set (`INPUT_<NAME>` for each input), and returns its result and what
 * it reported. It deploys to `staging` unless the inputs say otherwise.
 */
const deploy = (
  world: World,
  options: {
    inputs?: Record<string, string>;
    environment?: Record<string, string>;
  } = {},
) => {
  const environment = {
    GITHUB_WORKSPACE: world.repository.directory,
    GITHUB_REF: "refs/heads/main",
    GITHUB_SERVER_URL: "https://github.com",
    GITHUB_REPOSITORY: "narazu/example",
    GITHUB_RUN_ID: "7",
    ...options.environment,
    ...Record.mapKeys(
      { environment: "staging", ...options.inputs },
      (name) => `INPUT_${String.toUpperCase(name)}`,
    ),
  };
  const backends = Layer.succeed(
    Backends,
    Backends.of({
      layerFor: () =>
        Layer.mergeAll(
          Layer.succeed(Ledger, world.ledger.ledger),
          Layer.succeed(IssueTracker, world.issueTracker.issueTracker),
        ),
    }),
  );
  return Effect.gen(function* () {
    const result = yield* deployAction;
    const reported = yield* Ref.get(yield* RunnerRecord);
    return { result, reported };
  }).pipe(
    Effect.provide(
      Layer.mergeAll(Git.layer, Runner.layerTest, backends).pipe(
        Layer.provideMerge(NodeServices.layer),
        Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: environment }))),
      ),
    ),
  );
};

/** The error the action fails with. */
const failure = (...parameters: Parameters<typeof deploy>) => Effect.flip(deploy(...parameters));

/** The origin's tip in the fake ledger. */
const tipOf = (world: World, origin = "main") =>
  Effect.map(Ref.get(world.ledger.state), (current) => Record.get(current.tips, origin));

/** The tip, which the test expects to be there. */
const theTip = (world: World, origin = "main") =>
  Effect.map(tipOf(world, origin), (tip) => Option.getOrThrow(tip));

/** Puts roadblocks on the origin's tip, as `narazu/action/roadblock` would. */
const raise = (world: World, roadblocks: ReadonlyArray<Roadblock>) =>
  Effect.gen(function* () {
    const tip = yield* theTip(world);
    yield* world.ledger.ledger.update({ ...tip, release: { ...tip.release, roadblocks } });
  });

const roadblock = (reason: string, issues: ReadonlyArray<string> = []): Roadblock => ({
  reason: Option.some(reason),
  issues,
  raised: at("2026-12-16T16:05:00Z"),
  cleared: Option.none(),
});

/** The commits the issue tracker was asked about in each deployment, as their messages. */
const askedMessages = (world: World) =>
  Effect.map(Ref.get(world.issueTracker.state), (current) =>
    Array.map(current.asked, (changes) => Array.map(changes.commits, (commit) => commit.message)),
  );

describe("narazu/action/deploy", () => {
  it.effect("opens a release with the first deployment, and sets every output", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* TestClock.setTime(DateTime.toEpochMillis(at("2026-12-16T16:00:00Z")));
      yield* world.repository.commit("chore: set up");
      const head = yield* world.repository.commit("fix: first fix");

      const { result, reported } = yield* deploy(world);

      expect(reported.outputs).toEqual({
        version: "0.0.1",
        tag: "v0.0.1",
        bump: "patch",
        "base-version": "0.0.0",
        origin: "main",
        promoted: "false",
        release: "release-1",
        opened: "true",
        roadblocked: "false",
        resolved: "0",
      });
      expect(result.release).toEqual(Option.some("release-1"));
      expect(yield* tipOf(world)).toEqual(
        Option.some<Tip>({
          id: "release-1",
          release: {
            origin: "main",
            versions: { projected: version("0.0.1"), base: version("0.0.0") },
            deployments: [
              { environment: "staging", commit: head, at: at("2026-12-16T16:00:00Z"), run: RUN },
            ],
            roadblocks: [],
            issues: [],
          },
        }),
      );
      expect(reported.logs).toEqual([
        `Opened the release release-1 with the deployment of ${String.slice(head, 0, 7)} to staging.`,
        "It ships no issues.",
      ]);
    }),
  );

  it.effect("records later deployments on the tip, following the projected version", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("fix: a");
      const first = yield* world.repository.commit("fix: b");
      yield* deploy(world, { inputs: { environment: "dev" } });

      const feat = yield* world.repository.commit("feat: c");
      const { reported } = yield* deploy(world, { inputs: { environment: "dev" } });
      expect(reported.outputs).toMatchObject({
        version: "0.1.0",
        release: "release-1",
        opened: "false",
      });
      expect(reported.logs[0]).toBe(
        `Recorded the deployment of ${String.slice(feat, 0, 7)} to dev on the release release-1.`,
      );

      const revert = yield* world.repository.revert(feat);
      expect((yield* deploy(world)).reported.outputs.version).toBe("0.0.1");

      const tip = yield* theTip(world);
      expect(Array.map(tip.release.deployments, (deployment) => deployment.commit)).toEqual([
        first,
        feat,
        revert,
      ]);
      expect(Array.map(tip.release.deployments, (deployment) => deployment.environment)).toEqual([
        "dev",
        "dev",
        "staging",
      ]);
    }),
  );

  it.effect("asks the issue tracker about only the commits each deployment brings in", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("fix: a");
      yield* world.repository.tag("v1.0.0");
      yield* world.repository.commit("fix: b");
      yield* deploy(world);
      // The same commit, deployed to another environment, brings in nothing.
      yield* deploy(world, { inputs: { environment: "dev" } });
      yield* world.repository.commit("Fix the login (#5)");
      yield* world.repository.commit("Merge pull request #6 from narazu/checkout");
      yield* world.repository.commit("fix: no pull request");
      yield* deploy(world);

      expect(yield* askedMessages(world)).toEqual([
        ["fix: b"],
        [],
        [
          "fix: no pull request",
          "Merge pull request #6 from narazu/checkout",
          "Fix the login (#5)",
        ],
      ]);
      const asked = (yield* Ref.get(world.issueTracker.state)).asked;
      expect(Array.map(asked, (changes) => changes.pullRequests)).toEqual([
        [],
        [],
        [pullRequest(6), pullRequest(5)],
      ]);
    }),
  );

  it.effect("adds the issues each deployment ships to the release", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld({
        issues: ["NAR-1", "NAR-2"],
        pullRequests: { [pullRequest(5)]: ["NAR-3"] },
      });
      yield* world.repository.commit("fix: the login (NAR-1)");
      const { reported } = yield* deploy(world);
      expect(reported.logs[1]).toBe("It ships NAR-1.");

      yield* world.repository.commit("Fix the checkout (#5)\n\nAlso NAR-2.");
      expect((yield* deploy(world)).reported.logs[1]).toBe("It ships NAR-2, NAR-3.");
      expect((yield* theTip(world)).release.issues).toEqual(["NAR-1", "NAR-2", "NAR-3"]);
    }),
  );

  it.effect("resolves the open roadblocks the deployment fixes, and leaves the others", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld({
        issues: ["NAR-1", "NAR-2", "NAR-3"],
        pullRequests: { [pullRequest(5)]: ["NAR-2"] },
      });
      yield* world.repository.commit("fix: a");
      yield* deploy(world);
      yield* raise(world, [
        roadblock("Waiting for legal"),
        roadblock("The login is broken", ["NAR-1"]),
        roadblock("The checkout is broken", ["NAR-2"]),
        roadblock("The cart is slow", ["NAR-3"]),
      ]);

      yield* world.repository.commit("fix: the login, NAR-1");
      const fix = yield* world.repository.commit("Fix the checkout (#5)");
      yield* TestClock.setTime(DateTime.toEpochMillis(at("2026-12-17T09:00:00Z")));
      const { reported } = yield* deploy(world, { inputs: { environment: "dev" } });

      expect(reported.outputs).toMatchObject({ roadblocked: "true", resolved: "3" });
      expect(Array.drop(reported.logs, 2)).toEqual([
        "Resolved the roadblock: Waiting for legal",
        "Resolved the roadblock: The login is broken",
        "Resolved the roadblock: The checkout is broken",
      ]);
      const resolution = Option.some({
        _tag: "Resolved" as const,
        at: at("2026-12-17T09:00:00Z"),
        commit: fix,
      });
      expect(Array.map((yield* theTip(world)).release.roadblocks, (each) => each.cleared)).toEqual([
        resolution,
        resolution,
        resolution,
        Option.none(),
      ]);
      expect(reported.notices).toEqual([]);
    }),
  );

  it.effect("takes the release out of the roadblocked stage once its roadblocks are resolved", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("fix: a");
      yield* deploy(world);
      // As the ledger raises one when a person moves the release to its roadblocked stage.
      yield* raise(world, [{ ...roadblock("unused"), reason: Option.none() }]);
      yield* world.repository.commit("fix: b");
      const { reported } = yield* deploy(world);
      expect(reported.outputs).toMatchObject({ roadblocked: "false", resolved: "1" });
      expect(reported.logs[2]).toBe(
        "Resolved the roadblock raised in the ledger, which has no reason.",
      );
    }),
  );

  it.effect("says why roadblocks linked to issues stay open with no issue tracker", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld({ issues: [], pullRequests: {} });
      yield* world.repository.write(
        ".github/narazu.yaml",
        String.replace(CONFIGURATION, "issues: linear\n", ""),
      );
      yield* world.repository.commit("fix: a");
      yield* deploy(world);
      yield* raise(world, [roadblock("The login is broken", ["NAR-1"])]);
      yield* world.repository.commit("fix: NAR-1");
      const { reported } = yield* deploy(world);
      expect(reported.outputs).toMatchObject({ roadblocked: "true", resolved: "0" });
      expect(reported.notices).toEqual([
        "The roadblocks linked to issues stay open: the configuration names no issue tracker (`issues`), so Narazu can't tell which issues a deployment ships. Dismiss them, or set `issues` to one of the `backends`.",
      ]);
    }),
  );

  it.effect("resolves roadblocks with no linked issues without an issue tracker", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.write(
        ".github/narazu.yaml",
        String.replace(CONFIGURATION, "issues: linear\n", ""),
      );
      yield* world.repository.commit("fix: a");
      yield* deploy(world);
      yield* raise(world, [roadblock("Waiting for legal")]);
      yield* world.repository.commit("fix: b");
      const { reported } = yield* deploy(world);
      expect(reported.outputs).toMatchObject({ roadblocked: "false", resolved: "1" });
      expect(reported.notices).toEqual([]);
    }),
  );

  it.effect("records a rollback to an older commit, with that commit's projection", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      const fix = yield* world.repository.commit("fix: a");
      yield* world.repository.commit("feat: b");
      yield* deploy(world);
      yield* world.repository.git("switch", "--quiet", "--detach", fix);

      const { reported } = yield* deploy(world, { inputs: { origin: "main" } });
      expect(reported.outputs).toMatchObject({ version: "0.0.1", opened: "false" });
      expect(yield* askedMessages(world)).toEqual([["feat: b", "fix: a"], []]);
      expect((yield* theTip(world)).release.deployments[1]?.commit).toBe(fix);
    }),
  );

  it.effect("looks through all of a release's commits when its last commit is gone", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("fix: a");
      yield* world.repository.tag("v1.0.0");
      yield* world.repository.commit("fix: b");
      yield* deploy(world);
      // As if history was rewritten after the deployment.
      const tip = yield* theTip(world);
      const [deployed] = tip.release.deployments;
      yield* world.ledger.ledger.update({
        ...tip,
        release: { ...tip.release, deployments: [{ ...deployed, commit: sha("f") }] },
      });
      yield* world.repository.commit("fix: c");

      const { reported } = yield* deploy(world);
      expect(reported.notices).toEqual([
        "The repository doesn't have fffffff, the commit the release was last deployed with, so history may have been rewritten. Narazu looks for the issues the release ships in all of its commits.",
      ]);
      expect((yield* askedMessages(world))[1]).toEqual(["fix: c", "fix: b"]);
    }),
  );

  it.effect("keeps each origin's release apart", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("fix: a");
      yield* deploy(world);
      yield* world.repository.branch("hotfix/login");
      yield* world.repository.commit("fix: b");
      const { reported } = yield* deploy(world, {
        environment: { GITHUB_REF: "refs/heads/hotfix/login" },
      });
      expect(reported.outputs).toMatchObject({ origin: "hotfix", release: "release-2" });
      expect(Option.isSome(yield* tipOf(world, "main"))).toBe(true);
    }),
  );

  it.effect("takes the origin from a pull request's head branch, or the `origin` input", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("fix: a");
      const fromPullRequest = yield* deploy(world, {
        environment: { GITHUB_REF: "refs/pull/5/merge", GITHUB_HEAD_REF: "hotfix/login" },
      });
      expect(fromPullRequest.reported.outputs.origin).toBe("hotfix");
      const fromInput = yield* deploy(world, {
        inputs: { origin: "main" },
        environment: { GITHUB_REF: "refs/tags/v1.0.0" },
      });
      expect(fromInput.reported.outputs.origin).toBe("main");
    }),
  );

  it.effect("records nothing for a commit that's already promoted", () =>
    Effect.gen(function* () {
      const world = yield* makeWorld();
      yield* world.repository.commit("feat: a");
      yield* world.repository.tag("v1.2.0");
      const { reported } = yield* deploy(world);
      expect(reported.outputs).toEqual({
        version: "1.2.0",
        tag: "v1.2.0",
        bump: "none",
        "base-version": "",
        origin: "main",
        promoted: "true",
        release: "",
        opened: "false",
        roadblocked: "false",
        resolved: "0",
      });
      expect(reported.notices).toEqual([
        "This commit is already promoted, as 1.2.0, so there's no release to record the deployment on.",
      ]);
      expect(yield* tipOf(world)).toEqual(Option.none());
    }),
  );

  describe("refuses", () => {
    it.effect("an environment that isn't declared", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        const error = yield* failure(world, { inputs: { environment: "production" } });
        expect(error.message).toBe(
          "The environment `production` isn't declared in the configuration. The environments are `dev`, `staging`.",
        );
        expect(yield* tipOf(world)).toEqual(Option.none());
      }),
    );

    it.effect("any environment when none are declared", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.write(".github/narazu.yaml", "tag-prefix: v\n");
        yield* world.repository.commit("fix: a");
        expect((yield* failure(world)).message).toBe(
          "The environment `staging` isn't declared in the configuration. There are none: declare them under `environments`.",
        );
      }),
    );

    it.effect("a missing `environment` input", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        const error = yield* failure(world, { inputs: { environment: " " } });
        expect(error.message).toMatch(/The `environment` input is blank/);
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
        expect((yield* failure(world)).message).toBe(
          "The configuration names no ledger, so there's nowhere to record the deployment. Set `ledger` to one of the `backends`.",
        );
      }),
    );

    it.effect("a branch that matches no origin", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        const error = yield* failure(world, { environment: { GITHUB_REF: "refs/heads/nar-6" } });
        expect(error.message).toBe(
          "The branch `nar-6` matches no origin, so it can't be deployed. Add an origin for it to the configuration, or set the `origin` input.",
        );
      }),
    );

    it.effect("a run that isn't on a branch, without the `origin` input", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        const error = yield* failure(world, { environment: { GITHUB_REF: "refs/tags/v1.0.0" } });
        expect(error.message).toBe(
          "This run isn't on a branch, so it has no origin. Set the `origin` input to the origin to deploy.",
        );
      }),
    );

    it.effect("an `origin` input that names no origin", () =>
      Effect.gen(function* () {
        const world = yield* makeWorld();
        yield* world.repository.commit("fix: a");
        const error = yield* failure(world, { inputs: { origin: "release" } });
        expect(error.message).toBe(
          "There's no origin called `release`. The origins are `main`, `hotfix`.",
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
  });
});
