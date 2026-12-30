import * as Data from "effect/Data"
import * as Effect from "effect/Effect"
import type { SchemaError } from "effect/Schema"
import * as Schema from "effect/Schema"
import type * as HttpClient from "effect/http/HttpClient"
import * as HttpClientError from "effect/http/HttpClientError"
import * as HttpClientRequest from "effect/http/HttpClientRequest"
import * as HttpClientResponse from "effect/http/HttpClientResponse"

export type Git_ref = { readonly "node_id": string, readonly "object": { readonly "sha": string, readonly "type": string, readonly "url": string } & { readonly [x: string]: Schema.Json }, readonly "ref": string, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Git_ref = Schema.StructWithRest(Schema.Struct({ "node_id": Schema.String, "object": Schema.StructWithRest(Schema.Struct({ "sha": Schema.String.annotate({ "description": "SHA for the reference" }).check(Schema.isMinCodePoints(40).annotate({ "expected": "a string with at least 40 code points" })).check(Schema.isMaxCodePoints(40).annotate({ "expected": "a string with at most 40 code points" })), "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "ref": Schema.String, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Git Reference", "description": "Git references within a repository", "identifier": "git-ref" })

export type Basic_error = { readonly "documentation_url"?: string, readonly "message"?: string, readonly "status"?: string, readonly "url"?: string } & { readonly [x: string]: Schema.Json }

export const Basic_error = Schema.StructWithRest(Schema.Struct({ "documentation_url": Schema.optionalKey(Schema.String), "message": Schema.optionalKey(Schema.String), "status": Schema.optionalKey(Schema.String), "url": Schema.optionalKey(Schema.String) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Basic Error", "description": "Basic Error", "identifier": "basic-error" })

export type Validation_error = { readonly "documentation_url": string, readonly "errors"?: globalThis.ReadonlyArray<{ readonly "code": string, readonly "field"?: string, readonly "index"?: number, readonly "message"?: string, readonly "resource"?: string, readonly "value"?: string | null | number | null | globalThis.ReadonlyArray<string> | null } & { readonly [x: string]: Schema.Json }>, readonly "message": string } & { readonly [x: string]: Schema.Json }

export const Validation_error = Schema.StructWithRest(Schema.Struct({ "documentation_url": Schema.String, "errors": Schema.optionalKey(Schema.Array(Schema.StructWithRest(Schema.Struct({ "code": Schema.String, "field": Schema.optionalKey(Schema.String), "index": Schema.optionalKey(Schema.Int), "message": Schema.optionalKey(Schema.String), "resource": Schema.optionalKey(Schema.String), "value": Schema.optionalKey(Schema.Union([Schema.Union([Schema.String, Schema.Null]), Schema.Union([Schema.Int, Schema.Null]), Schema.Union([Schema.Array(Schema.String), Schema.Null])], { mode: "oneOf" })) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]))), "message": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Validation Error", "description": "Validation Error", "identifier": "validation-error" })

export type Verification = { readonly "payload": string | null, readonly "reason": string, readonly "signature": string | null, readonly "verified": boolean, readonly "verified_at": string | null } & { readonly [x: string]: Schema.Json }

export const Verification = Schema.StructWithRest(Schema.Struct({ "payload": Schema.Union([Schema.String, Schema.Null]), "reason": Schema.String, "signature": Schema.Union([Schema.String, Schema.Null]), "verified": Schema.Boolean, "verified_at": Schema.Union([Schema.String, Schema.Null]) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Verification", "identifier": "verification" })

export type Git_tag = { readonly "message": string, readonly "node_id": string, readonly "object": { readonly "sha": string, readonly "type": string, readonly "url": string } & { readonly [x: string]: Schema.Json }, readonly "sha": string, readonly "tag": string, readonly "tagger": { readonly "date": string, readonly "email": string, readonly "name": string } & { readonly [x: string]: Schema.Json }, readonly "url": string, readonly "verification"?: Verification } & { readonly [x: string]: Schema.Json }

export const Git_tag = Schema.StructWithRest(Schema.Struct({ "message": Schema.String.annotate({ "description": "Message describing the purpose of the tag" }), "node_id": Schema.String, "object": Schema.StructWithRest(Schema.Struct({ "sha": Schema.String, "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "sha": Schema.String, "tag": Schema.String.annotate({ "description": "Name of the tag" }), "tagger": Schema.StructWithRest(Schema.Struct({ "date": Schema.String, "email": Schema.String, "name": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "url": Schema.String.annotate({ "description": "URL for the tag", "format": "uri" }), "verification": Schema.optionalKey(Verification) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Git Tag", "description": "Metadata for a Git tag", "identifier": "git-tag" })

export type Nullable_simple_user = { readonly "avatar_url": string, readonly "email"?: string | null, readonly "events_url": string, readonly "followers_url": string, readonly "following_url": string, readonly "gists_url": string, readonly "gravatar_id": string | null, readonly "html_url": string, readonly "id": number, readonly "login": string, readonly "name"?: string | null, readonly "node_id": string, readonly "organizations_url": string, readonly "received_events_url": string, readonly "repos_url": string, readonly "site_admin": boolean, readonly "starred_at"?: string, readonly "starred_url": string, readonly "subscriptions_url": string, readonly "type": string, readonly "url": string, readonly "user_view_type"?: string } & { readonly [x: string]: Schema.Json } | null

export const Nullable_simple_user = Schema.Union([Schema.StructWithRest(Schema.Struct({ "avatar_url": Schema.String.annotate({ "format": "uri" }), "email": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "events_url": Schema.String, "followers_url": Schema.String.annotate({ "format": "uri" }), "following_url": Schema.String, "gists_url": Schema.String, "gravatar_id": Schema.Union([Schema.String, Schema.Null]), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "login": Schema.String, "name": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "node_id": Schema.String, "organizations_url": Schema.String.annotate({ "format": "uri" }), "received_events_url": Schema.String.annotate({ "format": "uri" }), "repos_url": Schema.String.annotate({ "format": "uri" }), "site_admin": Schema.Boolean, "starred_at": Schema.optionalKey(Schema.String), "starred_url": Schema.String, "subscriptions_url": Schema.String.annotate({ "format": "uri" }), "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }), "user_view_type": Schema.optionalKey(Schema.String) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null]).annotate({ "title": "Simple User", "description": "A GitHub user.", "identifier": "nullable-simple-user" })

export type Release_asset = { readonly "browser_download_url": string, readonly "content_type": string, readonly "created_at": string, readonly "digest": string | null, readonly "download_count": number, readonly "id": number, readonly "label": string | null, readonly "name": string, readonly "node_id": string, readonly "size": number, readonly "state": "uploaded" | "open", readonly "updated_at": string, readonly "uploader": Nullable_simple_user, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Release_asset = Schema.StructWithRest(Schema.Struct({ "browser_download_url": Schema.String.annotate({ "format": "uri" }), "content_type": Schema.String, "created_at": Schema.String.annotate({ "format": "date-time" }), "digest": Schema.Union([Schema.String, Schema.Null]), "download_count": Schema.Int, "id": Schema.Int, "label": Schema.Union([Schema.String, Schema.Null]), "name": Schema.String.annotate({ "description": "The file name of the asset." }), "node_id": Schema.String, "size": Schema.Int, "state": Schema.Literals(["uploaded", "open"]).annotate({ "description": "State of the release asset." }), "updated_at": Schema.String.annotate({ "format": "date-time" }), "uploader": Nullable_simple_user, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Release Asset", "description": "Data related to a release.", "identifier": "release-asset" })

export type Simple_user = { readonly "avatar_url": string, readonly "email"?: string | null, readonly "events_url": string, readonly "followers_url": string, readonly "following_url": string, readonly "gists_url": string, readonly "gravatar_id": string | null, readonly "html_url": string, readonly "id": number, readonly "login": string, readonly "name"?: string | null, readonly "node_id": string, readonly "organizations_url": string, readonly "received_events_url": string, readonly "repos_url": string, readonly "site_admin": boolean, readonly "starred_at"?: string, readonly "starred_url": string, readonly "subscriptions_url": string, readonly "type": string, readonly "url": string, readonly "user_view_type"?: string } & { readonly [x: string]: Schema.Json }

export const Simple_user = Schema.StructWithRest(Schema.Struct({ "avatar_url": Schema.String.annotate({ "format": "uri" }), "email": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "events_url": Schema.String, "followers_url": Schema.String.annotate({ "format": "uri" }), "following_url": Schema.String, "gists_url": Schema.String, "gravatar_id": Schema.Union([Schema.String, Schema.Null]), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "login": Schema.String, "name": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "node_id": Schema.String, "organizations_url": Schema.String.annotate({ "format": "uri" }), "received_events_url": Schema.String.annotate({ "format": "uri" }), "repos_url": Schema.String.annotate({ "format": "uri" }), "site_admin": Schema.Boolean, "starred_at": Schema.optionalKey(Schema.String), "starred_url": Schema.String, "subscriptions_url": Schema.String.annotate({ "format": "uri" }), "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }), "user_view_type": Schema.optionalKey(Schema.String) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Simple User", "description": "A GitHub user.", "identifier": "simple-user" })

export type Reaction_rollup = { readonly "+1": number, readonly "-1": number, readonly "confused": number, readonly "eyes": number, readonly "heart": number, readonly "hooray": number, readonly "laugh": number, readonly "rocket": number, readonly "total_count": number, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Reaction_rollup = Schema.StructWithRest(Schema.Struct({ "+1": Schema.Int, "-1": Schema.Int, "confused": Schema.Int, "eyes": Schema.Int, "heart": Schema.Int, "hooray": Schema.Int, "laugh": Schema.Int, "rocket": Schema.Int, "total_count": Schema.Int, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Reaction Rollup", "identifier": "reaction-rollup" })

export type Release = { readonly "assets": globalThis.ReadonlyArray<Release_asset>, readonly "assets_url": string, readonly "author": Simple_user, readonly "body"?: string | null, readonly "body_html"?: string, readonly "body_text"?: string, readonly "created_at": string, readonly "discussion_url"?: string, readonly "draft": boolean, readonly "html_url": string, readonly "id": number, readonly "immutable"?: boolean, readonly "mentions_count"?: number, readonly "name": string | null, readonly "node_id": string, readonly "prerelease": boolean, readonly "published_at": string | null, readonly "reactions"?: Reaction_rollup, readonly "tag_name": string, readonly "tarball_url": string | null, readonly "target_commitish": string, readonly "updated_at"?: string | null, readonly "upload_url": string, readonly "url": string, readonly "zipball_url": string | null } & { readonly [x: string]: Schema.Json }

export const Release = Schema.StructWithRest(Schema.Struct({ "assets": Schema.Array(Release_asset), "assets_url": Schema.String.annotate({ "format": "uri" }), "author": Simple_user, "body": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "body_html": Schema.optionalKey(Schema.String), "body_text": Schema.optionalKey(Schema.String), "created_at": Schema.String.annotate({ "format": "date-time" }), "discussion_url": Schema.optionalKey(Schema.String.annotate({ "description": "The URL of the release discussion.", "format": "uri" })), "draft": Schema.Boolean.annotate({ "description": "true to create a draft (unpublished) release, false to create a published one." }), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Int, "immutable": Schema.optionalKey(Schema.Boolean.annotate({ "description": "Whether or not the release is immutable." })), "mentions_count": Schema.optionalKey(Schema.Int), "name": Schema.Union([Schema.String, Schema.Null]), "node_id": Schema.String, "prerelease": Schema.Boolean.annotate({ "description": "Whether to identify the release as a prerelease or a full release." }), "published_at": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" }), "reactions": Schema.optionalKey(Reaction_rollup), "tag_name": Schema.String.annotate({ "description": "The name of the tag." }), "tarball_url": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "uri" }), "target_commitish": Schema.String.annotate({ "description": "Specifies the commitish value that determines where the Git tag is created from." }), "updated_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" })), "upload_url": Schema.String, "url": Schema.String.annotate({ "format": "uri" }), "zipball_url": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Release", "description": "A release.", "identifier": "release" })

export type Release_notes_content = { readonly "body": string, readonly "name": string } & { readonly [x: string]: Schema.Json }

export const Release_notes_content = Schema.StructWithRest(Schema.Struct({ "body": Schema.String.annotate({ "description": "The generated body describing the contents of the release supporting markdown formatting" }), "name": Schema.String.annotate({ "description": "The generated name of the release" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Generated Release Notes Content", "description": "Generated name and body describing a release", "identifier": "release-notes-content" })

export type GitGetRefPathParams = { readonly "owner": string, readonly "repo": string, readonly "ref": string }

export const GitGetRefPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "ref": Schema.String })

export type GitGetRef200 = Git_ref

export const GitGetRef200 = Git_ref

export type GitGetRef404 = Basic_error

export const GitGetRef404 = Basic_error

export type GitGetRef409 = Basic_error

export const GitGetRef409 = Basic_error

export type GitCreateRefPathParams = { readonly "owner": string, readonly "repo": string }

export const GitCreateRefPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String })

export type GitCreateRefRequestJson = { readonly "ref": string, readonly "sha": string } & { readonly [x: string]: Schema.Json }

export const GitCreateRefRequestJson = Schema.StructWithRest(Schema.Struct({ "ref": Schema.String.annotate({ "description": "The name of the fully qualified reference (ie: `refs/heads/master`). If it doesn't start with 'refs' and have at least two slashes, it will be rejected." }), "sha": Schema.String.annotate({ "description": "The SHA1 value for this reference." }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type GitCreateRef201 = Git_ref

export const GitCreateRef201 = Git_ref

export type GitCreateRef409 = Basic_error

export const GitCreateRef409 = Basic_error

export type GitCreateRef422 = Validation_error

export const GitCreateRef422 = Validation_error

export type GitCreateTagPathParams = { readonly "owner": string, readonly "repo": string }

export const GitCreateTagPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String })

export type GitCreateTagRequestJson = { readonly "message": string, readonly "object": string, readonly "tag": string, readonly "tagger"?: { readonly "date"?: string, readonly "email": string, readonly "name": string } & { readonly [x: string]: Schema.Json }, readonly "type": "commit" | "tree" | "blob" } & { readonly [x: string]: Schema.Json }

export const GitCreateTagRequestJson = Schema.StructWithRest(Schema.Struct({ "message": Schema.String.annotate({ "description": "The tag message." }), "object": Schema.String.annotate({ "description": "The SHA of the git object this is tagging." }), "tag": Schema.String.annotate({ "description": "The tag's name. This is typically a version (e.g., \"v0.0.1\")." }), "tagger": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "date": Schema.optionalKey(Schema.String.annotate({ "description": "When this object was tagged. This is a timestamp in [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) format: `YYYY-MM-DDTHH:MM:SSZ`.", "format": "date-time" })), "email": Schema.String.annotate({ "description": "The email of the author of the tag" }), "name": Schema.String.annotate({ "description": "The name of the author of the tag" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "description": "An object with information about the individual creating the tag." })), "type": Schema.Literals(["commit", "tree", "blob"]).annotate({ "description": "The type of the object we're tagging. Normally this is a `commit` but it can also be a `tree` or a `blob`." }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type GitCreateTag201 = Git_tag

export const GitCreateTag201 = Git_tag

export type GitCreateTag409 = Basic_error

export const GitCreateTag409 = Basic_error

export type GitCreateTag422 = Validation_error

export const GitCreateTag422 = Validation_error

export type GitGetTagPathParams = { readonly "owner": string, readonly "repo": string, readonly "tag_sha": string }

export const GitGetTagPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "tag_sha": Schema.String })

export type GitGetTag200 = Git_tag

export const GitGetTag200 = Git_tag

export type GitGetTag404 = Basic_error

export const GitGetTag404 = Basic_error

export type GitGetTag409 = Basic_error

export const GitGetTag409 = Basic_error

export type ReposCreateReleasePathParams = { readonly "owner": string, readonly "repo": string }

export const ReposCreateReleasePathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String })

export type ReposCreateReleaseRequestJson = { readonly "body"?: string, readonly "discussion_category_name"?: string, readonly "draft"?: boolean, readonly "generate_release_notes"?: boolean, readonly "make_latest"?: "true" | "false" | "legacy", readonly "name"?: string, readonly "prerelease"?: boolean, readonly "tag_name": string, readonly "target_commitish"?: string } & { readonly [x: string]: Schema.Json }

export const ReposCreateReleaseRequestJson = Schema.StructWithRest(Schema.Struct({ "body": Schema.optionalKey(Schema.String.annotate({ "description": "Text describing the contents of the tag." })), "discussion_category_name": Schema.optionalKey(Schema.String.annotate({ "description": "If specified, a discussion of the specified category is created and linked to the release. The value must be a category that already exists in the repository. For more information, see \"[Managing categories for discussions in your repository](https://docs.github.com/discussions/managing-discussions-for-your-community/managing-categories-for-discussions-in-your-repository).\"" })), "draft": Schema.optionalKey(Schema.Boolean.annotate({ "description": "`true` to create a draft (unpublished) release, `false` to create a published one.", "default": false })), "generate_release_notes": Schema.optionalKey(Schema.Boolean.annotate({ "description": "Whether to automatically generate the name and body for this release. If `name` is specified, the specified name will be used; otherwise, a name will be automatically generated. If `body` is specified, the body will be pre-pended to the automatically generated notes.", "default": false })), "make_latest": Schema.optionalKey(Schema.Literals(["true", "false", "legacy"]).annotate({ "description": "Specifies whether this release should be set as the latest release for the repository. Drafts and prereleases cannot be set as latest. Defaults to `true` for newly published releases. `legacy` specifies that the latest release should be determined based on the release creation date and higher semantic version.", "default": "true" })), "name": Schema.optionalKey(Schema.String.annotate({ "description": "The name of the release." })), "prerelease": Schema.optionalKey(Schema.Boolean.annotate({ "description": "`true` to identify the release as a prerelease. `false` to identify the release as a full release.", "default": false })), "tag_name": Schema.String.annotate({ "description": "The name of the tag." }), "target_commitish": Schema.optionalKey(Schema.String.annotate({ "description": "Specifies the commitish value that determines where the Git tag is created from. Can be any branch or commit SHA. Unused if the Git tag already exists. Default: the repository's default branch." })) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type ReposCreateRelease201 = Release

export const ReposCreateRelease201 = Release

export type ReposCreateRelease404 = Basic_error

export const ReposCreateRelease404 = Basic_error

export type ReposCreateRelease422 = Validation_error

export const ReposCreateRelease422 = Validation_error

export type ReposGenerateReleaseNotesPathParams = { readonly "owner": string, readonly "repo": string }

export const ReposGenerateReleaseNotesPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String })

export type ReposGenerateReleaseNotesRequestJson = { readonly "configuration_file_path"?: string, readonly "previous_tag_name"?: string, readonly "tag_name": string, readonly "target_commitish"?: string } & { readonly [x: string]: Schema.Json }

export const ReposGenerateReleaseNotesRequestJson = Schema.StructWithRest(Schema.Struct({ "configuration_file_path": Schema.optionalKey(Schema.String.annotate({ "description": "Specifies a path to a file in the repository containing configuration settings used for generating the release notes. If unspecified, the configuration file located in the repository at '.github/release.yml' or '.github/release.yaml' will be used. If that is not present, the default configuration will be used." })), "previous_tag_name": Schema.optionalKey(Schema.String.annotate({ "description": "The name of the previous tag to use as the starting point for the release notes. Use to manually specify the range for the set of changes considered as part this release." })), "tag_name": Schema.String.annotate({ "description": "The tag name for the release. This can be an existing tag or a new one." }), "target_commitish": Schema.optionalKey(Schema.String.annotate({ "description": "Specifies the commitish value that will be the target for the release's tag. Required if the supplied tag_name does not reference an existing tag. Ignored if the tag_name already exists." })) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type ReposGenerateReleaseNotes200 = Release_notes_content

export const ReposGenerateReleaseNotes200 = Release_notes_content

export type ReposGenerateReleaseNotes404 = Basic_error

export const ReposGenerateReleaseNotes404 = Basic_error

export type ReposGetReleaseByTagPathParams = { readonly "owner": string, readonly "repo": string, readonly "tag": string }

export const ReposGetReleaseByTagPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "tag": Schema.String })

export type ReposGetReleaseByTag200 = Release

export const ReposGetReleaseByTag200 = Release

export type ReposGetReleaseByTag404 = Basic_error

export const ReposGetReleaseByTag404 = Basic_error

export interface OperationConfig {
  /**
   * Whether or not the response should be included in the value returned from
   * an operation.
   *
   * If set to `true`, a tuple of `[A, HttpClientResponse]` will be returned,
   * where `A` is the success type of the operation.
   *
   * If set to `false`, only the success type of the operation will be returned.
   */
  readonly includeResponse?: boolean | undefined
}

/**
 * A utility type which optionally includes the response in the return result
 * of an operation based upon the value of the `includeResponse` configuration
 * option.
 */
export type WithOptionalResponse<A, Config extends OperationConfig | undefined> = Config extends {
  readonly includeResponse: true
} ? [A, HttpClientResponse.HttpClientResponse]
  : Config extends { readonly includeResponse?: false | undefined } | undefined ? A
  : A | [A, HttpClientResponse.HttpClientResponse]

export const make = <E, R>(
  httpClient: HttpClient.HttpClient.With<E, R>,
  options: {
    readonly transformClient?: ((client: HttpClient.HttpClient.With<E, R>) => Effect.Effect<HttpClient.HttpClient.With<E, R>>) | undefined
  } = {}
): GitHubClient<E, R> => {
  const unexpectedStatus = (response: HttpClientResponse.HttpClientResponse) =>
    Effect.flatMap(
      Effect.orElseSucceed(response.json, () => "Unexpected status code"),
      (description) =>
        Effect.fail(
          new HttpClientError.HttpClientError({
            reason: new HttpClientError.StatusCodeError({
              request: response.request,
              response,
              description: typeof description === "string" ? description : JSON.stringify(description),
            }),
          }),
        ),
    )
  const withResponse = <Config extends OperationConfig>(config: Config | undefined) => (
    f: (response: HttpClientResponse.HttpClientResponse) => Effect.Effect<any, any>,
  ): (request: HttpClientRequest.HttpClientRequest) => Effect.Effect<any, any, R> => {
    const withOptionalResponse = (
      config?.includeResponse
        ? (response: HttpClientResponse.HttpClientResponse) => Effect.map(f(response), (a) => [a, response])
        : (response: HttpClientResponse.HttpClientResponse) => f(response)
    ) as any
    return options?.transformClient
      ? (request) =>
          Effect.flatMap(
            Effect.flatMap(options.transformClient!(httpClient), (client) => client.execute(request)),
            withOptionalResponse
          )
      : (request) => Effect.flatMap(httpClient.execute(request), withOptionalResponse)
  }
  const __encodePathParam = (
    name: string,
    value: unknown,
    style: "simple" | "label" | "matrix",
    explode: boolean,
  ): string => {
    const encode = (value: unknown): string => {
      if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") {
        throw new TypeError("Path parameters must be scalars or arrays of scalars")
      }
      return encodeURIComponent(String(value)).replace(/[!'()*]/g, (char) => "%" + char.charCodeAt(0).toString(16).toUpperCase())
    }
    const values = Array.isArray(value) ? value.map(encode) : [encode(value)]
    if (values.length === 0) throw new TypeError("Path parameter arrays must be non-empty")
    switch (style) {
      case "simple": {
        const result = values.join(",")
        if (result === "") throw new TypeError("Path parameters must be non-empty")
        return result
      }
      case "label": return "." + values.join(explode ? "." : ",")
      case "matrix": {
        const prefix = ";" + encode(name)
        return explode
          ? values.map((value) => prefix + (value === "" ? "" : "=" + value)).join("")
          : prefix + "=" + values.join(",")
      }
    }
  }
  const __makePathRequest = (
    method: (url: string) => HttpClientRequest.HttpClientRequest,
    parameters: ReadonlyArray<unknown>,
    getPath: () => string,
  ) => Effect.suspend(() => {
    const fail = (description: string, cause?: unknown) => Effect.fail(
      new HttpClientError.HttpClientError({
        reason: new HttpClientError.InvalidUrlError({
          request: method(""),
          cause,
          description,
        }),
      }),
    )
    if (parameters.some((value) => typeof value === "string" && (value === "" || /^(?:\.|%2e){1,2}$/i.test(value)))) {
      return fail("Path parameters must be non-empty and cannot be dot segments")
    }
    let path: string
    try {
      path = getPath()
    } catch (cause) {
      return fail("Failed to encode path parameter", cause)
    }
    if (path.split("/").some((segment) => /^(?:\.|%2e){1,2}$/i.test(segment))) {
      return fail("Request paths cannot contain dot segments")
    }
    return Effect.succeed(method(path))
  })
  const decodeSuccess =
    <Schema extends Schema.Constraint>(schema: Schema) =>
    (response: HttpClientResponse.HttpClientResponse) =>
      HttpClientResponse.schemaBodyJson(schema)(response)
  const decodeError =
    <const Tag extends string, Schema extends Schema.Constraint>(tag: Tag, schema: Schema) =>
    (response: HttpClientResponse.HttpClientResponse) =>
      Effect.flatMap(
        HttpClientResponse.schemaBodyJson(schema)(response),
        (cause) => Effect.fail(GitHubClientError(tag, cause, response)),
      )
  return {
    httpClient,
    "gitGetRef": (owner, repo, ref, options: Parameters<GitHubClient["gitGetRef"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, ref], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/ref/" + __encodePathParam("ref", ref, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(GitGetRef200),
      "404": decodeError("GitGetRef404", GitGetRef404),
      "409": decodeError("GitGetRef409", GitGetRef409),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "gitCreateRef": (owner, repo, options: Parameters<GitHubClient["gitCreateRef"]>[2]) => __makePathRequest(HttpClientRequest.post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/refs").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.bodyJsonUnsafe(options.payload),
      withResponse(options.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(GitCreateRef201),
      "409": decodeError("GitCreateRef409", GitCreateRef409),
      "422": decodeError("GitCreateRef422", GitCreateRef422),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "gitCreateTag": (owner, repo, options: Parameters<GitHubClient["gitCreateTag"]>[2]) => __makePathRequest(HttpClientRequest.post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/tags").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.bodyJsonUnsafe(options.payload),
      withResponse(options.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(GitCreateTag201),
      "409": decodeError("GitCreateTag409", GitCreateTag409),
      "422": decodeError("GitCreateTag422", GitCreateTag422),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "gitGetTag": (owner, repo, tagSha, options: Parameters<GitHubClient["gitGetTag"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, tagSha], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/tags/" + __encodePathParam("tag_sha", tagSha, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(GitGetTag200),
      "404": decodeError("GitGetTag404", GitGetTag404),
      "409": decodeError("GitGetTag409", GitGetTag409),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "reposCreateRelease": (owner, repo, options: Parameters<GitHubClient["reposCreateRelease"]>[2]) => __makePathRequest(HttpClientRequest.post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.bodyJsonUnsafe(options.payload),
      withResponse(options.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ReposCreateRelease201),
      "404": decodeError("ReposCreateRelease404", ReposCreateRelease404),
      "422": decodeError("ReposCreateRelease422", ReposCreateRelease422),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "reposGenerateReleaseNotes": (owner, repo, options: Parameters<GitHubClient["reposGenerateReleaseNotes"]>[2]) => __makePathRequest(HttpClientRequest.post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases/generate-notes").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.bodyJsonUnsafe(options.payload),
      withResponse(options.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ReposGenerateReleaseNotes200),
      "404": decodeError("ReposGenerateReleaseNotes404", ReposGenerateReleaseNotes404),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "reposGetReleaseByTag": (owner, repo, tag, options: Parameters<GitHubClient["reposGetReleaseByTag"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, tag], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases/tags/" + __encodePathParam("tag", tag, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ReposGetReleaseByTag200),
      "404": decodeError("ReposGetReleaseByTag404", ReposGetReleaseByTag404),
      orElse: unexpectedStatus
    }))
    ))
  )
  }
}

export interface GitHubClient<E = HttpClientError.HttpClientError, R = never> {
  readonly httpClient: HttpClient.HttpClient.With<E, R>
  /**
* Get a reference
* 
* Returns a single reference from your Git database. The `:ref` in the URL must be formatted as `heads/<branch name>` for branches and `tags/<tag name>` for tags. If the `:ref` doesn't match an existing ref, a `404` is returned.
* 
* > [!NOTE]
* > You need to explicitly [request a pull request](https://docs.github.com/rest/pulls/pulls#get-a-pull-request) to trigger a test merge commit, which checks the mergeability of pull requests. For more information, see "[Checking mergeability of pull requests](https://docs.github.com/rest/guides/getting-started-with-the-git-database-api#checking-mergeability-of-pull-requests)".
*/
readonly "gitGetRef": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitGetRefPathParams.Encoded)["owner"], repo: (typeof GitGetRefPathParams.Encoded)["repo"], ref: (typeof GitGetRefPathParams.Encoded)["ref"], options: { readonly config: Config }): Effect.Effect<WithOptionalResponse<GitGetRef200, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitGetRef404", GitGetRef404> | GitHubClientError<"GitGetRef409", GitGetRef409>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitGetRefPathParams.Encoded)["owner"], repo: (typeof GitGetRefPathParams.Encoded)["repo"], ref: (typeof GitGetRefPathParams.Encoded)["ref"], options: { readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<GitGetRef200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitGetRef404", GitGetRef404> | GitHubClientError<"GitGetRef409", GitGetRef409>, R>;
  }
  /**
* Create a reference
* 
* Creates a reference for your repository. You are unable to create new references for empty repositories, even if the commit object ID used exists. Empty repositories are repositories without branches.
*/
readonly "gitCreateRef": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitCreateRefPathParams.Encoded)["owner"], repo: (typeof GitCreateRefPathParams.Encoded)["repo"], options: { readonly payload: typeof GitCreateRefRequestJson.Encoded; readonly config: Config }): Effect.Effect<WithOptionalResponse<GitCreateRef201, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitCreateRef409", GitCreateRef409> | GitHubClientError<"GitCreateRef422", GitCreateRef422>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitCreateRefPathParams.Encoded)["owner"], repo: (typeof GitCreateRefPathParams.Encoded)["repo"], options: { readonly payload: typeof GitCreateRefRequestJson.Encoded; readonly config?: Config | undefined }): Effect.Effect<WithOptionalResponse<GitCreateRef201, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitCreateRef409", GitCreateRef409> | GitHubClientError<"GitCreateRef422", GitCreateRef422>, R>;
  }
  /**
* Create a tag object
* 
* Note that creating a tag object does not create the reference that makes a tag in Git. If you want to create an annotated tag in Git, you have to do this call to create the tag object, and then [create](https://docs.github.com/rest/git/refs#create-a-reference) the `refs/tags/[tag]` reference. If you want to create a lightweight tag, you only have to [create](https://docs.github.com/rest/git/refs#create-a-reference) the tag reference - this call would be unnecessary.
* 
* **Signature verification object**
* 
* The response will include a `verification` object that describes the result of verifying the commit's signature. The following fields are included in the `verification` object:
* 
* | Name | Type | Description |
* | ---- | ---- | ----------- |
* | `verified` | `boolean` | Indicates whether GitHub considers the signature in this commit to be verified. |
* | `reason` | `string` | The reason for verified value. Possible values and their meanings are enumerated in table below. |
* | `signature` | `string` | The signature that was extracted from the commit. |
* | `payload` | `string` | The value that was signed. |
* | `verified_at` | `string` | The date the signature was verified by GitHub. |
* 
* These are the possible values for `reason` in the `verification` object:
* 
* | Value | Description |
* | ----- | ----------- |
* | `expired_key` | The key that made the signature is expired. |
* | `not_signing_key` | The "signing" flag is not among the usage flags in the GPG key that made the signature. |
* | `gpgverify_error` | There was an error communicating with the signature verification service. |
* | `gpgverify_unavailable` | The signature verification service is currently unavailable. |
* | `unsigned` | The object does not include a signature. |
* | `unknown_signature_type` | A non-PGP signature was found in the commit. |
* | `no_user` | No user was associated with the `committer` email address in the commit. |
* | `unverified_email` | The `committer` email address in the commit was associated with a user, but the email address is not verified on their account. |
* | `bad_email` | The `committer` email address in the commit is not included in the identities of the PGP key that made the signature. |
* | `unknown_key` | The key that made the signature has not been registered with any user's account. |
* | `malformed_signature` | There was an error parsing the signature. |
* | `invalid` | The signature could not be cryptographically verified using the key whose key-id was found in the signature. |
* | `valid` | None of the above errors applied, so the signature is considered to be verified. |
*/
readonly "gitCreateTag": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitCreateTagPathParams.Encoded)["owner"], repo: (typeof GitCreateTagPathParams.Encoded)["repo"], options: { readonly payload: typeof GitCreateTagRequestJson.Encoded; readonly config: Config }): Effect.Effect<WithOptionalResponse<GitCreateTag201, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitCreateTag409", GitCreateTag409> | GitHubClientError<"GitCreateTag422", GitCreateTag422>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitCreateTagPathParams.Encoded)["owner"], repo: (typeof GitCreateTagPathParams.Encoded)["repo"], options: { readonly payload: typeof GitCreateTagRequestJson.Encoded; readonly config?: Config | undefined }): Effect.Effect<WithOptionalResponse<GitCreateTag201, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitCreateTag409", GitCreateTag409> | GitHubClientError<"GitCreateTag422", GitCreateTag422>, R>;
  }
  /**
* Get a tag
* 
* **Signature verification object**
* 
* The response will include a `verification` object that describes the result of verifying the commit's signature. The following fields are included in the `verification` object:
* 
* | Name | Type | Description |
* | ---- | ---- | ----------- |
* | `verified` | `boolean` | Indicates whether GitHub considers the signature in this commit to be verified. |
* | `reason` | `string` | The reason for verified value. Possible values and their meanings are enumerated in table below. |
* | `signature` | `string` | The signature that was extracted from the commit. |
* | `payload` | `string` | The value that was signed. |
* | `verified_at` | `string` | The date the signature was verified by GitHub. |
* 
* These are the possible values for `reason` in the `verification` object:
* 
* | Value | Description |
* | ----- | ----------- |
* | `expired_key` | The key that made the signature is expired. |
* | `not_signing_key` | The "signing" flag is not among the usage flags in the GPG key that made the signature. |
* | `gpgverify_error` | There was an error communicating with the signature verification service. |
* | `gpgverify_unavailable` | The signature verification service is currently unavailable. |
* | `unsigned` | The object does not include a signature. |
* | `unknown_signature_type` | A non-PGP signature was found in the commit. |
* | `no_user` | No user was associated with the `committer` email address in the commit. |
* | `unverified_email` | The `committer` email address in the commit was associated with a user, but the email address is not verified on their account. |
* | `bad_email` | The `committer` email address in the commit is not included in the identities of the PGP key that made the signature. |
* | `unknown_key` | The key that made the signature has not been registered with any user's account. |
* | `malformed_signature` | There was an error parsing the signature. |
* | `invalid` | The signature could not be cryptographically verified using the key whose key-id was found in the signature. |
* | `valid` | None of the above errors applied, so the signature is considered to be verified. |
*/
readonly "gitGetTag": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitGetTagPathParams.Encoded)["owner"], repo: (typeof GitGetTagPathParams.Encoded)["repo"], tagSha: (typeof GitGetTagPathParams.Encoded)["tag_sha"], options: { readonly config: Config }): Effect.Effect<WithOptionalResponse<GitGetTag200, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitGetTag404", GitGetTag404> | GitHubClientError<"GitGetTag409", GitGetTag409>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitGetTagPathParams.Encoded)["owner"], repo: (typeof GitGetTagPathParams.Encoded)["repo"], tagSha: (typeof GitGetTagPathParams.Encoded)["tag_sha"], options: { readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<GitGetTag200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"GitGetTag404", GitGetTag404> | GitHubClientError<"GitGetTag409", GitGetTag409>, R>;
  }
  /**
* Create a release
* 
* Users with push access to the repository can create a release.
* 
* > [!NOTE]
* > If the commit identified by `target_commitish` (or, when `target_commitish` is omitted, the latest commit on the default branch) adds or modifies any file under `.github/workflows/` relative to the repository's default branch, the authenticating token must be authorized to modify workflows. Otherwise, this endpoint returns `404 Not Found`; some authentication paths surface `403 Resource not accessible by integration` instead.
* 
* OAuth app tokens and personal access tokens (classic) need the `workflow` scope when the resolved target commit modifies workflow files. Fine-grained access tokens and GitHub App installation tokens also need the "Workflows" repository permission (write). The `GITHUB_TOKEN` available to GitHub Actions cannot be authorized for this; for more information, see "[Automatic token authentication](https://docs.github.com/actions/security-guides/automatic-token-authentication#permissions-for-the-github_token)".
* 
* This endpoint triggers [notifications](https://docs.github.com/github/managing-subscriptions-and-notifications-on-github/about-notifications). Creating content too quickly using this endpoint may result in secondary rate limiting. For more information, see "[Rate limits for the API](https://docs.github.com/rest/using-the-rest-api/rate-limits-for-the-rest-api#about-secondary-rate-limits)" and "[Best practices for using the REST API](https://docs.github.com/rest/guides/best-practices-for-using-the-rest-api)."
*/
readonly "reposCreateRelease": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposCreateReleasePathParams.Encoded)["owner"], repo: (typeof ReposCreateReleasePathParams.Encoded)["repo"], options: { readonly payload: typeof ReposCreateReleaseRequestJson.Encoded; readonly config: Config }): Effect.Effect<WithOptionalResponse<ReposCreateRelease201, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"ReposCreateRelease404", ReposCreateRelease404> | GitHubClientError<"ReposCreateRelease422", ReposCreateRelease422>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposCreateReleasePathParams.Encoded)["owner"], repo: (typeof ReposCreateReleasePathParams.Encoded)["repo"], options: { readonly payload: typeof ReposCreateReleaseRequestJson.Encoded; readonly config?: Config | undefined }): Effect.Effect<WithOptionalResponse<ReposCreateRelease201, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"ReposCreateRelease404", ReposCreateRelease404> | GitHubClientError<"ReposCreateRelease422", ReposCreateRelease422>, R>;
  }
  /**
* Generate release notes content for a release
* 
* Generate a name and body describing a [release](https://docs.github.com/rest/releases/releases#get-a-release). The body content will be markdown formatted and contain information like the changes since last release and users who contributed. The generated release notes are not saved anywhere. They are intended to be generated and used when creating a new release.
*/
readonly "reposGenerateReleaseNotes": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposGenerateReleaseNotesPathParams.Encoded)["owner"], repo: (typeof ReposGenerateReleaseNotesPathParams.Encoded)["repo"], options: { readonly payload: typeof ReposGenerateReleaseNotesRequestJson.Encoded; readonly config: Config }): Effect.Effect<WithOptionalResponse<ReposGenerateReleaseNotes200, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"ReposGenerateReleaseNotes404", ReposGenerateReleaseNotes404>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposGenerateReleaseNotesPathParams.Encoded)["owner"], repo: (typeof ReposGenerateReleaseNotesPathParams.Encoded)["repo"], options: { readonly payload: typeof ReposGenerateReleaseNotesRequestJson.Encoded; readonly config?: Config | undefined }): Effect.Effect<WithOptionalResponse<ReposGenerateReleaseNotes200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"ReposGenerateReleaseNotes404", ReposGenerateReleaseNotes404>, R>;
  }
  /**
* Get a release by tag name
* 
* Get a published release with the specified tag.
*/
readonly "reposGetReleaseByTag": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposGetReleaseByTagPathParams.Encoded)["owner"], repo: (typeof ReposGetReleaseByTagPathParams.Encoded)["repo"], tag: (typeof ReposGetReleaseByTagPathParams.Encoded)["tag"], options: { readonly config: Config }): Effect.Effect<WithOptionalResponse<ReposGetReleaseByTag200, Config>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"ReposGetReleaseByTag404", ReposGetReleaseByTag404>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposGetReleaseByTagPathParams.Encoded)["owner"], repo: (typeof ReposGetReleaseByTagPathParams.Encoded)["repo"], tag: (typeof ReposGetReleaseByTagPathParams.Encoded)["tag"], options: { readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<ReposGetReleaseByTag200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | GitHubClientError<"ReposGetReleaseByTag404", ReposGetReleaseByTag404>, R>;
  }
}

export interface GitHubClientError<Tag extends string, E> {
  readonly _tag: Tag
  readonly request: HttpClientRequest.HttpClientRequest
  readonly response: HttpClientResponse.HttpClientResponse
  readonly cause: E
}

class GitHubClientErrorImpl extends Data.Error<{
  _tag: string
  cause: any
  request: HttpClientRequest.HttpClientRequest
  response: HttpClientResponse.HttpClientResponse
}> {}

export const GitHubClientError = <Tag extends string, E>(
  tag: Tag,
  cause: E,
  response: HttpClientResponse.HttpClientResponse,
): GitHubClientError<Tag, E> =>
  new GitHubClientErrorImpl({
    _tag: tag,
    cause,
    response,
    request: response.request,
  }) as any

