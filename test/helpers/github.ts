import { Array, Effect, Layer, Option, Record, Ref, Schema, String } from "effect";
import { HttpClient, HttpClientError, HttpClientResponse } from "effect/http";
import { GitHubClient } from "../../src/github/client.ts";

/** A release in the fake repository. */
export interface FakeGitHubRelease {
  readonly tag: string;
  readonly name: string;
  readonly body: string;
  readonly makeLatest: string;
}

/** A tag object in the fake repository: what an annotated tag's reference points to. */
export interface FakeTagObject {
  readonly sha: string;
  readonly tag: string;
  readonly message: string;
  /** The commit it tags. */
  readonly commit: string;
}

/** A request the fake GitHub received. */
export interface FakeGitHubRequest {
  readonly method: string;
  readonly url: string;
  readonly headers: Readonly<Record<string, string>>;
  /** The JSON body, for a request with one. */
  readonly body: Option.Option<unknown>;
}

/** The operations the fake answers. */
export type FakeGitHubOperation =
  | "createTag"
  | "createRef"
  | "getRef"
  | "getTag"
  | "createRelease"
  | "getReleaseByTag"
  | "generateReleaseNotes";

/** Everything in the fake GitHub, for tests to set up and inspect. */
export interface FakeGitHubState {
  /** The releases of `narazu/example`, oldest first. */
  readonly releases: ReadonlyArray<FakeGitHubRelease>;
  /** The tag objects of `narazu/example`, oldest first. */
  readonly tagObjects: ReadonlyArray<FakeTagObject>;
  /** Its references, such as `refs/tags/v1.3.0`, to a tag object's SHA or a commit's. */
  readonly refs: Record.ReadonlyRecord<string, string>;
  /** Oldest first. */
  readonly requests: ReadonlyArray<FakeGitHubRequest>;
  /** By operation, an answer in place of GitHub's own, such as a 403. */
  readonly answering: Partial<
    Record<FakeGitHubOperation, { readonly status: number; readonly body: unknown }>
  >;
  /** Whether requests fail before they reach GitHub, as when the network is down. */
  readonly unreachable: boolean;
}

const API = "https://api.github.com/repos/narazu/example";

export const RELEASES_URL = "https://github.com/narazu/example/releases/tag";

/** The tagger GitHub takes from the workflow's own token. */
const tagger = {
  name: "github-actions[bot]",
  email: "41898282+github-actions[bot]@users.noreply.github.com",
  date: "2026-12-17T09:00:00Z",
};

const tagJson = (object: FakeTagObject) => ({
  node_id: `TAG_${object.sha}`,
  sha: object.sha,
  url: `${API}/git/tags/${object.sha}`,
  tag: object.tag,
  message: object.message,
  tagger,
  object: { sha: object.commit, type: "commit", url: `${API}/git/commits/${object.commit}` },
});

const refJson = (ref: string, sha: string, type: string) => ({
  ref,
  node_id: `REF_${ref}`,
  url: `${API}/git/${ref}`,
  object: { sha, type, url: `${API}/git/${type}s/${sha}` },
});

const user = {
  login: "github-actions[bot]",
  id: 41898282,
  node_id: "MDM6Qm90NDE4OTgyODI=",
  avatar_url: "https://avatars.githubusercontent.com/in/15368?v=4",
  gravatar_id: "",
  url: "https://api.github.com/users/github-actions%5Bbot%5D",
  html_url: "https://github.com/apps/github-actions",
  followers_url: "https://api.github.com/users/github-actions%5Bbot%5D/followers",
  following_url: "https://api.github.com/users/github-actions%5Bbot%5D/following{/other_user}",
  gists_url: "https://api.github.com/users/github-actions%5Bbot%5D/gists{/gist_id}",
  starred_url: "https://api.github.com/users/github-actions%5Bbot%5D/starred{/owner}{/repo}",
  subscriptions_url: "https://api.github.com/users/github-actions%5Bbot%5D/subscriptions",
  organizations_url: "https://api.github.com/users/github-actions%5Bbot%5D/orgs",
  repos_url: "https://api.github.com/users/github-actions%5Bbot%5D/repos",
  events_url: "https://api.github.com/users/github-actions%5Bbot%5D/events{/privacy}",
  received_events_url: "https://api.github.com/users/github-actions%5Bbot%5D/received_events",
  type: "Bot",
  site_admin: false,
};

/** A release as GitHub's API answers with it. */
const releaseJson = (release: FakeGitHubRelease, id: number) => {
  const api = `${API}/releases/${id}`;
  return {
    url: api,
    html_url: `${RELEASES_URL}/${release.tag}`,
    assets_url: `${api}/assets`,
    upload_url: `https://uploads.github.com/repos/narazu/example/releases/${id}/assets{?name,label}`,
    tarball_url: `${API}/tarball/${release.tag}`,
    zipball_url: `${API}/zipball/${release.tag}`,
    id,
    node_id: `RE_${id}`,
    tag_name: release.tag,
    target_commitish: "main",
    name: release.name,
    body: release.body,
    draft: false,
    prerelease: false,
    created_at: "2026-12-17T09:00:00Z",
    published_at: "2026-12-17T09:00:00Z",
    author: user,
    assets: [],
  };
};

const notFound = { message: "Not Found", documentation_url: "https://docs.github.com/rest" };

const CreateTag = Schema.Struct({
  tag: Schema.String,
  message: Schema.String,
  object: Schema.String,
  type: Schema.String,
});
const CreateRelease = Schema.Struct({
  tag_name: Schema.String,
  name: Schema.String,
  body: Schema.String,
  make_latest: Schema.String,
});

const GenerateReleaseNotes = Schema.Struct({
  tag_name: Schema.String,
  previous_tag_name: Schema.optionalKey(Schema.String),
});
const CreateRef = Schema.Struct({ ref: Schema.String, sha: Schema.String });
const decodeBody = <S extends Schema.Top>(schema: S, body: Option.Option<unknown>) =>
  Effect.orDie(Schema.decodeUnknownEffect(schema)(Option.getOrNull(body)));

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
const decodeJson = Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown));

/** The operation a request is for, and its path parameter. */
const operationOf = (
  method: string,
  path: string,
): Option.Option<[FakeGitHubOperation, string]> => {
  const [, kind = "", parameter = ""] =
    /^\/repos\/narazu\/example\/git\/(tags|refs|ref)(?:\/(.+))?$/.exec(path) ?? [];
  if (method === "POST" && kind === "tags" && parameter === "")
    return Option.some(["createTag", ""]);
  if (method === "POST" && kind === "refs" && parameter === "")
    return Option.some(["createRef", ""]);
  if (method === "GET" && kind === "ref")
    return Option.some(["getRef", decodeURIComponent(parameter)]);
  if (method === "GET" && kind === "tags") return Option.some(["getTag", parameter]);
  if (method === "POST" && path === "/repos/narazu/example/releases")
    return Option.some(["createRelease", ""]);
  if (method === "POST" && path === "/repos/narazu/example/releases/generate-notes")
    return Option.some(["generateReleaseNotes", ""]);
  const [, tag] = /^\/repos\/narazu\/example\/releases\/tags\/(.+)$/.exec(path) ?? [];
  if (method === "GET" && tag !== undefined)
    return Option.some(["getReleaseByTag", decodeURIComponent(tag)]);
  return Option.none();
};

/**
 * A fake GitHub, with the repository `narazu/example`, behind the real
 * client: it answers the operations Narazu calls as GitHub's API does,
 * from memory. The client still needs its inputs and environment from a
 * `ConfigProvider`.
 */
export const makeFakeGitHub = Effect.gen(function* () {
  const state = yield* Ref.make<FakeGitHubState>({
    releases: [],
    tagObjects: [],
    refs: {},
    requests: [],
    answering: {},
    unreachable: false,
  });

  const respond = (
    request: Parameters<Parameters<typeof HttpClient.make>[0]>[0],
    status: number,
    body: unknown,
  ) =>
    Effect.map(Effect.orDie(encodeJson(body)), (json) =>
      HttpClientResponse.fromWeb(
        request,
        new Response(json, { status, headers: { "content-type": "application/json" } }),
      ),
    );

  const http = HttpClient.make((request, url) =>
    Effect.gen(function* () {
      const body =
        request.body._tag === "Uint8Array"
          ? Option.some(
              yield* Effect.orDie(decodeJson(new TextDecoder().decode(request.body.body))),
            )
          : Option.none();
      const current = yield* Ref.updateAndGet(state, (before) => ({
        ...before,
        requests: Array.append(before.requests, {
          method: request.method,
          url: url.href,
          headers: request.headers,
          body,
        }),
      }));
      if (current.unreachable) {
        return yield* new HttpClientError.HttpClientError({
          reason: new HttpClientError.TransportError({
            request,
            description: "getaddrinfo ENOTFOUND",
          }),
        });
      }
      // The API's own path, after GitHub Enterprise Server's `/api/v3`.
      const operation = operationOf(request.method, String.replace(url.pathname, /^\/api\/v3/, ""));
      if (Option.isNone(operation)) return yield* respond(request, 404, notFound);
      const [name, parameter] = operation.value;
      const answer = Option.fromUndefinedOr(current.answering[name]);
      if (Option.isSome(answer)) {
        return yield* respond(request, answer.value.status, answer.value.body);
      }

      switch (name) {
        case "createTag": {
          const created = yield* decodeBody(CreateTag, body);
          const object: FakeTagObject = {
            sha: String.padStart(globalThis.String(current.tagObjects.length + 1), 40, "f"),
            tag: created.tag,
            message: created.message,
            commit: created.object,
          };
          yield* Ref.update(state, (before) => ({
            ...before,
            tagObjects: Array.append(before.tagObjects, object),
          }));
          return yield* respond(request, 201, tagJson(object));
        }
        case "createRef": {
          const created = yield* decodeBody(CreateRef, body);
          if (Record.has(current.refs, created.ref)) {
            return yield* respond(request, 422, {
              message: "Reference already exists",
              documentation_url: "https://docs.github.com/rest/git/refs#create-a-reference",
            });
          }
          yield* Ref.update(state, (before) => ({
            ...before,
            refs: Record.set(before.refs, created.ref, created.sha),
          }));
          return yield* respond(
            request,
            201,
            refJson(created.ref, created.sha, typeOf(current, created.sha)),
          );
        }
        case "getRef":
          return yield* Option.match(Record.get(current.refs, `refs/${parameter}`), {
            onNone: () => respond(request, 404, notFound),
            onSome: (sha) =>
              respond(request, 200, refJson(`refs/${parameter}`, sha, typeOf(current, sha))),
          });
        case "getTag":
          return yield* Option.match(
            Array.findFirst(current.tagObjects, (object) => object.sha === parameter),
            {
              onNone: () => respond(request, 404, notFound),
              onSome: (object) => respond(request, 200, tagJson(object)),
            },
          );
        case "getReleaseByTag":
          return yield* Option.match(
            Array.findFirstWithIndex(current.releases, (release) => release.tag === parameter),
            {
              onNone: () => respond(request, 404, notFound),
              onSome: ([release, index]) => respond(request, 200, releaseJson(release, index + 1)),
            },
          );
        case "generateReleaseNotes": {
          // GitHub's notes list the pull requests too, which the fake leaves out.
          const generating = yield* decodeBody(GenerateReleaseNotes, body);
          const changes = Option.match(Option.fromUndefinedOr(generating.previous_tag_name), {
            onNone: () => `commits/${generating.tag_name}`,
            onSome: (previous) => `compare/${previous}...${generating.tag_name}`,
          });
          return yield* respond(request, 200, {
            name: generating.tag_name,
            body: `**Full Changelog**: https://github.com/narazu/example/${changes}`,
          });
        }
        case "createRelease": {
          const created = yield* decodeBody(CreateRelease, body);
          if (Array.some(current.releases, (release) => release.tag === created.tag_name)) {
            return yield* respond(request, 422, {
              message: "Validation Failed",
              documentation_url: "https://docs.github.com/rest/releases/releases#create-a-release",
              status: "422",
              errors: [{ resource: "Release", code: "already_exists", field: "tag_name" }],
            });
          }
          const release: FakeGitHubRelease = {
            tag: created.tag_name,
            name: created.name,
            body: created.body,
            makeLatest: created.make_latest,
          };
          yield* Ref.update(state, (before) => ({
            ...before,
            releases: Array.append(before.releases, release),
          }));
          return yield* respond(request, 201, releaseJson(release, current.releases.length + 1));
        }
      }
    }),
  );

  const client = GitHubClient.layerWithoutHttp.pipe(
    Layer.provide(Layer.succeed(HttpClient.HttpClient, http)),
  );
  return { client, state };
});

/** Whether a SHA is a tag object's, or else a commit's. */
const typeOf = (state: FakeGitHubState, sha: string) =>
  Array.some(state.tagObjects, (object) => object.sha === sha) ? "tag" : "commit";

/** A tag the fake repository has: annotated, with a tag object, or lightweight. */
export const withTag = (
  state: FakeGitHubState,
  tag: string,
  commit: string,
  kind: "annotated" | "lightweight",
): FakeGitHubState => {
  if (kind === "lightweight")
    return { ...state, refs: Record.set(state.refs, `refs/tags/${tag}`, commit) };
  const object: FakeTagObject = { sha: String.repeat("e", 40), tag, message: "Earlier.", commit };
  return {
    ...state,
    tagObjects: Array.append(state.tagObjects, object),
    refs: Record.set(state.refs, `refs/tags/${tag}`, object.sha),
  };
};
