import { Context, Effect, Layer, Redacted } from "effect";
import { GraphQLClient, GraphQLGroup, GraphQLMiddleware, GraphQLProtocol } from "effect/graphql";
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

/** Every operation Narazu sends to Linear. */
export const LinearGraphQLGroup = GraphQLGroup.merge(
  PipelineGraphQLGroup,
  ReleasesGraphQLGroup,
  AttachmentsGraphQLGroup,
  IssuesGraphQLGroup,
).middleware(LinearAuthorization);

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
    Layer.provide(LinearAuthorization.layer),
    Layer.provide(GraphQLProtocol.layerHttp({ url: LINEAR_API_URL })),
  );

  static readonly layer = LinearClient.layerWithoutHttp.pipe(Layer.provide(FetchHttpClient.layer));
}
