import { $n as gen, C as valueTags, E as option, Ea as isSome, K as String, Kn as fnUntraced, Qn as fromResult, T as layer, Ta as isNone, V as NumberFromString, Wr as slice, Y as TaggedError, ai as provideMerge, ct as isGreaterThanOrEqualTo, d as reportFailure, f as runLinks, i as requireOrigin, ir as mapError, jr as withSpan, ka as match, l as Runner, lt as isInt, o as ledgerConfiguration, p as workflowRun, qt as now, ri as mergeAll, rr as map, tt as decodeOption, u as input, ur as provide, vr as succeed, w as runMain } from "./origin.mjs";
import { a as stageOf, o as Ledger, r as latestDeployment, s as requireTip, t as Backends } from "./backends.mjs";
import { i as raiseRoadblock, n as dismissRoadblock, r as parseIssues, t as describeOpenRoadblocks } from "./roadblock2.mjs";
// src/actions/roadblock.ts
/** The roadblock can't be raised or dismissed, because of the inputs, the configuration or the tip. */
var RoadblockError = class extends TaggedError()("RoadblockError", { message: String }) {};
/** The `reason` input: raises a roadblock with it. */
const reasonInput = option(input("reason"));
/** The `issues` input: the issues a fix has to reference, for a roadblock being raised. */
const issuesInput = option(input("issues"));
/** The `dismiss` input: the number of the roadblock to dismiss. */
const dismissInput = option(input("dismiss"));
/** The `note` input: why the roadblock is dismissed. */
const noteInput = option(input("note"));
/** A roadblock's number, as the `dismiss` input gives it: a whole number from 1. */
const RoadblockNumber = NumberFromString.check(isInt(), isGreaterThanOrEqualTo(1));
/** What the inputs ask for: raising or dismissing a roadblock. Fails unless they ask for exactly one. */
const requestedChange = gen(function* () {
	const reason = yield* reasonInput;
	const issues = yield* issuesInput;
	const dismiss = yield* dismissInput;
	const note = yield* noteInput;
	if (isSome(reason) && isSome(dismiss)) return yield* new RoadblockError({ message: "Both `reason` and `dismiss` are set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one." });
	if (isSome(reason)) {
		if (isSome(note)) return yield* new RoadblockError({ message: "`note` is for dismissing a roadblock. Leave it out when raising one." });
		return {
			_tag: "Raise",
			reason: reason.value,
			issues: match(issues, {
				onNone: () => [],
				onSome: parseIssues
			})
		};
	}
	if (isSome(dismiss)) {
		if (isSome(issues)) return yield* new RoadblockError({ message: "`issues` is for raising a roadblock. Leave it out when dismissing one." });
		const number = decodeOption(RoadblockNumber)(dismiss.value);
		if (isNone(number)) return yield* new RoadblockError({ message: `\`dismiss\` is \`${dismiss.value}\`, which isn't a roadblock's number. Roadblocks are numbered from 1.` });
		return {
			_tag: "Dismiss",
			number: number.value,
			note
		};
	}
	return yield* new RoadblockError({ message: "Neither `reason` nor `dismiss` is set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one." });
});
/**
* `narazu/action/roadblock`: raises a roadblock on an origin's tip, or
* dismisses one by its number.
*/
const roadblock = gen(function* () {
	const runner = yield* Runner;
	const run = yield* workflowRun;
	const settings = yield* ledgerConfiguration;
	const change = yield* requestedChange;
	const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
	const backends = yield* Backends;
	return yield* gen(function* () {
		const ledger = yield* Ledger;
		const links = yield* runLinks;
		const now$1 = yield* now;
		const { id, release: before } = yield* requireTip(origin, "roadblock");
		const { release, number, done } = yield* valueTags(change, {
			Raise: ({ reason, issues }) => {
				const raised = raiseRoadblock(before, {
					reason,
					issues,
					at: now$1,
					run: links.run
				});
				return succeed({
					...raised,
					done: `Raised roadblock ${raised.number} on the release ${id}: ${reason}`
				});
			},
			Dismiss: ({ number, note }) => fromResult(dismissRoadblock(before, number, {
				at: now$1,
				note,
				run: links.run
			})).pipe(mapError((refusal) => new RoadblockError({ message: refusalMessage(before, number, refusal) })), map((dismissed) => ({
				release: dismissed,
				number,
				done: `Dismissed roadblock ${number} on the release ${id}.`
			})))
		});
		yield* ledger.update({
			id,
			release
		});
		yield* runner.info(done);
		yield* runner.info(match(describeOpenRoadblocks(release), {
			onSome: (list) => `The release is roadblocked, by ${list}.`,
			onNone: () => `The release isn't roadblocked any more: it's back in ${latestDeployment(release).environment}.`
		}));
		const stage = stageOf(release);
		return yield* report({
			origin,
			release: id,
			roadblock: number,
			roadblocked: stage._tag === "Roadblocked",
			stage: stage._tag === "Roadblocked" ? "roadblocked" : stage.environment
		});
	}).pipe(provide(backends.layerFor(settings)));
}).pipe(withSpan("roadblock"));
const clearingDescription = (clearing) => clearing._tag === "Resolved" ? `resolved, by the deployment of ${slice(clearing.commit, 0, 7)}` : "dismissed";
const refusalMessage = (release, number, refusal) => {
	const openList = match(describeOpenRoadblocks(release), {
		onSome: (list) => `The open ones are ${list}.`,
		onNone: () => "None of its roadblocks are open."
	});
	return refusal._tag === "NoSuchRoadblock" ? `The release has no roadblock ${number}: it has ${refusal.count}. ${openList}` : `Roadblock ${number} is already ${clearingDescription(refusal.clearing)}. ${openList}`;
};
const report = fnUntraced(function* (result) {
	const runner = yield* Runner;
	yield* runner.output("origin", result.origin);
	yield* runner.output("release", result.release);
	yield* runner.output("roadblock", globalThis.String(result.roadblock));
	yield* runner.output("roadblocked", globalThis.String(result.roadblocked));
	yield* runner.output("stage", result.stage);
	return result;
});
// src/entries/roadblock.ts
process.setSourceMapsEnabled(true);
const live = mergeAll(Runner.layer, Backends.layer).pipe(provideMerge(layer));
roadblock.pipe(reportFailure, provide(live), runMain({ disableErrorReporting: true }));
export {};

//# sourceMappingURL=roadblock.mjs.map