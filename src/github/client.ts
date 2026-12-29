import { Config, Context, Effect, Layer, Redacted } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { input } from "../runner.ts";
import { GITHUB_API_VERSION } from "./api-version.ts";
import { type GitHubClient as Operations, make } from "./client.openapi.ts";

/**
 * GitHub's REST API, with one method per operation Narazu calls. The client
 * is generated from GitHub's description by `pnpm generate`.
 */
export class GitHubClient extends Context.Service<GitHubClient, Operations>()(
  "narazu/github/GitHubClient",
) {
  /**
   * Sends the requests with the `HttpClient` in context, to the API of the
   * GitHub the workflow runs on (`GITHUB_API_URL`), with the `token` input.
   */
  static readonly layerWithoutHttp = Layer.effect(
    GitHubClient,
    Effect.gen(function* () {
      const token = Redacted.make(yield* input("token"));
      const apiUrl = yield* Config.String("GITHUB_API_URL").pipe(
        Config.withDefault("https://api.github.com"),
      );
      const client = HttpClient.mapRequest(yield* HttpClient.HttpClient, (request) =>
        request.pipe(
          HttpClientRequest.prependUrl(apiUrl),
          HttpClientRequest.bearerToken(token),
          HttpClientRequest.setHeaders({
            accept: "application/vnd.github+json",
            "x-github-api-version": GITHUB_API_VERSION,
            "user-agent": "narazu",
          }),
        ),
      );
      return make(client);
    }),
  );

  static readonly layer = GitHubClient.layerWithoutHttp.pipe(Layer.provide(FetchHttpClient.layer));
}
