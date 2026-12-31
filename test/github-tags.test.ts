import { describe, expect, it } from "@effect/vitest";
import { Array, ConfigProvider, Effect, Layer, Option, Record, Ref, String } from "effect";
import { githubTags } from "../src/github/tags.ts";
import { Tags } from "../src/tags.ts";
import { withoutWaiting } from "./helpers/clock.ts";
import { type FakeGitHubState, makeFakeGitHub, withTag } from "./helpers/github.ts";

const ENVIRONMENT = {
  INPUT_TOKEN: "ghs_secret",
  GITHUB_API_URL: "https://github.example.com/api/v3",
  GITHUB_REPOSITORY: "narazu/example",
};

const COMMIT = String.repeat("a", 40);
const OTHER_COMMIT = String.repeat("b", 40);
const MESSAGE = "Narazu promoted the release release-1 as 1.3.0.";

/**
 * Creates the tag `v1.3.0` on `COMMIT` in the fake GitHub, set up by `setUp`.
 * Gives the outcome, and the fake's state after it.
 */
const createIn = (
  setUp: (state: FakeGitHubState) => FakeGitHubState = (state) => state,
  environment: Record<string, string | undefined> = ENVIRONMENT,
) =>
  Effect.gen(function* () {
    const github = yield* makeFakeGitHub;
    yield* Ref.update(github.state, setUp);
    const outcome = yield* Effect.result(
      Effect.flatMap(Tags, (tags) => tags.create("v1.3.0", COMMIT, MESSAGE)).pipe(
        Effect.provide(
          githubTags.pipe(
            Layer.provide(github.client),
            Layer.provide(
              ConfigProvider.layer(
                ConfigProvider.fromEnv({
                  env: Record.getSomes(Record.map(environment, Option.fromUndefinedOr)),
                }),
              ),
            ),
          ),
        ),
      ),
    );
    return { outcome, github: yield* Ref.get(github.state) };
  });

/** The error the creation fails with. */
const failureOf = (setUp: (state: FakeGitHubState) => FakeGitHubState) =>
  Effect.gen(function* () {
    const { outcome } = yield* withoutWaiting(createIn(setUp));
    if (outcome._tag === "Success") return yield* Effect.die("expected creating the tag to fail");
    if (outcome.failure._tag !== "TagError") return yield* Effect.die(outcome.failure);
    return outcome.failure;
  });

/** A tag of that name on the commit, for the cases that read it. */
const existing = (state: FakeGitHubState) => withTag(state, "v1.3.0", COMMIT, "annotated");

const answering =
  (operation: keyof FakeGitHubState["answering"], status: number, body: unknown) =>
  (state: FakeGitHubState): FakeGitHubState => ({
    ...state,
    answering: { ...state.answering, [operation]: { status, body } },
  });

describe("GitHub's tags", () => {
  it.effect("creates an annotated tag on the commit, then its reference, with no tagger", () =>
    Effect.gen(function* () {
      const { outcome, github } = yield* createIn();
      expect(outcome).toMatchObject({ success: "Created" });
      expect(github.tagObjects).toEqual([
        { sha: `${String.repeat("f", 39)}1`, tag: "v1.3.0", message: MESSAGE, commit: COMMIT },
      ]);
      expect(github.refs).toEqual({ "refs/tags/v1.3.0": `${String.repeat("f", 39)}1` });
      expect(Array.map(github.requests, (request) => [request.method, request.url, request.body]))
        .toMatchInlineSnapshot(`
        [
          [
            "POST",
            "https://github.example.com/api/v3/repos/narazu/example/git/tags",
            {
              "_id": "Option",
              "_tag": "Some",
              "value": {
                "message": "Narazu promoted the release release-1 as 1.3.0.",
                "object": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                "tag": "v1.3.0",
                "type": "commit",
              },
            },
          ],
          [
            "POST",
            "https://github.example.com/api/v3/repos/narazu/example/git/refs",
            {
              "_id": "Option",
              "_tag": "Some",
              "value": {
                "ref": "refs/tags/v1.3.0",
                "sha": "fffffffffffffffffffffffffffffffffffffff1",
              },
            },
          ],
        ]
      `);
    }),
  );

  it.effect("asks github.com when the workflow doesn't say which GitHub it runs on", () =>
    Effect.gen(function* () {
      const { github } = yield* createIn((state) => state, {
        ...ENVIRONMENT,
        GITHUB_API_URL: undefined,
      });
      expect(github.requests[0]?.url).toBe("https://api.github.com/repos/narazu/example/git/tags");
    }),
  );

  it.effect("asks the GitHub the workflow runs on, with the token and API version", () =>
    Effect.gen(function* () {
      const { github } = yield* createIn();
      expect(github.requests[0]?.headers).toMatchObject({
        authorization: "Bearer ghs_secret",
        accept: "application/vnd.github+json",
        "x-github-api-version": "2026-03-10",
        "user-agent": "narazu",
      });
    }),
  );

  it.effect("finds an earlier run's annotated tag on the commit", () =>
    Effect.gen(function* () {
      const { outcome, github } = yield* createIn((state) =>
        withTag(state, "v1.3.0", COMMIT, "annotated"),
      );
      expect(outcome).toMatchObject({ success: "Existing" });
      expect(github.refs).toEqual({ "refs/tags/v1.3.0": String.repeat("e", 40) });
    }),
  );

  it.effect("finds a lightweight tag on the commit", () =>
    Effect.gen(function* () {
      const { outcome } = yield* createIn((state) =>
        withTag(state, "v1.3.0", COMMIT, "lightweight"),
      );
      expect(outcome).toMatchObject({ success: "Existing" });
    }),
  );

  it.effect("is taken by a tag of that name on another commit", () =>
    Effect.gen(function* () {
      for (const kind of ["annotated", "lightweight"] as const) {
        const { outcome } = yield* createIn((state) =>
          withTag(state, "v1.3.0", OTHER_COMMIT, kind),
        );
        expect(outcome).toMatchObject({ failure: { _tag: "TagTakenError", tag: "v1.3.0" } });
      }
    }),
  );

  describe("fails, with why", () => {
    it.effect("when the token can't write", () =>
      Effect.gen(function* () {
        for (const status of [401, 403]) {
          expect(
            yield* failureOf(answering("createTag", status, { message: "Forbidden" })),
          ).toMatchObject({
            _tag: "TagError",
            tag: "v1.3.0",
            reason: { _tag: "GitHubNotAllowed", status },
          });
        }
      }),
    );

    it.effect("when GitHub refuses the tag object, with GitHub's explanation", () =>
      Effect.gen(function* () {
        expect(
          yield* failureOf(
            answering("createTag", 422, {
              message: "Validation Failed",
              errors: [
                { code: "invalid", field: "object" },
                { code: "missing" },
                { code: "custom", message: "ref is protected" },
              ],
              documentation_url: "https://docs.github.com/rest/git/tags#create-a-tag-object",
            }),
          ),
        ).toMatchObject({
          reason: {
            _tag: "GitHubAnswered",
            status: 422,
            explanation: Option.some("Validation Failed"),
            problems: ["object invalid", "missing", "ref is protected"],
          },
        });
        expect(yield* failureOf(answering("createTag", 409, {}))).toMatchObject({
          reason: { _tag: "GitHubAnswered", status: 409, explanation: Option.none(), problems: [] },
        });
      }),
    );

    it.effect("when GitHub refuses the reference for another reason", () =>
      Effect.gen(function* () {
        expect(
          yield* failureOf(
            answering("createRef", 422, {
              message: "Reference update failed",
              documentation_url: "https://docs.github.com/rest/git/refs#create-a-reference",
            }),
          ),
        ).toMatchObject({
          reason: {
            _tag: "GitHubAnswered",
            status: 422,
            explanation: Option.some("Reference update failed"),
          },
        });
        expect(
          yield* failureOf(answering("createRef", 409, { message: "Conflict" })),
        ).toMatchObject({
          reason: { _tag: "GitHubAnswered", status: 409 },
        });
      }),
    );

    it.effect("when it can't read the tag that's there already", () =>
      Effect.gen(function* () {
        const unreadable = (operation: "getRef" | "getTag", status: number, body: unknown) =>
          failureOf((state) => answering(operation, status, body)(existing(state)));
        expect(yield* unreadable("getRef", 404, { message: "Not Found" })).toMatchObject({
          reason: {
            _tag: "ExistingTagUnreadable",
            reason: { _tag: "GitHubAnswered", status: 404, explanation: Option.some("Not Found") },
          },
        });
        expect(yield* unreadable("getRef", 409, {})).toMatchObject({
          reason: { reason: { _tag: "GitHubAnswered", status: 409 } },
        });
        expect(yield* unreadable("getTag", 404, {})).toMatchObject({
          reason: { reason: { _tag: "GitHubAnswered", status: 404 } },
        });
        expect(yield* unreadable("getTag", 409, {})).toMatchObject({
          reason: { reason: { _tag: "GitHubAnswered", status: 409 } },
        });
        expect(yield* unreadable("getRef", 500, {})).toMatchObject({
          reason: { reason: { _tag: "GitHubAnswered", status: 500 } },
        });
        expect(yield* unreadable("getTag", 200, { unexpected: true })).toMatchObject({
          reason: { reason: { _tag: "GitHubUnreadable" } },
        });
      }),
    );

    it.effect("when GitHub answers a status the operation doesn't document", () =>
      Effect.gen(function* () {
        expect(yield* failureOf(answering("createTag", 500, {}))).toMatchObject({
          reason: { _tag: "GitHubAnswered", status: 500, explanation: Option.none(), problems: [] },
        });
        expect(
          yield* failureOf(answering("createRef", 502, { message: "Bad Gateway" })),
        ).toMatchObject({
          reason: { _tag: "GitHubAnswered", status: 502, explanation: Option.none() },
        });
      }),
    );

    it.effect("when GitHub answers something Narazu can't read", () =>
      Effect.gen(function* () {
        for (const operation of ["createTag", "createRef"] as const) {
          const error = yield* failureOf(answering(operation, 201, { unexpected: true }));
          expect(error).toMatchObject({ reason: { _tag: "GitHubUnreadable" } });
          expect(error.reason).toHaveProperty("cause._tag", "SchemaError");
        }
      }),
    );

    it.effect("when GitHub can't be reached", () =>
      Effect.gen(function* () {
        const error = yield* failureOf((state) => ({ ...state, unreachable: true }));
        expect(error).toMatchObject({ reason: { _tag: "GitHubUnreachable" } });
        expect(error.reason).toHaveProperty("cause._tag", "HttpClientError");
      }),
    );
  });
});
