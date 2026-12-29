/**
 * The repository's tags, through GitHub's API: a tag object, then the
 * `refs/tags/` reference to it. GitHub takes the tagger from the `token`
 * input, so the tag shows who made it: github-actions[bot] for the
 * workflow's own token, or a GitHub App's bot for the App's.
 */
import { Config, Effect, Layer, String } from "effect";
import { ExistingTagUnreadable, TagError, TagTakenError, Tags } from "../tags.ts";
import { GitHubClient } from "./client.ts";
import type { GitCreateRef422, GitHubClientError } from "./client.openapi.ts";
import { githubFailure } from "./errors.ts";

/** GitHub's refusal of a reference it finds invalid. */
type ReferenceRefused = GitHubClientError<"GitCreateRef422", GitCreateRef422>;

/** GitHub refused the reference because there's one of that name already. */
const alreadyExists = <E extends { readonly _tag: string }>(
  error: E | ReferenceRefused,
): error is ReferenceRefused =>
  error._tag === "GitCreateRef422" &&
  (error as ReferenceRefused).cause.message === "Reference already exists";

export const githubTags = Layer.effect(
  Tags,
  Effect.gen(function* () {
    const client = yield* GitHubClient;
    // `owner/name`.
    const repository = yield* Config.String("GITHUB_REPOSITORY");
    // Stryker disable next-line StringLiteral: GitHub always sets `owner/name`
    const [owner, name = ""] = String.split(repository, "/");

    /** The commit the tag of that name is on: through its tag object, for an annotated one. */
    const taggedCommit = (tag: string) =>
      Effect.gen(function* () {
        const { object } = yield* client.gitGetRef(owner, name, `tags/${tag}`, undefined);
        if (object.type !== "tag") return object.sha;
        return (yield* client.gitGetTag(owner, name, object.sha, undefined)).object.sha;
      }).pipe(
        Effect.mapError(
          (error) =>
            new TagError({
              tag,
              reason: new ExistingTagUnreadable({ reason: githubFailure(error) }),
            }),
        ),
      );

    return Tags.of({
      create: (tag, commit, message) =>
        Effect.gen(function* () {
          const object = yield* (
            client
              // No tagger: GitHub takes the token's identity.
              .gitCreateTag(owner, name, {
                payload: { tag, message, object: commit, type: "commit" },
              })
              .pipe(Effect.mapError((error) => new TagError({ tag, reason: githubFailure(error) })))
          );
          const created = yield* client
            .gitCreateRef(owner, name, { payload: { ref: `refs/tags/${tag}`, sha: object.sha } })
            .pipe(
              Effect.as(true),
              Effect.catchIf(alreadyExists, () => Effect.succeed(false)),
              Effect.mapError((error) => new TagError({ tag, reason: githubFailure(error) })),
            );
          if (created) return "Created";
          // The reference is there already: an earlier run's, if it's on the
          // commit, and otherwise another release's.
          if ((yield* taggedCommit(tag)) !== commit) return yield* new TagTakenError({ tag });
          return "Existing";
        }),
    });
  }),
);
