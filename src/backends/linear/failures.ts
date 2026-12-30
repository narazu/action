/**
 * Why a call to Linear, or the Linear ledger, failed, as reasons for the
 * ledger's and the issue tracker's errors. Nothing here depends on those
 * services, so they can name these reasons.
 */
import { Array, Schema } from "effect";
import type { GraphQLClientError } from "effect/graphql";

/** Linear refused the API key: it's missing, wrong, or can't do what Narazu asked. */
export class LinearNotAllowed extends Schema.TaggedError<LinearNotAllowed>()("LinearNotAllowed", {
  /** What Narazu was doing, such as `reading the release X`. */
  doing: Schema.String,
  /** Linear's own explanations. */
  messages: Schema.Array(Schema.String),
}) {
  override get message() {
    return `Linear failed while ${this.doing}: ${Array.join(this.messages, "; ")}. Check the \`linear-api-key\` input: it must be a Linear API key that can read issues, and read and write releases. Keep the key in a repository secret, and set the input from it in your workflow, such as \`linear-api-key: \${{ secrets.LINEAR_API_KEY }}\`.`;
  }
}

/** Linear answered with errors of its own. */
export class LinearAnswered extends Schema.TaggedError<LinearAnswered>()("LinearAnswered", {
  doing: Schema.String,
  messages: Schema.Array(Schema.String),
}) {
  override get message() {
    return `Linear failed while ${this.doing}: ${Array.join(this.messages, "; ")}`;
  }
}

/** Linear's answer isn't what Narazu's operations expect. */
export class LinearUnreadable extends Schema.TaggedError<LinearUnreadable>()("LinearUnreadable", {
  doing: Schema.String,
  problem: Schema.String,
  cause: Schema.Defect(),
}) {
  override get message() {
    return `Linear failed while ${this.doing}: Linear's answer isn't what Narazu expects (${this.problem}). Linear may have changed its API.`;
  }
}

/** The request didn't reach Linear, or no answer came back. */
export class LinearUnreachable extends Schema.TaggedError<LinearUnreachable>()(
  "LinearUnreachable",
  { doing: Schema.String, problem: Schema.String, cause: Schema.Defect() },
) {
  override get message() {
    return `Linear failed while ${this.doing}: ${this.problem}`;
  }
}

/** Linear answered a change with `success: false`, which it does without an error. */
export class LinearRefused extends Schema.TaggedError<LinearRefused>()("LinearRefused", {
  doing: Schema.String,
}) {
  override get message() {
    return `Linear refused ${this.doing}, without saying why.`;
  }
}

/** Why a call to Linear failed. */
export const LinearFailure = Schema.Union([
  LinearNotAllowed,
  LinearAnswered,
  LinearUnreadable,
  LinearUnreachable,
  LinearRefused,
]);
export type LinearFailure = typeof LinearFailure.Type;

/** Why the call failed, while Narazu was `doing` something, from the GraphQL client's error. */
export const linearFailure = (
  doing: string,
  error: GraphQLClientError.GraphQLClientError,
): LinearFailure => {
  const reason = error.reason;
  if (reason._tag === "ResponseError") {
    const messages = Array.map(reason.errors, (graphQLError) => graphQLError.message);
    return Array.some(
      reason.errors,
      (graphQLError) => graphQLError.extensions?.["code"] === "AUTHENTICATION_ERROR",
    )
      ? new LinearNotAllowed({ doing, messages })
      : new LinearAnswered({ doing, messages });
  }
  if (reason._tag === "DecodeError") {
    return new LinearUnreadable({ doing, problem: reason.message, cause: error });
  }
  return new LinearUnreachable({ doing, problem: reason.message, cause: error });
};

/** The origin has no pipeline under `backends.linear.pipelines`. */
export class OriginWithoutPipeline extends Schema.TaggedError<OriginWithoutPipeline>()(
  "OriginWithoutPipeline",
  { origin: Schema.String },
) {
  override get message() {
    return `The origin \`${this.origin}\` has no pipeline under \`backends.linear.pipelines\`.`;
  }
}

/** The environment has no stage under `backends.linear.environments`. */
export class EnvironmentWithoutStage extends Schema.TaggedError<EnvironmentWithoutStage>()(
  "EnvironmentWithoutStage",
  { environment: Schema.String },
) {
  override get message() {
    return `The environment \`${this.environment}\` has no stage under \`backends.linear.environments\`.`;
  }
}

/** The origin's release pipeline lacks what Narazu needs, such as its stages. */
export class PipelineNotSetUp extends Schema.TaggedError<PipelineNotSetUp>()("PipelineNotSetUp", {
  /** The pipeline's name. */
  pipeline: Schema.String,
  url: Schema.String,
  origin: Schema.String,
  /** What's missing, each a sentence. */
  problems: Schema.Array(Schema.String),
}) {
  override get message() {
    return `The Linear release pipeline \`${this.pipeline}\` (${this.url}), for the origin \`${this.origin}\`, isn't set up for Narazu:\n${Array.join(
      Array.map(this.problems, (problem) => `- ${problem}`),
      "\n",
    )}`;
  }
}

/** A document Narazu writes on a release can't be read back. */
export class DocumentUnreadable extends Schema.TaggedError<DocumentUnreadable>()(
  "DocumentUnreadable",
  {
    /** The document's title, such as `Narazu snapshot`. */
    title: Schema.String,
    /** The release's URL. */
    release: Schema.String,
    problem: Schema.String,
  },
) {
  override get message() {
    return `Narazu can't read the ${this.title} document of the release ${this.release}: ${this.problem}. Narazu writes it, so it may have been edited by hand.`;
  }
}

/** Several open releases in one pipeline have Narazu's state, though an origin has one tip. */
export class SeveralTips extends Schema.TaggedError<SeveralTips>()("SeveralTips", {
  pipeline: Schema.String,
  /** Their URLs. */
  releases: Schema.Array(Schema.String),
}) {
  override get message() {
    return `Several open releases in the pipeline \`${this.pipeline}\` have Narazu's state: ${Array.join(
      this.releases,
      ", ",
    )}. An origin has one tip at most, so all but one were opened outside Narazu, or by an older run. Move the others out of their started stage.`;
  }
}

/** The release is in another origin's pipeline. */
export class ReleaseInOtherPipeline extends Schema.TaggedError<ReleaseInOtherPipeline>()(
  "ReleaseInOtherPipeline",
  { release: Schema.String, origin: Schema.String },
) {
  override get message() {
    return `The release ${this.release} isn't in the pipeline of the origin \`${this.origin}\`.`;
  }
}

/** The release is in the origin's pipeline, but its state says it's another origin's. */
export class StateFromOtherOrigin extends Schema.TaggedError<StateFromOtherOrigin>()(
  "StateFromOtherOrigin",
  { release: Schema.String, origin: Schema.String, stateOrigin: Schema.String },
) {
  override get message() {
    return `The release ${this.release} is in the pipeline of \`${this.origin}\`, but its state says it's from \`${this.stateOrigin}\`.`;
  }
}

/** Why the Linear ledger can't do what Narazu asked, apart from a failed call. */
export const LinearLedgerProblem = Schema.Union([
  OriginWithoutPipeline,
  EnvironmentWithoutStage,
  PipelineNotSetUp,
  DocumentUnreadable,
  SeveralTips,
  ReleaseInOtherPipeline,
  StateFromOtherOrigin,
]);
