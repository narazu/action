/**
 * The release pipelines the configuration names, checked against what
 * Narazu needs, when the Linear ledger starts.
 *
 * `Pipeline` is Narazu's view of a pipeline once it's checked, with the IDs
 * of the stages it moves releases between. Linear's own shape is in the
 * generated `operations/pipeline.graphql.ts`, which `pnpm generate` rewrites.
 */
import { Array, Effect, Option, Order, Record } from "effect";
import type { LinearConfiguration } from "../../configuration.ts";
import { LedgerError } from "../../ledger.ts";
import type { LinearClient } from "./client.ts";
import { calling } from "./errors.ts";
import { PipelineNotSetUp } from "./failures.ts";

/** What Narazu needs to know about an origin's pipeline, checked when the ledger starts. */
export interface Pipeline {
  readonly origin: string;
  /** The slug or ID the configuration gives. */
  readonly name: string;
  readonly id: string;
  /** Environment → stage ID. */
  readonly environmentStages: Record.ReadonlyRecord<string, string>;
  readonly roadblockedStage: string;
  readonly completedStage: string;
}

/** Checks an origin's pipeline, and finds the stages Narazu moves its releases between. */
export const checkPipeline = (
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
    if (pipeline.rolloverIssuesOnCompletion) {
      problems.push(
        "Its setting \"Move open issues to the next release\" is on, so promoting a release would take its open issues off it, and open a release Narazu doesn't manage. Turn it off in the pipeline's settings.",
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
        reason: new PipelineNotSetUp({
          pipeline: pipeline.name,
          url: pipeline.url,
          origin,
          problems,
        }),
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
