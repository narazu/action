import { $ as TaggedError, Cr as provide, E as layer, G as NumberFromString, K as Option, Ka as isNone, Kr as withSpan, Mr as succeed, O as option, R as Int, Si as provideMerge, T as runMain, X as String, Xa as match, _r as mapError, ar as fnUntraced, bi as mergeAll, d as reportFailure, dr as fromResult, fr as gen, gr as map, ht as isInt, i as requireOrigin, l as Runner, m as workflowRun, mt as isGreaterThanOrEqualTo, nt as Union, o as ledgerConfiguration, oi as slice, ot as decodeOption, p as runLinks, qa as isSome, rn as now, u as input, w as valueTags } from "./origin.mjs";
import { a as stageOf, c as requireTip, o as Ledger, r as latestDeployment, t as Backends } from "./backends.mjs";
import { i as raiseRoadblock, n as dismissRoadblock, r as parseIssues, t as describeOpenRoadblocks } from "./roadblock2.mjs";
// src/actions/roadblock.ts
/** The roadblock can't be raised or dismissed, because of the inputs, the configuration or the tip. */
/** Both `reason` and `dismiss` are set. */
var BothReasonAndDismiss = class extends TaggedError()("BothReasonAndDismiss", {}) {
	get message() {
		return "Both `reason` and `dismiss` are set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one.";
	}
};
/** Neither `reason` nor `dismiss` is set. */
var NeitherReasonNorDismiss = class extends TaggedError()("NeitherReasonNorDismiss", {}) {
	get message() {
		return "Neither `reason` nor `dismiss` is set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one.";
	}
};
/** `note` is set when raising a roadblock. */
var NoteWhenRaising = class extends TaggedError()("NoteWhenRaising", {}) {
	get message() {
		return "`note` is for dismissing a roadblock. Leave it out when raising one.";
	}
};
/** `issues` is set when dismissing a roadblock. */
var IssuesWhenDismissing = class extends TaggedError()("IssuesWhenDismissing", {}) {
	get message() {
		return "`issues` is for raising a roadblock. Leave it out when dismissing one.";
	}
};
/** `dismiss` isn't a roadblock's number. */
var NotARoadblockNumber = class extends TaggedError()("NotARoadblockNumber", { dismiss: String }) {
	get message() {
		return `\`dismiss\` is \`${this.dismiss}\`, which isn't a roadblock's number. Roadblocks are numbered from 1.`;
	}
};
/** The release's open roadblocks, as `describeOpenRoadblocks` lists them, if it has any. */
const OpenRoadblocks = Option(String);
const openList = (open) => match(open, {
	onSome: (list) => `The open ones are ${list}.`,
	onNone: () => "None of its roadblocks are open."
});
/** The release has no roadblock with that number. */
var NoSuchRoadblock = class extends TaggedError()("NoSuchRoadblock", {
	number: Int,
	/** How many roadblocks the release has. */
	count: Int,
	open: OpenRoadblocks
}) {
	get message() {
		return `The release has no roadblock ${this.number}: it has ${this.count}. ${openList(this.open)}`;
	}
};
/** The roadblock is already resolved or dismissed. */
var RoadblockAlreadyCleared = class extends TaggedError()("RoadblockAlreadyCleared", {
	number: Int,
	/** How it was cleared, such as `dismissed`. */
	clearing: String,
	open: OpenRoadblocks
}) {
	get message() {
		return `Roadblock ${this.number} is already ${this.clearing}. ${openList(this.open)}`;
	}
};
var RoadblockError = class extends TaggedError()("RoadblockError", { reason: Union([
	BothReasonAndDismiss,
	NeitherReasonNorDismiss,
	NoteWhenRaising,
	IssuesWhenDismissing,
	NotARoadblockNumber,
	NoSuchRoadblock,
	RoadblockAlreadyCleared
]) }) {
	get message() {
		return this.reason.message;
	}
};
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
	if (isSome(reason) && isSome(dismiss)) return yield* new RoadblockError({ reason: new BothReasonAndDismiss() });
	if (isSome(reason)) {
		if (isSome(note)) return yield* new RoadblockError({ reason: new NoteWhenRaising() });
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
		if (isSome(issues)) return yield* new RoadblockError({ reason: new IssuesWhenDismissing() });
		const number = decodeOption(RoadblockNumber)(dismiss.value);
		if (isNone(number)) return yield* new RoadblockError({ reason: new NotARoadblockNumber({ dismiss: dismiss.value }) });
		return {
			_tag: "Dismiss",
			number: number.value,
			note
		};
	}
	return yield* new RoadblockError({ reason: new NeitherReasonNorDismiss() });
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
			})).pipe(mapError((refusal) => new RoadblockError({ reason: refusalReason(before, number, refusal) })), map((dismissed) => ({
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
const refusalReason = (release, number, refusal) => {
	const open = describeOpenRoadblocks(release);
	return refusal._tag === "NoSuchRoadblock" ? new NoSuchRoadblock({
		number,
		count: refusal.count,
		open
	}) : new RoadblockAlreadyCleared({
		number,
		clearing: clearingDescription(refusal.clearing),
		open
	});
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