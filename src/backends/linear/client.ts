import {
  Array,
  Context,
  Duration,
  Effect,
  Layer,
  Predicate,
  Redacted,
  Schedule,
  type Types,
} from "effect";
import {
  GraphQLClient,
  GraphQLClientError,
  GraphQLGroup,
  GraphQLMiddleware,
  GraphQLProtocol,
} from "effect/graphql";
import { FetchHttpClient } from "effect/http";
import { input } from "../../runner.ts";
import { AttachmentsGraphQLGroup } from "./operations/attachments.graphql.ts";
import { IssuesGraphQLGroup } from "./operations/issues.graphql.ts";
import { PipelineGraphQLGroup } from "./operations/pipeline.graphql.ts";
import { ReleasesGraphQLGroup } from "./operations/releases.graphql.ts";

export const LINEAR_API_URL = "https://api.linear.app/graphql";

/**
 * Sends the `linear-api-key` input with every request. Linear takes a
 * personal API key as the whole `Authorization` header, with no `Bearer`.
 */
export class LinearAuthorization extends GraphQLMiddleware.Service<LinearAuthorization>()(
  "narazu/backends/linear/LinearAuthorization",
) {
  static readonly layer = Layer.effect(
    LinearAuthorization,
    Effect.gen(function* () {
      const key = Redacted.make(yield* input("linear-api-key"));
      return GraphQLMiddleware.mapRequest((request) =>
        Effect.succeed({
          ...request,
          headers: { ...request.headers, authorization: Redacted.value(key) },
        }),
      );
    }),
  );
}

/** How many times Narazu sends a request again. */
const RETRIES = 4;

/** The longest Narazu waits to send a request again. If Linear asks for longer, the action fails. */
const LONGEST_WAIT = Duration.minutes(1);

/** What sending a request fails with: the client's error, or one of a middleware further in. */
type SendingError = GraphQLClientError.GraphQLClientError | Types.unhandled;

/** Waits as long as Linear asks, or else a second, then twice as long each time. */
const retrySchedule = Schedule.exponential("1 second").pipe(
  Schedule.setInputType<SendingError>(),
  Schedule.modifyDelay(({ duration, input }) =>
    Effect.succeed(
      Predicate.isTagged(input, "GraphQLClientError") ? (input.retryAfter ?? duration) : duration,
    ),
  ),
);

/**
 * Whether to send a request again. A mutation is sent again only when Linear
 * limited it, since then it did nothing: after any other failure it may have
 * worked, and sending it again could create something twice.
 */
const canRetry = (kind: GraphQLProtocol.GraphQLRequest["kind"]) => (error: SendingError) =>
  Predicate.isTagged(error, "GraphQLClientError") &&
  (kind === "query" ? error.isRetryable : error.status === 429) &&
  Duration.isLessThanOrEqualTo(error.retryAfter ?? Duration.zero, LONGEST_WAIT);

/** Sends a request again when Linear is briefly unreachable, or limits how many it takes. */
export class LinearRetry extends GraphQLMiddleware.Service<LinearRetry>()(
  "narazu/backends/linear/LinearRetry",
) {
  static readonly layer = Layer.succeed(LinearRetry, {
    execute: ({ next, operation, request }) =>
      next(request).pipe(
        // An answer with errors isn't a failure yet here, so fail with the
        // error the client would make of it.
        Effect.flatMap((result) => {
          if (result.errors === undefined || !Array.isReadonlyArrayNonEmpty(result.errors)) {
            return Effect.succeed(result);
          }
          const error = new GraphQLClientError.GraphQLClientError({
            operation: operation.name,
            reason: new GraphQLClientError.ResponseError({
              errors: result.errors,
              status: result.status,
              headers: result.headers,
            }),
          });
          return error.isRetryable ? Effect.fail(error) : Effect.succeed(result);
        }),
        Effect.retry({
          schedule: retrySchedule,
          times: RETRIES,
          while: canRetry(request.kind),
        }),
      ),
    // Stryker disable next-line ArrowFunction: Narazu has no subscriptions, but a middleware has to handle them
    subscribe: ({ next, request }) => next(request),
  });
}

/** Every operation Narazu sends to Linear. */
export const LinearGraphQLGroup = GraphQLGroup.merge(
  PipelineGraphQLGroup,
  ReleasesGraphQLGroup,
  AttachmentsGraphQLGroup,
  IssuesGraphQLGroup,
)
  .middleware(LinearAuthorization)
  .middleware(LinearRetry);

/** Linear's GraphQL API, with one method per operation. */
export class LinearClient extends Context.Service<
  LinearClient,
  GraphQLClient.FromGroup<typeof LinearGraphQLGroup>
>()("narazu/backends/linear/LinearClient") {
  /** Answers each operation from a handler, for tests. */
  static readonly layerTest = GraphQLClient.layerTest(LinearClient, LinearGraphQLGroup);

  /** Sends the operations to Linear, with the `HttpClient` in context. */
  static readonly layerWithoutHttp = Layer.effect(
    LinearClient,
    GraphQLClient.make(LinearGraphQLGroup),
  ).pipe(
    Layer.provide([LinearAuthorization.layer, LinearRetry.layer]),
    Layer.provide(GraphQLProtocol.layerHttp({ url: LINEAR_API_URL })),
  );

  static readonly layer = LinearClient.layerWithoutHttp.pipe(Layer.provide(FetchHttpClient.layer));
}
