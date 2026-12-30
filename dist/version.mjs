import { E as layer, Er as provide, Et as format, Ii as mergeAll, O as option, Qr as withSpan, Ri as provideMerge, So as some, T as runMain, Ta as take, _o as isSome, a as actionConfiguration, b as tagFor, cr as fnUntraced, d as reportFailure, go as isNone, hr as gen, l as Runner, m as workflowRun, mr as fromResult, n as matchOrigin, po as getOrElse, r as originByName, t as branchOf, u as input, vi as padEnd, w as valueTags, xi as slice, xo as none, yo as map } from "./origin.mjs";
import { i as Git, r as projectVersion } from "./projection.mjs";
// src/actions/version.ts
/** How many commits the log lists, newest first. A long history has too many to read. */
const LISTED_COMMITS = 100;
/** The `origin` input: the origin to report, if it's given. */
const originName = option(input("origin"));
/**
* `narazu/action/version`: prints the projected version of the checked-out
* commit. It writes nothing.
*/
const version = gen(function* () {
	const git = yield* Git;
	const run = yield* workflowRun;
	const settings = yield* actionConfiguration;
	const origin = yield* resolveOrigin(settings, run.reference, run.pullRequestHead);
	yield* git.requireFullHistory;
	const projection = yield* projectVersion(settings, yield* git.head);
	return yield* valueTags(projection, {
		Promoted: (promoted) => report({
			version: format(promoted.version),
			tag: promoted.tag,
			bump: "none",
			baseVersion: none(),
			origin,
			promoted: true
		}),
		Projected: (projected) => reportProjected(settings.tagPrefix, origin, projected)
	});
}).pipe(withSpan("version"));
/** Reports the projected version, with the commits that make its bump. */
const reportProjected = fnUntraced(function* (tagPrefix, origin, { versions, bump, contributions, since }) {
	const runner = yield* Runner;
	yield* runner.info(`${contributions.length} commit(s) since ${getOrElse(since, () => "the start of history")}:`);
	for (const contribution of take(contributions, LISTED_COMMITS)) yield* runner.info(`  ${slice(contribution.sha, 0, 7)} ${padEnd(contribution.bump, 5)} (${contribution.reason})`);
	if (contributions.length > LISTED_COMMITS) yield* runner.info(`  and ${contributions.length - LISTED_COMMITS} more`);
	return yield* report({
		version: format(versions.projected),
		tag: tagFor(versions.projected, tagPrefix),
		bump,
		baseVersion: some(format(versions.base)),
		origin,
		promoted: false
	});
});
/** The origin, from the `origin` input or the branch. The version doesn't depend on it. */
const resolveOrigin = fnUntraced(function* (configuration, reference, pullRequestHead) {
	const runner = yield* Runner;
	const named = yield* originName;
	if (isSome(named)) {
		const origin = yield* fromResult(originByName(configuration.origins, named.value));
		return some(origin.name);
	}
	const branch = branchOf(reference, pullRequestHead);
	if (isNone(branch)) {
		yield* runner.notice("This run isn't on a branch, so it has no origin. The projected version doesn't depend on it.");
		return none();
	}
	const origin = yield* fromResult(matchOrigin(configuration.origins, branch.value));
	if (isNone(origin)) yield* runner.notice(`The branch \`${branch.value}\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.`);
	return map(origin, (match) => match.name);
});
const report = fnUntraced(function* (result) {
	const runner = yield* Runner;
	const orEmpty = (value) => getOrElse(value, () => "");
	yield* runner.output("version", result.version);
	yield* runner.output("tag", result.tag);
	yield* runner.output("bump", result.bump);
	yield* runner.output("base-version", orEmpty(result.baseVersion));
	yield* runner.output("origin", orEmpty(result.origin));
	yield* runner.output("promoted", globalThis.String(result.promoted));
	yield* runner.info(result.promoted ? `This commit is already promoted, as ${result.version}.` : `Projected version: ${result.version} (${result.bump} on ${orEmpty(result.baseVersion)}).`);
	return result;
});
// src/entries/version.ts
process.setSourceMapsEnabled(true);
const live = mergeAll(Git.layer, Runner.layer).pipe(provideMerge(layer));
version.pipe(reportFailure, provide(live), runMain({ disableErrorReporting: true }));
export {};

//# sourceMappingURL=version.mjs.map