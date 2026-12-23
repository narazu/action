import { DateTime, Effect, Function, Match, Option, Schema, SemVer, Stream, String } from "effect";
import { Backends } from "../backends.ts";
import { type LedgerConfiguration, ledgerConfiguration } from "../configuration.ts";
import { takeSnapshot } from "../core/promote.ts";
import { latestDeployment, type Tip } from "../core/release.ts";
import { describeOpenRoadblocks } from "../core/roadblock.ts";
import { tagFor } from "../core/version.ts";
import { Git, tagRevision } from "../git.ts";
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
 * roadblock is open, fixes the final version, pushes the Git tag on the
 * release's commit, and marks the release promoted in the ledger with its
 * snapshot.
 *
 * Pushing the tag is the point of no return. If an earlier run got past it,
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
          yield* runner.notice(
            `${short(commit)} already has the tag ${promoted.tag}, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`,
          );
          return {
            version: promoted.version,
            tag: promoted.tag,
            history: yield* projectBeforePromotion(settings, commit),
          };
        }),
      Projected: (projected) => pushTag(settings, tip, commit, projected),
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
 * Checks that no roadblock is open, then tags the release's commit with its
 * projected version and pushes the tag: the point of no return. If the push
 * fails, the tag is deleted again, so nothing is left behind.
 */
const pushTag = Effect.fnUntraced(function* (
  settings: LedgerConfiguration,
  tip: Tip,
  commit: string,
  projected: Projected,
) {
  const git = yield* Git;
  const open = describeOpenRoadblocks(tip.release);
  if (Option.isSome(open)) {
    return yield* new PromoteError({
      message: `The release ${tip.id} is roadblocked, by ${open.value}, so it can't be promoted. Fix or dismiss them first.`,
    });
  }
  const version = projected.versions.projected;
  const tag = tagFor(version, settings.tagPrefix);
  yield* git.createTag(
    tag,
    commit,
    `Narazu promoted the release ${tip.id} as ${SemVer.format(version)}.`,
  );
  yield* git.pushTag(tag).pipe(
    Effect.catch((error) =>
      Effect.gen(function* () {
        yield* git.deleteTag(tag);
        // If the remote can't say, the push's own error says more.
        const taken = yield* Effect.orElseSucceed(git.remoteHasTag(tag), Function.constFalse);
        if (taken) {
          return yield* new PromoteError({
            message: `Another release took ${SemVer.format(version)} first: the remote has the tag ${tag} already. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.`,
          });
        }
        return yield* error;
      }),
    ),
  );
  const final: Final = { version, tag, history: projected };
  return final;
});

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
