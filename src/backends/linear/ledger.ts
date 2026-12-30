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
  type Result,
  SemVer,
  String,
} from "effect";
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
import { Ledger, LedgerError } from "../../ledger.ts";
import { LinearClient } from "./client.ts";
import { calling, succeeded } from "./errors.ts";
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
import type { LedgerRelease } from "./operations/releases.graphql.ts";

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
      const pipelines = Record.fromEntries(
        yield* Effect.forEach(Record.toEntries(configuration.pipelines), ([origin, name]) =>
          Effect.map(
            checkPipeline(linear, configuration, origin, name),
            (pipeline) => [origin, pipeline] as const,
          ),
        ),
      );

      const pipelineOf = (origin: string) =>
        Effect.mapError(
          Effect.fromOption(Record.get(pipelines, origin)),
          () =>
            new LedgerError({
              message: `The origin \`${origin}\` has no pipeline under \`backends.linear.pipelines\`.`,
            }),
        );

      const stageIdOf = (pipeline: Pipeline, release: UnpromotedRelease) => {
        const stage = stageOf(release);
        if (stage._tag === "Roadblocked") return Effect.succeed(pipeline.roadblockedStage);
        return Effect.mapError(
          Effect.fromOption(Record.get(pipeline.environmentStages, stage.environment)),
          () =>
            new LedgerError({
              message: `The environment \`${stage.environment}\` has no stage under \`backends.linear.environments\`.`,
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
                message: `Narazu can't read the ${document.title} document of the release ${release.url}: ${problem}. Narazu writes it, so it may have been edited by hand.`,
              }),
          ),
        );

      /** The promoted release with that ID, with its snapshot document. */
      const promotedRelease = (snapshot: Snapshot) =>
        Effect.gen(function* () {
          const pipeline = yield* pipelineOf(snapshot.origin);
          const release = yield* releaseIn(pipeline, snapshot.id);
          if (Option.isNone(documentTitled(release, SNAPSHOT_TITLE))) {
            return yield* new LedgerError({
              message: `The release ${release.url} isn't promoted, so it has no publications.`,
            });
          }
          return release;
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
            linear
              .LinkCreate({
                input: {
                  releaseId,
                  url: deployment.run,
                  label: `Deployed ${String.slice(deployment.commit, 0, 7)} to ${deployment.environment}`,
                },
              })
              .pipe(
                calling("linking a workflow run to the release"),
                Effect.flatMap(({ entityExternalLinkCreate }) =>
                  succeeded("to link a workflow run to the release")(
                    entityExternalLinkCreate.success,
                  ),
                ),
              ),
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
            linear.IssueToReleaseCreate({ input: { releaseId, issueId: issue } }).pipe(
              calling(`adding the issue ${issue} to the release`),
              Effect.flatMap(({ issueToReleaseCreate }) =>
                succeeded(`to add the issue ${issue} to the release`)(issueToReleaseCreate.success),
              ),
            ),
        );

      /** The release with that ID, if it's in the origin's pipeline. */
      const releaseIn = (pipeline: Pipeline, id: string) =>
        Effect.gen(function* () {
          const { release } = yield* linear
            .Release({ id })
            .pipe(calling(`reading the release ${id}`));
          if (release.pipeline.id !== pipeline.id) {
            return yield* new LedgerError({
              message: `The release ${release.url} isn't in the pipeline of the origin \`${pipeline.origin}\`.`,
            });
          }
          return release;
        });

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
              message: `Several open releases in the pipeline \`${pipeline.name}\` have Narazu's state: ${Array.join(
                Array.map(ours, ({ release }) => release.url),
                ", ",
              )}. An origin has one tip at most, so all but one were opened outside Narazu, or by an older run. Move the others out of their started stage.`,
            });
          }
          const [only] = ours;
          if (only === undefined) return Option.none<Tip>();
          const found = only.release;
          const release = yield* readDocument(found, only.state, readState);
          if (release.origin !== origin) {
            return yield* new LedgerError({
              message: `The release ${found.url} is in the pipeline of \`${origin}\`, but its state says it's from \`${release.origin}\`.`,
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
                message: `The origin \`${release.origin}\` already has a tip, ${existing.value.id}.`,
              });
            }
            const { releaseCreate } = yield* linear
              .ReleaseCreate({
                input: {
                  pipelineId: pipeline.id,
                  stageId: yield* stageIdOf(pipeline, release),
                  ...releaseFields(release, release.versions.projected),
                },
              })
              .pipe(calling("opening a release"));
            yield* succeeded("to open a release")(releaseCreate.success);
            const id = releaseCreate.release.id;
            const { documentCreate } = yield* linear
              .DocumentCreate({
                input: {
                  releaseId: id,
                  title: STATE_TITLE,
                  content: stateDocument(release, configuration.roadblockedStage),
                },
              })
              .pipe(calling(`writing the ${STATE_TITLE} document`));
            yield* succeeded(`to write the ${STATE_TITLE} document`)(documentCreate.success);
            yield* addRunLinks(id, Array.empty(), release);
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
                message: `The release ${current.url} isn't the tip of \`${release.origin}\`.`,
              });
            }
            const { releaseUpdate } = yield* linear
              .ReleaseUpdate({
                id,
                input: {
                  stageId: yield* stageIdOf(pipeline, release),
                  ...releaseFields(release, release.versions.projected),
                },
              })
              .pipe(calling("updating the release"));
            yield* succeeded("to update the release")(releaseUpdate.success);
            const { documentUpdate } = yield* linear
              .DocumentUpdate({
                id: document.value.id,
                input: { content: stateDocument(release, configuration.roadblockedStage) },
              })
              .pipe(calling(`updating the ${STATE_TITLE} document`));
            yield* succeeded(`to update the ${STATE_TITLE} document`)(documentUpdate.success);
            yield* addRunLinks(
              id,
              Array.map(current.links.nodes, (link) => link.url),
              release,
            );
            yield* addIssues(
              id,
              Array.map(current.issues.nodes, (issue) => issue.identifier),
              release,
            );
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
                  message: `The release ${current.url} isn't the tip of \`${snapshot.origin}\`.`,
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
  );
