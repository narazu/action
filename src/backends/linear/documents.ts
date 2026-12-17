/**
 * The documents the Linear backend keeps on a release: Narazu's state while
 * it's unpromoted, and its snapshot once it's promoted.
 *
 * Each is Markdown, for people, around one fenced YAML block, for Narazu.
 * Linear's editor rewrites most Markdown, but keeps a fenced block, and the
 * warning and collapsible section around it, as they're written.
 */
import { Array, Effect, Option, Result, Schema, SchemaTransformation, String } from "effect";
import type { Clearing, Roadblock, Snapshot, UnpromotedRelease } from "../../core/release.ts";
import { describeIssue, YamlDocument } from "../../yaml.ts";

export const STATE_TITLE = "Narazu";
export const SNAPSHOT_TITLE = "Narazu snapshot";

const Time = Schema.DateTimeUtcFromString;
const Version = Schema.SemVerFromString;

const Deployment = Schema.Struct({
  environment: Schema.String,
  commit: Schema.String,
  at: Time,
  run: Schema.String,
});

/*
 * The YAML's keys are kebab-case, like the configuration file's. Each struct
 * decodes its values under those keys, and renames them afterwards, so a
 * problem names the key as the YAML has it, such as `projected-version`.
 * (`Schema.encodeKeys` renames first, so problems would name `projectedVersion`.)
 */

/** A roadblock as written in YAML: cleared by `resolved` or `dismissed`, or neither. */
const RoadblockFields = Schema.Struct({
  reason: Schema.OptionFromOptionalKey(Schema.String),
  issues: Schema.Array(Schema.String).pipe(Schema.withDecodingDefaultKey(Effect.succeed([]))),
  "raised-at": Time,
  resolved: Schema.optionalKey(Schema.Struct({ at: Time, commit: Schema.String })),
  dismissed: Schema.optionalKey(
    Schema.Struct({ at: Time, note: Schema.OptionFromOptionalKey(Schema.String) }),
  ),
}).check(
  Schema.makeFilter((roadblock) =>
    roadblock.resolved !== undefined && roadblock.dismissed !== undefined
      ? "is both resolved and dismissed"
      : true,
  ),
);

const ClearingType = Schema.Union([
  Schema.TaggedStruct("Resolved", { at: Schema.DateTimeUtc, commit: Schema.String }),
  Schema.TaggedStruct("Dismissed", { at: Schema.DateTimeUtc, note: Schema.Option(Schema.String) }),
]);

// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
const RoadblockType = Schema.Struct({
  reason: Schema.Option(Schema.String),
  issues: Schema.Array(Schema.String),
  raisedAt: Schema.DateTimeUtc,
  cleared: Schema.Option(ClearingType),
});

const Roadblock = RoadblockFields.pipe(
  Schema.decodeTo(
    RoadblockType,
    SchemaTransformation.transform({
      decode: ({ resolved, dismissed, "raised-at": raisedAt, ...roadblock }): Roadblock => {
        const clearing: Option.Option<Clearing> =
          resolved !== undefined
            ? Option.some({ _tag: "Resolved", ...resolved })
            : Option.map(Option.fromUndefinedOr(dismissed), (dismissal) => ({
                _tag: "Dismissed",
                ...dismissal,
              }));
        return { ...roadblock, raisedAt, cleared: clearing };
      },
      encode: ({ cleared, raisedAt, ...rest }) => {
        const roadblock = { ...rest, "raised-at": raisedAt };
        return Option.match(cleared, {
          onNone: () => roadblock,
          onSome: (clearing) =>
            clearing._tag === "Resolved"
              ? { ...roadblock, resolved: { at: clearing.at, commit: clearing.commit } }
              : { ...roadblock, dismissed: { at: clearing.at, note: clearing.note } },
        });
      },
    }),
  ),
);

const RoadblockList = Schema.Array(Roadblock);
const Roadblocks = RoadblockList.pipe(Schema.withDecodingDefaultKey(Effect.succeed([])));

const Deployments = Schema.NonEmptyArray(Deployment);

/** An unpromoted release's state, as the `Narazu` document's YAML. */
const State = Schema.Struct({
  origin: Schema.String,
  "projected-version": Version,
  "base-version": Version,
  deployments: Deployments,
  roadblocks: Roadblocks,
}).pipe(
  Schema.decodeTo(
    Schema.Struct({
      origin: Schema.String,
      projectedVersion: Schema.toType(Version),
      baseVersion: Schema.toType(Version),
      deployments: Schema.toType(Deployments),
      roadblocks: Schema.toType(RoadblockList),
    }).pipe(
      Schema.encodeKeys({ projectedVersion: "projected-version", baseVersion: "base-version" }),
    ),
  ),
);

const Commits = Schema.Array(
  Schema.Struct({
    sha: Schema.String,
    message: Schema.String,
    author: Schema.String,
    bump: Schema.Literals(["major", "minor", "patch", "none"]),
  }),
);
const Promotion = Schema.Struct({
  at: Time,
  commit: Schema.String,
  tag: Schema.String,
  run: Schema.String,
});

/** A promoted release's snapshot, as the `Narazu snapshot` document's YAML. */
const SnapshotYaml = Schema.Struct({
  origin: Schema.String,
  id: Schema.String,
  "final-version": Version,
  "base-version": Version,
  commits: Commits,
  deployments: Deployments,
  roadblocks: Roadblocks,
  promotion: Promotion,
}).pipe(
  Schema.decodeTo(
    Schema.Struct({
      origin: Schema.String,
      id: Schema.String,
      finalVersion: Schema.toType(Version),
      baseVersion: Schema.toType(Version),
      commits: Schema.toType(Commits),
      deployments: Schema.toType(Deployments),
      roadblocks: Schema.toType(RoadblockList),
      promotion: Schema.toType(Promotion),
    }).pipe(Schema.encodeKeys({ finalVersion: "final-version", baseVersion: "base-version" })),
  ),
);

const StateFromYaml = YamlDocument.pipe(Schema.decodeTo(State));
const SnapshotFromYaml = YamlDocument.pipe(Schema.decodeTo(SnapshotYaml));

/**
 * A fence longer than any run of backticks in the text, so that a commit
 * message or a reason with a fence of its own can't close the block early.
 */
const fenceFor = (text: string): string => {
  const runs = Option.getOrElse(String.match(text, /`+/g), () => []);
  const longest = Array.reduce(runs, 0, (longestSoFar, run) => Math.max(longestSoFar, run.length));
  return String.repeat("`", Math.max(3, longest + 1));
};

const markdown = (warning: string, section: string, yaml: string): string => {
  const fence = fenceFor(yaml);
  return `> [!WARNING]\n> ${warning}\n\n>>> ${section}\n\n${fence}yaml\n${yaml}${fence}\n\n>>>`;
};

/** The text of the first fenced YAML block, if there's one. */
export function yamlBlock(content: string): Option.Option<string> {
  return Option.flatMap(
    Option.fromNullishOr(/^(`{3,})yaml\n([\s\S]*?)^\1$/m.exec(content)),
    (match) => Array.get(match, 2),
  );
}

const encodeState = Schema.encodeResult(StateFromYaml);
const encodeSnapshot = Schema.encodeResult(SnapshotFromYaml);

/** The `Narazu` document for an unpromoted release. */
export function stateDocument(release: UnpromotedRelease, roadblockedStage: string): string {
  return markdown(
    `Narazu keeps this release's state below, and reads it on every run. Don't edit it. To raise or dismiss a roadblock, use the \`narazu/action/roadblock\` action, or move the release to the ${roadblockedStage} stage, or out of it.`,
    "Narazu's state",
    Result.getOrThrow(encodeState(release)),
  );
}

/** The `Narazu snapshot` document for a promoted release. */
export function snapshotDocument(snapshot: Snapshot): string {
  return markdown(
    "Narazu froze this release's record below when it was promoted, and sends it to every publisher. Don't edit it.",
    "Narazu's snapshot",
    Result.getOrThrow(encodeSnapshot(snapshot)),
  );
}

const readYamlBlock = <A>(
  content: string | null,
  decode: (yaml: string) => Result.Result<A, Schema.SchemaError>,
): Result.Result<A, string> =>
  content === null
    ? Result.fail("it's empty")
    : Option.match(yamlBlock(content), {
        onNone: () => Result.fail("it has no fenced YAML block"),
        onSome: (yaml) => Result.mapError(decode(yaml), (error) => describeIssue(error.issue)),
      });

const decodeState = Schema.decodeResult(StateFromYaml);
const decodeSnapshot = Schema.decodeResult(SnapshotFromYaml);

/** Reads a `Narazu` document, null if it's empty. Fails with what's wrong with it. */
export function readState(content: string | null): Result.Result<UnpromotedRelease, string> {
  return readYamlBlock(content, decodeState);
}

/** Reads a `Narazu snapshot` document, null if it's empty. Fails with what's wrong with it. */
export function readSnapshot(content: string | null): Result.Result<Snapshot, string> {
  return readYamlBlock(content, decodeSnapshot);
}
