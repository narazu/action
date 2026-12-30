import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Layer, Number, Ref } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { GitHubClient } from "../src/github/client.ts";
import { withoutWaiting } from "./helpers/clock.ts";

/** How many requests the call sends to a GitHub that always answers 503, with these headers. */
const requestsOf = <A, E>(
  call: Effect.Effect<A, E, GitHubClient>,
  headers: Record<string, string> = {},
) =>
  Effect.gen(function* () {
    const sent = yield* Ref.make(0);
    const http = HttpClient.make((request) =>
      Effect.as(
        Ref.update(sent, Number.increment),
        HttpClientResponse.fromWeb(request, new Response("{}", { status: 503, headers })),
      ),
    );
    const layer = GitHubClient.layerWithoutHttp.pipe(
      Layer.provide(Layer.succeed(HttpClient.HttpClient, http)),
      Layer.provide(
        ConfigProvider.layer(ConfigProvider.fromEnv({ env: { INPUT_TOKEN: "token" } })),
      ),
    );
    yield* withoutWaiting(Effect.flip(Effect.provide(call, layer)));
    return yield* Ref.get(sent);
  });

const read = GitHubClient.use((client) =>
  client.gitGetRef("narazu", "example", "tags/v1.0.0", undefined),
);
const write = GitHubClient.use((client) =>
  client.gitCreateRef("narazu", "example", { payload: { ref: "refs/tags/v1.0.0", sha: "a" } }),
);

describe("GitHubClient", () => {
  it.effect("sends a read again when GitHub is unavailable, but not a write", () =>
    Effect.gen(function* () {
      expect(yield* requestsOf(read)).toBe(5);
      expect(yield* requestsOf(write)).toBe(1);
    }),
  );

  it.effect("doesn't wait when GitHub asks for over a minute", () =>
    Effect.gen(function* () {
      expect(yield* requestsOf(read, { "retry-after": "61" })).toBe(1);
    }),
  );
});
