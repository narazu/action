import {
  Array,
  DateTime,
  Effect,
  Layer,
  Match,
  Option,
  Record,
  Result,
  Schema,
  SemVer,
  Stream,
  String,
} from "effect";
import { Backends } from "../backends.ts";
import { type LedgerConfiguration, ledgerConfiguration } from "../configuration.ts";
import { takeSnapshot } from "../core/promote.ts";
import { publishedUrl, unpublished } from "../core/publish.ts";
import {
  latestDeployment,
  type Publication,
  type Publications,
  type Snapshot,
  type Tip,
} from "../core/release.ts";
import { describeOpenRoadblocks } from "../core/roadblock.ts";
import { tagFor } from "../core/version.ts";
import { Git, tagRevision } from "../git.ts";
import { Ledger, NoTipError } from "../ledger.ts";
import { requireOrigin } from "../origin.ts";
import {
  latestPromotedIn,
  type Projected,
  projectBeforePromotion,
  projectVersion,
} from "../projection.ts";
import { type Publisher, Publishers } from "../publisher.ts";
import { Runner, runLinks, workflowRun } from "../runner.ts";
import { Tags } from "../tags.ts";

/** The release can't be promoted, because of the configuration, the tip or the repository. */
/** Narazu promoted the release, but some publishers failed. */
export class PublicationsFailed extends Schema.TaggedError<PublicationsFailed>()(
  "PublicationsFailed",
  {
    version: Schema.String,
    /** Each failed publisher's title, and what went wrong. */
    failures: Schema.NonEmptyArray(
      Schema.Struct({ publisher: Schema.String, problem: Schema.String }),
    ),
  },
) {
  override get message() {
    const lines = Array.map(
      this.failures,
      ({ publisher, problem }) => `- ${publisher}: ${problem}`,
    );
    return `Narazu promoted ${this.version}, but couldn't publish it to every publisher:\n${Array.join(lines, "\n")}\nRun \`narazu/action/promote\` again to retry them.`;
  }
}

/** The repository doesn't have the commit the release was last deployed with. */
export class CommitMissing extends Schema.TaggedError<CommitMissing>()("CommitMissing", {
  commit: Schema.String,
}) {
  override get message() {
    return `The repository doesn't have ${short(this.commit)}, the commit the release was last deployed with, so history may have been rewritten. Deploy the release again, then promote it.`;
  }
}

/** The release has open roadblocks. */
export class ReleaseRoadblocked extends Schema.TaggedError<ReleaseRoadblocked>()(
  "ReleaseRoadblocked",
  {
    release: Schema.String,
    /** The open roadblocks, as `describeOpenRoadblocks` lists them. */
    roadblocks: Schema.String,
  },
) {
  override get message() {
    return `The release ${this.release} is roadblocked, by ${this.roadblocks}, so it can't be promoted. Fix or dismiss them first.`;
  }
}

/** Another release took the version first: its tag is on another commit. */
export class VersionTaken extends Schema.TaggedError<VersionTaken>()("VersionTaken", {
  version: Schema.String,
  tag: Schema.String,
}) {
  override get message() {
    return `Another release took ${this.version} first: the repository has the tag ${this.tag} already, on another commit. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.`;
  }
}

export class PromoteError extends Schema.TaggedError<PromoteError>()("PromoteError", {
  reason: Schema.Union([PublicationsFailed, CommitMissing, ReleaseRoadblocked, VersionTaken]),
}) {
  override get message() {
    return this.reason.message;
  }
}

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
 * `narazu/action/promote`: promotes the origin's tip, then sends it to each
 * publisher. It checks that no roadblock is open, fixes the final version,
 * creates the Git tag on the release's commit, marks the release promoted in
 * the ledger with its snapshot, and records each publication there.
 *
 * Creating the tag is the point of no return. If an earlier run got past it,
 * the release's commit has the tag already, and this run picks up after it.
 * Once the release is marked promoted, its origin has no tip, so a run
 * retries the failed publications of the origin's latest promoted release.
 * The action fails while any publication has failed.
 */
export const promote = Effect.gen(function* () {
  const run = yield* workflowRun;
  const git = yield* Git;

  const settings = yield* ledgerConfiguration;
  const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
  yield* git.requireFullHistory;

  const backends = yield* Backends;
  return yield* Effect.gen(function* () {
    const ledger = yield* Ledger;
    const tip = yield* ledger.tip(origin);
    const snapshot = yield* Option.match(tip, {
      onSome: (found) => promoteTip(settings, found),
      onNone: () => latestToRetry(settings, origin),
    });

    const publications = yield* publish(snapshot);
    const result = yield* report(
      {
        origin,
        release: snapshot.id,
        version: SemVer.format(snapshot.versions.final),
        tag: snapshot.promotion.tag,
        commit: snapshot.promotion.commit,
      },
      publications,
    );
    const failures = yield* failedPublications(publications);
    if (Array.isReadonlyArrayNonEmpty(failures)) {
      return yield* new PromoteError({
        reason: new PublicationsFailed({ version: result.version, failures }),
      });
    }
    return result;
  }).pipe(
    Effect.provide(Layer.merge(backends.layerFor(settings), backends.publishersFor(settings))),
  );
}).pipe(Effect.withSpan("promote"));

/**
 * Promotes the tip, and gives the snapshot the ledger keeps: an earlier run
 * that got as far as marking it promoted kept its own.
 */
const promoteTip = Effect.fnUntraced(function* (settings: LedgerConfiguration, tip: Tip) {
  const git = yield* Git;
  const runner = yield* Runner;
  const ledger = yield* Ledger;
  const links = yield* runLinks;

  const commit = latestDeployment(tip.release).commit;
  if (!(yield* git.hasCommit(commit))) {
    return yield* new PromoteError({ reason: new CommitMissing({ commit }) });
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
  const snapshot = yield* ledger.markPromoted(
    takeSnapshot(tip, {
      versions: { final: final.version, base: final.history.versions.base },
      commits,
      contributions: final.history.contributions,
      promotion: { at: yield* DateTime.now, commit, tag: final.tag, run: links.run },
    }),
  );

  yield* runner.info(
    `Promoted the release ${tip.id} as ${SemVer.format(final.version)}, with the tag ${final.tag} on ${short(commit)}.`,
  );
  return snapshot;
});

/**
 * With no tip, the snapshot of the origin's latest promoted release, if it
 * still has to be sent to a publisher: the latest promoted version in
 * `HEAD`'s history. Fails if there's nothing to retry.
 */
const latestToRetry = Effect.fnUntraced(function* (settings: LedgerConfiguration, origin: string) {
  const git = yield* Git;
  const ledger = yield* Ledger;
  const runner = yield* Runner;
  const publishers = yield* Publishers;
  const noTip = `The origin \`${origin}\` has no unpromoted release, so there's nothing to promote`;

  const latest = yield* latestPromotedIn(settings, yield* git.head);
  const snapshot = Option.isSome(latest)
    ? yield* ledger.snapshot(origin, latest.value.version)
    : Option.none<Snapshot>();
  if (Option.isNone(snapshot)) {
    return yield* new NoTipError({ origin, purpose: "promote", sentLatest: Option.none() });
  }

  const version = SemVer.format(snapshot.value.versions.final);
  const pending = pendingPublishers(publishers, yield* ledger.publications(snapshot.value));
  if (!Array.isReadonlyArrayNonEmpty(pending)) {
    return yield* new NoTipError({ origin, purpose: "promote", sentLatest: Option.some(version) });
  }
  yield* runner.notice(
    `${noTip}. Narazu sends its latest promoted release, ${version}, to the publishers it hasn't reached: ${titles(pending)}.`,
  );
  return snapshot.value;
});

/** The publishers the release still has to be sent to, out of the configured ones. */
const pendingPublishers = (publishers: ReadonlyArray<Publisher>, publications: Publications) => {
  const names = unpublished(
    Array.map(publishers, (publisher) => publisher.name),
    publications,
  );
  return Array.filter(publishers, (publisher) => Array.contains(names, publisher.name));
};

const titles = (publishers: ReadonlyArray<Publisher>) =>
  Array.join(
    Array.map(publishers, (publisher) => publisher.title),
    ", ",
  );

/**
 * Sends the snapshot to each publisher it hasn't reached, one after another,
 * and records the publications in the ledger. Gives every publication the
 * release has, earlier ones included.
 */
const publish = Effect.fnUntraced(function* (snapshot: Snapshot) {
  const ledger = yield* Ledger;
  const runner = yield* Runner;
  const links = yield* runLinks;
  const publishers = yield* Publishers;

  const earlier = yield* ledger.publications(snapshot);
  const pending = pendingPublishers(publishers, earlier);
  if (!Array.isReadonlyArrayNonEmpty(pending)) return earlier;

  const version = SemVer.format(snapshot.versions.final);
  const sent = yield* Effect.forEach(pending, (publisher) =>
    Effect.gen(function* () {
      const outcome = yield* Effect.result(publisher.publish(snapshot));
      const at = yield* DateTime.now;
      const publication: Publication = Result.match(outcome, {
        onSuccess: (url) => ({ _tag: "Succeeded", at, run: links.run, url }),
        onFailure: (error) => ({ _tag: "Failed", at, run: links.run, problem: error.message }),
      });
      yield* publication._tag === "Succeeded"
        ? runner.info(`Published ${version} to ${publisher.title}: ${publication.url}`)
        : runner.error(`Couldn't publish ${version} to ${publisher.title}: ${publication.problem}`);
      return [publisher.name, publication] as const;
    }),
  );
  const publications: Publications = { ...earlier, ...Record.fromEntries(sent) };
  yield* ledger.recordPublications(snapshot, publications);
  return publications;
});

/** Each failed publication on a line of its own, with the publisher's problem. None if none failed. */
const failedPublications = Effect.fnUntraced(function* (publications: Publications) {
  const publishers = yield* Publishers;
  return Array.getSomes(
    Array.map(publishers, (publisher) =>
      Option.flatMap(Record.get(publications, publisher.name), (publication) =>
        publication._tag === "Failed"
          ? Option.some({ publisher: publisher.title, problem: publication.problem })
          : Option.none(),
      ),
    ),
  );
});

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
      reason: new ReleaseRoadblocked({ release: tip.id, roadblocks: open.value }),
    });
  }
  const version = projected.versions.projected;
  const tag = tagFor(version, settings.tagPrefix);
  const creation = yield* tags
    .create(tag, commit, `Narazu promoted the release ${tip.id} as ${SemVer.format(version)}.`)
    .pipe(
      Effect.mapError((error) =>
        error._tag === "TagTakenError"
          ? new PromoteError({
              reason: new VersionTaken({ version: SemVer.format(version), tag: error.tag }),
            })
          : error,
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

/** The URLs of the publications that succeeded, by publisher, as the `publications` output. */
const PublishedUrls = Schema.fromJsonString(Schema.Record(Schema.String, Schema.String));

const report = Effect.fnUntraced(function* (result: PromoteResult, publications: Publications) {
  const runner = yield* Runner;
  yield* runner.output("origin", result.origin);
  yield* runner.output("release", result.release);
  yield* runner.output("version", result.version);
  yield* runner.output("tag", result.tag);
  yield* runner.output("commit", result.commit);
  yield* runner.output(
    "publications",
    yield* Schema.encodeEffect(PublishedUrls)(
      Record.getSomes(Record.map(publications, publishedUrl)),
    ),
  );
  return result;
});
