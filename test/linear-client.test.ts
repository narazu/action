import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Option, Ref } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { LINEAR_API_URL, LinearClient } from "../src/backends/linear/client.ts";

/** Linear's answer to the `Pipeline` query, as it sends it. */
const pipelineAnswer = `{
  "data": {
    "releasePipeline": {
      "id": "pipeline-web",
      "name": "Web",
      "type": "scheduled",
      "rolloverIssuesOnCompletion": false,
      "url": "https://linear.app/narazu/pipeline/web",
      "stages": { "nodes": [] }
    }
  }
}`;

/**
 * Sends a `Pipeline` query through the real client, to an HTTP client that
 * records the request and answers like Linear, with these inputs set.
 */
const sendQuery = (inputs: Record<string, string>) =>
  Effect.gen(function* () {
    const sent = yield* Ref.make(Option.none<{ url: string; authorization: string | undefined }>());
    const http = HttpClient.make((request, url) =>
      Effect.as(
        Ref.set(
          sent,
          Option.some({ url: url.href, authorization: request.headers["authorization"] }),
        ),
        HttpClientResponse.fromWeb(
          request,
          new Response(pipelineAnswer, {
            headers: { "content-type": "application/json" },
          }),
        ),
      ),
    );
    const layer = LinearClient.layerWithoutHttp.pipe(
      Layer.provide(Layer.succeed(HttpClient.HttpClient, http)),
      Layer.provide(ConfigProvider.layer(ConfigProvider.fromEnv({ env: inputs }))),
    );
    const answer = yield* LinearClient.use((linear) => linear.Pipeline({ id: "web" })).pipe(
      Effect.provide(layer),
    );
    return { answer, sent: yield* Ref.get(sent) };
  });

describe("LinearClient", () => {
  it.effect("sends the API key as the whole Authorization header, to Linear's API", () =>
    Effect.gen(function* () {
      const { answer, sent } = yield* sendQuery({ "INPUT_LINEAR-API-KEY": "lin_api_secret" });
      expect(sent).toEqual(Option.some({ url: LINEAR_API_URL, authorization: "lin_api_secret" }));
      expect(answer.releasePipeline.name).toBe("Web");
    }),
  );

  it.effect("needs the `linear-api-key` input", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(sendQuery({}));
      expect(error._tag).toBe("ConfigError");
    }),
  );
});
