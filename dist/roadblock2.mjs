import { $i as initNonEmpty, Ca as succeed, Ii as append, Ja as liftPredicate, Ka as isNone, Qa as some, Ui as filter, Wi as filterMap, Xa as match, Ya as map, Yi as get, Za as none, _a as failVoid, ci as toUpperCase, ea as isReadonlyArrayNonEmpty, ei as isNonEmpty, ga as fail, na as lastNonEmpty, ra as map$1, si as split, ta as join, zi as dedupe } from "./origin.mjs";
// src/core/roadblock.ts
/** The release's roadblocks that aren't cleared, with their numbers. */
const numberedOpenRoadblocks = (release) => filterMap(release.roadblocks, (roadblock, index) => isNone(roadblock.cleared) ? succeed({
	number: index + 1,
	roadblock
}) : failVoid);
/** The open roadblocks, as "roadblock 1 (reason) and roadblock 3 (reason)". None if there are none. */
const describeOpenRoadblocks = (release) => map(liftPredicate(numberedOpenRoadblocks(release), isReadonlyArrayNonEmpty), (open) => {
	const described = map$1(open, ({ number, roadblock }) => match(roadblock.reason, {
		onSome: (reason) => `roadblock ${number} (${reason})`,
		onNone: () => `roadblock ${number} (raised in the ledger, with no reason)`
	}));
	const others = initNonEmpty(described);
	const last = lastNonEmpty(described);
	return isReadonlyArrayNonEmpty(others) ? `${join(others, ", ")} and ${last}` : last;
});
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
					roadblocks: map$1(release.roadblocks, (each, eachIndex) => eachIndex === index ? {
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
const parseIssues = (input) => dedupe(map$1(filter(split(input, /[\s,]/), isNonEmpty), toUpperCase));
export { raiseRoadblock as i, dismissRoadblock as n, parseIssues as r, describeOpenRoadblocks as t };

//# sourceMappingURL=roadblock2.mjs.map