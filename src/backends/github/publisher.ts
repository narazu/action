/**
 * GitHub Releases as a publisher: each promoted release becomes a GitHub
 * release on its tag, in the repository the workflow runs in, with notes
 * GitHub writes: its pull requests, and a link that compares it with the
 * release it's based on.
 */
import { Effect, Option, Predicate } from "effect";
import type { Snapshot } from "../../core/release.ts";
import { tagFor } from "../../core/version.ts";
import { GitHubClient } from "../../github/client.ts";
import { GitHubRepositoryNotFound, githubFailure } from "../../github/errors.ts";
import { ExistingReleaseUnreadable, type Publisher, PublishError } from "../../publisher.ts";
import { repository } from "../../runner.ts";

export const GITHUB_RELEASES = "GitHub Releases";

/**
 * The GitHub Releases publisher, for the repository the workflow runs in
 * (`GITHUB_REPOSITORY`), whose versions' tags start with `tagPrefix`. A
 * release is found by its tag, so one that's there already, from an earlier
 * run, isn't written again.
 */
export const githubPublisher = (tagPrefix: string) =>
  Effect.gen(function* () {
    const client = yield* GitHubClient;
    const { owner, name } = yield* repository;

    /**
     * The release couldn't be written, because of the request's failure. An
     * answer with the `notFound` tag means the repository isn't there.
     */
    const failed =
      (tag: string, notFound: string) =>
      (error: Parameters<typeof githubFailure>[0]): PublishError =>
        new PublishError({
          tag,
          reason: Predicate.isTagged(error, notFound)
            ? new GitHubRepositoryNotFound({ repository: `${owner}/${name}` })
            : githubFailure(error),
        });

    const existing = (tag: string) =>
      client.reposGetReleaseByTag(owner, name, tag, undefined).pipe(
        Effect.asSome,
        Effect.catchTag("ReposGetReleaseByTag404", () => Effect.succeedNone),
        Effect.mapError(
          (error) =>
            new PublishError({
              tag,
              reason: new ExistingReleaseUnreadable({ reason: githubFailure(error) }),
            }),
        ),
      );

    /**
     * The tag of the version the release is based on, if the repository has
     * it. The first release's base, the initial version, has none.
     */
    const baseTag = (snapshot: Snapshot) => {
      const tag = tagFor(snapshot.versions.base, tagPrefix);
      return client.gitGetRef(owner, name, `tags/${tag}`, undefined).pipe(
        Effect.as(Option.some(tag)),
        Effect.catchTag("GitGetRef404", () => Effect.succeedNone),
        Effect.mapError(
          (error) =>
            new PublishError({ tag: snapshot.promotion.tag, reason: githubFailure(error) }),
        ),
      );
    };

    /**
     * GitHub's notes for the release, from the base's tag. Without one,
     * GitHub compares with its own latest release, or lists everything.
     */
    const notes = (snapshot: Snapshot) =>
      Effect.gen(function* () {
        const previous = yield* baseTag(snapshot);
        const generated = yield* client
          .reposGenerateReleaseNotes(owner, name, {
            payload: Option.match(previous, {
              onNone: () => ({ tag_name: snapshot.promotion.tag }),
              onSome: (tag) => ({ tag_name: snapshot.promotion.tag, previous_tag_name: tag }),
            }),
          })
          .pipe(Effect.mapError(failed(snapshot.promotion.tag, "ReposGenerateReleaseNotes404")));
        return generated.body;
      });

    const create = (snapshot: Snapshot) =>
      Effect.gen(function* () {
        const body = yield* notes(snapshot);
        return yield* client
          .reposCreateRelease(owner, name, {
            payload: {
              tag_name: snapshot.promotion.tag,
              name: snapshot.promotion.tag,
              body,
              // GitHub picks the latest release by its version, so a release
              // retried after a later one, or a hotfix's, doesn't take its place.
              make_latest: "legacy",
            },
          })
          .pipe(Effect.mapError(failed(snapshot.promotion.tag, "ReposCreateRelease404")));
      });

    const publisher: Publisher = {
      name: "github",
      title: GITHUB_RELEASES,
      publish: (snapshot) =>
        Effect.gen(function* () {
          const found = yield* existing(snapshot.promotion.tag);
          if (Option.isSome(found)) return found.value.html_url;
          return (yield* create(snapshot)).html_url;
        }),
    };
    return publisher;
  });
