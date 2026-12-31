/**
 * The end-to-end tests' driver: narazu/example, reset and pinned to the
 * commit under test, with what the scenarios do to it and check in it, in
 * GitHub (through a narazu-bot token) and in Linear (TESTING.md).
 */
import { NodeServices } from "@effect/platform-node";
import {
  Array,
  Config,
  Context,
  Effect,
  FileSystem,
  Layer,
  Option,
  Path,
  Redacted,
  Schedule,
  String,
} from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";
import { LinearClient } from "../../src/backends/linear/client.ts";
import { calling, succeeded } from "../../src/backends/linear/errors.ts";
import { GITHUB_API_VERSION } from "../../src/github/api-version.ts";
import { type ExampleGitHubClient, make } from "../helpers/github/client.openapi.ts";
import {
  ContractLinearClient,
  emptyPipeline,
  findPipeline,
  liveLinearClients,
} from "../helpers/linear-pipelines.ts";
import {
  type GitAuthor,
  makeTestRepositoryBy,
  type TestRepository,
} from "../helpers/repository.ts";

/** The environment variable with a token that can push to narazu/example and run its workflows. */
export const EXAMPLE_GITHUB_TOKEN = "EXAMPLE_GITHUB_TOKEN";

const OWNER = "narazu";
const REPOSITORY = "example";

/** The example's origins, and their pipelines in Linear's Narazu team. */
export const EXAMPLE_PIPELINES = {
  main: { slug: "example-main", name: "Example: main" },
  hotfix: { slug: "example-hotfix", name: "Example: hotfix" },
};
export type ExampleOrigin = keyof typeof EXAMPLE_PIPELINES;

/** The example's canonical files, which every reset pushes. */
const EXAMPLE_FILES = "test/end-to-end/example";

/** How long a workflow run may take, and how often it's checked. */
const RUN_TIMEOUT = "10 minutes";
const POLL = Schedule.spaced("5 seconds");

/**
 * The narazu GitHub App's bot, which the commits pushed to narazu/example are
 * by. GitHub finds its account from the email, which starts with its user ID.
 */
const NARAZU_BOT: GitAuthor = {
  name: "narazu-bot[bot]",
  email: "375605829+narazu-bot[bot]@users.noreply.github.com",
};

/**
 * The commit of narazu/action under test: the workflow's own in CI, or
 * `NARAZU_COMMIT`. It has to be pushed, since narazu/example runs it.
 */
const commitUnderTest = Config.String("NARAZU_COMMIT").pipe(
  Config.orElse(() => Config.String("GITHUB_SHA")),
);

/** narazu/example's GitHub API, with the token in `EXAMPLE_GITHUB_TOKEN`. */
export class ExampleGitHub extends Context.Service<
  ExampleGitHub,
  {
    readonly api: ExampleGitHubClient;
    /** The text of every job's log in a workflow run. */
    log(runId: number): Effect.Effect<string>;
  }
>()("narazu/test/ExampleGitHub") {
  static readonly layer = Layer.effect(
    ExampleGitHub,
    Effect.gen(function* () {
      const token = yield* Config.Redacted(EXAMPLE_GITHUB_TOKEN);
      const http = HttpClient.mapRequest(yield* HttpClient.HttpClient, (request) =>
        request.pipe(
          HttpClientRequest.prependUrl("https://api.github.com"),
          HttpClientRequest.bearerToken(Redacted.value(token)),
          HttpClientRequest.setHeaders({
            accept: "application/vnd.github+json",
            "x-github-api-version": GITHUB_API_VERSION,
            "user-agent": "narazu-end-to-end-tests",
          }),
        ),
      );
      const api = make(http);
      // A job's log answers with a redirect, which the generated client
      // doesn't follow, so it's read with the plain client.
      const log = Effect.fnUntraced(function* (runId: number) {
        const { jobs } = yield* api.actionsListJobsForWorkflowRun(OWNER, REPOSITORY, runId, {
          params: { per_page: 100 },
        });
        const logs = yield* Effect.forEach(jobs, (job) =>
          http.get(`/repos/${OWNER}/${REPOSITORY}/actions/jobs/${job.id}/logs`).pipe(
            Effect.flatMap(HttpClientResponse.filterStatusOk),
            Effect.flatMap((response) => response.text),
          ),
        );
        return Array.join(logs, "\n");
      }, Effect.orDie);
      return ExampleGitHub.of({ api, log });
    }),
  ).pipe(Layer.provide(FetchHttpClient.layer));
}

/** A finished workflow run in narazu/example. */
export interface Run {
  readonly id: number;
  readonly url: string;
  readonly conclusion: string;
}

/** Waits for a run to finish. Fails if it takes longer than {@link RUN_TIMEOUT}. */
const waitForRun = Effect.fnUntraced(function* (runId: number) {
  const { api } = yield* ExampleGitHub;
  const run = yield* api.actionsGetWorkflowRun(OWNER, REPOSITORY, runId, undefined).pipe(
    // A run just dispatched can answer 404 for a few seconds.
    Effect.retry({ schedule: POLL, times: 6 }),
    Effect.repeat({ schedule: POLL, until: (current) => current.status === "completed" }),
    Effect.timeoutOrElse({
      duration: RUN_TIMEOUT,
      orElse: () => Effect.die(`The run ${runId} didn't finish in ${RUN_TIMEOUT}.`),
    }),
    Effect.orDie,
  );
  return { id: run.id, url: run.html_url, conclusion: run.conclusion ?? "" } satisfies Run;
});

/** Runs a `workflow_dispatch` workflow on a branch, and waits for it. */
export const dispatch = Effect.fnUntraced(function* (
  workflow: string,
  branch: string,
  inputs: Record<string, string> = {},
) {
  const { api } = yield* ExampleGitHub;
  const { workflow_run_id } = yield* api
    .actionsCreateWorkflowDispatch(OWNER, REPOSITORY, workflow, {
      payload: { ref: branch, inputs },
    })
    .pipe(Effect.orDie);
  return yield* waitForRun(workflow_run_id);
});

/** Waits for the run a push (or a tag) started, from its workflow file and branch or tag. */
export const runOn = Effect.fnUntraced(function* (workflow: string, headSha: string) {
  const { api } = yield* ExampleGitHub;
  const run = yield* api
    .actionsListWorkflowRuns(OWNER, REPOSITORY, workflow, { params: { head_sha: headSha } })
    .pipe(
      Effect.map(({ workflow_runs }) => Array.head(workflow_runs)),
      Effect.repeat({ schedule: POLL, until: Option.isSome }),
      Effect.flatMap(Effect.fromOption),
      Effect.timeoutOrElse({
        duration: RUN_TIMEOUT,
        orElse: () =>
          Effect.die(`No run of ${workflow} started for ${String.slice(headSha, 0, 7)}.`),
      }),
      Effect.orDie,
    );
  return yield* waitForRun(run.id);
});

/** narazu/example's tags, by name. */
export const tags = Effect.gen(function* () {
  const { api } = yield* ExampleGitHub;
  const references = yield* api
    .gitListMatchingRefs(OWNER, REPOSITORY, "tags", undefined)
    .pipe(Effect.orDie);
  return Array.map(references, ({ ref }) => String.replace("refs/tags/", "")(ref));
});

/** narazu/example's GitHub releases, by tag. */
export const releases = Effect.gen(function* () {
  const { api } = yield* ExampleGitHub;
  const found = yield* api
    .reposListReleases(OWNER, REPOSITORY, { params: { per_page: 100 } })
    .pipe(Effect.orDie);
  return Array.map(found, ({ tag_name }) => tag_name);
});

/** A release in one of the example's pipelines, as the scenarios check it. */
export interface LinearRelease {
  readonly id: string;
  readonly version: string | null;
  readonly stage: string;
  readonly issues: ReadonlyArray<string>;
}

/** The releases in an origin's pipeline. */
export const linearReleases = Effect.fnUntraced(function* (origin: ExampleOrigin) {
  const contract = yield* ContractLinearClient;
  const pipeline = yield* findPipeline(EXAMPLE_PIPELINES[origin]);
  const { releases: found } = yield* contract
    .ContractReleaseDetails({ pipeline })
    .pipe(calling(`reading the releases of ${EXAMPLE_PIPELINES[origin].slug}`), Effect.orDie);
  return Array.map(found.nodes, (release): LinearRelease => ({
    id: release.id,
    version: release.version ?? null,
    stage: release.stage.name,
    issues: Array.map(release.issues.nodes, ({ identifier }) => identifier),
  }));
});

/** Moves a release to one of its pipeline's stages, by hand, as a person would in Linear. */
export const moveToStage = Effect.fnUntraced(function* (
  origin: ExampleOrigin,
  releaseId: string,
  stageName: string,
) {
  const linear = yield* LinearClient;
  const { releasePipeline } = yield* linear
    .Pipeline({ id: EXAMPLE_PIPELINES[origin].slug })
    .pipe(calling("reading the example's pipeline"), Effect.orDie);
  const stage = Array.findFirst(releasePipeline.stages.nodes, ({ name }) => name === stageName);
  if (Option.isNone(stage)) {
    return yield* Effect.die(`The pipeline has no stage ${stageName}.`);
  }
  const { releaseUpdate } = yield* linear
    .ReleaseUpdate({ id: releaseId, input: { stageId: stage.value.id } })
    .pipe(calling(`moving the release ${releaseId}`), Effect.orDie);
  yield* succeeded(`to move the release ${releaseId}`)(releaseUpdate.success).pipe(Effect.orDie);
});

/** A clone of narazu/example, which pushes with the token. */
export interface ExampleClone extends TestRepository {
  /** Commits a change to the app with this message. Returns the SHA. */
  change(message: string): Effect.Effect<string>;
  /** Pushes `HEAD` to a branch, forcing it if asked. */
  push(branch: string, options?: { readonly force?: boolean }): Effect.Effect<void>;
}

/**
 * Resets narazu/example: deletes its GitHub releases, its tags and every branch
 * but `main`, and moves its Linear releases to the trash. Then force-pushes
 * `main` as one commit of the canonical files, with every `narazu/action`
 * step pinned to the commit under test. The commit says `[skip ci]`, so it
 * deploys nothing: each scenario starts with no release at all.
 *
 * Returns a clone at that commit, for the scenario to push from.
 */
export const resetExample = Effect.gen(function* () {
  const { api } = yield* ExampleGitHub;
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const commit = yield* commitUnderTest;
  const token = yield* Config.Redacted(EXAMPLE_GITHUB_TOKEN);

  for (const release of yield* api
    .reposListReleases(OWNER, REPOSITORY, { params: { per_page: 100 } })
    .pipe(Effect.orDie)) {
    yield* api.reposDeleteRelease(OWNER, REPOSITORY, release.id, undefined).pipe(Effect.orDie);
  }
  yield* Effect.forEach([EXAMPLE_PIPELINES.main, EXAMPLE_PIPELINES.hotfix], (pipeline) =>
    Effect.flatMap(findPipeline(pipeline), emptyPipeline),
  ).pipe(Effect.orDie);

  const clone = yield* makeTestRepositoryBy(NARAZU_BOT);
  // The token goes in the clone's own configuration, not in a command, so a
  // failing command can't print it.
  yield* fileSystem
    .writeFileString(
      path.join(clone.directory, ".git", "config"),
      `\n[http "https://github.com/"]\n\textraHeader = AUTHORIZATION: basic ${Buffer.from(
        `x-access-token:${Redacted.value(token)}`,
      ).toString("base64")}\n`,
      { flag: "a" },
    )
    .pipe(Effect.orDie);
  yield* clone.git("remote", "add", "origin", `https://github.com/${OWNER}/${REPOSITORY}.git`);

  const root = path.resolve(import.meta.dirname, "..", "..", EXAMPLE_FILES);
  for (const file of yield* fileSystem
    .readDirectory(root, { recursive: true })
    .pipe(Effect.orDie)) {
    const full = path.join(root, file);
    if ((yield* fileSystem.stat(full).pipe(Effect.orDie)).type !== "File") continue;
    const text = yield* fileSystem.readFileString(full).pipe(Effect.orDie);
    yield* clone.write(
      file,
      String.replaceAll(/(narazu\/action\/[a-z-]+)@main\b/g, `$1@${commit}`)(text),
    );
  }
  yield* clone.git("add", "--all");
  yield* clone.git(
    "commit",
    "--quiet",
    "--message",
    `Reset the example for Narazu's end-to-end tests [skip ci]\n\nPinned to narazu/action@${commit}.`,
  );
  yield* clone.git("push", "--quiet", "--force", "origin", "HEAD:main");

  const references = yield* api
    .gitListMatchingRefs(OWNER, REPOSITORY, "heads", undefined)
    .pipe(Effect.orDie);
  const tagReferences = yield* api
    .gitListMatchingRefs(OWNER, REPOSITORY, "tags", undefined)
    .pipe(Effect.orDie);
  for (const { ref } of [...references, ...tagReferences]) {
    if (ref === "refs/heads/main") continue;
    yield* api
      .gitDeleteRef(OWNER, REPOSITORY, String.replace("refs/", "")(ref), undefined)
      .pipe(Effect.orDie);
  }

  let changes = 0;
  const example: ExampleClone = {
    ...clone,
    change: (message) =>
      Effect.gen(function* () {
        changes += 1;
        yield* clone.write("src/change.txt", `Change ${changes}: ${message}\n`);
        yield* clone.git("add", "--all");
        yield* clone.git("commit", "--quiet", "--message", message);
        return yield* clone.head;
      }),
    push: (branch, options) =>
      clone
        .git(
          "push",
          "--quiet",
          ...(options?.force ? ["--force"] : []),
          "origin",
          `HEAD:refs/heads/${branch}`,
        )
        .pipe(Effect.asVoid),
  };
  return example;
});

/** What the scenarios need: GitHub and Linear with the tests' keys, and Node. */
export const exampleServices = Layer.mergeAll(
  ExampleGitHub.layer,
  liveLinearClients,
  NodeServices.layer,
);
