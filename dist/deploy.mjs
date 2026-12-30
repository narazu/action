import { $ as TaggedError, A as ArraySchema, Ba as flatMap, Cr as provide, E as layer, Et as format, Hn as as, Ii as append, Ka as isNone, Kr as withSpan, Qa as some, Qi as headNonEmpty, Ri as contains, Si as provideMerge, T as runMain, Ua as getOrElse, Ui as filter, Vn as andThen, X as String, Xa as match, Xi as getSomes, Ya as map$1, Yi as get, Za as none, ar as fnUntraced, b as tagFor, bi as mergeAll, d as reportFailure, ea as isReadonlyArrayNonEmpty, fr as gen, gr as map$2, i as requireOrigin, l as Runner, la as union, m as workflowRun, o as ledgerConfiguration, oa as some$1, oi as slice, p as runLinks, qa as isSome, ra as map, rn as now, si as split, ta as join, ti as match$1, u as input, w as valueTags, wn as runCollect, za as firstSomeOf, zi as dedupe } from "./origin.mjs";
import { a as stageOf, i as openRoadblocks, l as IssueTracker, n as isCleared, o as Ledger, r as latestDeployment, t as Backends } from "./backends.mjs";
import { a as tagRevision, i as Git, r as projectVersion } from "./projection.mjs";
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Number.js
/**
* Exposes the global number constructor.
*
* **When to use**
*
* Use to access native JavaScript numeric coercion from the Effect module
* namespace.
*
* **Gotchas**
*
* This follows native `Number` coercion rules, including empty strings
* becoming `0` and invalid numeric strings becoming `NaN`.
*
* @see {@link parse} for parsing strings into an `Option`
*
* **Example** (Coercing values to numbers)
*
* ```ts import.meta.vitest
* import { Number as N } from "effect"
*
* N.Number("42") // => 42
* N.Number("3.14") // => 3.14
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Number = globalThis.Number;
/**
* Parses a `number` from a `string` safely using the `Number()` function.
* The following special string values are supported: "NaN", "Infinity", "-Infinity".
*
* **When to use**
*
* Use to parse numeric text without throwing on invalid input.
*
* **Example** (Parsing numbers from strings)
*
* ```ts import.meta.vitest
* import { Number, Option } from "effect"
*
* Number.parse("42") // => Option.some(42)
* Number.parse("3.14") // => Option.some(3.14)
* Number.parse("NaN") // => Option.some(NaN)
* Number.parse("Infinity") // => Option.some(Infinity)
* Number.parse("-Infinity") // => Option.some(-Infinity)
* Number.parse("not a number") // => Option.none()
* ```
*
* @see {@link Number} for native constructor coercion
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const parse = (s) => {
	if (s === "NaN") return some(NaN);
	if (s === "Infinity") return some(1e400);
	if (s === "-Infinity") return some(-1e400);
	if (s.trim() === "") return none();
	const n = Number(s);
	return Number.isNaN(n) ? none() : some(n);
};
// src/core/deploy.ts
/**
* Whether a deployment that ships these issues fixes the roadblock: it has no
* linked issues, or the deployment ships one of them.
*/
function fixes(roadblock, shipped) {
	return !isReadonlyArrayNonEmpty(roadblock.issues) || some$1(roadblock.issues, (issue) => contains(shipped, issue));
}
/**
* Records a deployment on the origin's tip, or opens a release with it if
* there's no tip. It takes the deployed commit's versions, adds the issues it
* ships, and resolves the roadblocks it fixes.
*/
function recordDeployment(tip, record) {
	return match(tip, {
		onNone: () => ({
			release: {
				origin: record.origin,
				versions: record.versions,
				deployments: [record.deployment],
				roadblocks: [],
				issues: dedupe(record.shipped)
			},
			resolved: []
		}),
		onSome: (release) => {
			const resolution = {
				_tag: "Resolved",
				at: record.deployment.at,
				commit: record.deployment.commit
			};
			const resolves = (roadblock) => !isCleared(roadblock) && fixes(roadblock, record.shipped);
			return {
				release: {
					...release,
					versions: record.versions,
					deployments: append(release.deployments, record.deployment),
					roadblocks: map(release.roadblocks, (roadblock) => resolves(roadblock) ? {
						...roadblock,
						cleared: some(resolution)
					} : roadblock),
					issues: union(release.issues, record.shipped)
				},
				resolved: filter(release.roadblocks, resolves)
			};
		}
	});
}
// src/pull-requests.ts
/** A squash merge's subject, which GitHub ends with the pull request's number: `Add the ledger (#5)`. */
const SQUASH_SUBJECT = /\(#(\d+)\)$/;
/** A merge commit's subject, as GitHub writes it: `Merge pull request #5 from narazu/nar-2`. */
const MERGE_SUBJECT = /^Merge pull request #(\d+) from /;
/**
* The number of the pull request a commit merged, read from the subject that
* GitHub writes for a squash merge or a merge commit. None for any other
* commit, such as one of a rebase merge, which names no pull request.
*/
function pullRequestNumber(message) {
	const subject = headNonEmpty(split(message, "\n"));
	return firstSomeOf([match$1(subject, SQUASH_SUBJECT), match$1(subject, MERGE_SUBJECT)]).pipe(flatMap((match) => get(match, 1)), flatMap(parse));
}
// src/actions/deploy.ts
/** The deployment can't be recorded, because of how the workflow or the configuration is set up. */
var DeployError = class extends TaggedError()("DeployError", {
	environment: String,
	/** The environments the configuration declares. */
	declared: ArraySchema(String)
}) {
	get message() {
		const declared = isReadonlyArrayNonEmpty(this.declared) ? `The environments are ${quoted(this.declared)}.` : "There are none: declare them under `environments`.";
		return `The environment \`${this.environment}\` isn't declared in the configuration. ${declared}`;
	}
};
/** The `environment` input: where the workflow deployed. */
const environmentName = input("environment");
const quoted = (names) => join(map(names, (name) => `\`${name}\``), ", ");
/**
* `narazu/action/deploy`: records that the workflow deployed the checked-out
* commit to an environment. It opens the origin's tip, or updates it, and
* resolves the roadblocks the deployment fixes.
*/
const deploy = gen(function* () {
	const runner = yield* Runner;
	const git = yield* Git;
	const run = yield* workflowRun;
	const settings = yield* ledgerConfiguration;
	const environment = yield* environmentName;
	if (!contains(settings.environments, environment)) return yield* new DeployError({
		environment,
		declared: settings.environments
	});
	const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
	yield* git.requireFullHistory;
	const head = yield* git.head;
	const projection = yield* projectVersion(settings, head);
	const backends = yield* Backends;
	return yield* valueTags(projection, {
		Promoted: (promoted) => andThen(runner.notice(`This commit is already promoted, as ${format(promoted.version)}, so there's no release to record the deployment on.`), report({
			version: format(promoted.version),
			tag: promoted.tag,
			bump: "none",
			baseVersion: none(),
			origin,
			promoted: true,
			release: none(),
			opened: false,
			roadblocked: false,
			resolved: 0
		})),
		Projected: (projected) => recordOnTip({
			settings,
			environment,
			origin,
			head,
			projection: projected
		}).pipe(provide(backends.layerFor(settings)))
	});
}).pipe(withSpan("deploy"));
/**
* Records the deployment of a commit with a projected version: on the
* origin's tip, or on a new release if there's none.
*/
const recordOnTip = fnUntraced(function* ({ settings, environment, origin, head, projection }) {
	const runner = yield* Runner;
	const git = yield* Git;
	const ledger = yield* Ledger;
	const issueTracker = yield* IssueTracker;
	const links = yield* runLinks;
	const tip = yield* ledger.tip(origin);
	const commits = yield* runCollect(git.commits(yield* rangeStart(tip, projection.since), head));
	const pullRequests = dedupe(map(getSomes(map(commits, (commit) => pullRequestNumber(commit.message))), (number) => `${links.repository}/pull/${number}`));
	const shipped = yield* issueTracker.shipped({
		commits,
		pullRequests
	});
	const deployment = {
		environment,
		commit: head,
		at: yield* now,
		run: links.run
	};
	const { release, resolved } = recordDeployment(map$1(tip, (current) => current.release), {
		origin,
		deployment,
		versions: projection.versions,
		shipped
	});
	const id = yield* match(tip, {
		onNone: () => map$2(ledger.open(release), (opened) => opened.id),
		onSome: (current) => as(ledger.update({
			id: current.id,
			release
		}), current.id)
	});
	yield* runner.info(isSome(tip) ? `Recorded the deployment of ${slice(head, 0, 7)} to ${environment} on the release ${id}.` : `Opened the release ${id} with the deployment of ${slice(head, 0, 7)} to ${environment}.`);
	yield* runner.info(isReadonlyArrayNonEmpty(shipped) ? `It ships ${join(shipped, ", ")}.` : "It ships no issues.");
	for (const roadblock of resolved) yield* runner.info(match(roadblock.reason, {
		onSome: (reason) => `Resolved the roadblock: ${reason}`,
		onNone: () => "Resolved the roadblock raised in the ledger, which has no reason."
	}));
	const waiting = filter(openRoadblocks(release), (roadblock) => isReadonlyArrayNonEmpty(roadblock.issues));
	if (isNone(settings.issueTracker) && isReadonlyArrayNonEmpty(waiting)) yield* runner.notice("The roadblocks linked to issues stay open: the configuration names no issue tracker (`issues`), so Narazu can't tell which issues a deployment ships. Dismiss them, or set `issues` to one of the `backends`.");
	return yield* report({
		version: format(projection.versions.projected),
		tag: tagFor(projection.versions.projected, settings.tagPrefix),
		bump: projection.bump,
		baseVersion: some(format(projection.versions.base)),
		origin,
		promoted: false,
		release: some(id),
		opened: isNone(tip),
		roadblocked: stageOf(release)._tag === "Roadblocked",
		resolved: resolved.length
	});
});
/**
* Where the commits the deployment brings in start: after the tip's latest
* deployment, or after the nearest promoted tag for a new release. If history
* was rewritten, and the repository no longer has the tip's commit, they
* start after the tag too, so every issue the release ships is found again.
*/
const rangeStart = fnUntraced(function* (tip, since) {
	const afterTag = map$1(since, tagRevision);
	if (isNone(tip)) return afterTag;
	const deployed = latestDeployment(tip.value.release).commit;
	if (yield* (yield* Git).hasCommit(deployed)) return some(deployed);
	yield* (yield* Runner).notice(`The repository doesn't have ${slice(deployed, 0, 7)}, the commit the release was last deployed with, so history may have been rewritten. Narazu looks for the issues the release ships in all of its commits.`);
	return afterTag;
});
const report = fnUntraced(function* (result) {
	const runner = yield* Runner;
	const orEmpty = (value) => getOrElse(value, () => "");
	yield* runner.output("version", result.version);
	yield* runner.output("tag", result.tag);
	yield* runner.output("bump", result.bump);
	yield* runner.output("base-version", orEmpty(result.baseVersion));
	yield* runner.output("origin", result.origin);
	yield* runner.output("promoted", globalThis.String(result.promoted));
	yield* runner.output("release", orEmpty(result.release));
	yield* runner.output("opened", globalThis.String(result.opened));
	yield* runner.output("roadblocked", globalThis.String(result.roadblocked));
	yield* runner.output("resolved", globalThis.String(result.resolved));
	return result;
});
// src/entries/deploy.ts
process.setSourceMapsEnabled(true);
const live = mergeAll(Git.layer, Runner.layer, Backends.layer).pipe(provideMerge(layer));
deploy.pipe(reportFailure, provide(live), runMain({ disableErrorReporting: true }));
export {};

//# sourceMappingURL=deploy.mjs.map