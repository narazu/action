import { Array, Config, DateTime, Effect, Match, Option, Schema, String } from "effect";
import { Backends } from "../backends.ts";
import { actionConfiguration } from "../configuration.ts";
import {
  type Clearing,
  latestDeployment,
  stageOf,
  type UnpromotedRelease,
} from "../core/release.ts";
import {
  dismissRoadblock,
  type DismissalRefusal,
  numberedOpenRoadblocks,
  parseIssues,
  raiseRoadblock,
} from "../core/roadblock.ts";
import { Ledger } from "../ledger.ts";
import { requireOrigin } from "../origin.ts";
import { input, Runner, runLinks, workflowRun } from "../runner.ts";

/** The roadblock can't be raised or dismissed, because of the inputs, the configuration or the tip. */
export class RoadblockError extends Schema.TaggedError<RoadblockError>()("RoadblockError", {
  message: Schema.String,
}) {}

export interface RoadblockResult {
  readonly origin: string;
  /** The ledger's ID for the release. */
  readonly release: string;
  /** The number of the roadblock raised or dismissed. */
  readonly roadblock: number;
  /** Whether the release is roadblocked after the change. */
  readonly roadblocked: boolean;
  /** "roadblocked", or the environment the release is back in. */
  readonly stage: string;
}

/** The `reason` input: raises a roadblock with it. */
const reasonInput = Config.option(input("reason"));
/** The `issues` input: the issues a fix has to reference, for a roadblock being raised. */
const issuesInput = Config.option(input("issues"));
/** The `dismiss` input: the number of the roadblock to dismiss. */
const dismissInput = Config.option(input("dismiss"));
/** The `note` input: why the roadblock is dismissed. */
const noteInput = Config.option(input("note"));

/** A roadblock's number, as the `dismiss` input gives it: a whole number from 1. */
const RoadblockNumber = Schema.NumberFromString.check(
  Schema.isInt(),
  Schema.isGreaterThanOrEqualTo(1),
);

type Change =
  | { readonly _tag: "Raise"; readonly reason: string; readonly issues: ReadonlyArray<string> }
  | { readonly _tag: "Dismiss"; readonly number: number; readonly note: Option.Option<string> };

/** What the inputs ask for: raising or dismissing a roadblock. Fails unless they ask for exactly one. */
const requestedChange = Effect.gen(function* () {
  const reason = yield* reasonInput;
  const issues = yield* issuesInput;
  const dismiss = yield* dismissInput;
  const note = yield* noteInput;
  if (Option.isSome(reason) && Option.isSome(dismiss)) {
    return yield* new RoadblockError({
      message:
        "Both `reason` and `dismiss` are set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one.",
    });
  }
  if (Option.isSome(reason)) {
    if (Option.isSome(note)) {
      return yield* new RoadblockError({
        message: "`note` is for dismissing a roadblock. Leave it out when raising one.",
      });
    }
    const change: Change = {
      _tag: "Raise",
      reason: reason.value,
      issues: Option.match(issues, { onNone: () => [], onSome: parseIssues }),
    };
    return change;
  }
  if (Option.isSome(dismiss)) {
    if (Option.isSome(issues)) {
      return yield* new RoadblockError({
        message: "`issues` is for raising a roadblock. Leave it out when dismissing one.",
      });
    }
    const number = Schema.decodeOption(RoadblockNumber)(dismiss.value);
    if (Option.isNone(number)) {
      return yield* new RoadblockError({
        message: `\`dismiss\` is \`${dismiss.value}\`, which isn't a roadblock's number. Roadblocks are numbered from 1.`,
      });
    }
    const change: Change = { _tag: "Dismiss", number: number.value, note };
    return change;
  }
  return yield* new RoadblockError({
    message:
      "Neither `reason` nor `dismiss` is set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one.",
  });
});

/**
 * `narazu/action/roadblock`: raises a roadblock on an origin's tip, or
 * dismisses one by its number.
 */
export const roadblock = Effect.gen(function* () {
  const runner = yield* Runner;
  const run = yield* workflowRun;

  const settings = yield* actionConfiguration;
  if (Option.isNone(settings.ledger)) {
    return yield* new RoadblockError({
      message:
        "The configuration names no ledger, so there's no release to roadblock. Set `ledger` to one of the `backends`.",
    });
  }
  const change = yield* requestedChange;
  const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);

  const backends = yield* Backends;
  return yield* Effect.gen(function* () {
    const ledger = yield* Ledger;
    const links = yield* runLinks;
    const now = yield* DateTime.now;

    const tip = yield* ledger.tip(origin);
    if (Option.isNone(tip)) {
      return yield* new RoadblockError({
        message: `The origin \`${origin}\` has no unpromoted release, so there's nothing to roadblock.`,
      });
    }
    const { id, release: before } = tip.value;

    const { release, number, done } = yield* Match.valueTags(change, {
      Raise: ({ reason, issues }) => {
        const raised = raiseRoadblock(before, { reason, issues, at: now, run: links.run });
        return Effect.succeed({
          ...raised,
          done: `Raised roadblock ${raised.number} on the release ${id}: ${reason}`,
        });
      },
      Dismiss: ({ number, note }) =>
        Effect.fromResult(dismissRoadblock(before, number, { at: now, note, run: links.run })).pipe(
          Effect.mapError(
            (refusal) => new RoadblockError({ message: refusalMessage(before, number, refusal) }),
          ),
          Effect.map((dismissed) => ({
            release: dismissed,
            number,
            done: `Dismissed roadblock ${number} on the release ${id}.`,
          })),
        ),
    });
    yield* ledger.update({ id, release });

    yield* runner.info(done);
    yield* runner.info(
      Option.match(openRoadblockList(release), {
        onSome: (list) => `The release is roadblocked, by ${list}.`,
        onNone: () =>
          `The release isn't roadblocked any more: it's back in ${latestDeployment(release).environment}.`,
      }),
    );

    const stage = stageOf(release);
    return yield* report({
      origin,
      release: id,
      roadblock: number,
      roadblocked: stage._tag === "Roadblocked",
      stage: stage._tag === "Roadblocked" ? "roadblocked" : stage.environment,
    });
  }).pipe(Effect.provide(backends.layerFor(settings)));
}).pipe(Effect.withSpan("roadblock"));

/** The open roadblocks, as "roadblock 1 (reason) and roadblock 3 (reason)". None if there are none. */
const openRoadblockList = (release: UnpromotedRelease): Option.Option<string> =>
  Option.map(
    Option.liftPredicate(numberedOpenRoadblocks(release), Array.isReadonlyArrayNonEmpty),
    (open) => {
      const described = Array.map(open, ({ number, roadblock }) =>
        Option.match(roadblock.reason, {
          onSome: (reason) => `roadblock ${number} (${reason})`,
          onNone: () => `roadblock ${number} (raised in the ledger, with no reason)`,
        }),
      );
      const others = Array.initNonEmpty(described);
      const last = Array.lastNonEmpty(described);
      return Array.isReadonlyArrayNonEmpty(others)
        ? `${Array.join(others, ", ")} and ${last}`
        : last;
    },
  );

const clearingDescription = (clearing: Clearing): string =>
  clearing._tag === "Resolved"
    ? `resolved, by the deployment of ${String.slice(clearing.commit, 0, 7)}`
    : "dismissed";

const refusalMessage = (
  release: UnpromotedRelease,
  number: number,
  refusal: DismissalRefusal,
): string => {
  const openList = Option.match(openRoadblockList(release), {
    onSome: (list) => `The open ones are ${list}.`,
    onNone: () => "None of its roadblocks are open.",
  });
  return refusal._tag === "NoSuchRoadblock"
    ? `The release has no roadblock ${number}: it has ${refusal.count}. ${openList}`
    : `Roadblock ${number} is already ${clearingDescription(refusal.clearing)}. ${openList}`;
};

const report = Effect.fnUntraced(function* (result: RoadblockResult) {
  const runner = yield* Runner;
  yield* runner.output("origin", result.origin);
  yield* runner.output("release", result.release);
  yield* runner.output("roadblock", globalThis.String(result.roadblock));
  yield* runner.output("roadblocked", globalThis.String(result.roadblocked));
  yield* runner.output("stage", result.stage);
  return result;
});
