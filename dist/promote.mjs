import { $n as gen, C as valueTags, Ea as isSome, In as catch_, K as String, Ki as zipWith, Kn as fnUntraced, Oa as map, T as layer, Ua as constFalse, Vi as reverse, Wr as slice, Y as TaggedError, _t as format, ai as provideMerge, d as reportFailure, f as runLinks, i as requireOrigin, jr as withSpan, l as Runner, lr as orElseSucceed, mn as runCollect, o as ledgerConfiguration, p as workflowRun, qt as now, ri as mergeAll, ur as provide, w as runMain, y as tagFor } from "./origin.mjs";
import { o as Ledger, r as latestDeployment, s as requireTip, t as Backends } from "./backends.mjs";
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
// src/actions/promote.ts
/** The release can't be promoted, because of the configuration, the tip or the repository. */
var PromoteError = class extends TaggedError()("PromoteError", { message: String }) {};
/**
* `narazu/action/promote`: promotes the origin's tip. It checks that no
* roadblock is open, fixes the final version, pushes the Git tag on the
* release's commit, and marks the release promoted in the ledger with its
* snapshot.
*
* Pushing the tag is the point of no return. If an earlier run got past it,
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
				yield* runner.notice(`${short(commit)} already has the tag ${promoted.tag}, so an earlier run promoted it as far as the tag. Narazu finishes promoting it.`);
				return {
					version: promoted.version,
					tag: promoted.tag,
					history: yield* projectBeforePromotion(settings, commit)
				};
			}),
			Projected: (projected) => pushTag(settings, tip, commit, projected)
		});
		const commits = yield* runCollect(git.commits(map(final.history.since, tagRevision), commit));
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
* Checks that no roadblock is open, then tags the release's commit with its
* projected version and pushes the tag: the point of no return. If the push
* fails, the tag is deleted again, so nothing is left behind.
*/
const pushTag = fnUntraced(function* (settings, tip, commit, projected) {
	const git = yield* Git;
	const open = describeOpenRoadblocks(tip.release);
	if (isSome(open)) return yield* new PromoteError({ message: `The release ${tip.id} is roadblocked, by ${open.value}, so it can't be promoted. Fix or dismiss them first.` });
	const version = projected.versions.projected;
	const tag = tagFor(version, settings.tagPrefix);
	yield* git.createTag(tag, commit, `Narazu promoted the release ${tip.id} as ${format(version)}.`);
	yield* git.pushTag(tag).pipe(catch_((error) => gen(function* () {
		yield* git.deleteTag(tag);
		if (yield* orElseSucceed(git.remoteHasTag(tag), constFalse)) return yield* new PromoteError({ message: `Another release took ${format(version)} first: the remote has the tag ${tag} already. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.` });
		return yield* error;
	})));
	return {
		version,
		tag,
		history: projected
	};
});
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
// src/entries/promote.ts
process.setSourceMapsEnabled(true);
const live = mergeAll(Git.layer, Runner.layer, Backends.layer).pipe(provideMerge(layer));
promote.pipe(reportFailure, provide(live), runMain({ disableErrorReporting: true }));
export {};

//# sourceMappingURL=promote.mjs.map