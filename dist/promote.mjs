import { $n as fail, A as Boolean, Ar as suspend, C as valueTags, Cn as runCollect, E as String$2, Fa as getOrElse, G as Option, Gn as catchIf, Ha as match, Hr as withSpan, Kn as catchTag, L as Int, N as Defect, O as withDefault, Oi as Error, Pa as fromUndefinedOr, Q as TaggedError, Qi as map, R as Json, Ri as filter, T as layer, Ta as Service, Tt as format, V as Null, Va as map$1, Vn as as, X as Struct, Xi as join, Xt as make$1, Y as String$1, Yi as isReadonlyArrayNonEmpty, Z as StructWithRest, _i as provideMerge, aa as zipWith, br as orElseSucceed, bt as optionalKey, d as reportFailure, ea as reverse, f as runLinks, gi as provide$1, gt as isMinCodePoints, hi as mergeAll, hr as mapError, ht as isMaxCodePoints, i as requireOrigin, k as ArraySchema, kr as succeed, l as Runner, mi as effect, mr as map$2, ni as slice, nn as now, no as isNotUndefined, o as ledgerConfiguration, p as workflowRun, q as Record, ri as split, ro as isTagged, rr as fnUntraced, ti as replace, tr as flatMap, tt as Union, u as input, ur as gen, w as runMain, xr as provide, y as tagFor, z as Literals, za as isSome } from "./origin.mjs";
import { S as StatusCodeError, _ as post, b as HttpClientError, d as mapRequest, f as matchStatus, g as get, h as bodyJsonUnsafe, l as layer$1, m as bearerToken, o as Ledger, p as schemaBodyJson, r as latestDeployment, s as requireTip, t as Backends, u as HttpClient, v as prependUrl, x as InvalidUrlError, y as setHeaders } from "./backends.mjs";
import { t as describeOpenRoadblocks } from "./roadblock2.mjs";
import { i as tagRevision, n as projectVersion, r as Git, t as projectBeforePromotion } from "./projection.mjs";
// src/core/promote.ts
/**
* The tip's release record, frozen: its snapshot. Each commit keeps the bump
* it contributed, oldest commit first.
*/
function takeSnapshot(tip, promoting) {
	return {
		origin: tip.release.origin,
		id: tip.id,
		versions: promoting.versions,
		commits: reverse(zipWith(promoting.commits, promoting.contributions, (commit, contribution) => ({
			sha: commit.sha,
			message: commit.message,
			author: commit.author,
			bump: contribution.bump
		}))),
		deployments: tip.release.deployments,
		roadblocks: tip.release.roadblocks,
		issues: tip.release.issues,
		promotion: promoting.promotion
	};
}
// src/github/errors.ts
/** GitHub answered 401 or 403: the token can't do what Narazu asked. */
var GitHubNotAllowed = class extends TaggedError()("GitHubNotAllowed", { status: Int }) {
	get message() {
		return `GitHub answered ${this.status}: the \`token\` input isn't allowed to. Give the job \`contents: write\`, or pass a token that can.`;
	}
};
/** GitHub answered another status, with its own explanation when it gave one. */
var GitHubAnswered = class extends TaggedError()("GitHubAnswered", {
	status: Int,
	explanation: Option(String$1),
	/** Each field's problem, for a request GitHub found invalid. */
	problems: ArraySchema(String$1)
}) {
	get message() {
		const explanation = match(this.explanation, {
			onNone: () => "",
			onSome: (explanation) => `: ${replace(explanation, /\.$/, "")}`
		});
		const problems = isReadonlyArrayNonEmpty(this.problems) ? `: ${join(this.problems, "; ")}` : "";
		return `GitHub answered ${this.status}${explanation}${problems}.`;
	}
};
/** GitHub's answer isn't what its API description says. */
var GitHubUnreadable = class extends TaggedError()("GitHubUnreadable", {
	problem: String$1,
	cause: Defect()
}) {
	get message() {
		return `GitHub answered something Narazu can't read: ${this.problem}`;
	}
};
/** The request didn't reach GitHub, or no answer came back. */
var GitHubUnreachable = class extends TaggedError()("GitHubUnreachable", {
	problem: String$1,
	cause: Defect()
}) {
	get message() {
		return `Narazu couldn't reach GitHub (${this.problem}).`;
	}
};
/** Why a request to GitHub failed. */
const GitHubFailure = Union([
	GitHubNotAllowed,
	GitHubAnswered,
	GitHubUnreadable,
	GitHubUnreachable
]);
/**
* Why a request with the generated client failed: an answer the operation
* documents, another status, an answer Narazu can't read, or no answer.
*/
const githubFailure = (error) => {
	if (isTagged(error, "SchemaError")) return new GitHubUnreadable({
		problem: error.message,
		cause: error
	});
	if (!isTagged(error, "HttpClientError")) return answered(error.response.status, error.cause);
	if (error.reason._tag !== "StatusCodeError") return new GitHubUnreachable({
		problem: error.message,
		cause: error
	});
	return answered(error.reason.response.status, {});
};
const answered = (status, refusal) => status === 401 || status === 403 ? new GitHubNotAllowed({ status }) : new GitHubAnswered({
	status,
	explanation: fromUndefinedOr(refusal.message),
	problems: map(refusal.errors ?? [], (problem) => getOrElse(fromUndefinedOr(problem.message), () => join(filter([problem.field, problem.code], isNotUndefined), " ")))
});
// src/tags.ts
/** There's a tag of that name already, and Narazu couldn't read it to see where it is. */
var ExistingTagUnreadable = class extends TaggedError()("ExistingTagUnreadable", { reason: GitHubFailure }) {
	get message() {
		return `There's a tag of that name already, and Narazu couldn't read it: ${this.reason.message}`;
	}
};
/** The tag couldn't be created. The reason says why. */
var TagError = class extends TaggedError()("TagError", {
	tag: String$1,
	reason: Union([...GitHubFailure.members, ExistingTagUnreadable])
}) {
	get message() {
		return `Narazu couldn't create the tag ${this.tag}. ${this.reason.message}`;
	}
};
/** The repository has a tag of that name already, on another commit. */
var TagTakenError = class extends TaggedError()("TagTakenError", { tag: String$1 }) {};
/**
* The repository's tags, where the workflow runs: `narazu/action/promote`
* creates the Git tag of a promoted release through them. Its live layer is
* GitHub's API, so its errors are GitHub's.
*/
var Tags = class extends Service()("narazu/Tags") {};
// src/actions/promote.ts
/** The release can't be promoted, because of the configuration, the tip or the repository. */
var PromoteError = class extends TaggedError()("PromoteError", { message: String$1 }) {};
/**
* `narazu/action/promote`: promotes the origin's tip. It checks that no
* roadblock is open, fixes the final version, creates the Git tag on the
* release's commit, and marks the release promoted in the ledger with its
* snapshot.
*
* Creating the tag is the point of no return. If an earlier run got past it,
* the release's commit has the tag already, and this run picks up after it.
*/
const promote = gen(function* () {
	const run = yield* workflowRun;
	const git = yield* Git;
	const settings = yield* ledgerConfiguration;
	const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
	yield* git.requireFullHistory;
	const backends = yield* Backends;
	return yield* gen(function* () {
		const runner = yield* Runner;
		const ledger = yield* Ledger;
		const links = yield* runLinks;
		const tip = yield* requireTip(origin, "promote");
		const commit = latestDeployment(tip.release).commit;
		if (!(yield* git.hasCommit(commit))) return yield* new PromoteError({ message: `The repository doesn't have ${short(commit)}, the commit the release was last deployed with, so history may have been rewritten. Deploy the release again, then promote it.` });
		const projection = yield* projectVersion(settings, commit);
		const final = yield* valueTags(projection, {
			Promoted: (promoted) => gen(function* () {
				yield* runner.notice(alreadyTagged(commit, promoted.tag));
				return {
					version: promoted.version,
					tag: promoted.tag,
					history: yield* projectBeforePromotion(settings, commit)
				};
			}),
			Projected: (projected) => createTag(settings, tip, commit, projected)
		});
		const commits = yield* runCollect(git.commits(map$1(final.history.since, tagRevision), commit));
		const snapshot = takeSnapshot(tip, {
			versions: {
				final: final.version,
				base: final.history.versions.base
			},
			commits,
			contributions: final.history.contributions,
			promotion: {
				at: yield* now,
				commit,
				tag: final.tag,
				run: links.run
			}
		});
		yield* ledger.markPromoted(snapshot);
		yield* runner.info(`Promoted the release ${tip.id} as ${format(final.version)}, with the tag ${final.tag} on ${short(commit)}.`);
		return yield* report({
			origin,
			release: tip.id,
			version: format(final.version),
			tag: final.tag,
			commit
		});
	}).pipe(provide(backends.layerFor(settings)));
}).pipe(withSpan("promote"));
/**
* Checks that no roadblock is open, then creates the tag of the release's
* projected version on its commit: the point of no return. A tag of that
* name on the commit is an earlier run's, and this run picks up after it.
*/
const createTag = fnUntraced(function* (settings, tip, commit, projected) {
	const tags = yield* Tags;
	const open = describeOpenRoadblocks(tip.release);
	if (isSome(open)) return yield* new PromoteError({ message: `The release ${tip.id} is roadblocked, by ${open.value}, so it can't be promoted. Fix or dismiss them first.` });
	const version = projected.versions.projected;
	const tag = tagFor(version, settings.tagPrefix);
	if ((yield* tags.create(tag, commit, `Narazu promoted the release ${tip.id} as ${format(version)}.`).pipe(catchTag("TagTakenError", () => fail(new PromoteError({ message: `Another release took ${format(version)} first: the repository has the tag ${tag} already, on another commit. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.` }))))) === "Existing") yield* (yield* Runner).notice(alreadyTagged(commit, tag));
	return {
		version,
		tag,
		history: projected
	};
});
/** The notice for a release whose commit an earlier run tagged. */
const alreadyTagged = (commit, tag) => `${short(commit)} already has the tag ${tag}, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`;
const short = (sha) => slice(sha, 0, 7);
const report = fnUntraced(function* (result) {
	const runner = yield* Runner;
	yield* runner.output("origin", result.origin);
	yield* runner.output("release", result.release);
	yield* runner.output("version", result.version);
	yield* runner.output("tag", result.tag);
	yield* runner.output("commit", result.commit);
	return result;
});
// src/github/api-version.ts
/**
* The REST API version Narazu calls, which GitHub Enterprise Server supports
* too. `scripts/github-openapi.ts` downloads GitHub's description of this
* version, the client is generated from it, and it asks for it.
*/
const GITHUB_API_VERSION = "2022-11-28";
// src/github/client.openapi.ts
const Git_ref = StructWithRest(Struct({
	"node_id": String$1,
	"object": StructWithRest(Struct({
		"sha": String$1.annotate({ "description": "SHA for the reference" }).check(isMinCodePoints(40).annotate({ "expected": "a string with at least 40 code points" })).check(isMaxCodePoints(40).annotate({ "expected": "a string with at most 40 code points" })),
		"type": String$1,
		"url": String$1.annotate({ "format": "uri" })
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]),
	"ref": String$1,
	"url": String$1.annotate({ "format": "uri" })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Git Reference",
	"description": "Git references within a repository",
	"identifier": "git-ref"
});
const Basic_error = StructWithRest(Struct({
	"documentation_url": optionalKey(String$1),
	"message": optionalKey(String$1),
	"status": optionalKey(String$1),
	"url": optionalKey(String$1)
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Basic Error",
	"description": "Basic Error",
	"identifier": "basic-error"
});
const Validation_error = StructWithRest(Struct({
	"documentation_url": String$1,
	"errors": optionalKey(ArraySchema(StructWithRest(Struct({
		"code": String$1,
		"field": optionalKey(String$1),
		"index": optionalKey(Int),
		"message": optionalKey(String$1),
		"resource": optionalKey(String$1),
		"value": optionalKey(Union([
			Union([String$1, Null]),
			Union([Int, Null]),
			Union([ArraySchema(String$1), Null])
		], { mode: "oneOf" }))
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]))),
	"message": String$1
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Validation Error",
	"description": "Validation Error",
	"identifier": "validation-error"
});
const Verification = StructWithRest(Struct({
	"payload": Union([String$1, Null]),
	"reason": String$1,
	"signature": Union([String$1, Null]),
	"verified": Boolean,
	"verified_at": Union([String$1, Null])
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Verification",
	"identifier": "verification"
});
const Git_tag = StructWithRest(Struct({
	"message": String$1.annotate({ "description": "Message describing the purpose of the tag" }),
	"node_id": String$1,
	"object": StructWithRest(Struct({
		"sha": String$1,
		"type": String$1,
		"url": String$1.annotate({ "format": "uri" })
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]),
	"sha": String$1,
	"tag": String$1.annotate({ "description": "Name of the tag" }),
	"tagger": StructWithRest(Struct({
		"date": String$1,
		"email": String$1,
		"name": String$1
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]),
	"url": String$1.annotate({
		"description": "URL for the tag",
		"format": "uri"
	}),
	"verification": optionalKey(Verification)
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Git Tag",
	"description": "Metadata for a Git tag",
	"identifier": "git-tag"
});
Struct({
	"owner": String$1,
	"repo": String$1,
	"ref": String$1
});
const GitGetRef200 = Git_ref;
const GitGetRef404 = Basic_error;
const GitGetRef409 = Basic_error;
Struct({
	"owner": String$1,
	"repo": String$1
});
StructWithRest(Struct({
	"ref": String$1.annotate({ "description": "The name of the fully qualified reference (ie: `refs/heads/master`). If it doesn't start with 'refs' and have at least two slashes, it will be rejected." }),
	"sha": String$1.annotate({ "description": "The SHA1 value for this reference." })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]);
const GitCreateRef201 = Git_ref;
const GitCreateRef409 = Basic_error;
const GitCreateRef422 = Validation_error;
Struct({
	"owner": String$1,
	"repo": String$1
});
StructWithRest(Struct({
	"message": String$1.annotate({ "description": "The tag message." }),
	"object": String$1.annotate({ "description": "The SHA of the git object this is tagging." }),
	"tag": String$1.annotate({ "description": "The tag's name. This is typically a version (e.g., \"v0.0.1\")." }),
	"tagger": optionalKey(StructWithRest(Struct({
		"date": optionalKey(String$1.annotate({
			"description": "When this object was tagged. This is a timestamp in [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) format: `YYYY-MM-DDTHH:MM:SSZ`.",
			"format": "date-time"
		})),
		"email": String$1.annotate({ "description": "The email of the author of the tag" }),
		"name": String$1.annotate({ "description": "The name of the author of the tag" })
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({ "description": "An object with information about the individual creating the tag." })),
	"type": Literals([
		"commit",
		"tree",
		"blob"
	]).annotate({ "description": "The type of the object we're tagging. Normally this is a `commit` but it can also be a `tree` or a `blob`." })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]);
const GitCreateTag201 = Git_tag;
const GitCreateTag409 = Basic_error;
const GitCreateTag422 = Validation_error;
Struct({
	"owner": String$1,
	"repo": String$1,
	"tag_sha": String$1
});
const GitGetTag200 = Git_tag;
const GitGetTag404 = Basic_error;
const GitGetTag409 = Basic_error;
const make = (httpClient, options = {}) => {
	const unexpectedStatus = (response) => flatMap(orElseSucceed(response.json, () => "Unexpected status code"), (description) => fail(new HttpClientError({ reason: new StatusCodeError({
		request: response.request,
		response,
		description: typeof description === "string" ? description : JSON.stringify(description)
	}) })));
	const withResponse = (config) => (f) => {
		const withOptionalResponse = config?.includeResponse ? (response) => map$2(f(response), (a) => [a, response]) : (response) => f(response);
		return options?.transformClient ? (request) => flatMap(flatMap(options.transformClient(httpClient), (client) => client.execute(request)), withOptionalResponse) : (request) => flatMap(httpClient.execute(request), withOptionalResponse);
	};
	const __encodePathParam = (name, value, style, explode) => {
		const encode = (value) => {
			if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") throw new TypeError("Path parameters must be scalars or arrays of scalars");
			return encodeURIComponent(String(value)).replace(/[!'()*]/g, (char) => "%" + char.charCodeAt(0).toString(16).toUpperCase());
		};
		const values = Array.isArray(value) ? value.map(encode) : [encode(value)];
		if (values.length === 0) throw new TypeError("Path parameter arrays must be non-empty");
		switch (style) {
			case "simple": {
				const result = values.join(",");
				if (result === "") throw new TypeError("Path parameters must be non-empty");
				return result;
			}
			case "label": return "." + values.join(explode ? "." : ",");
			case "matrix": {
				const prefix = ";" + encode(name);
				return explode ? values.map((value) => prefix + (value === "" ? "" : "=" + value)).join("") : prefix + "=" + values.join(",");
			}
		}
	};
	const __makePathRequest = (method, parameters, getPath) => suspend(() => {
		const fail$1 = (description, cause) => fail(new HttpClientError({ reason: new InvalidUrlError({
			request: method(""),
			cause,
			description
		}) }));
		if (parameters.some((value) => typeof value === "string" && (value === "" || /^(?:\.|%2e){1,2}$/i.test(value)))) return fail$1("Path parameters must be non-empty and cannot be dot segments");
		let path;
		try {
			path = getPath();
		} catch (cause) {
			return fail$1("Failed to encode path parameter", cause);
		}
		if (path.split("/").some((segment) => /^(?:\.|%2e){1,2}$/i.test(segment))) return fail$1("Request paths cannot contain dot segments");
		return succeed(method(path));
	});
	const decodeSuccess = (schema) => (response) => schemaBodyJson(schema)(response);
	const decodeError = (tag, schema) => (response) => flatMap(schemaBodyJson(schema)(response), (cause) => fail(GitHubClientError(tag, cause, response)));
	return {
		httpClient,
		"gitGetRef": (owner, repo, ref, options) => __makePathRequest(get, [
			owner,
			repo,
			ref
		], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/ref/" + __encodePathParam("ref", ref, "simple", false)).pipe(flatMap((request) => request.pipe(withResponse(options?.config)(matchStatus({
			"2xx": decodeSuccess(GitGetRef200),
			"404": decodeError("GitGetRef404", GitGetRef404),
			"409": decodeError("GitGetRef409", GitGetRef409),
			orElse: unexpectedStatus
		}))))),
		"gitCreateRef": (owner, repo, options) => __makePathRequest(post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/refs").pipe(flatMap((request) => request.pipe(bodyJsonUnsafe(options.payload), withResponse(options.config)(matchStatus({
			"2xx": decodeSuccess(GitCreateRef201),
			"409": decodeError("GitCreateRef409", GitCreateRef409),
			"422": decodeError("GitCreateRef422", GitCreateRef422),
			orElse: unexpectedStatus
		}))))),
		"gitCreateTag": (owner, repo, options) => __makePathRequest(post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/tags").pipe(flatMap((request) => request.pipe(bodyJsonUnsafe(options.payload), withResponse(options.config)(matchStatus({
			"2xx": decodeSuccess(GitCreateTag201),
			"409": decodeError("GitCreateTag409", GitCreateTag409),
			"422": decodeError("GitCreateTag422", GitCreateTag422),
			orElse: unexpectedStatus
		}))))),
		"gitGetTag": (owner, repo, tagSha, options) => __makePathRequest(get, [
			owner,
			repo,
			tagSha
		], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/tags/" + __encodePathParam("tag_sha", tagSha, "simple", false)).pipe(flatMap((request) => request.pipe(withResponse(options?.config)(matchStatus({
			"2xx": decodeSuccess(GitGetTag200),
			"404": decodeError("GitGetTag404", GitGetTag404),
			"409": decodeError("GitGetTag409", GitGetTag409),
			orElse: unexpectedStatus
		})))))
	};
};
var GitHubClientErrorImpl = class extends Error {};
const GitHubClientError = (tag, cause, response) => new GitHubClientErrorImpl({
	_tag: tag,
	cause,
	response,
	request: response.request
});
// src/github/client.ts
/**
* GitHub's REST API, with one method per operation Narazu calls. The client
* is generated from GitHub's description by `pnpm generate`.
*/
var GitHubClient = class GitHubClient extends Service()("narazu/github/GitHubClient") {
	/**
	* Sends the requests with the `HttpClient` in context, to the API of the
	* GitHub the workflow runs on (`GITHUB_API_URL`), with the `token` input.
	*/
	static layerWithoutHttp = effect(GitHubClient, gen(function* () {
		const token = make$1(yield* input("token"));
		const apiUrl = yield* String$2("GITHUB_API_URL").pipe(withDefault("https://api.github.com"));
		const client = mapRequest(yield* HttpClient, (request) => request.pipe(prependUrl(apiUrl), bearerToken(token), setHeaders({
			accept: "application/vnd.github+json",
			"x-github-api-version": GITHUB_API_VERSION,
			"user-agent": "narazu"
		})));
		return make(client);
	}));
	static layer = GitHubClient.layerWithoutHttp.pipe(provide$1(layer$1));
};
// src/github/tags.ts
/**
* The repository's tags, through GitHub's API: a tag object, then the
* `refs/tags/` reference to it. GitHub takes the tagger from the `token`
* input, so the tag shows who made it: github-actions[bot] for the
* workflow's own token, or a GitHub App's bot for the App's.
*/
/** GitHub refused the reference because there's one of that name already. */
const alreadyExists = (error) => error._tag === "GitCreateRef422" && error.cause.message === "Reference already exists";
const githubTags = effect(Tags, gen(function* () {
	const client = yield* GitHubClient;
	const repository = yield* String$2("GITHUB_REPOSITORY");
	const [owner, name = ""] = split(repository, "/");
	/** The commit the tag of that name is on: through its tag object, for an annotated one. */
	const taggedCommit = (tag) => gen(function* () {
		const { object } = yield* client.gitGetRef(owner, name, `tags/${tag}`, void 0);
		if (object.type !== "tag") return object.sha;
		return (yield* client.gitGetTag(owner, name, object.sha, void 0)).object.sha;
	}).pipe(mapError((error) => new TagError({
		tag,
		reason: new ExistingTagUnreadable({ reason: githubFailure(error) })
	})));
	return Tags.of({ create: (tag, commit, message) => gen(function* () {
		const object = yield* client.gitCreateTag(owner, name, { payload: {
			tag,
			message,
			object: commit,
			type: "commit"
		} }).pipe(mapError((error) => new TagError({
			tag,
			reason: githubFailure(error)
		})));
		if (yield* client.gitCreateRef(owner, name, { payload: {
			ref: `refs/tags/${tag}`,
			sha: object.sha
		} }).pipe(as(true), catchIf(alreadyExists, () => succeed(false)), mapError((error) => new TagError({
			tag,
			reason: githubFailure(error)
		})))) return "Created";
		if ((yield* taggedCommit(tag)) !== commit) return yield* new TagTakenError({ tag });
		return "Existing";
	}) });
}));
// src/entries/promote.ts
process.setSourceMapsEnabled(true);
const live = mergeAll(Git.layer, Runner.layer, Backends.layer, githubTags.pipe(provide$1(GitHubClient.layer))).pipe(provideMerge(layer));
promote.pipe(reportFailure, provide(live), runMain({ disableErrorReporting: true }));
export {};

//# sourceMappingURL=promote.mjs.map