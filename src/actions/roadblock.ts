import { Config, DateTime, Effect, Match, Option, Schema, String } from "effect";
import { Backends } from "../backends.ts";
import { ledgerConfiguration } from "../configuration.ts";
import {
  type Clearing,
  latestDeployment,
  stageOf,
  type UnpromotedRelease,
} from "../core/release.ts";
import {
  dismissRoadblock,
  type DismissalRefusal,
  describeOpenRoadblocks,
  parseIssues,
  raiseRoadblock,
} from "../core/roadblock.ts";
import { Ledger, requireTip } from "../ledger.ts";
import { requireOrigin } from "../origin.ts";
import { input, Runner, runLinks, workflowRun } from "../runner.ts";

/** The roadblock can't be raised or dismissed, because of the inputs, the configuration or the tip. */
/** Both `reason` and `dismiss` are set. */
export class BothReasonAndDismiss extends Schema.TaggedError<BothReasonAndDismiss>()(
  "BothReasonAndDismiss",
  {},
) {
  override get message() {
    return "Both `reason` and `dismiss` are set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one.";
  }
}

/** Neither `reason` nor `dismiss` is set. */
export class NeitherReasonNorDismiss extends Schema.TaggedError<NeitherReasonNorDismiss>()(
  "NeitherReasonNorDismiss",
  {},
) {
  override get message() {
    return "Neither `reason` nor `dismiss` is set. Set `reason` to raise a roadblock, or `dismiss` to dismiss one.";
  }
}

/** `note` is set when raising a roadblock. */
export class NoteWhenRaising extends Schema.TaggedError<NoteWhenRaising>()("NoteWhenRaising", {}) {
  override get message() {
    return "`note` is for dismissing a roadblock. Leave it out when raising one.";
  }
}

/** `issues` is set when dismissing a roadblock. */
export class IssuesWhenDismissing extends Schema.TaggedError<IssuesWhenDismissing>()(
  "IssuesWhenDismissing",
  {},
) {
  override get message() {
    return "`issues` is for raising a roadblock. Leave it out when dismissing one.";
  }
}

/** `dismiss` isn't a roadblock's number. */
export class NotARoadblockNumber extends Schema.TaggedError<NotARoadblockNumber>()(
  "NotARoadblockNumber",
  { dismiss: Schema.String },
) {
  override get message() {
    return `\`dismiss\` is \`${this.dismiss}\`, which isn't a roadblock's number. Roadblocks are numbered from 1.`;
  }
}

/** The release's open roadblocks, as `describeOpenRoadblocks` lists them, if it has any. */
const OpenRoadblocks = Schema.Option(Schema.String);

const openList = (open: Option.Option<string>) =>
  Option.match(open, {
    onSome: (list) => `The open ones are ${list}.`,
    onNone: () => "None of its roadblocks are open.",
  });

/** The release has no roadblock with that number. */
export class NoSuchRoadblock extends Schema.TaggedError<NoSuchRoadblock>()("NoSuchRoadblock", {
  number: Schema.Int,
  /** How many roadblocks the release has. */
  count: Schema.Int,
  open: OpenRoadblocks,
}) {
  override get message() {
    return `The release has no roadblock ${this.number}: it has ${this.count}. ${openList(this.open)}`;
  }
}

/** The roadblock is already resolved or dismissed. */
export class RoadblockAlreadyCleared extends Schema.TaggedError<RoadblockAlreadyCleared>()(
  "RoadblockAlreadyCleared",
  {
    number: Schema.Int,
    /** How it was cleared, such as `dismissed`. */
    clearing: Schema.String,
    open: OpenRoadblocks,
  },
) {
  override get message() {
    return `Roadblock ${this.number} is already ${this.clearing}. ${openList(this.open)}`;
  }
}

export class RoadblockError extends Schema.TaggedError<RoadblockError>()("RoadblockError", {
  reason: Schema.Union([
    BothReasonAndDismiss,
    NeitherReasonNorDismiss,
    NoteWhenRaising,
    IssuesWhenDismissing,
    NotARoadblockNumber,
    NoSuchRoadblock,
    RoadblockAlreadyCleared,
  ]),
}) {
  override get message() {
    return this.reason.message;
  }
}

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
    return yield* new RoadblockError({ reason: new BothReasonAndDismiss() });
  }
  if (Option.isSome(reason)) {
    if (Option.isSome(note)) {
      return yield* new RoadblockError({ reason: new NoteWhenRaising() });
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
      return yield* new RoadblockError({ reason: new IssuesWhenDismissing() });
    }
    const number = Schema.decodeOption(RoadblockNumber)(dismiss.value);
    if (Option.isNone(number)) {
      return yield* new RoadblockError({
        reason: new NotARoadblockNumber({ dismiss: dismiss.value }),
      });
    }
    const change: Change = { _tag: "Dismiss", number: number.value, note };
    return change;
  }
  return yield* new RoadblockError({ reason: new NeitherReasonNorDismiss() });
});

/**
 * `narazu/action/roadblock`: raises a roadblock on an origin's tip, or
 * dismisses one by its number.
 */
export const roadblock = Effect.gen(function* () {
  const runner = yield* Runner;
  const run = yield* workflowRun;

  const settings = yield* ledgerConfiguration;
  const change = yield* requestedChange;
  const origin = yield* requireOrigin(settings, run.reference, run.pullRequestHead);

  const backends = yield* Backends;
  return yield* Effect.gen(function* () {
    const ledger = yield* Ledger;
    const links = yield* runLinks;
    const now = yield* DateTime.now;

    const tip = yield* requireTip(origin, "roadblock");
    const { id, release: before } = tip;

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
            (refusal) => new RoadblockError({ reason: refusalReason(before, number, refusal) }),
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
      Option.match(describeOpenRoadblocks(release), {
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

const clearingDescription = (clearing: Clearing): string =>
  clearing._tag === "Resolved"
    ? `resolved, by the deployment of ${String.slice(clearing.commit, 0, 7)}`
    : "dismissed";

const refusalReason = (
  release: UnpromotedRelease,
  number: number,
  refusal: DismissalRefusal,
): NoSuchRoadblock | RoadblockAlreadyCleared => {
  const open = describeOpenRoadblocks(release);
  return refusal._tag === "NoSuchRoadblock"
    ? new NoSuchRoadblock({ number, count: refusal.count, open })
    : new RoadblockAlreadyCleared({
        number,
        clearing: clearingDescription(refusal.clearing),
        open,
      });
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
