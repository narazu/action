import { $ as TaggedError, $a as Service, Aa as getSomes$1, Ar as result, Da as zipWith, E as layer, Et as format, Fi as mergeAll, Ii as provide$1, J as Record, Jn as catchIf, Li as provideMerge, Lr as succeed, Ni as effect, Oa as fromEntries, Pi as merge, T as runMain, Tn as runCollect, Tr as provide, Un as as, V as NonEmptyArray, X as String, Z as Struct, Zr as withSpan, _a as join, _o as map$1, aa as filter, b as tagFor, bi as slice, bo as some, co as flatMap, cr as forEach, d as reportFailure, ea as contains, f as repository, fa as getSomes, ft as fromJsonString, ga as isReadonlyArrayNonEmpty, ho as isSome, i as requireOrigin, ja as map$2, ka as get, l as Runner, m as workflowRun, mo as isNone, mr as gen, nt as Union, o as ledgerConfiguration, oo as exists, p as runLinks, rn as now, sr as fnUntraced, ut as encodeEffect, vo as match, w as valueTags, xa as reverse, ya as map, yo as none, yr as mapError, za as match$1 } from "./origin.mjs";
import { d as GitHubFailure, f as githubFailure, o as Ledger, p as GitHubClient, r as latestDeployment, s as NoTipError, t as Backends, u as Publishers } from "./backends.mjs";
import { t as describeOpenRoadblocks } from "./roadblock2.mjs";
import { a as tagRevision, i as Git, n as projectBeforePromotion, r as projectVersion, t as latestPromotedIn } from "./projection.mjs";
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
// src/core/publish.ts
/**
* The publishers a promoted release still has to be sent to, out of
* `publishers`: the ones it hasn't been sent to, and the ones whose last
* publication failed.
*/
function unpublished(publishers, publications) {
	return filter(publishers, (publisher) => !exists(get(publications, publisher), (found) => found._tag === "Succeeded"));
}
/** Where the publisher shows the release, for a publication that succeeded. */
const publishedUrl = (publication) => publication._tag === "Succeeded" ? some(publication.url) : none();
// src/tags.ts
/** There's a tag of that name already, and Narazu couldn't read it to see where it is. */
var ExistingTagUnreadable = class extends TaggedError()("ExistingTagUnreadable", { reason: GitHubFailure }) {
	get message() {
		return `There's a tag of that name already, and Narazu couldn't read it: ${this.reason.message}`;
	}
};
/** The tag couldn't be created. The reason says why. */
var TagError = class extends TaggedError()("TagError", {
	tag: String,
	reason: Union([...GitHubFailure.members, ExistingTagUnreadable])
}) {
	get message() {
		return `Narazu couldn't create the tag ${this.tag}. ${this.reason.message}`;
	}
};
/** The repository has a tag of that name already, on another commit. */
var TagTakenError = class extends TaggedError()("TagTakenError", { tag: String }) {};
/**
* The repository's tags, where the workflow runs: `narazu/action/promote`
* creates the Git tag of a promoted release through them. Its live layer is
* GitHub's API, so its errors are GitHub's.
*/
var Tags = class extends Service()("narazu/Tags") {};
// src/actions/promote.ts
/** The release can't be promoted, because of the configuration, the tip or the repository. */
/** Narazu promoted the release, but some publishers failed. */
var PublicationsFailed = class extends TaggedError()("PublicationsFailed", {
	version: String,
	/** Each failed publisher's title, and what went wrong. */
	failures: NonEmptyArray(Struct({
		publisher: String,
		problem: String
	}))
}) {
	get message() {
		const lines = map(this.failures, ({ publisher, problem }) => `- ${publisher}: ${problem}`);
		return `Narazu promoted ${this.version}, but couldn't publish it to every publisher:\n${join(lines, "\n")}\nRun \`narazu/action/promote\` again to retry them.`;
	}
};
/** The repository doesn't have the commit the release was last deployed with. */
var CommitMissing = class extends TaggedError()("CommitMissing", { commit: String }) {
	get message() {
		return `The repository doesn't have ${short(this.commit)}, the commit the release was last deployed with, so history may have been rewritten. Deploy the release again, then promote it.`;
	}
};
/** The release has open roadblocks. */
var ReleaseRoadblocked = class extends TaggedError()("ReleaseRoadblocked", {
	release: String,
	/** The open roadblocks, as `describeOpenRoadblocks` lists them. */
	roadblocks: String
}) {
	get message() {
		return `The release ${this.release} is roadblocked, by ${this.roadblocks}, so it can't be promoted. Fix or dismiss them first.`;
	}
};
/** Another release took the version first: its tag is on another commit. */
var VersionTaken = class extends TaggedError()("VersionTaken", {
	version: String,
	tag: String
}) {
	get message() {
		return `Another release took ${this.version} first: the repository has the tag ${this.tag} already, on another commit. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.`;
	}
};
var PromoteError = class extends TaggedError()("PromoteError", { reason: Union([
	PublicationsFailed,
	CommitMissing,
	ReleaseRoadblocked,
	VersionTaken
]) }) {
	get message() {
		return this.reason.message;
	}
};
/**
* `narazu/action/promote`: promotes the origin's tip, then sends it to each
* publisher. It checks that no roadblock is open, fixes the final version,
* creates the Git tag on the release's commit, marks the release promoted in
* the ledger with its snapshot, and records each publication there.
*
* Creating the tag is the point of no return. If an earlier run got past it,
* the release's commit has the tag already, and this run picks up after it.
* Once the release is marked promoted, its origin has no tip, so a run
* retries the failed publications of the origin's latest promoted release.
* The action fails while any publication has failed.
*/
const promote = gen(function* () {
	const run = yield* workflowRun;
	const git = yield* Git;
	const settings = yield* ledgerConfiguration;
	const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
	yield* git.requireFullHistory;
	const backends = yield* Backends;
	return yield* gen(function* () {
		const tip = yield* (yield* Ledger).tip(origin);
		const snapshot = yield* match(tip, {
			onSome: (found) => promoteTip(settings, found),
			onNone: () => latestToRetry(settings, origin)
		});
		const publications = yield* publish(snapshot);
		const result = yield* report({
			origin,
			release: snapshot.id,
			version: format(snapshot.versions.final),
			tag: snapshot.promotion.tag,
			commit: snapshot.promotion.commit
		}, publications);
		const failures = yield* failedPublications(publications);
		if (isReadonlyArrayNonEmpty(failures)) return yield* new PromoteError({ reason: new PublicationsFailed({
			version: result.version,
			failures
		}) });
		return result;
	}).pipe(provide(merge(backends.layerFor(settings), backends.publishersFor(settings))));
}).pipe(withSpan("promote"));
/**
* Promotes the tip, and gives the snapshot the ledger keeps: an earlier run
* that got as far as marking it promoted kept its own.
*/
const promoteTip = fnUntraced(function* (settings, tip) {
	const git = yield* Git;
	const runner = yield* Runner;
	const ledger = yield* Ledger;
	const links = yield* runLinks;
	const commit = latestDeployment(tip.release).commit;
	if (!(yield* git.hasCommit(commit))) return yield* new PromoteError({ reason: new CommitMissing({ commit }) });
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
	const snapshot = yield* ledger.markPromoted(takeSnapshot(tip, {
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
	}));
	yield* runner.info(`Promoted the release ${tip.id} as ${format(final.version)}, with the tag ${final.tag} on ${short(commit)}.`);
	return snapshot;
});
/**
* With no tip, the snapshot of the origin's latest promoted release, if it
* still has to be sent to a publisher: the latest promoted version in
* `HEAD`'s history. Fails if there's nothing to retry.
*/
const latestToRetry = fnUntraced(function* (settings, origin) {
	const git = yield* Git;
	const ledger = yield* Ledger;
	const runner = yield* Runner;
	const publishers = yield* Publishers;
	const noTip = `The origin \`${origin}\` has no unpromoted release, so there's nothing to promote`;
	const latest = yield* latestPromotedIn(settings, yield* git.head);
	const snapshot = isSome(latest) ? yield* ledger.snapshot(origin, latest.value.version) : none();
	if (isNone(snapshot)) return yield* new NoTipError({
		origin,
		purpose: "promote",
		sentLatest: none()
	});
	const version = format(snapshot.value.versions.final);
	const pending = pendingPublishers(publishers, yield* ledger.publications(snapshot.value));
	if (!isReadonlyArrayNonEmpty(pending)) return yield* new NoTipError({
		origin,
		purpose: "promote",
		sentLatest: some(version)
	});
	yield* runner.notice(`${noTip}. Narazu sends its latest promoted release, ${version}, to the publishers it hasn't reached: ${titles(pending)}.`);
	return snapshot.value;
});
/** The publishers the release still has to be sent to, out of the configured ones. */
const pendingPublishers = (publishers, publications) => {
	const names = unpublished(map(publishers, (publisher) => publisher.name), publications);
	return filter(publishers, (publisher) => contains(names, publisher.name));
};
const titles = (publishers) => join(map(publishers, (publisher) => publisher.title), ", ");
/**
* Sends the snapshot to each publisher it hasn't reached, one after another,
* and records the publications in the ledger. Gives every publication the
* release has, earlier ones included.
*/
const publish = fnUntraced(function* (snapshot) {
	const ledger = yield* Ledger;
	const runner = yield* Runner;
	const links = yield* runLinks;
	const publishers = yield* Publishers;
	const earlier = yield* ledger.publications(snapshot);
	const pending = pendingPublishers(publishers, earlier);
	if (!isReadonlyArrayNonEmpty(pending)) return earlier;
	const version = format(snapshot.versions.final);
	const sent = yield* forEach(pending, (publisher) => gen(function* () {
		const outcome = yield* result(publisher.publish(snapshot));
		const at = yield* now;
		const publication = match$1(outcome, {
			onSuccess: (url) => ({
				_tag: "Succeeded",
				at,
				run: links.run,
				url
			}),
			onFailure: (error) => ({
				_tag: "Failed",
				at,
				run: links.run,
				problem: error.message
			})
		});
		yield* publication._tag === "Succeeded" ? runner.info(`Published ${version} to ${publisher.title}: ${publication.url}`) : runner.error(`Couldn't publish ${version} to ${publisher.title}: ${publication.problem}`);
		return [publisher.name, publication];
	}));
	const publications = {
		...earlier,
		...fromEntries(sent)
	};
	yield* ledger.recordPublications(snapshot, publications);
	return publications;
});
/** Each failed publication on a line of its own, with the publisher's problem. None if none failed. */
const failedPublications = fnUntraced(function* (publications) {
	const publishers = yield* Publishers;
	return getSomes(map(publishers, (publisher) => flatMap(get(publications, publisher.name), (publication) => publication._tag === "Failed" ? some({
		publisher: publisher.title,
		problem: publication.problem
	}) : none())));
});
/**
* Checks that no roadblock is open, then creates the tag of the release's
* projected version on its commit: the point of no return. A tag of that
* name on the commit is an earlier run's, and this run picks up after it.
*/
const createTag = fnUntraced(function* (settings, tip, commit, projected) {
	const tags = yield* Tags;
	const open = describeOpenRoadblocks(tip.release);
	if (isSome(open)) return yield* new PromoteError({ reason: new ReleaseRoadblocked({
		release: tip.id,
		roadblocks: open.value
	}) });
	const version = projected.versions.projected;
	const tag = tagFor(version, settings.tagPrefix);
	if ((yield* tags.create(tag, commit, `Narazu promoted the release ${tip.id} as ${format(version)}.`).pipe(mapError((error) => error._tag === "TagTakenError" ? new PromoteError({ reason: new VersionTaken({
		version: format(version),
		tag: error.tag
	}) }) : error))) === "Existing") yield* (yield* Runner).notice(alreadyTagged(commit, tag));
	return {
		version,
		tag,
		history: projected
	};
});
/** The notice for a release whose commit an earlier run tagged. */
const alreadyTagged = (commit, tag) => `${short(commit)} already has the tag ${tag}, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`;
const short = (sha) => slice(sha, 0, 7);
/** The URLs of the publications that succeeded, by publisher, as the `publications` output. */
const PublishedUrls = fromJsonString(Record(String, String));
const report = fnUntraced(function* (result, publications) {
	const runner = yield* Runner;
	yield* runner.output("origin", result.origin);
	yield* runner.output("release", result.release);
	yield* runner.output("version", result.version);
	yield* runner.output("tag", result.tag);
	yield* runner.output("commit", result.commit);
	yield* runner.output("publications", yield* encodeEffect(PublishedUrls)(getSomes$1(map$2(publications, publishedUrl))));
	return result;
});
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
	const { owner, name } = yield* repository;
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