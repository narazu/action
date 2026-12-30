import { describe, expect, it, type Vitest } from "@effect/vitest";
import { DateTime, Effect, type Layer, Option, Result, SemVer, String } from "effect";
import type {
  Deployment,
  Publications,
  Roadblock,
  Snapshot,
  Tip,
  UnpromotedRelease,
} from "../../src/core/release.ts";
import { Ledger, type LedgerError } from "../../src/ledger.ts";

/** A commit SHA made of one repeated character. */
export const sha = (character: string): string => String.repeat(character, 40);

export const version = (text: string): SemVer.SemVer => Result.getOrThrow(SemVer.parse(text));
export const at = (iso: string): DateTime.Utc => DateTime.makeUnsafe(iso);

export const deployment = (environment: string, commit: string, time: string): Deployment => ({
  environment,
  commit,
  at: at(time),
  run: `https://github.com/narazu/example/actions/runs/${String.slice(commit, 0, 4)}`,
});

/** A release with one deployment to `staging`. */
export const release = (origin: string, projected = "1.3.0"): UnpromotedRelease => ({
  origin,
  versions: { projected: version(projected), base: version("1.2.0") },
  deployments: [deployment("staging", sha("a"), "2026-12-16T16:00:00Z")],
  roadblocks: [],
  issues: [],
});

/** Roadblocks of every kind, with text that Markdown would mangle. */
export const roadblocks: ReadonlyArray<Roadblock> = [
  {
    reason: Option.some(
      "The login page is broken: `500` on *submit*, see https://example.com/a_b?c=1&d=2 [NAR-12]",
    ),
    issues: ["NAR-12", "NAR-13"],
    raised: at("2026-12-16T16:05:00Z"),
    run: Option.some("https://github.com/narazu/example/actions/runs/11"),
    cleared: Option.some({
      _tag: "Resolved",
      at: at("2026-12-16T17:00:00Z"),
      commit: sha("b"),
    }),
  },
  {
    reason: Option.some("Waiting for legal:\nthe new terms aren't signed off."),
    issues: [],
    raised: at("2026-12-16T16:10:00Z"),
    run: Option.some("https://github.com/narazu/example/actions/runs/12"),
    cleared: Option.some({
      _tag: "Dismissed",
      at: at("2026-12-16T16:30:00Z"),
      note: Option.some("Signed off on the phone."),
      run: Option.some("https://github.com/narazu/example/actions/runs/13"),
    }),
  },
  {
    reason: Option.none(),
    issues: [],
    raised: at("2026-12-16T16:20:00Z"),
    run: Option.none(),
    cleared: Option.some({
      _tag: "Dismissed",
      at: at("2026-12-16T16:25:00Z"),
      note: Option.none(),
      run: Option.none(),
    }),
  },
  {
    reason: Option.some("Checkout is slow."),
    issues: ["NAR-14"],
    raised: at("2026-12-16T17:10:00Z"),
    run: Option.none(),
    cleared: Option.none(),
  },
];

/**
 * The issues the suite's releases ship. They're real issues in the Narazu
 * team, made only for this, since Linear refuses issues that don't exist.
 */
export const shippedIssues = ["NAR-13", "NAR-14"];

/** A release with several deployments, every kind of roadblock, and the issues it ships. */
export const fullRelease = (origin: string): UnpromotedRelease => ({
  ...release(origin),
  deployments: [
    deployment("dev", sha("a"), "2026-12-16T15:00:00Z"),
    deployment("staging", sha("a"), "2026-12-16T16:00:00Z"),
    deployment("staging", sha("b"), "2026-12-16T17:00:00Z"),
  ],
  roadblocks,
  issues: shippedIssues,
});

export const snapshotOf = (tip: Tip, final = "1.3.0"): Snapshot => ({
  origin: tip.release.origin,
  id: tip.id,
  versions: { final: version(final), base: tip.release.versions.base },
  commits: [
    {
      sha: sha("a"),
      message: "feat: add checkout\n\nWith a `cart` and *two* steps.",
      author: "Ada Lovelace",
      bump: "minor",
    },
    {
      sha: sha("b"),
      message: "fix: speed up checkout",
      author: "Ada Lovelace",
      bump: "patch",
    },
    { sha: sha("c"), message: "chore: tidy up", author: "Grace Hopper", bump: "none" },
    { sha: sha("d"), message: "feat!: drop the old cart", author: "Grace Hopper", bump: "major" },
  ],
  deployments: tip.release.deployments,
  roadblocks: tip.release.roadblocks,
  issues: tip.release.issues,
  promotion: {
    at: at("2026-12-17T09:00:00Z"),
    commit: sha("b"),
    tag: `v${final}`,
    run: "https://github.com/narazu/example/actions/runs/9",
  },
});

/** A publication of each kind, with text that Markdown would mangle. */
export const publications: Publications = {
  github: {
    _tag: "Succeeded",
    at: at("2026-12-17T09:01:00Z"),
    run: "https://github.com/narazu/example/actions/runs/9",
    url: "https://github.com/narazu/example/releases/tag/v1.3.0",
  },
  other: {
    _tag: "Failed",
    at: at("2026-12-17T09:02:00Z"),
    run: "https://github.com/narazu/example/actions/runs/9",
    problem: "The server said `503`: *try again* later.\nIt's down for maintenance.",
  },
};

/** The error a ledger refuses with. Dies if it doesn't refuse. */
const refusal = <A>(effect: Effect.Effect<A, LedgerError>) =>
  Effect.flip(Effect.flatMap(effect, () => Effect.die("expected the ledger to refuse")));

/**
 * What every ledger has to do, whatever backend it is. The suite runs
 * against the fake ledger and against each real one: if the fake passes and
 * a real one fails, the fake is wrong.
 *
 * `layer` must give each test an empty ledger, with the origins `main` and
 * `hotfix`.
 */
export function ledgerContract<E>(name: string, layer: Layer.Layer<Ledger, E>) {
  ledgerContractWith(it, name, layer);
}

/**
 * The suite, with the `it` of a block that shares services between its tests,
 * which `layer` can use: a real backend makes what it needs once, and `layer`
 * empties it for each test.
 */
export function ledgerContractWith<E, R>(
  methods: Vitest.MethodsNonLive<R>,
  name: string,
  layer: Layer.Layer<Ledger, E, R>,
) {
  const test = (
    title: string,
    body: (ledger: Ledger["Service"]) => Effect.Effect<void, LedgerError>,
  ) =>
    methods.effect(title, () =>
      Effect.gen(function* () {
        yield* body(yield* Ledger);
      }).pipe(Effect.provide(layer)),
    );

  describe(`${name}: the ledger contract`, () => {
    test("has no tip for an origin with no releases", (ledger) =>
      Effect.gen(function* () {
        expect(yield* ledger.tip("main")).toEqual(Option.none());
      }));

    test("opens a tip, and reads it back as it was", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        expect(tip.release).toEqual(fullRelease("main"));
        expect(yield* ledger.tip("main")).toEqual(Option.some(tip));
      }));

    test("refuses to open a second tip for an origin", (ledger) =>
      Effect.gen(function* () {
        const first = yield* ledger.open(release("main"));
        const error = yield* refusal(ledger.open(release("main", "1.4.0")));
        expect(error).toMatchObject({
          _tag: "LedgerError",
          reason: { _tag: "TipTaken", origin: "main", tip: first.id },
        });
      }));

    test("keeps each origin's tip apart", (ledger) =>
      Effect.gen(function* () {
        const main = yield* ledger.open(release("main"));
        const hotfix = yield* ledger.open(release("hotfix", "1.2.1"));
        expect(main.id).not.toBe(hotfix.id);
        expect(yield* ledger.tip("main")).toEqual(Option.some(main));
        expect(yield* ledger.tip("hotfix")).toEqual(Option.some(hotfix));
      }));

    test("updates a tip", (ledger) =>
      Effect.gen(function* () {
        const opened = yield* ledger.open(release("main"));
        const updated: Tip = { id: opened.id, release: fullRelease("main") };
        yield* ledger.update(updated);
        expect(yield* ledger.tip("main")).toEqual(Option.some(updated));
      }));

    test("refuses to update a release that isn't the tip", (ledger) =>
      Effect.gen(function* () {
        const main = yield* ledger.open(release("main"));
        yield* ledger.open(release("hotfix", "1.2.1"));
        const error = yield* refusal(
          ledger.update({ id: main.id, release: release("hotfix", "1.2.2") }),
        );
        expect(error._tag).toBe("LedgerError");
        expect(yield* ledger.tip("hotfix")).not.toEqual(
          Option.some({ id: main.id, release: release("hotfix", "1.2.2") }),
        );
      }));

    test("marks a tip promoted: it isn't the tip any more, and its snapshot is kept", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        const hotfix = yield* ledger.open(release("hotfix", "1.2.1"));
        yield* ledger.markPromoted(snapshotOf(tip));
        expect(yield* ledger.tip("main")).toEqual(Option.none());
        expect(yield* ledger.tip("hotfix")).toEqual(Option.some(hotfix));
        expect(yield* ledger.snapshot("main", version("1.3.0"))).toEqual(
          Option.some(snapshotOf(tip)),
        );
      }));

    test("gives the snapshot it keeps when marking a release promoted", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        expect(yield* ledger.markPromoted(snapshotOf(tip))).toEqual(snapshotOf(tip));
        expect(yield* ledger.markPromoted({ ...snapshotOf(tip), commits: [] })).toEqual(
          snapshotOf(tip),
        );
      }));

    test("keeps the first snapshot when a release is marked promoted again", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* ledger.markPromoted(snapshotOf(tip));
        yield* ledger.markPromoted({ ...snapshotOf(tip), commits: [] });
        expect(yield* ledger.snapshot("main", version("1.3.0"))).toEqual(
          Option.some(snapshotOf(tip)),
        );
      }));

    test("opens a new tip once the last one is promoted", (ledger) =>
      Effect.gen(function* () {
        const first = yield* ledger.open(release("main"));
        yield* ledger.markPromoted(snapshotOf(first));
        const second = yield* ledger.open(release("main", "1.4.0"));
        expect(second.id).not.toBe(first.id);
        expect(yield* ledger.tip("main")).toEqual(Option.some(second));
      }));

    test("refuses to mark promoted a release that isn't the tip", (ledger) =>
      Effect.gen(function* () {
        const main = yield* ledger.open(release("main"));
        const error = yield* refusal(
          ledger.markPromoted({ ...snapshotOf(main), origin: "hotfix" }),
        );
        expect(error._tag).toBe("LedgerError");
        expect(yield* ledger.tip("main")).toEqual(Option.some(main));
      }));

    test("has no snapshot for a version that wasn't promoted", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* ledger.markPromoted(snapshotOf(tip));
        expect(yield* ledger.snapshot("main", version("1.3.1"))).toEqual(Option.none());
        expect(yield* ledger.snapshot("hotfix", version("1.3.0"))).toEqual(Option.none());
      }));

    test("has no publications for a release that was just promoted", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const snapshot = yield* ledger.markPromoted(snapshotOf(tip));
        expect(yield* ledger.publications(snapshot)).toEqual({});
      }));

    test("records a release's publications, and reads them back", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const snapshot = yield* ledger.markPromoted(snapshotOf(tip));
        yield* ledger.recordPublications(snapshot, publications);
        expect(yield* ledger.publications(snapshot)).toEqual(publications);
      }));

    test("replaces a release's publications when they're recorded again", (ledger) =>
      Effect.gen(function* () {
        const first = yield* ledger.open(release("main"));
        const snapshot = yield* ledger.markPromoted(snapshotOf(first));
        yield* ledger.recordPublications(snapshot, publications);
        const retried: Publications = {
          ...publications,
          other: {
            _tag: "Succeeded",
            at: at("2026-12-17T10:00:00Z"),
            run: "https://github.com/narazu/example/actions/runs/10",
            url: "https://example.com/1.3.0",
          },
        };
        yield* ledger.recordPublications(snapshot, retried);
        expect(yield* ledger.publications(snapshot)).toEqual(retried);

        const second = yield* ledger.open(release("main", "1.4.0"));
        const next = yield* ledger.markPromoted(snapshotOf(second, "1.4.0"));
        expect(yield* ledger.publications(next)).toEqual({});
      }));

    test("refuses publications for a release that isn't promoted", (ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const error = yield* refusal(ledger.recordPublications(snapshotOf(tip), publications));
        expect(error._tag).toBe("LedgerError");
        expect((yield* refusal(ledger.publications(snapshotOf(tip))))._tag).toBe("LedgerError");
      }));
  });
}
