import { describe, expect, it } from "@effect/vitest";
import { Array, ConfigProvider, Effect, Layer, Option, Ref, String } from "effect";
import { githubPublisher } from "../src/backends/github/publisher.ts";
import { GITHUB_API_VERSION } from "../src/github/api-version.ts";
import type { Snapshot } from "../src/core/release.ts";
import { withoutWaiting } from "./helpers/clock.ts";
import { type FakeGitHubState, makeFakeGitHub, RELEASES_URL, withTag } from "./helpers/github.ts";
import { release, snapshotOf } from "./helpers/ledger-contract.ts";

const ENVIRONMENT = {
  INPUT_TOKEN: "ghs_secret",
  GITHUB_API_URL: "https://github.example.com/api/v3",
  GITHUB_SERVER_URL: "https://github.com",
  GITHUB_REPOSITORY: "narazu/example",
  GITHUB_RUN_ID: "7",
};

const snapshot: Snapshot = snapshotOf({ id: "release-1", release: release("main") });

/**
 * Publishes the snapshot to the fake GitHub, set up by `setUp`, with the
 * environment. Gives the outcome, and the fake's state after it.
 */
const publishTo = (
  setUp: (state: FakeGitHubState) => FakeGitHubState = (state) => state,
  environment: Record<string, string> = ENVIRONMENT,
) =>
  Effect.gen(function* () {
    const github = yield* makeFakeGitHub;
    yield* Ref.update(github.state, setUp);
    const outcome = yield* Effect.result(
      Effect.flatMap(githubPublisher("v"), (publisher) => publisher.publish(snapshot)).pipe(
        Effect.provide(
          github.client.pipe(
            Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: environment }))),
          ),
        ),
      ),
    );
    return { outcome, github: yield* Ref.get(github.state) };
  });

/** The error publishing fails with. */
const failureOf = (setUp: (state: FakeGitHubState) => FakeGitHubState) =>
  Effect.gen(function* () {
    const { outcome } = yield* withoutWaiting(publishTo(setUp));
    if (outcome._tag === "Success") return yield* Effect.die("expected publishing to fail");
    if (outcome.failure._tag !== "PublishError") return yield* Effect.die(outcome.failure);
    return outcome.failure;
  });

const answering =
  (operation: keyof FakeGitHubState["answering"], status: number, body: unknown) =>
  (state: FakeGitHubState): FakeGitHubState => ({
    ...state,
    answering: { [operation]: { status, body } },
  });

describe("The GitHub Releases publisher", () => {
  it.effect("creates a release on the tag, with GitHub's notes since the base's tag", () =>
    Effect.gen(function* () {
      const { outcome, github } = yield* publishTo((state) =>
        withTag(state, "v1.2.0", String.repeat("a", 40), "annotated"),
      );
      expect(outcome).toMatchObject({ success: `${RELEASES_URL}/v1.3.0` });
      expect(github.releases).toMatchInlineSnapshot(`
        [
          {
            "body": "**Full Changelog**: https://github.com/narazu/example/compare/v1.2.0...v1.3.0",
            "makeLatest": "legacy",
            "name": "v1.3.0",
            "tag": "v1.3.0",
          },
        ]
      `);
    }),
  );

  it.effect("lets GitHub's notes start from the beginning when the base has no tag", () =>
    Effect.gen(function* () {
      const { github } = yield* publishTo();
      expect(github.releases[0]?.body).toMatchInlineSnapshot(
        `"**Full Changelog**: https://github.com/narazu/example/commits/v1.3.0"`,
      );
      expect(
        Array.filter(github.requests, (request) =>
          String.endsWith("/generate-notes")(request.url),
        )[0]?.body,
      ).toEqual(Option.some({ tag_name: "v1.3.0" }));
    }),
  );

  it.effect("asks the GitHub the workflow runs on, with the token and API version", () =>
    Effect.gen(function* () {
      const { github } = yield* publishTo();
      expect(Array.map(github.requests, (request) => `${request.method} ${request.url}`))
        .toMatchInlineSnapshot(`
        [
          "GET https://github.example.com/api/v3/repos/narazu/example/releases/tags/v1.3.0",
          "GET https://github.example.com/api/v3/repos/narazu/example/git/ref/tags%2Fv1.2.0",
          "POST https://github.example.com/api/v3/repos/narazu/example/releases/generate-notes",
          "POST https://github.example.com/api/v3/repos/narazu/example/releases",
        ]
      `);
      for (const request of github.requests) {
        expect(request.headers).toMatchObject({
          authorization: "Bearer ghs_secret",
          accept: "application/vnd.github+json",
          "x-github-api-version": GITHUB_API_VERSION,
        });
      }
    }),
  );

  it.effect("asks github.com's API when the workflow doesn't say", () =>
    Effect.gen(function* () {
      const { GITHUB_API_URL: _, ...environment } = ENVIRONMENT;
      const { github } = yield* publishTo((state) => state, environment);
      expect(github.requests[0]?.url).toBe(
        "https://api.github.com/repos/narazu/example/releases/tags/v1.3.0",
      );
    }),
  );

  it.effect("finds a release that's there already, and doesn't write it again", () =>
    Effect.gen(function* () {
      const existing = { tag: "v1.3.0", name: "v1.3.0", body: "Earlier.", makeLatest: "legacy" };
      const { outcome, github } = yield* publishTo((state) => ({
        ...state,
        releases: [existing],
      }));
      expect(outcome).toMatchObject({ success: `${RELEASES_URL}/v1.3.0` });
      expect(github.releases).toEqual([existing]);
      expect(Array.map(github.requests, (request) => request.method)).toEqual(["GET"]);
    }),
  );

  it.effect("needs the `token` input", () =>
    Effect.gen(function* () {
      const { INPUT_TOKEN: _, ...environment } = ENVIRONMENT;
      const { outcome } = yield* publishTo((state) => state, environment);
      expect(outcome).toMatchObject({ failure: { _tag: "ConfigError" } });
    }),
  );

  it.effect("fails as not allowed when GitHub answers 401 or 403", () =>
    Effect.gen(function* () {
      for (const status of [401, 403]) {
        expect(
          yield* failureOf(answering("createRelease", status, { message: "Forbidden" })),
        ).toMatchObject({
          _tag: "PublishError",
          tag: "v1.3.0",
          reason: { _tag: "GitHubNotAllowed", status },
        });
      }
    }),
  );

  it.effect("fails when GitHub can't find the repository", () =>
    Effect.gen(function* () {
      expect(
        yield* failureOf(
          answering("createRelease", 404, { message: "Not Found", documentation_url: "" }),
        ),
      ).toMatchObject({
        reason: { _tag: "GitHubRepositoryNotFound", repository: "narazu/example" },
      });
    }),
  );

  it.effect("keeps GitHub's explanation when it refuses the release", () =>
    Effect.gen(function* () {
      expect(
        yield* failureOf(
          answering("createRelease", 422, {
            message: "Validation Failed",
            documentation_url: "",
            errors: [
              { resource: "Release", code: "already_exists", field: "tag_name" },
              { resource: "Release", code: "custom", message: "Body is too long" },
              { resource: "Release", code: "invalid" },
            ],
          }),
        ),
      ).toMatchObject({
        reason: {
          _tag: "GitHubAnswered",
          status: 422,
          explanation: Option.some("Validation Failed"),
          problems: ["tag_name already_exists", "Body is too long", "invalid"],
        },
      });
    }),
  );

  it.effect("fails with the status of any other answer, while looking or creating", () =>
    Effect.gen(function* () {
      expect(
        yield* failureOf(answering("getReleaseByTag", 500, { message: "Server Error" })),
      ).toMatchObject({
        reason: {
          _tag: "ExistingReleaseUnreadable",
          reason: { _tag: "GitHubAnswered", status: 500 },
        },
      });
      expect(
        yield* failureOf(answering("createRelease", 502, { message: "Bad Gateway" })),
      ).toMatchObject({ reason: { _tag: "GitHubAnswered", status: 502 } });
    }),
  );

  it.effect("fails when the base's tag can't be read, or GitHub can't write the notes", () =>
    Effect.gen(function* () {
      expect(yield* failureOf(answering("getRef", 500, { message: "Server Error" }))).toMatchObject(
        { tag: "v1.3.0", reason: { _tag: "GitHubAnswered", status: 500 } },
      );
      expect(
        yield* failureOf(answering("generateReleaseNotes", 403, { message: "Forbidden" })),
      ).toMatchObject({ tag: "v1.3.0", reason: { _tag: "GitHubNotAllowed", status: 403 } });
      expect(
        yield* failureOf(
          answering("generateReleaseNotes", 404, { message: "Not Found", documentation_url: "" }),
        ),
      ).toMatchObject({
        reason: { _tag: "GitHubRepositoryNotFound", repository: "narazu/example" },
      });
    }),
  );

  it.effect("fails when GitHub can't be reached", () =>
    Effect.gen(function* () {
      expect(yield* failureOf((state) => ({ ...state, unreachable: true }))).toMatchObject({
        reason: { _tag: "ExistingReleaseUnreadable", reason: { _tag: "GitHubUnreachable" } },
      });
    }),
  );

  it.effect("fails when GitHub answers something it can't read, while looking or creating", () =>
    Effect.gen(function* () {
      expect(
        yield* failureOf(answering("getReleaseByTag", 200, { tag_name: "v1.3.0" })),
      ).toMatchObject({
        reason: { _tag: "ExistingReleaseUnreadable", reason: { _tag: "GitHubUnreadable" } },
      });
      expect(yield* failureOf(answering("createRelease", 201, {}))).toMatchObject({
        reason: { _tag: "GitHubUnreadable" },
      });
    }),
  );
});
