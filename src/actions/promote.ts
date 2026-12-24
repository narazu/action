import { DateTime, Effect, Match, Option, Schema, SemVer, Stream, String } from "effect";
import { Backends } from "../backends.ts";
import { type LedgerConfiguration, ledgerConfiguration } from "../configuration.ts";
import { takeSnapshot } from "../core/promote.ts";
import { latestDeployment, type Tip } from "../core/release.ts";
import { describeOpenRoadblocks } from "../core/roadblock.ts";
import { tagFor } from "../core/version.ts";
import { Git, tagRevision } from "../git.ts";
import { Tags } from "../tags.ts";
import { Ledger, requireTip } from "../ledger.ts";
import { requireOrigin } from "../origin.ts";
import { type Projected, projectBeforePromotion, projectVersion } from "../projection.ts";
import { Runner, runLinks, workflowRun } from "../runner.ts";

/** The release can't be promoted, because of the configuration, the tip or the repository. */
export class PromoteError extends Schema.TaggedError<PromoteError>()("PromoteError", {
  message: Schema.String,
}) {}

export interface PromoteResult {
  readonly origin: string;
  /** The ledger's ID for the release. */
  readonly release: string;
  /** The final version. */
  readonly version: string;
  readonly tag: string;
  /** The release's commit: the one tagged. */
  readonly commit: string;
}

/** The final version, the tag and the history the release is promoted with. */
interface Final {
  readonly version: SemVer.SemVer;
  readonly tag: string;
  readonly history: Projected;
}

/**
 * `narazu/action/promote`: promotes the origin's tip. It checks that no
 * roadblock is open, fixes the final version, creates the Git tag on the
 * release's commit, and marks the release promoted in the ledger with its
 * snapshot.
 *
 * Creating the tag is the point of no return. If an earlier run got past it,
 * the release's commit has the tag already, and this run picks up after it.
 */
export const promote = Effect.gen(function* () {
  const run = yield* workflowRun;
  const git = yield* Git;

  const settings = yield* ledgerConfiguration;
  const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
  yield* git.requireFullHistory;

  const backends = yield* Backends;
  return yield* Effect.gen(function* () {
    const runner = yield* Runner;
    const ledger = yield* Ledger;
    const links = yield* runLinks;

    const tip = yield* requireTip(origin, "promote");
    const commit = latestDeployment(tip.release).commit;
    if (!(yield* git.hasCommit(commit))) {
      return yield* new PromoteError({
        message: `The repository doesn't have ${short(commit)}, the commit the release was last deployed with, so history may have been rewritten. Deploy the release again, then promote it.`,
      });
    }

    const projection = yield* projectVersion(settings, commit);
    const final = yield* Match.valueTags(projection, {
      Promoted: (promoted) =>
        Effect.gen(function* () {
          yield* runner.notice(alreadyTagged(commit, promoted.tag));
          return {
            version: promoted.version,
            tag: promoted.tag,
            history: yield* projectBeforePromotion(settings, commit),
          };
        }),
      Projected: (projected) => createTag(settings, tip, commit, projected),
    });

    const commits = yield* Stream.runCollect(
      git.commits(Option.map(final.history.since, tagRevision), commit),
    );
    const snapshot = takeSnapshot(tip, {
      versions: { final: final.version, base: final.history.versions.base },
      commits,
      contributions: final.history.contributions,
      promotion: { at: yield* DateTime.now, commit, tag: final.tag, run: links.run },
    });
    yield* ledger.markPromoted(snapshot);

    yield* runner.info(
      `Promoted the release ${tip.id} as ${SemVer.format(final.version)}, with the tag ${final.tag} on ${short(commit)}.`,
    );
    return yield* report({
      origin,
      release: tip.id,
      version: SemVer.format(final.version),
      tag: final.tag,
      commit,
    });
  }).pipe(Effect.provide(backends.layerFor(settings)));
}).pipe(Effect.withSpan("promote"));

/**
 * Checks that no roadblock is open, then creates the tag of the release's
 * projected version on its commit: the point of no return. A tag of that
 * name on the commit is an earlier run's, and this run picks up after it.
 */
const createTag = Effect.fnUntraced(function* (
  settings: LedgerConfiguration,
  tip: Tip,
  commit: string,
  projected: Projected,
) {
  const tags = yield* Tags;
  const open = describeOpenRoadblocks(tip.release);
  if (Option.isSome(open)) {
    return yield* new PromoteError({
      message: `The release ${tip.id} is roadblocked, by ${open.value}, so it can't be promoted. Fix or dismiss them first.`,
    });
  }
  const version = projected.versions.projected;
  const tag = tagFor(version, settings.tagPrefix);
  const creation = yield* tags
    .create(tag, commit, `Narazu promoted the release ${tip.id} as ${SemVer.format(version)}.`)
    .pipe(
      Effect.catchTag("TagTakenError", () =>
        Effect.fail(
          new PromoteError({
            message: `Another release took ${SemVer.format(version)} first: the repository has the tag ${tag} already, on another commit. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.`,
          }),
        ),
      ),
    );
  if (creation === "Existing") {
    yield* (yield* Runner).notice(alreadyTagged(commit, tag));
  }
  const final: Final = { version, tag, history: projected };
  return final;
});

/** The notice for a release whose commit an earlier run tagged. */
const alreadyTagged = (commit: string, tag: string) =>
  `${short(commit)} already has the tag ${tag}, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`;

const short = (sha: string) => String.slice(sha, 0, 7);

const report = Effect.fnUntraced(function* (result: PromoteResult) {
  const runner = yield* Runner;
  yield* runner.output("origin", result.origin);
  yield* runner.output("release", result.release);
  yield* runner.output("version", result.version);
  yield* runner.output("tag", result.tag);
  yield* runner.output("commit", result.commit);
  return result;
});
