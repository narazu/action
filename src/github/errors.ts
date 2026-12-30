import { Array, Option, Predicate, Schema, String } from "effect";
import type { HttpClientError } from "effect/http";

/** GitHub answered 401 or 403: the token can't do what Narazu asked. */
export class GitHubNotAllowed extends Schema.TaggedError<GitHubNotAllowed>()("GitHubNotAllowed", {
  status: Schema.Int,
}) {
  override get message() {
    return `GitHub answered ${this.status}: the \`token\` input isn't allowed to. Give the job \`contents: write\`, or pass a token that can.`;
  }
}

/** GitHub answered another status, with its own explanation when it gave one. */
export class GitHubAnswered extends Schema.TaggedError<GitHubAnswered>()("GitHubAnswered", {
  status: Schema.Int,
  explanation: Schema.Option(Schema.String),
  /** Each field's problem, for a request GitHub found invalid. */
  problems: Schema.Array(Schema.String),
}) {
  override get message() {
    const explanation = Option.match(this.explanation, {
      onNone: () => "",
      // GitHub's messages sometimes end with a period, which Narazu adds itself.
      onSome: (explanation) => `: ${String.replace(explanation, /\.$/, "")}`,
    });
    const problems = Array.isReadonlyArrayNonEmpty(this.problems)
      ? `: ${Array.join(this.problems, "; ")}`
      : "";
    return `GitHub answered ${this.status}${explanation}${problems}.`;
  }
}

/** GitHub's answer isn't what its API description says. */
export class GitHubUnreadable extends Schema.TaggedError<GitHubUnreadable>()("GitHubUnreadable", {
  problem: Schema.String,
  cause: Schema.Defect(),
}) {
  override get message() {
    return `GitHub answered something Narazu can't read: ${this.problem}`;
  }
}

/** The request didn't reach GitHub, or no answer came back. */
export class GitHubUnreachable extends Schema.TaggedError<GitHubUnreachable>()(
  "GitHubUnreachable",
  { problem: Schema.String, cause: Schema.Defect() },
) {
  override get message() {
    return `Narazu couldn't reach GitHub (${this.problem}).`;
  }
}

/** GitHub answered 404: the repository isn't there, or the `token` input can't see it. */
export class GitHubRepositoryNotFound extends Schema.TaggedError<GitHubRepositoryNotFound>()(
  "GitHubRepositoryNotFound",
  { repository: Schema.String },
) {
  override get message() {
    return `GitHub can't find the repository ${this.repository}, or the \`token\` input can't see it.`;
  }
}

/** Why a request to GitHub failed. */
export const GitHubFailure = Schema.Union([
  GitHubNotAllowed,
  GitHubAnswered,
  GitHubUnreadable,
  GitHubUnreachable,
]);
export type GitHubFailure = typeof GitHubFailure.Type;

/** What GitHub says when it refuses a request, as its API description has it. */
interface Refusal {
  readonly message?: string | undefined;
  readonly errors?:
    | ReadonlyArray<{ readonly code: string; readonly field?: string; readonly message?: string }>
    | undefined;
}

/** An error a generated client's operation documents, with GitHub's answer. */
interface DocumentedError {
  readonly cause: Refusal;
  readonly response: { readonly status: number };
}

/**
 * Why a request with the generated client failed: an answer the operation
 * documents, another status, an answer Narazu can't read, or no answer.
 */
export const githubFailure = (
  error: HttpClientError.HttpClientError | Schema.SchemaError | DocumentedError,
): GitHubFailure => {
  if (Predicate.isTagged(error, "SchemaError")) {
    return new GitHubUnreadable({ problem: error.message, cause: error });
  }
  if (!Predicate.isTagged(error, "HttpClientError")) {
    return answered(error.response.status, error.cause);
  }
  if (error.reason._tag !== "StatusCodeError") {
    return new GitHubUnreachable({ problem: error.message, cause: error });
  }
  return answered(error.reason.response.status, {});
};

const answered = (status: number, refusal: Refusal): GitHubFailure =>
  status === 401 || status === 403
    ? new GitHubNotAllowed({ status })
    : new GitHubAnswered({
        status,
        explanation: Option.fromUndefinedOr(refusal.message),
        problems: Array.map(refusal.errors ?? [], (problem) =>
          Option.getOrElse(Option.fromUndefinedOr(problem.message), () =>
            Array.join(Array.filter([problem.field, problem.code], Predicate.isNotUndefined), " "),
          ),
        ),
      });
