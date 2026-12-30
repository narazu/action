import { describe, expect, layer } from "@effect/vitest";
import { Array, Config, Effect, Option, String } from "effect";
import { LINEAR_TEST_API_KEY } from "../helpers/linear-pipelines.ts";
import {
  dispatch,
  EXAMPLE_GITHUB_TOKEN,
  ExampleGitHub,
  exampleServices,
  linearReleases,
  moveToStage,
  releases,
  resetExample,
  type Run,
  runOn,
  tags,
} from "./example.ts";

const credentials = Effect.runSync(
  Config.option(
    Config.all([Config.String(EXAMPLE_GITHUB_TOKEN), Config.String(LINEAR_TEST_API_KEY)]),
  ),
);

/** The run's log, after checking that it ended the way the scenario expects. */
const logOf = (run: Run, conclusion: "success" | "failure" = "success") =>
  Effect.gen(function* () {
    expect(run.conclusion, run.url).toBe(conclusion);
    return yield* (yield* ExampleGitHub).log(run.id);
  });

/** The one release in an origin's pipeline. */
const onlyRelease = (origin: "main" | "hotfix" = "main") =>
  Effect.gen(function* () {
    const found = yield* linearReleases(origin);
    expect(found).toHaveLength(1);
    return found[0]!;
  });

// Narazu in narazu/example, the way a user runs it (TESTING.md). Each
// scenario resets the example, so versions start from 0.0.0. Each one waits
// for many workflow runs.
describe.skipIf(Option.isNone(credentials))("narazu/example", { timeout: 30 * 60_000 }, () => {
  layer(exampleServices, { excludeTestServices: true, timeout: "2 minutes" })(
    "End-to-end",
    (it) => {
      it.effect("projects versions from bumps, and takes a reverted bump back", () =>
        Effect.gen(function* () {
          const example = yield* resetExample;

          yield* example.change("fix: say hello more warmly");
          yield* example.push("main");
          const fix = yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head));
          expect(fix).toContain("Deploying 0.0.1 to dev");

          const feature = yield* example.change("feat: greet by name");
          yield* example.push("main");
          expect(yield* logOf(yield* runOn("deploy-dev.yaml", feature))).toContain(
            "Deploying 0.1.0 to dev",
          );
          expect(yield* onlyRelease()).toMatchObject({ version: "0.1.0", stage: "Dev" });

          yield* example.revert(feature);
          yield* example.push("main");
          expect(yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head))).toContain(
            "Deploying 0.0.1 to dev",
          );
          expect(yield* onlyRelease()).toMatchObject({ version: "0.0.1", stage: "Dev" });
        }),
      );

      it.effect("refuses to promote a release roadblocked in Linear, until a deployment", () =>
        Effect.gen(function* () {
          const example = yield* resetExample;
          yield* example.change("fix: say hello more warmly");
          yield* example.push("main");
          yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head));
          yield* logOf(yield* dispatch("deploy-staging.yaml", "main"));
          const release = yield* onlyRelease();
          expect(release.stage).toBe("Staging");

          // A person moves it to the roadblocked stage, with no reason.
          yield* moveToStage("main", release.id, "Roadblocked");
          const refused = yield* logOf(yield* dispatch("promote.yaml", "main"), "failure");
          expect(refused).toContain("is roadblocked");
          expect(yield* tags).toEqual([]);

          // Any deployment resolves a roadblock with no issues.
          yield* example.change("fix: say goodbye too");
          yield* example.push("main");
          yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head));
          expect(yield* onlyRelease()).toMatchObject({ stage: "Dev", version: "0.0.1" });

          const promoted = yield* logOf(yield* dispatch("promote.yaml", "main"));
          expect(promoted).toContain("as 0.0.1, with the tag v0.0.1");
          expect(yield* tags).toEqual(["v0.0.1"]);
          expect(yield* releases).toEqual(["v0.0.1"]);
          expect(yield* onlyRelease()).toMatchObject({ stage: "Released", version: "0.0.1" });
          // The tag was created with narazu-bot's token, so it starts workflows.
          yield* logOf(yield* runOn("release.yaml", yield* example.head));
        }),
      );

      it.effect("dismisses a roadblock, and the release is back where it was deployed", () =>
        Effect.gen(function* () {
          const example = yield* resetExample;
          yield* example.change("fix: say hello more warmly");
          yield* example.push("main");
          yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head));
          yield* logOf(yield* dispatch("deploy-staging.yaml", "main"));

          yield* logOf(
            yield* dispatch("roadblock.yaml", "main", {
              reason: "The greeting is too loud",
              issues: "NAR-13",
            }),
          );
          expect(yield* onlyRelease()).toMatchObject({ stage: "Roadblocked" });

          const dismissed = yield* logOf(
            yield* dispatch("roadblock.yaml", "main", { dismiss: "1", note: "It's fine" }),
          );
          expect(dismissed).toContain("it's back in staging");
          expect(yield* onlyRelease()).toMatchObject({ stage: "Staging" });

          yield* logOf(yield* dispatch("promote.yaml", "main"));
          expect(yield* tags).toEqual(["v0.0.1"]);
        }),
      );

      it.effect("moves main's projection on when a hotfix takes its version", () =>
        Effect.gen(function* () {
          const example = yield* resetExample;
          const baseline = yield* example.head;
          yield* example.change("fix: say hello more warmly");
          yield* example.push("main");
          expect(yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head))).toContain(
            "Deploying 0.0.1 to dev",
          );

          yield* example.git("switch", "--quiet", "--create", "hotfix/one", baseline);
          yield* example.change("fix: stop crashing on an empty name");
          yield* example.push("hotfix/one");
          expect(yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head))).toContain(
            "Deploying 0.0.1 to dev",
          );
          const hotfix = yield* logOf(yield* dispatch("promote.yaml", "hotfix/one"));
          expect(hotfix).toContain("as 0.0.1, with the tag v0.0.1");

          yield* example.git("switch", "--quiet", "main");
          yield* example.change("fix: say goodbye too");
          yield* example.push("main");
          expect(yield* logOf(yield* runOn("deploy-dev.yaml", yield* example.head))).toContain(
            "Deploying 0.0.2 to dev",
          );
          yield* logOf(yield* dispatch("promote.yaml", "main"));
          expect(Array.sort(yield* tags, String.Order)).toEqual(["v0.0.1", "v0.0.2"]);
          expect(yield* onlyRelease("hotfix")).toMatchObject({
            stage: "Released",
            version: "0.0.1",
          });
        }),
      );

      it.effect("refuses to promote a release whose commit was rewritten away", () =>
        Effect.gen(function* () {
          const example = yield* resetExample;
          const baseline = yield* example.head;
          const rewritten = yield* example.change("fix: say hello more warmly");
          yield* example.push("main");
          yield* logOf(yield* runOn("deploy-dev.yaml", rewritten));

          // Rewrite main without the deployed commit, deploying nothing.
          yield* example.git("reset", "--quiet", "--hard", baseline);
          yield* example.change("fix: say hello warmly [skip ci]");
          yield* example.push("main", { force: true });

          const refused = yield* logOf(yield* dispatch("promote.yaml", "main"), "failure");
          expect(refused).toContain(`The repository doesn't have ${String.slice(rewritten, 0, 7)}`);

          const redeployed = yield* logOf(yield* dispatch("deploy-staging.yaml", "main"));
          expect(redeployed).toContain(
            `The repository doesn't have ${String.slice(rewritten, 0, 7)}`,
          );
          yield* logOf(yield* dispatch("promote.yaml", "main"));
          expect(yield* tags).toEqual(["v0.0.1"]);
        }),
      );
    },
  );
});
