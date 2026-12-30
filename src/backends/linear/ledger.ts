/**
 * Linear as Narazu's ledger. Each origin's releases live in a scheduled
 * release pipeline, and its tip is the open release there (in a started
 * stage) that has Narazu's state. Its stage shows the release's environment,
 * or that it's roadblocked; promoting it moves it to a completed stage.
 *
 * The release's own fields hold what Linear shows: its name and version (the
 * projected version, then the final one), its commit, links to the workflow
 * runs that deployed it, and the issues it ships. The rest is in its
 * documents: its state, then its snapshot and publications.
 */
import {
  Array,
  DateTime,
  Effect,
  Layer,
  Option,
  Record,
  RequestResolver,
  Result,
  SemVer,
  Stream,
  String,
} from "effect";
import { SecureRandom } from "effect/crypto";
import { GraphQLClient, GraphQLResolver } from "effect/graphql";
import type { LinearConfiguration } from "../../configuration.ts";
import {
  type Deployment,
  latestDeployment,
  type Snapshot,
  stageOf,
  type Tip,
  type UnpromotedRelease,
  withLedgerStage,
} from "../../core/release.ts";
import { Ledger, LedgerError, NotPromoted, NotTip, TipTaken } from "../../ledger.ts";
import { LinearClient } from "./client.ts";
import { calling, succeeded } from "./errors.ts";
import {
  DocumentUnreadable,
  EnvironmentWithoutStage,
  OriginWithoutPipeline,
  ReleaseInOtherPipeline,
  SeveralTips,
  StateFromOtherOrigin,
} from "./failures.ts";
import { checkPipeline, type Pipeline } from "./pipeline.ts";
import {
  PUBLICATIONS_TITLE,
  publicationsDocument,
  readPublications,
  readSnapshot,
  readState,
  SNAPSHOT_TITLE,
  STATE_TITLE,
  snapshotDocument,
  stateDocument,
} from "./documents.ts";
import type { LedgerRelease, Release } from "./operations/releases.graphql.ts";

/** How many links or issues Narazu adds to a release in one request to Linear. */
const ADDED_PER_REQUEST = 50;

const documentTitled = (release: LedgerRelease, title: string) =>
  Array.findFirst(release.documents.nodes, (document) => document.title === title);

/**
 * The state document of a release Narazu keeps open: one with its state, and
 * no snapshot yet. None for any other release.
 */
const narazusState = (release: LedgerRelease) =>
  Option.isSome(documentTitled(release, SNAPSHOT_TITLE))
    ? Option.none()
    : documentTitled(release, STATE_TITLE);

/**
 * The Linear ledger, for the pipelines and stages the configuration names.
 * It checks them when it starts, and fails with everything that isn't set
 * up the way Narazu needs.
 */
export const linearLedger = (configuration: LinearConfiguration) =>
  Layer.effect(
    Ledger,
    Effect.gen(function* () {
      const linear = yield* LinearClient;
      const secureRandom = yield* SecureRandom.SecureRandom;
      // Links and issues added at the same time share a request.
      const createLink = GraphQLResolver.request(
        GraphQLResolver.aliased(linear.LinkCreate).pipe(RequestResolver.batchN(ADDED_PER_REQUEST)),
      );
      const addIssue = GraphQLResolver.request(
        GraphQLResolver.aliased(linear.IssueToReleaseCreate).pipe(
          RequestResolver.batchN(ADDED_PER_REQUEST),
        ),
      );
      const pipelines = Record.fromEntries(
        yield* Effect.forEach(
          Record.toEntries(configuration.pipelines),
          ([origin, name]) =>
            Effect.map(
              checkPipeline(linear, configuration, origin, name),
              (pipeline) => [origin, pipeline] as const,
            ),
          // Stryker disable next-line ObjectLiteral,StringLiteral: concurrency changes how fast the checks go, not what they find
          { concurrency: "unbounded" },
        ),
      );

      const pipelineOf = (origin: string) =>
        Effect.mapError(
          Effect.fromOption(Record.get(pipelines, origin)),
          () => new LedgerError({ reason: new OriginWithoutPipeline({ origin }) }),
        );

      const stageIdOf = (pipeline: Pipeline, release: UnpromotedRelease) => {
        const stage = stageOf(release);
        if (stage._tag === "Roadblocked") return Effect.succeed(pipeline.roadblockedStage);
        return Effect.mapError(
          Effect.fromOption(Record.get(pipeline.environmentStages, stage.environment)),
          () =>
            new LedgerError({
              reason: new EnvironmentWithoutStage({ environment: stage.environment }),
            }),
        );
      };

      /** The release's fields that show where it is. */
      const releaseFields = (release: UnpromotedRelease, version: SemVer.SemVer) => ({
        name: SemVer.format(version),
        version: SemVer.format(version),
        commitSha: latestDeployment(release).commit,
      });

      /** What one of Narazu's documents on the release holds, read with `read`. */
      const readDocument = <A>(
        release: LedgerRelease,
        document: LedgerRelease["documents"]["nodes"][number],
        read: (content: string | null) => Result.Result<A, string>,
      ) =>
        Effect.fromResult(read(document.content)).pipe(
          Effect.mapError(
            (problem) =>
              new LedgerError({
                reason: new DocumentUnreadable({
                  title: document.title,
                  release: release.url,
                  problem,
                }),
              }),
          ),
        );

      /** The promoted release with that ID, with its snapshot document. */
      const promotedRelease = (snapshot: Snapshot) =>
        Effect.gen(function* () {
          const pipeline = yield* pipelineOf(snapshot.origin);
          const release = yield* releaseIn(pipeline, snapshot.id);
          if (Option.isNone(documentTitled(release, SNAPSHOT_TITLE))) {
            return yield* new LedgerError({ reason: new NotPromoted({ release: release.url }) });
          }
          return release;
        });

      /** The link to the workflow run that made the deployment. */
      const runLink = (releaseId: string, deployment: Deployment) => ({
        releaseId,
        url: deployment.run,
        label: `Deployed ${String.slice(deployment.commit, 0, 7)} to ${deployment.environment}`,
      });

      /** Links to the workflow runs that deployed the release, other than the ones it has. */
      const addRunLinks = (
        releaseId: string,
        existing: ReadonlyArray<string>,
        release: UnpromotedRelease,
      ) =>
        Effect.forEach(
          Array.dedupeWith(
            Array.filter(
              release.deployments,
              (deployment) => !Array.contains(existing, deployment.run),
            ),
            (first: Deployment, second: Deployment) => first.run === second.run,
          ),
          (deployment) =>
            createLink({ input: runLink(releaseId, deployment) }).pipe(
              calling("linking a workflow run to the release"),
              Effect.flatMap(({ entityExternalLinkCreate }) =>
                succeeded("to link a workflow run to the release")(
                  entityExternalLinkCreate.success,
                ),
              ),
            ),
          // Stryker disable next-line ObjectLiteral: concurrency changes how many requests it takes, not what they add
          { concurrency: ADDED_PER_REQUEST },
        );

      /** Adds the issues the release ships to the Linear release, other than the ones it lists. */
      const addIssues = (
        releaseId: string,
        existing: ReadonlyArray<string>,
        release: UnpromotedRelease,
      ) =>
        Effect.forEach(
          Array.filter(release.issues, (issue) => !Array.contains(existing, issue)),
          (issue) =>
            addIssue({ input: { releaseId, issueId: issue } }).pipe(
              calling(`adding the issue ${issue} to the release`),
              Effect.flatMap(({ issueToReleaseCreate }) =>
                succeeded(`to add the issue ${issue} to the release`)(issueToReleaseCreate.success),
              ),
            ),
          // Stryker disable next-line ObjectLiteral: concurrency changes how many requests it takes, not what they add
          { concurrency: ADDED_PER_REQUEST },
        );

      /** The release with that ID, if it's in the origin's pipeline. */
      const releaseIn = (pipeline: Pipeline, id: string) =>
        Effect.gen(function* () {
          const { release } = yield* linear
            .Release({ id })
            .pipe(calling(`reading the release ${id}`));
          if (release.pipeline.id !== pipeline.id) {
            return yield* new LedgerError({
              reason: new ReleaseInOtherPipeline({ release: release.url, origin: pipeline.origin }),
            });
          }
          return release;
        });

      /** The URLs of all the release's links: those read with it, or every page if there are more. */
      const linksOf = (release: Release.Result["release"]) =>
        release.links.pageInfo.hasNextPage
          ? GraphQLClient.pages(linear.ReleaseLinks, {
              variables: { id: release.id },
              connection: (page) => page.release.links,
            }).pipe(
              Stream.runCollect,
              calling("reading the release's links"),
              Effect.map(Array.flatMap((page) => Array.map(page.nodes, (link) => link.url))),
            )
          : Effect.succeed(Array.map(release.links.nodes, (link) => link.url));

      /** The identifiers of all the release's issues: those read with it, or every page if there are more. */
      const issuesOf = (release: Release.Result["release"]) =>
        release.issues.pageInfo.hasNextPage
          ? GraphQLClient.pages(linear.ReleaseIssues, {
              variables: { id: release.id },
              connection: (page) => page.release.issues,
            }).pipe(
              Stream.runCollect,
              calling("reading the release's issues"),
              Effect.map(
                Array.flatMap((page) => Array.map(page.nodes, (issue) => issue.identifier)),
              ),
            )
          : Effect.succeed(Array.map(release.issues.nodes, (issue) => issue.identifier));

      const tip = (origin: string) =>
        Effect.gen(function* () {
          const pipeline = yield* pipelineOf(origin);
          const { releases } = yield* linear
            .OpenReleases({ pipeline: pipeline.id })
            .pipe(calling(`reading the open releases of the pipeline \`${pipeline.name}\``));
          const ours = Array.getSomes(
            Array.map(releases.nodes, (release) =>
              Option.map(narazusState(release), (state) => ({ release, state })),
            ),
          );
          if (ours.length > 1) {
            return yield* new LedgerError({
              reason: new SeveralTips({
                pipeline: pipeline.name,
                releases: Array.map(ours, ({ release }) => release.url),
              }),
            });
          }
          const [only] = ours;
          if (only === undefined) return Option.none<Tip>();
          const found = only.release;
          const release = yield* readDocument(found, only.state, readState);
          if (release.origin !== origin) {
            return yield* new LedgerError({
              reason: new StateFromOtherOrigin({
                release: found.url,
                origin,
                stateOrigin: release.origin,
              }),
            });
          }
          const roadblocked = found.stage.id === pipeline.roadblockedStage;
          return Option.some<Tip>({
            id: found.id,
            release: withLedgerStage(release, roadblocked, yield* DateTime.now),
          });
        });

      return Ledger.of({
        tip,

        open: (release) =>
          Effect.gen(function* () {
            const pipeline = yield* pipelineOf(release.origin);
            const existing = yield* tip(release.origin);
            if (Option.isSome(existing)) {
              return yield* new LedgerError({
                reason: new TipTaken({ origin: release.origin, tip: existing.value.id }),
              });
            }
            const id = yield* secureRandom.uuidV4();
            const [first] = release.deployments;
            const { releaseCreate, documentCreate, entityExternalLinkCreate } = yield* linear
              .ReleaseOpen({
                release: {
                  id,
                  pipelineId: pipeline.id,
                  stageId: yield* stageIdOf(pipeline, release),
                  ...releaseFields(release, release.versions.projected),
                },
                document: {
                  releaseId: id,
                  title: STATE_TITLE,
                  content: stateDocument(release, configuration.roadblockedStage),
                },
                link: runLink(id, first),
              })
              .pipe(calling("opening a release"));
            yield* succeeded("to open a release")(releaseCreate.success);
            yield* succeeded(`to write the ${STATE_TITLE} document`)(documentCreate.success);
            yield* succeeded("to link a workflow run to the release")(
              entityExternalLinkCreate.success,
            );
            yield* addRunLinks(id, [first.run], release);
            yield* addIssues(id, Array.empty(), release);
            return { id, release };
          }),

        update: ({ id, release }) =>
          Effect.gen(function* () {
            const pipeline = yield* pipelineOf(release.origin);
            const current = yield* releaseIn(pipeline, id);
            const document = narazusState(current);
            if (Option.isNone(document) || current.stage.type !== "started") {
              return yield* new LedgerError({
                reason: new NotTip({ release: current.url, origin: release.origin }),
              });
            }
            const stageId = yield* stageIdOf(pipeline, release);
            const updateState = Effect.gen(function* () {
              const { releaseUpdate, documentUpdate } = yield* linear
                .ReleaseAndStateUpdate({
                  releaseId: id,
                  release: { stageId, ...releaseFields(release, release.versions.projected) },
                  documentId: document.value.id,
                  document: { content: stateDocument(release, configuration.roadblockedStage) },
                })
                .pipe(calling("updating the release"));
              yield* succeeded("to update the release")(releaseUpdate.success);
              yield* succeeded(`to update the ${STATE_TITLE} document`)(documentUpdate.success);
            });
            // All at once, and each finishes even if another fails, so a
            // failure to add a link or an issue doesn't stop the state's update.
            const outcomes = yield* Effect.all(
              [
                updateState,
                Effect.flatMap(linksOf(current), (links) => addRunLinks(id, links, release)),
                Effect.flatMap(issuesOf(current), (issues) => addIssues(id, issues, release)),
              ],
              // Stryker disable next-line StringLiteral: concurrency changes how fast the updates go, not what they do
              { concurrency: "unbounded", mode: "result" },
            );
            yield* Effect.fromResult(Result.all(outcomes));
          }),

        markPromoted: (snapshot: Snapshot) =>
          Effect.gen(function* () {
            const pipeline = yield* pipelineOf(snapshot.origin);
            const current = yield* releaseIn(pipeline, snapshot.id);
            // A run that failed after writing the snapshot left the release
            // open, so the snapshot is kept, and the release still moved.
            const existing = documentTitled(current, SNAPSHOT_TITLE);
            const kept = Option.isSome(existing)
              ? yield* readDocument(current, existing.value, readSnapshot)
              : snapshot;
            if (Option.isNone(existing)) {
              if (Option.isNone(narazusState(current)) || current.stage.type !== "started") {
                return yield* new LedgerError({
                  reason: new NotTip({ release: current.url, origin: snapshot.origin }),
                });
              }
              const { documentCreate } = yield* linear
                .DocumentCreate({
                  input: {
                    releaseId: snapshot.id,
                    title: SNAPSHOT_TITLE,
                    content: snapshotDocument(snapshot),
                  },
                })
                .pipe(calling(`writing the ${SNAPSHOT_TITLE} document`));
              yield* succeeded(`to write the ${SNAPSHOT_TITLE} document`)(documentCreate.success);
            }
            if (current.stage.type !== "completed") {
              const { releaseUpdate } = yield* linear
                .ReleaseUpdate({
                  id: snapshot.id,
                  input: {
                    stageId: pipeline.completedStage,
                    name: SemVer.format(snapshot.versions.final),
                    version: SemVer.format(snapshot.versions.final),
                    commitSha: snapshot.promotion.commit,
                  },
                })
                .pipe(calling("marking the release promoted"));
              yield* succeeded("to mark the release promoted")(releaseUpdate.success);
            }
            return kept;
          }),

        snapshot: (origin, version) =>
          Effect.gen(function* () {
            const pipeline = yield* pipelineOf(origin);
            const { releases } = yield* linear
              .PromotedRelease({ pipeline: pipeline.id, version: SemVer.format(version) })
              .pipe(calling(`reading the promoted release ${SemVer.format(version)}`));
            const promoted = Array.findFirst(releases.nodes, (release) =>
              Option.isSome(documentTitled(release, SNAPSHOT_TITLE)),
            );
            if (Option.isNone(promoted)) return Option.none<Snapshot>();
            const release = promoted.value;
            const found = Option.getOrThrow(documentTitled(release, SNAPSHOT_TITLE));
            return Option.some(yield* readDocument(release, found, readSnapshot));
          }),

        publications: (snapshot) =>
          Effect.gen(function* () {
            const release = yield* promotedRelease(snapshot);
            return yield* Option.match(documentTitled(release, PUBLICATIONS_TITLE), {
              onNone: () => Effect.succeed({}),
              onSome: (document) => readDocument(release, document, readPublications),
            });
          }),

        recordPublications: (snapshot, publications) =>
          Effect.gen(function* () {
            const release = yield* promotedRelease(snapshot);
            const content = publicationsDocument(publications);
            const existing = documentTitled(release, PUBLICATIONS_TITLE);
            if (Option.isSome(existing)) {
              const { documentUpdate } = yield* linear
                .DocumentUpdate({ id: existing.value.id, input: { content } })
                .pipe(calling(`updating the ${PUBLICATIONS_TITLE} document`));
              return yield* succeeded(`to update the ${PUBLICATIONS_TITLE} document`)(
                documentUpdate.success,
              );
            }
            const { documentCreate } = yield* linear
              .DocumentCreate({
                input: { releaseId: snapshot.id, title: PUBLICATIONS_TITLE, content },
              })
              .pipe(calling(`writing the ${PUBLICATIONS_TITLE} document`));
            return yield* succeeded(`to write the ${PUBLICATIONS_TITLE} document`)(
              documentCreate.success,
            );
          }),
      });
    }),
  ).pipe(Layer.provide(SecureRandom.layerWebCrypto));
