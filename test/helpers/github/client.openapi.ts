import * as Data from "effect/Data"
import * as Effect from "effect/Effect"
import type { SchemaError } from "effect/Schema"
import * as Schema from "effect/Schema"
import type * as HttpClient from "effect/http/HttpClient"
import * as HttpClientError from "effect/http/HttpClientError"
import * as HttpClientRequest from "effect/http/HttpClientRequest"
import * as HttpClientResponse from "effect/http/HttpClientResponse"

export type Simple_user = { readonly "avatar_url": string, readonly "email"?: string | null, readonly "events_url": string, readonly "followers_url": string, readonly "following_url": string, readonly "gists_url": string, readonly "gravatar_id": string | null, readonly "html_url": string, readonly "id": number, readonly "login": string, readonly "name"?: string | null, readonly "node_id": string, readonly "organizations_url": string, readonly "received_events_url": string, readonly "repos_url": string, readonly "site_admin": boolean, readonly "starred_at"?: string, readonly "starred_url": string, readonly "subscriptions_url": string, readonly "type": string, readonly "url": string, readonly "user_view_type"?: string } & { readonly [x: string]: Schema.Json }

export const Simple_user = Schema.StructWithRest(Schema.Struct({ "avatar_url": Schema.String.annotate({ "format": "uri" }), "email": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "events_url": Schema.String, "followers_url": Schema.String.annotate({ "format": "uri" }), "following_url": Schema.String, "gists_url": Schema.String, "gravatar_id": Schema.Union([Schema.String, Schema.Null]), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "login": Schema.String, "name": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "node_id": Schema.String, "organizations_url": Schema.String.annotate({ "format": "uri" }), "received_events_url": Schema.String.annotate({ "format": "uri" }), "repos_url": Schema.String.annotate({ "format": "uri" }), "site_admin": Schema.Boolean, "starred_at": Schema.optionalKey(Schema.String), "starred_url": Schema.String, "subscriptions_url": Schema.String.annotate({ "format": "uri" }), "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }), "user_view_type": Schema.optionalKey(Schema.String) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Simple User", "description": "A GitHub user.", "identifier": "simple-user" })

export type Nullable_simple_commit = { readonly "author": { readonly "email": string, readonly "name": string } & { readonly [x: string]: Schema.Json } | null, readonly "committer": { readonly "email": string, readonly "name": string } & { readonly [x: string]: Schema.Json } | null, readonly "id": string, readonly "message": string, readonly "timestamp": string, readonly "tree_id": string } & { readonly [x: string]: Schema.Json } | null

export const Nullable_simple_commit = Schema.Union([Schema.StructWithRest(Schema.Struct({ "author": Schema.Union([Schema.StructWithRest(Schema.Struct({ "email": Schema.String.annotate({ "description": "Git email address of the commit's author", "format": "email" }), "name": Schema.String.annotate({ "description": "Name of the commit's author" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null]).annotate({ "description": "Information about the Git author" }), "committer": Schema.Union([Schema.StructWithRest(Schema.Struct({ "email": Schema.String.annotate({ "description": "Git email address of the commit's committer", "format": "email" }), "name": Schema.String.annotate({ "description": "Name of the commit's committer" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null]).annotate({ "description": "Information about the Git committer" }), "id": Schema.String.annotate({ "description": "SHA for the commit" }), "message": Schema.String.annotate({ "description": "Message describing the purpose of the commit" }), "timestamp": Schema.String.annotate({ "description": "Timestamp of the commit", "format": "date-time" }), "tree_id": Schema.String.annotate({ "description": "SHA for the commit's tree" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null]).annotate({ "title": "Simple Commit", "description": "A commit.", "identifier": "nullable-simple-commit" })

export type Code_of_conduct = { readonly "body"?: string, readonly "html_url": string | null, readonly "key": string, readonly "name": string, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Code_of_conduct = Schema.StructWithRest(Schema.Struct({ "body": Schema.optionalKey(Schema.String), "html_url": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "uri" }), "key": Schema.String, "name": Schema.String, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Code Of Conduct", "description": "Code Of Conduct", "identifier": "code-of-conduct" })

export type Security_and_analysis = { readonly "advanced_security"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "code_security"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "dependabot_security_updates"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning_ai_detection"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning_delegated_alert_dismissal"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning_delegated_bypass"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning_delegated_bypass_options"?: { readonly "reviewers"?: globalThis.ReadonlyArray<{ readonly "mode"?: "ALWAYS" | "EXEMPT", readonly "reviewer_id": number, readonly "reviewer_type": "TEAM" | "ROLE" } & { readonly [x: string]: Schema.Json }> } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning_non_provider_patterns"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json }, readonly "secret_scanning_push_protection"?: { readonly "status"?: "enabled" | "disabled" } & { readonly [x: string]: Schema.Json } } & { readonly [x: string]: Schema.Json } | null

export const Security_and_analysis = Schema.Union([Schema.StructWithRest(Schema.Struct({ "advanced_security": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "description": "Enable or disable GitHub Advanced Security for the repository.\n\nFor standalone Code Scanning or Secret Protection products, this parameter cannot be used.\n" })), "code_security": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "dependabot_security_updates": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"]).annotate({ "description": "The enablement status of Dependabot security updates for the repository." })) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "description": "Enable or disable Dependabot security updates for the repository." })), "secret_scanning": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "secret_scanning_ai_detection": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "secret_scanning_delegated_alert_dismissal": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "secret_scanning_delegated_bypass": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "secret_scanning_delegated_bypass_options": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "reviewers": Schema.optionalKey(Schema.Array(Schema.StructWithRest(Schema.Struct({ "mode": Schema.optionalKey(Schema.Literals(["ALWAYS", "EXEMPT"]).annotate({ "description": "The bypass mode for the reviewer", "default": "ALWAYS" })), "reviewer_id": Schema.Number.annotate({ "description": "The ID of the team or role selected as a bypass reviewer" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "reviewer_type": Schema.Literals(["TEAM", "ROLE"]).annotate({ "description": "The type of the bypass reviewer" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])).annotate({ "description": "The bypass reviewers for secret scanning delegated bypass" })) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "secret_scanning_non_provider_patterns": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "secret_scanning_push_protection": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "status": Schema.optionalKey(Schema.Literals(["enabled", "disabled"])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null]).annotate({ "identifier": "security-and-analysis" })

export type Minimal_repository = { readonly "allow_forking"?: boolean, readonly "archive_url": string, readonly "archived"?: boolean, readonly "assignees_url": string, readonly "blobs_url": string, readonly "branches_url": string, readonly "clone_url"?: string, readonly "code_of_conduct"?: Code_of_conduct, readonly "collaborators_url": string, readonly "comments_url": string, readonly "commits_url": string, readonly "compare_url": string, readonly "contents_url": string, readonly "contributors_url": string, readonly "created_at"?: string | null, readonly "custom_properties"?: { readonly [x: string]: Schema.Json }, readonly "default_branch"?: string, readonly "delete_branch_on_merge"?: boolean, readonly "deployments_url": string, readonly "description": string | null, readonly "disabled"?: boolean, readonly "downloads_url": string, readonly "events_url": string, readonly "fork": boolean, readonly "forks"?: number, readonly "forks_count"?: number, readonly "forks_url": string, readonly "full_name": string, readonly "git_commits_url": string, readonly "git_refs_url": string, readonly "git_tags_url": string, readonly "git_url"?: string, readonly "has_discussions"?: boolean, readonly "has_issues"?: boolean, readonly "has_pages"?: boolean, readonly "has_projects"?: boolean, readonly "has_pull_requests"?: boolean, readonly "has_wiki"?: boolean, readonly "homepage"?: string | null, readonly "hooks_url": string, readonly "html_url": string, readonly "id": number, readonly "is_template"?: boolean, readonly "issue_comment_url": string, readonly "issue_events_url": string, readonly "issues_url": string, readonly "keys_url": string, readonly "labels_url": string, readonly "language"?: string | null, readonly "languages_url": string, readonly "license"?: { readonly "key"?: string, readonly "name"?: string, readonly "node_id"?: string, readonly "spdx_id"?: string, readonly "url"?: string | null } & { readonly [x: string]: Schema.Json } | null, readonly "merges_url": string, readonly "milestones_url": string, readonly "mirror_url"?: string | null, readonly "name": string, readonly "network_count"?: number, readonly "node_id": string, readonly "notifications_url": string, readonly "open_issues"?: number, readonly "open_issues_count"?: number, readonly "owner": Simple_user, readonly "permissions"?: { readonly "admin"?: boolean, readonly "maintain"?: boolean, readonly "pull"?: boolean, readonly "push"?: boolean, readonly "triage"?: boolean } & { readonly [x: string]: Schema.Json }, readonly "private": boolean, readonly "pull_request_creation_policy"?: "all" | "collaborators_only", readonly "pulls_url": string, readonly "pushed_at"?: string | null, readonly "releases_url": string, readonly "role_name"?: string, readonly "security_and_analysis"?: Security_and_analysis, readonly "size"?: number, readonly "ssh_url"?: string, readonly "stargazers_count"?: number, readonly "stargazers_url": string, readonly "statuses_url": string, readonly "subscribers_count"?: number, readonly "subscribers_url": string, readonly "subscription_url": string, readonly "svn_url"?: string, readonly "tags_url": string, readonly "teams_url": string, readonly "temp_clone_token"?: string, readonly "topics"?: globalThis.ReadonlyArray<string>, readonly "trees_url": string, readonly "updated_at"?: string | null, readonly "url": string, readonly "visibility"?: string, readonly "watchers"?: number, readonly "watchers_count"?: number, readonly "web_commit_signoff_required"?: boolean } & { readonly [x: string]: Schema.Json }

export const Minimal_repository = Schema.StructWithRest(Schema.Struct({ "allow_forking": Schema.optionalKey(Schema.Boolean), "archive_url": Schema.String, "archived": Schema.optionalKey(Schema.Boolean), "assignees_url": Schema.String, "blobs_url": Schema.String, "branches_url": Schema.String, "clone_url": Schema.optionalKey(Schema.String), "code_of_conduct": Schema.optionalKey(Code_of_conduct), "collaborators_url": Schema.String, "comments_url": Schema.String, "commits_url": Schema.String, "compare_url": Schema.String, "contents_url": Schema.String, "contributors_url": Schema.String.annotate({ "format": "uri" }), "created_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" })), "custom_properties": Schema.optionalKey(Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" })).annotate({ "description": "The custom properties that were defined for the repository. The keys are the custom property names, and the values are the corresponding custom property values." })), "default_branch": Schema.optionalKey(Schema.String), "delete_branch_on_merge": Schema.optionalKey(Schema.Boolean), "deployments_url": Schema.String.annotate({ "format": "uri" }), "description": Schema.Union([Schema.String, Schema.Null]), "disabled": Schema.optionalKey(Schema.Boolean), "downloads_url": Schema.String.annotate({ "format": "uri" }), "events_url": Schema.String.annotate({ "format": "uri" }), "fork": Schema.Boolean, "forks": Schema.optionalKey(Schema.Int), "forks_count": Schema.optionalKey(Schema.Int), "forks_url": Schema.String.annotate({ "format": "uri" }), "full_name": Schema.String, "git_commits_url": Schema.String, "git_refs_url": Schema.String, "git_tags_url": Schema.String, "git_url": Schema.optionalKey(Schema.String), "has_discussions": Schema.optionalKey(Schema.Boolean), "has_issues": Schema.optionalKey(Schema.Boolean), "has_pages": Schema.optionalKey(Schema.Boolean), "has_projects": Schema.optionalKey(Schema.Boolean), "has_pull_requests": Schema.optionalKey(Schema.Boolean), "has_wiki": Schema.optionalKey(Schema.Boolean), "homepage": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "hooks_url": Schema.String.annotate({ "format": "uri" }), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "is_template": Schema.optionalKey(Schema.Boolean), "issue_comment_url": Schema.String, "issue_events_url": Schema.String, "issues_url": Schema.String, "keys_url": Schema.String, "labels_url": Schema.String, "language": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "languages_url": Schema.String.annotate({ "format": "uri" }), "license": Schema.optionalKey(Schema.Union([Schema.StructWithRest(Schema.Struct({ "key": Schema.optionalKey(Schema.String), "name": Schema.optionalKey(Schema.String), "node_id": Schema.optionalKey(Schema.String), "spdx_id": Schema.optionalKey(Schema.String), "url": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null])), "merges_url": Schema.String.annotate({ "format": "uri" }), "milestones_url": Schema.String, "mirror_url": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "name": Schema.String, "network_count": Schema.optionalKey(Schema.Int), "node_id": Schema.String, "notifications_url": Schema.String, "open_issues": Schema.optionalKey(Schema.Int), "open_issues_count": Schema.optionalKey(Schema.Int), "owner": Simple_user, "permissions": Schema.optionalKey(Schema.StructWithRest(Schema.Struct({ "admin": Schema.optionalKey(Schema.Boolean), "maintain": Schema.optionalKey(Schema.Boolean), "pull": Schema.optionalKey(Schema.Boolean), "push": Schema.optionalKey(Schema.Boolean), "triage": Schema.optionalKey(Schema.Boolean) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])), "private": Schema.Boolean, "pull_request_creation_policy": Schema.optionalKey(Schema.Literals(["all", "collaborators_only"]).annotate({ "description": "The policy controlling who can create pull requests: all or collaborators_only." })), "pulls_url": Schema.String, "pushed_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" })), "releases_url": Schema.String, "role_name": Schema.optionalKey(Schema.String), "security_and_analysis": Schema.optionalKey(Security_and_analysis), "size": Schema.optionalKey(Schema.Number.annotate({ "description": "The size of the repository, in kilobytes. Size is calculated hourly. When a repository is initially created, the size is 0." }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "ssh_url": Schema.optionalKey(Schema.String), "stargazers_count": Schema.optionalKey(Schema.Int), "stargazers_url": Schema.String.annotate({ "format": "uri" }), "statuses_url": Schema.String, "subscribers_count": Schema.optionalKey(Schema.Int), "subscribers_url": Schema.String.annotate({ "format": "uri" }), "subscription_url": Schema.String.annotate({ "format": "uri" }), "svn_url": Schema.optionalKey(Schema.String), "tags_url": Schema.String.annotate({ "format": "uri" }), "teams_url": Schema.String.annotate({ "format": "uri" }), "temp_clone_token": Schema.optionalKey(Schema.String.annotate({ "description": "When present and non-empty, a temporary credential for read-only Git access to this repository.\nIt expires five minutes after generation and cannot be used to push changes.\nTreat this value as sensitive and avoid recording it in logs." })), "topics": Schema.optionalKey(Schema.Array(Schema.String)), "trees_url": Schema.String, "updated_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" })), "url": Schema.String.annotate({ "format": "uri" }), "visibility": Schema.optionalKey(Schema.String), "watchers": Schema.optionalKey(Schema.Int), "watchers_count": Schema.optionalKey(Schema.Int), "web_commit_signoff_required": Schema.optionalKey(Schema.Boolean) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Minimal Repository", "description": "Minimal Repository", "identifier": "minimal-repository" })

export type Pull_request_minimal = { readonly "base": { readonly "ref": string, readonly "repo": { readonly "id": number, readonly "name": string, readonly "url": string } & { readonly [x: string]: Schema.Json }, readonly "sha": string } & { readonly [x: string]: Schema.Json }, readonly "head": { readonly "ref": string, readonly "repo": { readonly "id": number, readonly "name": string, readonly "url": string } & { readonly [x: string]: Schema.Json }, readonly "sha": string } & { readonly [x: string]: Schema.Json }, readonly "id": number, readonly "number": number, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Pull_request_minimal = Schema.StructWithRest(Schema.Struct({ "base": Schema.StructWithRest(Schema.Struct({ "ref": Schema.String, "repo": Schema.StructWithRest(Schema.Struct({ "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "name": Schema.String, "url": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "sha": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "head": Schema.StructWithRest(Schema.Struct({ "ref": Schema.String, "repo": Schema.StructWithRest(Schema.Struct({ "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "name": Schema.String, "url": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "sha": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "number": Schema.Int, "url": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Pull Request Minimal", "identifier": "pull-request-minimal" })

export type Referenced_workflow = { readonly "path": string, readonly "ref"?: string, readonly "sha": string } & { readonly [x: string]: Schema.Json }

export const Referenced_workflow = Schema.StructWithRest(Schema.Struct({ "path": Schema.String, "ref": Schema.optionalKey(Schema.String), "sha": Schema.String }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Referenced workflow", "description": "A workflow referenced/reused by the initial caller workflow", "identifier": "referenced-workflow" })

export type Workflow_run = { readonly "actor"?: Simple_user, readonly "artifacts_url": string, readonly "cancel_url": string, readonly "check_suite_id"?: number, readonly "check_suite_node_id"?: string, readonly "check_suite_url": string, readonly "conclusion": string | null, readonly "created_at": string, readonly "display_title": string, readonly "event": string, readonly "head_branch": string | null, readonly "head_commit": Nullable_simple_commit, readonly "head_repository": Minimal_repository, readonly "head_repository_id"?: number, readonly "head_sha": string, readonly "html_url": string, readonly "id": number, readonly "jobs_url": string, readonly "logs_url": string, readonly "name"?: string | null, readonly "node_id": string, readonly "path": string, readonly "previous_attempt_url"?: string | null, readonly "pull_requests": globalThis.ReadonlyArray<Pull_request_minimal> | null, readonly "referenced_workflows"?: globalThis.ReadonlyArray<Referenced_workflow> | null, readonly "repository": Minimal_repository, readonly "rerun_url": string, readonly "run_attempt"?: number, readonly "run_number": number, readonly "run_started_at"?: string, readonly "status": string | null, readonly "triggering_actor"?: Simple_user, readonly "updated_at": string, readonly "url": string, readonly "workflow_id": number, readonly "workflow_url": string } & { readonly [x: string]: Schema.Json }

export const Workflow_run = Schema.StructWithRest(Schema.Struct({ "actor": Schema.optionalKey(Simple_user), "artifacts_url": Schema.String.annotate({ "description": "The URL to the artifacts for the workflow run." }), "cancel_url": Schema.String.annotate({ "description": "The URL to cancel the workflow run." }), "check_suite_id": Schema.optionalKey(Schema.Number.annotate({ "description": "The ID of the associated check suite.", "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "check_suite_node_id": Schema.optionalKey(Schema.String.annotate({ "description": "The node ID of the associated check suite." })), "check_suite_url": Schema.String.annotate({ "description": "The URL to the associated check suite." }), "conclusion": Schema.Union([Schema.String, Schema.Null]), "created_at": Schema.String.annotate({ "format": "date-time" }), "display_title": Schema.String.annotate({ "description": "The event-specific title associated with the run or the run-name if set, or the value of `run-name` if it is set in the workflow." }), "event": Schema.String, "head_branch": Schema.Union([Schema.String, Schema.Null]), "head_commit": Nullable_simple_commit, "head_repository": Minimal_repository, "head_repository_id": Schema.optionalKey(Schema.Int), "head_sha": Schema.String.annotate({ "description": "The SHA of the head commit that points to the version of the workflow being run." }), "html_url": Schema.String, "id": Schema.Number.annotate({ "description": "The ID of the workflow run.", "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "jobs_url": Schema.String.annotate({ "description": "The URL to the jobs for the workflow run." }), "logs_url": Schema.String.annotate({ "description": "The URL to download the logs for the workflow run." }), "name": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The name of the workflow run." })), "node_id": Schema.String, "path": Schema.String.annotate({ "description": "The full path of the workflow" }), "previous_attempt_url": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The URL to the previous attempted run of this workflow, if one exists." })), "pull_requests": Schema.Union([Schema.Array(Pull_request_minimal), Schema.Null]).annotate({ "description": "Pull requests that are open with a `head_sha` or `head_branch` that matches the workflow run. The returned pull requests do not necessarily indicate pull requests that triggered the run." }), "referenced_workflows": Schema.optionalKey(Schema.Union([Schema.Array(Referenced_workflow), Schema.Null])), "repository": Minimal_repository, "rerun_url": Schema.String.annotate({ "description": "The URL to rerun the workflow run." }), "run_attempt": Schema.optionalKey(Schema.Number.annotate({ "description": "Attempt number of the run, 1 for first attempt and higher if the workflow was re-run." }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "run_number": Schema.Number.annotate({ "description": "The auto incrementing run number for the workflow run." }).check(Schema.isInt().annotate({ "expected": "an integer" })), "run_started_at": Schema.optionalKey(Schema.String.annotate({ "description": "The start time of the latest run. Resets on re-run.", "format": "date-time" })), "status": Schema.Union([Schema.String, Schema.Null]), "triggering_actor": Schema.optionalKey(Simple_user), "updated_at": Schema.String.annotate({ "format": "date-time" }), "url": Schema.String.annotate({ "description": "The URL to the workflow run." }), "workflow_id": Schema.Number.annotate({ "description": "The ID of the parent workflow." }).check(Schema.isInt().annotate({ "expected": "an integer" })), "workflow_url": Schema.String.annotate({ "description": "The URL to the workflow." }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Workflow Run", "description": "An invocation of a workflow", "identifier": "workflow-run" })

export type Job = { readonly "check_run_url": string, readonly "completed_at": string | null, readonly "conclusion": "success" | "failure" | "neutral" | "cancelled" | "skipped" | "timed_out" | "action_required", readonly "created_at": string, readonly "head_branch": string | null, readonly "head_sha": string, readonly "html_url": string | null, readonly "id": number, readonly "labels": globalThis.ReadonlyArray<string>, readonly "name": string, readonly "node_id": string, readonly "run_attempt"?: number, readonly "run_id": number, readonly "run_url": string, readonly "runner_group_id": number | null, readonly "runner_group_name": string | null, readonly "runner_id": number | null, readonly "runner_name": string | null, readonly "started_at": string, readonly "status": "queued" | "in_progress" | "completed" | "waiting" | "requested" | "pending", readonly "steps"?: globalThis.ReadonlyArray<{ readonly "completed_at"?: string | null, readonly "conclusion": string | null, readonly "name": string, readonly "number": number, readonly "started_at"?: string | null, readonly "status": "queued" | "in_progress" | "completed" } & { readonly [x: string]: Schema.Json }>, readonly "url": string, readonly "workflow_name": string | null } & { readonly [x: string]: Schema.Json }

export const Job = Schema.StructWithRest(Schema.Struct({ "check_run_url": Schema.String, "completed_at": Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The time that the job finished, in ISO 8601 format.", "format": "date-time" }), "conclusion": Schema.Literals(["success", "failure", "neutral", "cancelled", "skipped", "timed_out", "action_required"]).annotate({ "description": "The outcome of the job." }), "created_at": Schema.String.annotate({ "description": "The time that the job created, in ISO 8601 format.", "format": "date-time" }), "head_branch": Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The name of the current branch." }), "head_sha": Schema.String.annotate({ "description": "The SHA of the commit that is being run." }), "html_url": Schema.Union([Schema.String, Schema.Null]), "id": Schema.Number.annotate({ "description": "The id of the job.", "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "labels": Schema.Array(Schema.String).annotate({ "description": "Labels for the workflow job. Specified by the \"runs_on\" attribute in the action's workflow file." }), "name": Schema.String.annotate({ "description": "The name of the job." }), "node_id": Schema.String, "run_attempt": Schema.optionalKey(Schema.Number.annotate({ "description": "Attempt number of the associated workflow run, 1 for first attempt and higher if the workflow was re-run." }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "run_id": Schema.Number.annotate({ "description": "The id of the associated workflow run.", "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "run_url": Schema.String, "runner_group_id": Schema.Union([Schema.Int, Schema.Null]).annotate({ "description": "The ID of the runner group to which this job has been assigned. (If a runner hasn't yet been assigned, this will be null.)" }), "runner_group_name": Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The name of the runner group to which this job has been assigned. (If a runner hasn't yet been assigned, this will be null.)" }), "runner_id": Schema.Union([Schema.Int, Schema.Null]).annotate({ "description": "The ID of the runner to which this job has been assigned. (If a runner hasn't yet been assigned, this will be null.)" }), "runner_name": Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The name of the runner to which this job has been assigned. (If a runner hasn't yet been assigned, this will be null.)" }), "started_at": Schema.String.annotate({ "description": "The time that the job started, in ISO 8601 format.", "format": "date-time" }), "status": Schema.Literals(["queued", "in_progress", "completed", "waiting", "requested", "pending"]).annotate({ "description": "The phase of the lifecycle that the job is currently in." }), "steps": Schema.optionalKey(Schema.Array(Schema.StructWithRest(Schema.Struct({ "completed_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The time that the job finished, in ISO 8601 format.", "format": "date-time" })), "conclusion": Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The outcome of the job." }), "name": Schema.String.annotate({ "description": "The name of the job." }), "number": Schema.Int, "started_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The time that the step started, in ISO 8601 format.", "format": "date-time" })), "status": Schema.Literals(["queued", "in_progress", "completed"]).annotate({ "description": "The phase of the lifecycle that the job is currently in." }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])).annotate({ "description": "Steps in this job." })), "url": Schema.String, "workflow_name": Schema.Union([Schema.String, Schema.Null]).annotate({ "description": "The name of the workflow." }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Job", "description": "Information of a job execution in a workflow run", "identifier": "job" })

export type Workflow_run_id = number

export const Workflow_run_id = Schema.Number.annotate({ "title": "Workflow Run ID", "description": "The ID of the workflow run.", "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer", "identifier": "workflow-run-id" }))

export type Workflow_dispatch_response = { readonly "html_url": string, readonly "run_url": string, readonly "workflow_run_id": Workflow_run_id } & { readonly [x: string]: Schema.Json }

export const Workflow_dispatch_response = Schema.StructWithRest(Schema.Struct({ "html_url": Schema.String.annotate({ "format": "uri" }), "run_url": Schema.String.annotate({ "description": "The URL to the workflow run.", "format": "uri" }), "workflow_run_id": Workflow_run_id }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Workflow Dispatch Response", "description": "Response containing the workflow run ID and URLs.", "identifier": "workflow-dispatch-response" })

export type Git_ref = { readonly "node_id": string, readonly "object": { readonly "sha": string, readonly "type": string, readonly "url": string } & { readonly [x: string]: Schema.Json }, readonly "ref": string, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Git_ref = Schema.StructWithRest(Schema.Struct({ "node_id": Schema.String, "object": Schema.StructWithRest(Schema.Struct({ "sha": Schema.String.annotate({ "description": "SHA for the reference" }).check(Schema.isMinCodePoints(40).annotate({ "expected": "a string with at least 40 code points" })).check(Schema.isMaxCodePoints(40).annotate({ "expected": "a string with at most 40 code points" })), "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), "ref": Schema.String, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Git Reference", "description": "Git references within a repository", "identifier": "git-ref" })

export type Basic_error = { readonly "documentation_url"?: string, readonly "message"?: string, readonly "status"?: string, readonly "url"?: string } & { readonly [x: string]: Schema.Json }

export const Basic_error = Schema.StructWithRest(Schema.Struct({ "documentation_url": Schema.optionalKey(Schema.String), "message": Schema.optionalKey(Schema.String), "status": Schema.optionalKey(Schema.String), "url": Schema.optionalKey(Schema.String) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Basic Error", "description": "Basic Error", "identifier": "basic-error" })

export type Nullable_simple_user = { readonly "avatar_url": string, readonly "email"?: string | null, readonly "events_url": string, readonly "followers_url": string, readonly "following_url": string, readonly "gists_url": string, readonly "gravatar_id": string | null, readonly "html_url": string, readonly "id": number, readonly "login": string, readonly "name"?: string | null, readonly "node_id": string, readonly "organizations_url": string, readonly "received_events_url": string, readonly "repos_url": string, readonly "site_admin": boolean, readonly "starred_at"?: string, readonly "starred_url": string, readonly "subscriptions_url": string, readonly "type": string, readonly "url": string, readonly "user_view_type"?: string } & { readonly [x: string]: Schema.Json } | null

export const Nullable_simple_user = Schema.Union([Schema.StructWithRest(Schema.Struct({ "avatar_url": Schema.String.annotate({ "format": "uri" }), "email": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "events_url": Schema.String, "followers_url": Schema.String.annotate({ "format": "uri" }), "following_url": Schema.String, "gists_url": Schema.String, "gravatar_id": Schema.Union([Schema.String, Schema.Null]), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" })), "login": Schema.String, "name": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "node_id": Schema.String, "organizations_url": Schema.String.annotate({ "format": "uri" }), "received_events_url": Schema.String.annotate({ "format": "uri" }), "repos_url": Schema.String.annotate({ "format": "uri" }), "site_admin": Schema.Boolean, "starred_at": Schema.optionalKey(Schema.String), "starred_url": Schema.String, "subscriptions_url": Schema.String.annotate({ "format": "uri" }), "type": Schema.String, "url": Schema.String.annotate({ "format": "uri" }), "user_view_type": Schema.optionalKey(Schema.String) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]), Schema.Null]).annotate({ "title": "Simple User", "description": "A GitHub user.", "identifier": "nullable-simple-user" })

export type Release_asset = { readonly "browser_download_url": string, readonly "content_type": string, readonly "created_at": string, readonly "digest": string | null, readonly "download_count": number, readonly "id": number, readonly "label": string | null, readonly "name": string, readonly "node_id": string, readonly "size": number, readonly "state": "uploaded" | "open", readonly "updated_at": string, readonly "uploader": Nullable_simple_user, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Release_asset = Schema.StructWithRest(Schema.Struct({ "browser_download_url": Schema.String.annotate({ "format": "uri" }), "content_type": Schema.String, "created_at": Schema.String.annotate({ "format": "date-time" }), "digest": Schema.Union([Schema.String, Schema.Null]), "download_count": Schema.Int, "id": Schema.Int, "label": Schema.Union([Schema.String, Schema.Null]), "name": Schema.String.annotate({ "description": "The file name of the asset." }), "node_id": Schema.String, "size": Schema.Int, "state": Schema.Literals(["uploaded", "open"]).annotate({ "description": "State of the release asset." }), "updated_at": Schema.String.annotate({ "format": "date-time" }), "uploader": Nullable_simple_user, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Release Asset", "description": "Data related to a release.", "identifier": "release-asset" })

export type Reaction_rollup = { readonly "+1": number, readonly "-1": number, readonly "confused": number, readonly "eyes": number, readonly "heart": number, readonly "hooray": number, readonly "laugh": number, readonly "rocket": number, readonly "total_count": number, readonly "url": string } & { readonly [x: string]: Schema.Json }

export const Reaction_rollup = Schema.StructWithRest(Schema.Struct({ "+1": Schema.Int, "-1": Schema.Int, "confused": Schema.Int, "eyes": Schema.Int, "heart": Schema.Int, "hooray": Schema.Int, "laugh": Schema.Int, "rocket": Schema.Int, "total_count": Schema.Int, "url": Schema.String.annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Reaction Rollup", "identifier": "reaction-rollup" })

export type Release = { readonly "assets": globalThis.ReadonlyArray<Release_asset>, readonly "assets_url": string, readonly "author": Simple_user, readonly "body"?: string | null, readonly "body_html"?: string, readonly "body_text"?: string, readonly "created_at": string, readonly "discussion_url"?: string, readonly "draft": boolean, readonly "html_url": string, readonly "id": number, readonly "immutable"?: boolean, readonly "mentions_count"?: number, readonly "name": string | null, readonly "node_id": string, readonly "prerelease": boolean, readonly "published_at": string | null, readonly "reactions"?: Reaction_rollup, readonly "tag_name": string, readonly "tarball_url": string | null, readonly "target_commitish": string, readonly "updated_at"?: string | null, readonly "upload_url": string, readonly "url": string, readonly "zipball_url": string | null } & { readonly [x: string]: Schema.Json }

export const Release = Schema.StructWithRest(Schema.Struct({ "assets": Schema.Array(Release_asset), "assets_url": Schema.String.annotate({ "format": "uri" }), "author": Simple_user, "body": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null])), "body_html": Schema.optionalKey(Schema.String), "body_text": Schema.optionalKey(Schema.String), "created_at": Schema.String.annotate({ "format": "date-time" }), "discussion_url": Schema.optionalKey(Schema.String.annotate({ "description": "The URL of the release discussion.", "format": "uri" })), "draft": Schema.Boolean.annotate({ "description": "true to create a draft (unpublished) release, false to create a published one." }), "html_url": Schema.String.annotate({ "format": "uri" }), "id": Schema.Int, "immutable": Schema.optionalKey(Schema.Boolean.annotate({ "description": "Whether or not the release is immutable." })), "mentions_count": Schema.optionalKey(Schema.Int), "name": Schema.Union([Schema.String, Schema.Null]), "node_id": Schema.String, "prerelease": Schema.Boolean.annotate({ "description": "Whether to identify the release as a prerelease or a full release." }), "published_at": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" }), "reactions": Schema.optionalKey(Reaction_rollup), "tag_name": Schema.String.annotate({ "description": "The name of the tag." }), "tarball_url": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "uri" }), "target_commitish": Schema.String.annotate({ "description": "Specifies the commitish value that determines where the Git tag is created from." }), "updated_at": Schema.optionalKey(Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "date-time" })), "upload_url": Schema.String, "url": Schema.String.annotate({ "format": "uri" }), "zipball_url": Schema.Union([Schema.String, Schema.Null]).annotate({ "format": "uri" }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))]).annotate({ "title": "Release", "description": "A release.", "identifier": "release" })

export type ActionsGetWorkflowRunParams = { readonly "exclude_pull_requests"?: boolean }

export const ActionsGetWorkflowRunParams = Schema.Struct({ "exclude_pull_requests": Schema.optionalKey(Schema.Boolean.annotate({ "default": false })) })

export type ActionsGetWorkflowRunPathParams = { readonly "owner": string, readonly "repo": string, readonly "run_id": number }

export const ActionsGetWorkflowRunPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "run_id": Schema.Int })

export type ActionsGetWorkflowRun200 = Workflow_run

export const ActionsGetWorkflowRun200 = Workflow_run

export type ActionsListJobsForWorkflowRunParams = { readonly "filter"?: "latest" | "all", readonly "per_page"?: number, readonly "page"?: number }

export const ActionsListJobsForWorkflowRunParams = Schema.Struct({ "filter": Schema.optionalKey(Schema.Literals(["latest", "all"]).annotate({ "default": "latest" })), "per_page": Schema.optionalKey(Schema.Number.annotate({ "default": 30 }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "page": Schema.optionalKey(Schema.Number.annotate({ "default": 1 }).check(Schema.isInt().annotate({ "expected": "an integer" }))) })

export type ActionsListJobsForWorkflowRunPathParams = { readonly "owner": string, readonly "repo": string, readonly "run_id": number }

export const ActionsListJobsForWorkflowRunPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "run_id": Schema.Int })

export type ActionsListJobsForWorkflowRun200 = { readonly "jobs": globalThis.ReadonlyArray<Job>, readonly "total_count": number } & { readonly [x: string]: Schema.Json }

export const ActionsListJobsForWorkflowRun200 = Schema.StructWithRest(Schema.Struct({ "jobs": Schema.Array(Job), "total_count": Schema.Int }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type ActionsCreateWorkflowDispatchPathParams = { readonly "owner": string, readonly "repo": string, readonly "workflow_id": number | string }

export const ActionsCreateWorkflowDispatchPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "workflow_id": Schema.Union([Schema.Int, Schema.String], { mode: "oneOf" }) })

export type ActionsCreateWorkflowDispatchRequestJson = { readonly "inputs"?: { readonly [x: string]: Schema.Json }, readonly "ref": string } & { readonly [x: string]: Schema.Json }

export const ActionsCreateWorkflowDispatchRequestJson = Schema.StructWithRest(Schema.Struct({ "inputs": Schema.optionalKey(Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" })).annotate({ "description": "Input keys and values configured in the workflow file. The maximum number of properties is 25. Any default properties configured in the workflow file will be used when `inputs` are omitted." }).check(Schema.isMaxProperties(25).annotate({ "expected": "a value with at most 25 entries" }))), "ref": Schema.String.annotate({ "description": "The git reference for the workflow. The reference can be a branch or tag name." }) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type ActionsCreateWorkflowDispatch200 = Workflow_dispatch_response

export const ActionsCreateWorkflowDispatch200 = Workflow_dispatch_response

export type ActionsListWorkflowRunsParams = { readonly "actor"?: string, readonly "branch"?: string, readonly "event"?: string, readonly "status"?: "completed" | "action_required" | "cancelled" | "failure" | "neutral" | "skipped" | "stale" | "success" | "timed_out" | "in_progress" | "queued" | "requested" | "waiting" | "pending", readonly "per_page"?: number, readonly "page"?: number, readonly "created"?: string, readonly "exclude_pull_requests"?: boolean, readonly "check_suite_id"?: number, readonly "head_sha"?: string }

export const ActionsListWorkflowRunsParams = Schema.Struct({ "actor": Schema.optionalKey(Schema.String), "branch": Schema.optionalKey(Schema.String), "event": Schema.optionalKey(Schema.String), "status": Schema.optionalKey(Schema.Literals(["completed", "action_required", "cancelled", "failure", "neutral", "skipped", "stale", "success", "timed_out", "in_progress", "queued", "requested", "waiting", "pending"])), "per_page": Schema.optionalKey(Schema.Number.annotate({ "default": 30 }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "page": Schema.optionalKey(Schema.Number.annotate({ "default": 1 }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "created": Schema.optionalKey(Schema.String.annotate({ "format": "date-time" })), "exclude_pull_requests": Schema.optionalKey(Schema.Boolean.annotate({ "default": false })), "check_suite_id": Schema.optionalKey(Schema.Number.annotate({ "format": "int64" }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "head_sha": Schema.optionalKey(Schema.String) })

export type ActionsListWorkflowRunsPathParams = { readonly "owner": string, readonly "repo": string, readonly "workflow_id": number | string }

export const ActionsListWorkflowRunsPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "workflow_id": Schema.Union([Schema.Int, Schema.String], { mode: "oneOf" }) })

export type ActionsListWorkflowRuns200 = { readonly "total_count": number, readonly "workflow_runs": globalThis.ReadonlyArray<Workflow_run> } & { readonly [x: string]: Schema.Json }

export const ActionsListWorkflowRuns200 = Schema.StructWithRest(Schema.Struct({ "total_count": Schema.Int, "workflow_runs": Schema.Array(Workflow_run) }), [Schema.Record(Schema.String, Schema.Json.annotate({ "expected": "JSON value" }))])

export type GitListMatchingRefsPathParams = { readonly "owner": string, readonly "repo": string, readonly "ref": string }

export const GitListMatchingRefsPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "ref": Schema.String })

export type GitListMatchingRefs200 = globalThis.ReadonlyArray<Git_ref>

export const GitListMatchingRefs200 = Schema.Array(Git_ref)

export type GitListMatchingRefs409 = Basic_error

export const GitListMatchingRefs409 = Basic_error

export type GitDeleteRefPathParams = { readonly "owner": string, readonly "repo": string, readonly "ref": string }

export const GitDeleteRefPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "ref": Schema.String })

export type GitDeleteRef409 = Basic_error

export const GitDeleteRef409 = Basic_error

export type ReposListReleasesParams = { readonly "per_page"?: number, readonly "page"?: number }

export const ReposListReleasesParams = Schema.Struct({ "per_page": Schema.optionalKey(Schema.Number.annotate({ "default": 30 }).check(Schema.isInt().annotate({ "expected": "an integer" }))), "page": Schema.optionalKey(Schema.Number.annotate({ "default": 1 }).check(Schema.isInt().annotate({ "expected": "an integer" }))) })

export type ReposListReleasesPathParams = { readonly "owner": string, readonly "repo": string }

export const ReposListReleasesPathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String })

export type ReposListReleases200 = globalThis.ReadonlyArray<Release>

export const ReposListReleases200 = Schema.Array(Release)

export type ReposListReleases404 = Basic_error

export const ReposListReleases404 = Basic_error

export type ReposDeleteReleasePathParams = { readonly "owner": string, readonly "repo": string, readonly "release_id": number }

export const ReposDeleteReleasePathParams = Schema.Struct({ "owner": Schema.String, "repo": Schema.String, "release_id": Schema.Int })

export type ReposDeleteRelease404 = Basic_error

export const ReposDeleteRelease404 = Basic_error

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
): ExampleGitHubClient<E, R> => {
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
  const decodeVoidError = <const Tag extends string>(tag: Tag) =>
    (response: HttpClientResponse.HttpClientResponse) =>
      Effect.fail(ExampleGitHubClientError(tag, undefined, response))
  const decodeSuccess =
    <Schema extends Schema.Constraint>(schema: Schema) =>
    (response: HttpClientResponse.HttpClientResponse) =>
      HttpClientResponse.schemaBodyJson(schema)(response)
  const decodeError =
    <const Tag extends string, Schema extends Schema.Constraint>(tag: Tag, schema: Schema) =>
    (response: HttpClientResponse.HttpClientResponse) =>
      Effect.flatMap(
        HttpClientResponse.schemaBodyJson(schema)(response),
        (cause) => Effect.fail(ExampleGitHubClientError(tag, cause, response)),
      )
  return {
    httpClient,
    "actionsGetWorkflowRun": (owner, repo, runId, options: Parameters<ExampleGitHubClient["actionsGetWorkflowRun"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, runId], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/actions/runs/" + __encodePathParam("run_id", runId, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.setUrlParams({ "exclude_pull_requests": options?.params?.["exclude_pull_requests"] as any }),
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ActionsGetWorkflowRun200),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "actionsListJobsForWorkflowRun": (owner, repo, runId, options: Parameters<ExampleGitHubClient["actionsListJobsForWorkflowRun"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, runId], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/actions/runs/" + __encodePathParam("run_id", runId, "simple", false) + "/jobs").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.setUrlParams({ "filter": options?.params?.["filter"] as any, "per_page": options?.params?.["per_page"] as any, "page": options?.params?.["page"] as any }),
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ActionsListJobsForWorkflowRun200),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "actionsCreateWorkflowDispatch": (owner, repo, workflowId, options: Parameters<ExampleGitHubClient["actionsCreateWorkflowDispatch"]>[3]) => __makePathRequest(HttpClientRequest.post, [owner, repo, workflowId], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/actions/workflows/" + __encodePathParam("workflow_id", workflowId, "simple", false) + "/dispatches").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.bodyJsonUnsafe(options.payload),
      withResponse(options.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ActionsCreateWorkflowDispatch200),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "actionsListWorkflowRuns": (owner, repo, workflowId, options: Parameters<ExampleGitHubClient["actionsListWorkflowRuns"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, workflowId], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/actions/workflows/" + __encodePathParam("workflow_id", workflowId, "simple", false) + "/runs").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.setUrlParams({ "actor": options?.params?.["actor"] as any, "branch": options?.params?.["branch"] as any, "event": options?.params?.["event"] as any, "status": options?.params?.["status"] as any, "per_page": options?.params?.["per_page"] as any, "page": options?.params?.["page"] as any, "created": options?.params?.["created"] as any, "exclude_pull_requests": options?.params?.["exclude_pull_requests"] as any, "check_suite_id": options?.params?.["check_suite_id"] as any, "head_sha": options?.params?.["head_sha"] as any }),
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ActionsListWorkflowRuns200),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "gitListMatchingRefs": (owner, repo, ref, options: Parameters<ExampleGitHubClient["gitListMatchingRefs"]>[3]) => __makePathRequest(HttpClientRequest.get, [owner, repo, ref], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/matching-refs/" + __encodePathParam("ref", ref, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(GitListMatchingRefs200),
      "409": decodeError("GitListMatchingRefs409", GitListMatchingRefs409),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "gitDeleteRef": (owner, repo, ref, options: Parameters<ExampleGitHubClient["gitDeleteRef"]>[3]) => __makePathRequest(HttpClientRequest.delete, [owner, repo, ref], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/refs/" + __encodePathParam("ref", ref, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "409": decodeError("GitDeleteRef409", GitDeleteRef409),
      "204": () => Effect.void,
      "422": decodeVoidError("422"),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "reposListReleases": (owner, repo, options: Parameters<ExampleGitHubClient["reposListReleases"]>[2]) => __makePathRequest(HttpClientRequest.get, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases").pipe(
    Effect.flatMap((request) => request.pipe(
      HttpClientRequest.setUrlParams({ "per_page": options?.params?.["per_page"] as any, "page": options?.params?.["page"] as any }),
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "2xx": decodeSuccess(ReposListReleases200),
      "404": decodeError("ReposListReleases404", ReposListReleases404),
      orElse: unexpectedStatus
    }))
    ))
  ),
    "reposDeleteRelease": (owner, repo, releaseId, options: Parameters<ExampleGitHubClient["reposDeleteRelease"]>[3]) => __makePathRequest(HttpClientRequest.delete, [owner, repo, releaseId], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases/" + __encodePathParam("release_id", releaseId, "simple", false) + "").pipe(
    Effect.flatMap((request) => request.pipe(
      withResponse(options?.config)(HttpClientResponse.matchStatus({
      "404": decodeError("ReposDeleteRelease404", ReposDeleteRelease404),
      "204": () => Effect.void,
      orElse: unexpectedStatus
    }))
    ))
  )
  }
}

export interface ExampleGitHubClient<E = HttpClientError.HttpClientError, R = never> {
  readonly httpClient: HttpClient.HttpClient.With<E, R>
  /**
* Get a workflow run
* 
* Gets a specific workflow run.
* 
* Anyone with read access to the repository can use this endpoint.
* 
* OAuth app tokens and personal access tokens (classic) need the `repo` scope to use this endpoint with a private repository.
*/
readonly "actionsGetWorkflowRun": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsGetWorkflowRunPathParams.Encoded)["owner"], repo: (typeof ActionsGetWorkflowRunPathParams.Encoded)["repo"], runId: (typeof ActionsGetWorkflowRunPathParams.Encoded)["run_id"], options: { readonly params?: typeof ActionsGetWorkflowRunParams.Encoded | undefined; readonly config: Config }): Effect.Effect<WithOptionalResponse<ActionsGetWorkflowRun200, Config>, E | HttpClientError.HttpClientError | SchemaError, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsGetWorkflowRunPathParams.Encoded)["owner"], repo: (typeof ActionsGetWorkflowRunPathParams.Encoded)["repo"], runId: (typeof ActionsGetWorkflowRunPathParams.Encoded)["run_id"], options: { readonly params?: typeof ActionsGetWorkflowRunParams.Encoded | undefined; readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<ActionsGetWorkflowRun200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError, R>;
  }
  /**
* List jobs for a workflow run
* 
* Lists jobs for a workflow run. You can use parameters to narrow the list of results. For more information
* about using parameters, see [Parameters](https://docs.github.com/rest/guides/getting-started-with-the-rest-api#parameters).
* 
* Anyone with read access to the repository can use this endpoint.
* 
* OAuth app tokens and personal access tokens (classic) need the `repo` scope to use this endpoint with a private repository.
*/
readonly "actionsListJobsForWorkflowRun": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsListJobsForWorkflowRunPathParams.Encoded)["owner"], repo: (typeof ActionsListJobsForWorkflowRunPathParams.Encoded)["repo"], runId: (typeof ActionsListJobsForWorkflowRunPathParams.Encoded)["run_id"], options: { readonly params?: typeof ActionsListJobsForWorkflowRunParams.Encoded | undefined; readonly config: Config }): Effect.Effect<WithOptionalResponse<ActionsListJobsForWorkflowRun200, Config>, E | HttpClientError.HttpClientError | SchemaError, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsListJobsForWorkflowRunPathParams.Encoded)["owner"], repo: (typeof ActionsListJobsForWorkflowRunPathParams.Encoded)["repo"], runId: (typeof ActionsListJobsForWorkflowRunPathParams.Encoded)["run_id"], options: { readonly params?: typeof ActionsListJobsForWorkflowRunParams.Encoded | undefined; readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<ActionsListJobsForWorkflowRun200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError, R>;
  }
  /**
* Create a workflow dispatch event
* 
* You can use this endpoint to manually trigger a GitHub Actions workflow run. You can replace `workflow_id` with the workflow file name. For example, you could use `main.yaml`.
* 
* You must configure your GitHub Actions workflow to run when the [`workflow_dispatch` webhook](/developers/webhooks-and-events/webhook-events-and-payloads#workflow_dispatch) event occurs. The `inputs` are configured in the workflow file. For more information about how to configure the `workflow_dispatch` event in the workflow file, see "[Events that trigger workflows](/actions/reference/events-that-trigger-workflows#workflow_dispatch)."
* 
* OAuth tokens and personal access tokens (classic) need the `repo` scope to use this endpoint.
*/
readonly "actionsCreateWorkflowDispatch": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsCreateWorkflowDispatchPathParams.Encoded)["owner"], repo: (typeof ActionsCreateWorkflowDispatchPathParams.Encoded)["repo"], workflowId: (typeof ActionsCreateWorkflowDispatchPathParams.Encoded)["workflow_id"], options: { readonly payload: typeof ActionsCreateWorkflowDispatchRequestJson.Encoded; readonly config: Config }): Effect.Effect<WithOptionalResponse<ActionsCreateWorkflowDispatch200, Config>, E | HttpClientError.HttpClientError | SchemaError, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsCreateWorkflowDispatchPathParams.Encoded)["owner"], repo: (typeof ActionsCreateWorkflowDispatchPathParams.Encoded)["repo"], workflowId: (typeof ActionsCreateWorkflowDispatchPathParams.Encoded)["workflow_id"], options: { readonly payload: typeof ActionsCreateWorkflowDispatchRequestJson.Encoded; readonly config?: Config | undefined }): Effect.Effect<WithOptionalResponse<ActionsCreateWorkflowDispatch200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError, R>;
  }
  /**
* List workflow runs for a workflow
* 
* List all workflow runs for a workflow. You can replace `workflow_id` with the workflow file name. For example, you could use `main.yaml`. You can use parameters to narrow the list of results. For more information about using parameters, see [Parameters](https://docs.github.com/rest/guides/getting-started-with-the-rest-api#parameters).
* 
* Anyone with read access to the repository can use this endpoint
* 
* OAuth app tokens and personal access tokens (classic) need the `repo` scope to use this endpoint with a private repository.
* 
* This endpoint will return up to 1,000 results for each search when using the following parameters: `actor`, `branch`, `check_suite_id`, `created`, `event`, `head_sha`, `status`.
*/
readonly "actionsListWorkflowRuns": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsListWorkflowRunsPathParams.Encoded)["owner"], repo: (typeof ActionsListWorkflowRunsPathParams.Encoded)["repo"], workflowId: (typeof ActionsListWorkflowRunsPathParams.Encoded)["workflow_id"], options: { readonly params?: typeof ActionsListWorkflowRunsParams.Encoded | undefined; readonly config: Config }): Effect.Effect<WithOptionalResponse<ActionsListWorkflowRuns200, Config>, E | HttpClientError.HttpClientError | SchemaError, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ActionsListWorkflowRunsPathParams.Encoded)["owner"], repo: (typeof ActionsListWorkflowRunsPathParams.Encoded)["repo"], workflowId: (typeof ActionsListWorkflowRunsPathParams.Encoded)["workflow_id"], options: { readonly params?: typeof ActionsListWorkflowRunsParams.Encoded | undefined; readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<ActionsListWorkflowRuns200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError, R>;
  }
  /**
* List matching references
* 
* Returns an array of references from your Git database that match the supplied name. The `:ref` in the URL must be formatted as `heads/<branch name>` for branches and `tags/<tag name>` for tags. If the `:ref` doesn't exist in the repository, but existing refs start with `:ref`, they will be returned as an array.
* 
* When you use this endpoint without providing a `:ref`, it will return an array of all the references from your Git database, including notes and stashes if they exist on the server. Anything in the namespace is returned, not just `heads` and `tags`.
* 
* > [!NOTE]
* > You need to explicitly [request a pull request](https://docs.github.com/rest/pulls/pulls#get-a-pull-request) to trigger a test merge commit, which checks the mergeability of pull requests. For more information, see "[Checking mergeability of pull requests](https://docs.github.com/rest/guides/getting-started-with-the-git-database-api#checking-mergeability-of-pull-requests)".
* 
* If you request matching references for a branch named `feature` but the branch `feature` doesn't exist, the response can still include other matching head refs that start with the word `feature`, such as `featureA` and `featureB`.
*/
readonly "gitListMatchingRefs": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitListMatchingRefsPathParams.Encoded)["owner"], repo: (typeof GitListMatchingRefsPathParams.Encoded)["repo"], ref: (typeof GitListMatchingRefsPathParams.Encoded)["ref"], options: { readonly config: Config }): Effect.Effect<WithOptionalResponse<GitListMatchingRefs200, Config>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"GitListMatchingRefs409", GitListMatchingRefs409>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitListMatchingRefsPathParams.Encoded)["owner"], repo: (typeof GitListMatchingRefsPathParams.Encoded)["repo"], ref: (typeof GitListMatchingRefsPathParams.Encoded)["ref"], options: { readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<GitListMatchingRefs200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"GitListMatchingRefs409", GitListMatchingRefs409>, R>;
  }
  /**
* Delete a reference
* 
* Deletes the provided reference.
*/
readonly "gitDeleteRef": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitDeleteRefPathParams.Encoded)["owner"], repo: (typeof GitDeleteRefPathParams.Encoded)["repo"], ref: (typeof GitDeleteRefPathParams.Encoded)["ref"], options: { readonly config: Config }): Effect.Effect<WithOptionalResponse<void, Config>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"GitDeleteRef409", GitDeleteRef409> | ExampleGitHubClientError<"422", undefined>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof GitDeleteRefPathParams.Encoded)["owner"], repo: (typeof GitDeleteRefPathParams.Encoded)["repo"], ref: (typeof GitDeleteRefPathParams.Encoded)["ref"], options: { readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<void, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"GitDeleteRef409", GitDeleteRef409> | ExampleGitHubClientError<"422", undefined>, R>;
  }
  /**
* List releases
* 
* This returns a list of releases, which does not include regular Git tags that have not been associated with a release. To get a list of Git tags, use the [Repository Tags API](https://docs.github.com/rest/repos/repos#list-repository-tags).
* 
* Information about published releases are available to everyone. Only users with push access will receive listings for draft releases.
*/
readonly "reposListReleases": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposListReleasesPathParams.Encoded)["owner"], repo: (typeof ReposListReleasesPathParams.Encoded)["repo"], options: { readonly params?: typeof ReposListReleasesParams.Encoded | undefined; readonly config: Config }): Effect.Effect<WithOptionalResponse<ReposListReleases200, Config>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"ReposListReleases404", ReposListReleases404>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposListReleasesPathParams.Encoded)["owner"], repo: (typeof ReposListReleasesPathParams.Encoded)["repo"], options: { readonly params?: typeof ReposListReleasesParams.Encoded | undefined; readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<ReposListReleases200, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"ReposListReleases404", ReposListReleases404>, R>;
  }
  /**
* Delete a release
* 
* Users with push access to the repository can delete a release.
*/
readonly "reposDeleteRelease": {
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposDeleteReleasePathParams.Encoded)["owner"], repo: (typeof ReposDeleteReleasePathParams.Encoded)["repo"], releaseId: (typeof ReposDeleteReleasePathParams.Encoded)["release_id"], options: { readonly config: Config }): Effect.Effect<WithOptionalResponse<void, Config>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"ReposDeleteRelease404", ReposDeleteRelease404>, R>;
    <Config extends OperationConfig | undefined = undefined>(owner: (typeof ReposDeleteReleasePathParams.Encoded)["owner"], repo: (typeof ReposDeleteReleasePathParams.Encoded)["repo"], releaseId: (typeof ReposDeleteReleasePathParams.Encoded)["release_id"], options: { readonly config?: Config | undefined } | undefined): Effect.Effect<WithOptionalResponse<void, Config | undefined>, E | HttpClientError.HttpClientError | SchemaError | ExampleGitHubClientError<"ReposDeleteRelease404", ReposDeleteRelease404>, R>;
  }
}

export interface ExampleGitHubClientError<Tag extends string, E> {
  readonly _tag: Tag
  readonly request: HttpClientRequest.HttpClientRequest
  readonly response: HttpClientResponse.HttpClientResponse
  readonly cause: E
}

class ExampleGitHubClientErrorImpl extends Data.Error<{
  _tag: string
  cause: any
  request: HttpClientRequest.HttpClientRequest
  response: HttpClientResponse.HttpClientResponse
}> {}

export const ExampleGitHubClientError = <Tag extends string, E>(
  tag: Tag,
  cause: E,
  response: HttpClientResponse.HttpClientResponse,
): ExampleGitHubClientError<Tag, E> =>
  new ExampleGitHubClientErrorImpl({
    _tag: tag,
    cause,
    response,
    request: response.request,
  }) as any

