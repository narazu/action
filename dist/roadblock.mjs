import { $i as succeed, B as NumberFromString, C as runMain, Ca as liftPredicate, Ci as filterMap, Da as some, Ea as none, Fi as lastNonEmpty, G as String, Gn as fnUntraced, Hr as slice, Ii as map, J as TaggedError, Ji as failVoid, Kt as now, Lr as isNonEmpty, Mi as initNonEmpty, Ni as isReadonlyArrayNonEmpty, Oi as get, Pi as join, Qn as gen, S as valueTags, Sa as isSome, Si as filter, T as option, Ta as match, Ur as split, Wr as toUpperCase, Zn as fromResult, a as actionConfiguration, c as Runner, cr as provide, ct as isInt, d as runLinks, et as decodeOption, f as workflowRun, gi as append, gr as succeed$1, i as requireOrigin, kr as withSpan, l as input, nr as map$1, qi as fail, ri as provideMerge, rr as mapError, st as isGreaterThanOrEqualTo, ti as mergeAll, u as reportFailure, w as layer, wa as map$2, xa as isNone, yi as dedupe } from "./origin.mjs";
import { a as stageOf, o as Ledger, r as latestDeployment, t as Backends } from "./backends.mjs";
// src/core/roadblock.ts
/** The release's roadblocks that aren't cleared, with their numbers. */
const numberedOpenRoadblocks = (release) => filterMap(release.roadblocks, (roadblock, index) => isNone(roadblock.cleared) ? succeed({
	number: index + 1,
	roadblock
}) : failVoid);
/** Raises a roadblock on the release, as the last of its roadblocks. */
function raiseRoadblock(release, raising) {
	const roadblock = {
		reason: some(raising.reason),
		issues: raising.issues,
		raised: raising.at,
		run: some(raising.run),
		cleared: none()
	};
	return {
		release: {
			...release,
			roadblocks: append(release.roadblocks, roadblock)
		},
		number: release.roadblocks.length + 1
	};
}
/**
* Dismisses the roadblock with that number. Refuses a number the release has
* no roadblock for, and a roadblock that's already cleared.
*/
function dismissRoadblock(release, number, dismissal) {
	const index = number - 1;
	return match(get(release.roadblocks, index), {
		onNone: () => fail({
			_tag: "NoSuchRoadblock",
			count: release.roadblocks.length
		}),
		onSome: (roadblock) => match(roadblock.cleared, {
			onSome: (clearing) => fail({
				_tag: "AlreadyCleared",
				clearing
			}),
			onNone: () => {
				const cleared = {
					_tag: "Dismissed",
					at: dismissal.at,
					note: dismissal.note,
					run: some(dismissal.run)
				};
				return succeed({
					...release,
					roadblocks: map(release.roadblocks, (each, eachIndex) => eachIndex === index ? {
						...roadblock,
						cleared: some(cleared)
					} : each)
				});
			}
		})
	});
}
/**
* The issue IDs in an `issues` input: separated by commas, whitespace or new
* lines, uppercased, without duplicates, in the order given.
*/
const parseIssues = (input) => dedupe(map(filter(split(input, /[\s,]/), isNonEmpty), toUpperCase));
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
	const settings = yield* actionConfiguration;
	if (isNone(settings.ledger)) return yield* new RoadblockError({ message: "The configuration names no ledger, so there's no release to roadblock. Set `ledger` to one of the `backends`." });
	const change = yield* requestedChange;
	const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);
	const backends = yield* Backends;
	return yield* gen(function* () {
		const ledger = yield* Ledger;
		const links = yield* runLinks;
		const now$1 = yield* now;
		const tip = yield* ledger.tip(origin);
		if (isNone(tip)) return yield* new RoadblockError({ message: `The origin \`${origin}\` has no unpromoted release, so there's nothing to roadblock.` });
		const { id, release: before } = tip.value;
		const { release, number, done } = yield* valueTags(change, {
			Raise: ({ reason, issues }) => {
				const raised = raiseRoadblock(before, {
					reason,
					issues,
					at: now$1,
					run: links.run
				});
				return succeed$1({
					...raised,
					done: `Raised roadblock ${raised.number} on the release ${id}: ${reason}`
				});
			},
			Dismiss: ({ number, note }) => fromResult(dismissRoadblock(before, number, {
				at: now$1,
				note,
				run: links.run
			})).pipe(mapError((refusal) => new RoadblockError({ message: refusalMessage(before, number, refusal) })), map$1((dismissed) => ({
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
		yield* runner.info(match(openRoadblockList(release), {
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
/** The open roadblocks, as "roadblock 1 (reason) and roadblock 3 (reason)". None if there are none. */
const openRoadblockList = (release) => map$2(liftPredicate(numberedOpenRoadblocks(release), isReadonlyArrayNonEmpty), (open) => {
	const described = map(open, ({ number, roadblock }) => match(roadblock.reason, {
		onSome: (reason) => `roadblock ${number} (${reason})`,
		onNone: () => `roadblock ${number} (raised in the ledger, with no reason)`
	}));
	const others = initNonEmpty(described);
	const last = lastNonEmpty(described);
	return isReadonlyArrayNonEmpty(others) ? `${join(others, ", ")} and ${last}` : last;
});
const clearingDescription = (clearing) => clearing._tag === "Resolved" ? `resolved, by the deployment of ${slice(clearing.commit, 0, 7)}` : "dismissed";
const refusalMessage = (release, number, refusal) => {
	const openList = match(openRoadblockList(release), {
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