/**
 * Linear as Narazu's ledger. Each origin's releases live in a scheduled
 * release pipeline, and its tip is the open release there (in a started
 * stage) that has Narazu's state. Its stage shows the release's environment,
 * or that it's roadblocked; promoting it moves it to a completed stage.
 *
 * The release's own fields hold what Linear shows: its name and version (the
 * projected version, then the final one), its commit, and links to the
 * workflow runs that deployed it. The rest is in its documents.
 */
import { Array, DateTime, Effect, Layer, Option, Order, Record, SemVer, String } from "effect";
import type { GraphQLClientError } from "effect/graphql";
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
import {
  readSnapshot,
  readState,
  SNAPSHOT_TITLE,
  STATE_TITLE,
  snapshotDocument,
  stateDocument,
} from "./documents.ts";
import type { LedgerRelease } from "./operations/releases.graphql.ts";

/** What Narazu needs to know about an origin's pipeline, checked when the ledger starts. */
interface Pipeline {
  readonly origin: string;
  /** The slug or ID the configuration gives. */
  readonly name: string;
  readonly id: string;
  /** Environment → stage ID. */
  readonly environmentStages: Record.ReadonlyRecord<string, string>;
  readonly roadblockedStage: string;
  readonly completedStage: string;
}

/** What went wrong in a call to Linear, in words. */
function describeLinearError(error: GraphQLClientError.GraphQLClientError): string {
  const reason = error.reason;
  if (reason._tag === "ResponseError") {
    const messages = Array.join(
      Array.map(reason.errors, (graphQLError) => graphQLError.message),
      "; ",
    );
    const authentication = Array.some(
      reason.errors,
      (graphQLError) => graphQLError.extensions?.["code"] === "AUTHENTICATION_ERROR",
    );
    return authentication
      ? `${messages}. Check the \`linear-api-key\` input: it must be a Linear API key that can read and write releases.`
      : messages;
  }
  if (reason._tag === "DecodeError") {
    return `Linear's answer isn't what Narazu expects (${reason.message}). Linear may have changed its API.`;
  }
  return reason.message;
}

/** Runs a call to Linear, turning its errors into a `LedgerError` that says what Narazu was doing. */
const calling =
  (doing: string) =>
  <A, R>(effect: Effect.Effect<A, GraphQLClientError.GraphQLClientError, R>) =>
    Effect.mapError(
      effect,
      (error) =>
        new LedgerError({ message: `Linear failed while ${doing}: ${describeLinearError(error)}` }),
    );

/** Fails if Linear answered a mutation with `success: false`, which it does without an error. */
const succeeded =
  (doing: string) =>
  (success: boolean): Effect.Effect<void, LedgerError> =>
    success
      ? Effect.void
      : Effect.fail(new LedgerError({ message: `Linear refused ${doing}, without saying why.` }));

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

/** Checks an origin's pipeline, and finds the stages Narazu moves its releases between. */
const checkPipeline = (
  linear: LinearClient["Service"],
  configuration: LinearConfiguration,
  origin: string,
  name: string,
) =>
  Effect.gen(function* () {
    const { releasePipeline: pipeline } = yield* linear
      .Pipeline({ id: name })
      .pipe(calling(`reading the release pipeline \`${name}\` of the origin \`${origin}\``));
    const stages = pipeline.stages.nodes;
    const problems: Array<string> = [];

    if (pipeline.type !== "scheduled") {
      problems.push(
        "It's a continuous pipeline, which creates releases already completed. Narazu needs a scheduled one.",
      );
    }
    const startedStage = (stageName: string, purpose: string) => {
      const stage = Array.findFirst(stages, (candidate) => candidate.name === stageName);
      if (Option.isNone(stage)) {
        problems.push(`It has no stage called \`${stageName}\`, which ${purpose}.`);
        // Stryker disable next-line StringLiteral: the problem above fails the ledger, so this ID is never used
        return "";
      }
      if (stage.value.type !== "started") {
        problems.push(
          `Its stage \`${stageName}\` is a ${stage.value.type} stage. It must be a started stage, since ${purpose}.`,
        );
      }
      return stage.value.id;
    };
    const environmentStages = Record.map(configuration.stages, (stageName, environment) =>
      startedStage(stageName, `releases deployed to \`${environment}\` move to`),
    );
    const roadblockedStage = startedStage(
      configuration.roadblockedStage,
      "roadblocked releases move to",
    );
    // The first completed stage, in the pipeline's order.
    const completedStage = Array.head(
      Array.sort(
        Array.filter(stages, (stage) => stage.type === "completed"),
        Order.mapInput(Order.Number, (stage: (typeof stages)[number]) => stage.position),
      ),
    );
    if (Option.isNone(completedStage)) {
      problems.push("It has no completed stage, which promoted releases move to.");
    }

    if (Array.isReadonlyArrayNonEmpty(problems)) {
      return yield* new LedgerError({
        message: `The Linear release pipeline \`${pipeline.name}\` (${pipeline.url}), for the origin \`${origin}\`, isn't set up for Narazu:\n${Array.join(
          Array.map(problems, (problem) => `- ${problem}`),
          "\n",
        )}`,
      });
    }
    return {
      origin,
      name,
      id: pipeline.id,
      environmentStages,
      roadblockedStage,
      completedStage: Option.match(completedStage, {
        // Stryker disable next-line ArrowFunction,StringLiteral: never called, since a pipeline with no completed stage fails above
        onNone: () => "",
        onSome: (stage) => stage.id,
      }),
    } satisfies Pipeline;
  });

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

      /** The release's state, from its state document. */
      const readStateOf = (
        release: LedgerRelease,
        document: LedgerRelease["documents"]["nodes"][number],
      ) =>
        Effect.fromResult(readState(document.content)).pipe(
          Effect.mapError(
            (problem) =>
              new LedgerError({
                message: `Narazu can't read the ${STATE_TITLE} document of the release ${release.url}: ${problem}. Narazu writes it, so it may have been edited by hand.`,
              }),
          ),
        );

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
          const release = yield* readStateOf(found, only.state);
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
                  ...releaseFields(release, release.projectedVersion),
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
                  ...releaseFields(release, release.projectedVersion),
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
          }),

        markPromoted: (snapshot: Snapshot) =>
          Effect.gen(function* () {
            const pipeline = yield* pipelineOf(snapshot.origin);
            const current = yield* releaseIn(pipeline, snapshot.id);
            // A run that failed after writing the snapshot left the release
            // open, so the snapshot is kept, and the release still moved.
            if (Option.isNone(documentTitled(current, SNAPSHOT_TITLE))) {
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
                    name: SemVer.format(snapshot.finalVersion),
                    version: SemVer.format(snapshot.finalVersion),
                    commitSha: snapshot.promotion.commit,
                  },
                })
                .pipe(calling("marking the release promoted"));
              yield* succeeded("to mark the release promoted")(releaseUpdate.success);
            }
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
            return Option.some(
              yield* Effect.fromResult(readSnapshot(found.content)).pipe(
                Effect.mapError(
                  (problem) =>
                    new LedgerError({
                      message: `Narazu can't read the ${SNAPSHOT_TITLE} document of the release ${release.url}: ${problem}. Narazu writes it, so it may have been edited by hand.`,
                    }),
                ),
              ),
            );
          }),
      });
    }),
  );
