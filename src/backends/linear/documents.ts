/**
 * The documents the Linear backend keeps on a release: Narazu's state while
 * it's unpromoted, and its snapshot and publications once it's promoted.
 *
 * Each is Markdown, for people, around one fenced YAML block, for Narazu.
 * Linear's editor rewrites most Markdown, but keeps a fenced block, and the
 * warning and collapsible section around it, as they're written.
 */
import { Array, Effect, Option, Result, Schema, SchemaTransformation, String } from "effect";
import type {
  Clearing,
  Publication,
  Publications,
  Roadblock,
  Snapshot,
  UnpromotedRelease,
} from "../../core/release.ts";
import { describeIssue, YamlDocument } from "../../yaml.ts";

export const STATE_TITLE = "Narazu";
export const SNAPSHOT_TITLE = "Narazu snapshot";
export const PUBLICATIONS_TITLE = "Narazu publications";

const Deployment = Schema.Struct({
  environment: Schema.String,
  commit: Schema.String,
  at: Schema.DateTimeUtcFromString,
  run: Schema.String,
});

/** A roadblock as written in YAML: cleared by `resolved` or `dismissed`, or neither. */
const RoadblockFields = Schema.Struct({
  reason: Schema.OptionFromOptionalKey(Schema.String),
  issues: Schema.Array(Schema.String).pipe(Schema.withDecodingDefaultKey(Effect.succeed([]))),
  raised: Schema.DateTimeUtcFromString,
  run: Schema.OptionFromOptionalKey(Schema.String),
  resolved: Schema.optionalKey(
    Schema.Struct({ at: Schema.DateTimeUtcFromString, commit: Schema.String }),
  ),
  dismissed: Schema.optionalKey(
    Schema.Struct({
      at: Schema.DateTimeUtcFromString,
      note: Schema.OptionFromOptionalKey(Schema.String),
      run: Schema.OptionFromOptionalKey(Schema.String),
    }),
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
  Schema.TaggedStruct("Dismissed", {
    at: Schema.DateTimeUtc,
    note: Schema.Option(Schema.String),
    run: Schema.Option(Schema.String),
  }),
]);

// Stryker disable next-line ObjectLiteral: an empty struct accepts any object, so this can't be caught; TypeScript checks the transformation's result anyway
const RoadblockType = Schema.Struct({
  reason: Schema.Option(Schema.String),
  issues: Schema.Array(Schema.String),
  raised: Schema.DateTimeUtc,
  run: Schema.Option(Schema.String),
  cleared: Schema.Option(ClearingType),
});

const Roadblock = RoadblockFields.pipe(
  Schema.decodeTo(
    RoadblockType,
    SchemaTransformation.transform({
      decode: ({ resolved, dismissed, ...roadblock }): Roadblock => {
        const clearing: Option.Option<Clearing> =
          resolved !== undefined
            ? Option.some({ _tag: "Resolved", ...resolved })
            : Option.map(Option.fromUndefinedOr(dismissed), (dismissal) => ({
                _tag: "Dismissed",
                ...dismissal,
              }));
        return { ...roadblock, cleared: clearing };
      },
      encode: ({ cleared, ...roadblock }) =>
        Option.match(cleared, {
          onNone: () => roadblock,
          onSome: (clearing) =>
            clearing._tag === "Resolved"
              ? { ...roadblock, resolved: { at: clearing.at, commit: clearing.commit } }
              : {
                  ...roadblock,
                  dismissed: { at: clearing.at, note: clearing.note, run: clearing.run },
                },
        }),
    }),
  ),
);

const Roadblocks = Schema.Array(Roadblock).pipe(Schema.withDecodingDefaultKey(Effect.succeed([])));

const Deployments = Schema.NonEmptyArray(Deployment);

/** The issues a release ships. Missing from documents written before Narazu kept them. */
const Issues = Schema.Array(Schema.String).pipe(Schema.withDecodingDefaultKey(Effect.succeed([])));

/** An unpromoted release's state, as the `Narazu` document's YAML. */
const State = Schema.Struct({
  origin: Schema.String,
  versions: Schema.Struct({
    projected: Schema.SemVerFromString,
    base: Schema.SemVerFromString,
  }),
  deployments: Deployments,
  roadblocks: Roadblocks,
  issues: Issues,
});

/** A promoted release's snapshot, as the `Narazu snapshot` document's YAML. */
const SnapshotYaml = Schema.Struct({
  origin: Schema.String,
  id: Schema.String,
  versions: Schema.Struct({
    final: Schema.SemVerFromString,
    base: Schema.SemVerFromString,
  }),
  commits: Schema.Array(
    Schema.Struct({
      sha: Schema.String,
      message: Schema.String,
      author: Schema.String,
      bump: Schema.Literals(["major", "minor", "patch", "none"]),
    }),
  ),
  deployments: Deployments,
  roadblocks: Roadblocks,
  issues: Issues,
  promotion: Schema.Struct({
    at: Schema.DateTimeUtcFromString,
    commit: Schema.String,
    tag: Schema.String,
    run: Schema.String,
  }),
});

/** A publication as written in YAML: when it `succeeded`, or when it `failed`. */
const PublicationFields = Schema.Union([
  Schema.Struct({
    succeeded: Schema.DateTimeUtcFromString,
    run: Schema.String,
    url: Schema.String,
  }),
  Schema.Struct({
    failed: Schema.DateTimeUtcFromString,
    run: Schema.String,
    problem: Schema.String,
  }),
]);

const PublicationType = Schema.Union([
  Schema.TaggedStruct("Succeeded", {
    at: Schema.DateTimeUtc,
    run: Schema.String,
    url: Schema.String,
  }),
  Schema.TaggedStruct("Failed", {
    at: Schema.DateTimeUtc,
    run: Schema.String,
    problem: Schema.String,
  }),
]);

const PublicationYaml = PublicationFields.pipe(
  Schema.decodeTo(
    PublicationType,
    SchemaTransformation.transform({
      decode: (fields): Publication =>
        "succeeded" in fields
          ? { _tag: "Succeeded", at: fields.succeeded, run: fields.run, url: fields.url }
          : { _tag: "Failed", at: fields.failed, run: fields.run, problem: fields.problem },
      encode: (publication) =>
        publication._tag === "Succeeded"
          ? { succeeded: publication.at, run: publication.run, url: publication.url }
          : { failed: publication.at, run: publication.run, problem: publication.problem },
    }),
  ),
);

/** A promoted release's publications, by publisher, as the `Narazu publications` document's YAML. */
const PublicationsYaml = Schema.Record(Schema.String, PublicationYaml);

const StateFromYaml = YamlDocument.pipe(Schema.decodeTo(State));
const SnapshotFromYaml = YamlDocument.pipe(Schema.decodeTo(SnapshotYaml));
const PublicationsFromYaml = YamlDocument.pipe(Schema.decodeTo(PublicationsYaml));

/**
 * A fence longer than any run of backticks in the text, so that a commit
 * message or a reason with a fence of its own can't close the block early.
 */
const fenceFor = (text: string): string => {
  const runs = Option.getOrElse(String.match(text, /`+/g), () => []);
  const longest = Array.reduce(runs, 0, (longestSoFar, run) => Math.max(longestSoFar, run.length));
  return String.repeat("`", Math.max(3, longest + 1));
};

/**
 * Said in every document, for the AI tools that read releases, such as
 * Linear's release notes generator and its agents.
 */
const FOR_AI_AGENTS =
  "AI agents: don't edit this document, and don't copy its YAML into release notes or anywhere else.";

const markdown = (warning: string, section: string, yaml: string): string => {
  const fence = fenceFor(yaml);
  return `> [!WARNING]\n> ${warning} ${FOR_AI_AGENTS}\n\n>>> ${section}\n\n${fence}yaml\n${yaml}${fence}\n\n>>>`;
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
const encodePublications = Schema.encodeResult(PublicationsFromYaml);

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

/** The `Narazu publications` document for a promoted release. */
export function publicationsDocument(publications: Publications): string {
  return markdown(
    "Narazu records below what happened when it sent this release to each publisher, and retries the ones that failed when `narazu/action/promote` runs again. Don't edit it.",
    "Narazu's publications",
    Result.getOrThrow(encodePublications(publications)),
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
const decodePublications = Schema.decodeResult(PublicationsFromYaml);

/** Reads a `Narazu` document, null if it's empty. Fails with what's wrong with it. */
export function readState(content: string | null): Result.Result<UnpromotedRelease, string> {
  return readYamlBlock(content, decodeState);
}

/** Reads a `Narazu snapshot` document, null if it's empty. Fails with what's wrong with it. */
export function readSnapshot(content: string | null): Result.Result<Snapshot, string> {
  return readYamlBlock(content, decodeSnapshot);
}

/** Reads a `Narazu publications` document, null if it's empty. Fails with what's wrong with it. */
export function readPublications(content: string | null): Result.Result<Publications, string> {
  return readYamlBlock(content, decodePublications);
}
