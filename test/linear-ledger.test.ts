import { describe, expect, it } from "@effect/vitest";
import { Array, DateTime, Effect, Option, Ref } from "effect";
import { GraphQLClientError } from "effect/graphql";
import { SNAPSHOT_TITLE, STATE_TITLE, stateDocument } from "../src/backends/linear/documents.ts";
import type { Tip, UnpromotedRelease } from "../src/core/release.ts";
import { Ledger, type LedgerError } from "../src/ledger.ts";
import {
  deployment,
  fullRelease,
  publications,
  release,
  sha,
  snapshotOf,
  version,
} from "./helpers/ledger-contract.ts";
import {
  type FakeLinearState,
  type FakeRelease,
  fakeLinearLedger,
  initialLinearState,
  linearConfiguration,
  pipeline,
  responseError,
} from "./helpers/linear.ts";

/** Runs `body` with the Linear ledger over a fake Linear workspace, and that workspace's state. */
const withLinear = <A>(
  body: (
    ledger: Ledger["Service"],
    state: Ref.Ref<FakeLinearState>,
  ) => Effect.Effect<A, LedgerError>,
  initial: FakeLinearState = initialLinearState,
) =>
  Effect.gen(function* () {
    const { layer, state } = yield* fakeLinearLedger(initial);
    return yield* Effect.provide(
      Ledger.use((ledger) => body(ledger, state)),
      layer,
    );
  });

/** The error the Linear ledger fails to start with. */
const startupError = (initial: FakeLinearState, configuration = linearConfiguration) =>
  Effect.gen(function* () {
    const { layer } = yield* fakeLinearLedger(initial, configuration);
    return yield* Effect.flip(Effect.provide(Ledger.use(Effect.succeed), layer));
  });

/** The error an effect fails with. Dies if it succeeds. */
const refusal = <A>(effect: Effect.Effect<A, LedgerError>) =>
  Effect.flip(Effect.flatMap(effect, () => Effect.die("expected the ledger to refuse")));

const releases = (state: Ref.Ref<FakeLinearState>) =>
  Effect.map(Ref.get(state), (current) => current.releases);

const onlyRelease = (state: Ref.Ref<FakeLinearState>) =>
  Effect.map(releases(state), (all) => {
    expect(all).toHaveLength(1);
    return all[0] as FakeRelease;
  });

const withState = (fake: FakeRelease, changed: UnpromotedRelease): FakeRelease => ({
  ...fake,
  documents: Array.map(fake.documents, (document) =>
    document.title === STATE_TITLE
      ? { ...document, content: stateDocument(changed, "Roadblocked") }
      : document,
  ),
});

const change = (state: Ref.Ref<FakeLinearState>, update: (release: FakeRelease) => FakeRelease) =>
  Ref.update(state, (current) => ({ ...current, releases: Array.map(current.releases, update) }));

/** A release opened in the pipeline `web` outside Narazu. */
const foreignRelease = (id: string, documents: FakeRelease["documents"] = []): FakeRelease => ({
  id,
  pipelineId: "pipeline-web",
  name: "Next",
  version: null,
  commitSha: null,
  stageId: "web-in-progress",
  documents,
  links: [],
  issues: [],
});

describe("The Linear ledger, when it starts", () => {
  it.effect("lists everything about a pipeline that isn't set up for Narazu", () =>
    Effect.gen(function* () {
      const error = yield* startupError({
        ...initialLinearState,
        pipelines: [
          pipeline("web", {
            type: "continuous",
            rolloverIssuesOnCompletion: true,
            stages: [
              { id: "dev", name: "Dev", type: "planned", position: 0 },
              { id: "released", name: "Released", type: "canceled", position: 1 },
            ],
          }),
          pipeline("web-hotfixes"),
        ],
      });
      expect(error).toMatchObject({
        reason: {
          _tag: "PipelineNotSetUp",
          pipeline: "Pipeline web",
          url: "https://linear.app/narazu/pipeline/web",
          origin: "main",
          problems: [
            "It's a continuous pipeline, which creates releases already completed. Narazu needs a scheduled one.",
            "Its setting \"Move open issues to the next release\" is on, so promoting a release would take its open issues off it, and open a release Narazu doesn't manage. Turn it off in the pipeline's settings.",
            "Its stage `Dev` is a planned stage. It must be a started stage, since releases deployed to `dev` move to.",
            "It has no stage called `Staging`, which releases deployed to `staging` move to.",
            "It has no stage called `Roadblocked`, which roadblocked releases move to.",
            "It has no completed stage, which promoted releases move to.",
          ],
        },
      });
    }),
  );

  it.effect("says which pipeline it can't find", () =>
    Effect.gen(function* () {
      const error = yield* startupError({ ...initialLinearState, pipelines: [pipeline("web")] });
      expect(error).toMatchObject({
        reason: {
          _tag: "LinearAnswered",
          doing: "reading the release pipeline `web-hotfixes` of the origin `hotfix`",
          messages: ["Entity not found: ReleasePipeline web-hotfixes"],
        },
      });
    }),
  );

  it.effect("finds a pipeline by its ID as well as its slug", () =>
    Effect.gen(function* () {
      const { layer } = yield* fakeLinearLedger(initialLinearState, {
        ...linearConfiguration,
        pipelines: { main: "pipeline-web", hotfix: "web-hotfixes" },
      });
      const ledger = yield* Effect.provide(Ledger.use(Effect.succeed), layer);
      expect(yield* ledger.tip("main")).toEqual(Option.none());
    }),
  );

  it.effect("uses the roadblocked stage the configuration names", () =>
    Effect.gen(function* () {
      const error = yield* startupError(initialLinearState, {
        ...linearConfiguration,
        roadblockedStage: "Blocked",
      });
      expect(error).toMatchObject({
        reason: {
          _tag: "PipelineNotSetUp",
          problems: ["It has no stage called `Blocked`, which roadblocked releases move to."],
        },
      });
    }),
  );
});

describe("The Linear ledger's releases", () => {
  it.effect("opens a release in its environment's stage, named after its projected version", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const opened = yield* onlyRelease(state);
        expect(opened).toMatchObject({
          id: tip.id,
          pipelineId: "pipeline-web",
          name: "1.3.0",
          version: "1.3.0",
          commitSha: sha("a"),
          stageId: "web-staging",
        });
        expect(Array.map(opened.documents, (document) => document.title)).toEqual(["Narazu"]);
      }),
    ),
  );

  it.effect("opens a roadblocked release in the roadblocked stage", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        yield* ledger.open(fullRelease("main"));
        expect((yield* onlyRelease(state)).stageId).toBe("web-roadblocked");
      }),
    ),
  );

  it.effect("moves a release when it's updated, and follows its commit and projected version", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const redeployed: UnpromotedRelease = {
          ...release("main", "1.4.0"),
          deployments: [
            ...release("main").deployments,
            deployment("dev", sha("c"), "2026-12-16T18:00:00Z"),
          ],
        };
        yield* ledger.update({ id: tip.id, release: redeployed });
        expect(yield* onlyRelease(state)).toMatchObject({
          name: "1.4.0",
          version: "1.4.0",
          commitSha: sha("c"),
          stageId: "web-dev",
        });
      }),
    ),
  );

  it.effect("links each workflow run that deployed the release once", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        const links = [
          {
            url: "https://github.com/narazu/example/actions/runs/aaaa",
            label: "Deployed aaaaaaa to dev",
          },
          {
            url: "https://github.com/narazu/example/actions/runs/bbbb",
            label: "Deployed bbbbbbb to staging",
          },
        ];
        expect((yield* onlyRelease(state)).links).toEqual(links);
        yield* ledger.update(tip);
        expect((yield* onlyRelease(state)).links).toEqual(links);
      }),
    ),
  );

  it.effect("adds each issue the release ships to the Linear release once", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        expect((yield* onlyRelease(state)).issues).toEqual(["NAR-13", "NAR-14"]);
        yield* ledger.update({
          ...tip,
          release: { ...tip.release, issues: ["NAR-13", "NAR-14", "NAR-12"] },
        });
        expect((yield* onlyRelease(state)).issues).toEqual(["NAR-13", "NAR-14", "NAR-12"]);
      }),
    ),
  );

  it.effect("adds only what's missing to a release with more links and issues than one page", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        const many = Array.range(1, 600);
        const [existing] = (yield* Ref.get(state)).releases;
        const links = Array.appendAll(
          Array.map(many, (number) => ({ url: `https://example.com/${number}`, label: "" })),
          existing?.links ?? [],
        );
        const issues = Array.appendAll(
          Array.map(many, (number) => `WEB-${number}`),
          existing?.issues ?? [],
        );
        yield* Ref.update(state, (current) => ({
          ...current,
          releases: Array.map(current.releases, (release) => ({ ...release, links, issues })),
        }));
        yield* ledger.update({
          ...tip,
          release: { ...tip.release, issues: ["NAR-13", "NAR-14", "NAR-12"] },
        });
        const updated = yield* onlyRelease(state);
        expect(updated.links).toEqual(links);
        expect(updated.issues).toEqual([...issues, "NAR-12"]);
      }),
    ),
  );

  it.effect.each([
    ["ReleaseLinks", "reading the release's links"],
    ["ReleaseIssues", "reading the release's issues"],
  ] as const)("says what it was reading when Linear fails to answer %s", ([operation, doing]) =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        const many = Array.range(1, 251);
        yield* Ref.update(state, (current) => ({
          ...current,
          failing: [{ operation, reason: responseError("Something broke", "INTERNAL_ERROR") }],
          releases: Array.map(current.releases, (release) => ({
            ...release,
            links: Array.map(many, (number) => ({
              url: `https://example.com/${number}`,
              label: "",
            })),
            issues: Array.map(many, (number) => `WEB-${number}`),
          })),
        }));
        expect(yield* refusal(ledger.update(tip))).toMatchObject({
          reason: { _tag: "LinearAnswered", doing },
        });
      }),
    ),
  );

  it.effect("refuses a release deployed to an environment Linear has no stage for", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const error = yield* refusal(
          ledger.open({
            ...release("main"),
            deployments: [deployment("production", sha("a"), "2026-12-16T16:00:00Z")],
          }),
        );
        expect(error).toMatchObject({
          reason: { _tag: "EnvironmentWithoutStage", environment: "production" },
        });
        expect(yield* releases(state)).toEqual([]);
      }),
    ),
  );

  it.effect("refuses an origin it has no pipeline for", () =>
    withLinear((ledger) =>
      Effect.gen(function* () {
        const error = yield* refusal(ledger.tip("beta"));
        expect(error).toMatchObject({ reason: { _tag: "OriginWithoutPipeline", origin: "beta" } });
      }),
    ),
  );

  it.effect("moves a promoted release to the first completed stage, with its final version", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* ledger.markPromoted(snapshotOf(tip, "1.3.1"));
        const promoted = yield* onlyRelease(state);
        expect(promoted).toMatchObject({
          name: "1.3.1",
          version: "1.3.1",
          commitSha: sha("b"),
          stageId: "web-shipped",
        });
        expect(Array.map(promoted.documents, (document) => document.title)).toEqual([
          "Narazu",
          "Narazu snapshot",
        ]);
      }),
    ),
  );

  it.effect("finishes promoting a release when an earlier run wrote its snapshot and stopped", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({ ...current, refusing: ["ReleaseUpdate"] }));
        const error = yield* refusal(ledger.markPromoted(snapshotOf(tip)));
        expect(error).toMatchObject({
          reason: { _tag: "LinearRefused", doing: "to mark the release promoted" },
        });
        expect(yield* ledger.tip("main")).toEqual(Option.none());

        yield* Ref.update(state, (current) => ({ ...current, refusing: [] }));
        yield* ledger.markPromoted({ ...snapshotOf(tip), commits: [] });
        expect((yield* onlyRelease(state)).stageId).toBe("web-shipped");
        expect(yield* ledger.snapshot("main", snapshotOf(tip).versions.final)).toEqual(
          Option.some(snapshotOf(tip)),
        );
      }),
    ),
  );

  it.effect("leaves a release that's already completed where it is", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* ledger.markPromoted(snapshotOf(tip));
        yield* change(state, (fake) => ({ ...fake, stageId: "web-released" }));
        yield* ledger.markPromoted(snapshotOf(tip));
        expect((yield* onlyRelease(state)).stageId).toBe("web-released");
      }),
    ),
  );
});

describe("The Linear ledger, when people change releases in Linear", () => {
  const now = DateTime.makeUnsafe(0);

  it.effect("takes a release moved to the roadblocked stage as roadblocked, with no reason", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* change(state, (fake) => ({ ...fake, stageId: "web-roadblocked" }));
        expect(yield* ledger.tip("main")).toEqual(
          Option.some({
            id: tip.id,
            release: {
              ...release("main"),
              roadblocks: [
                {
                  reason: Option.none(),
                  issues: [],
                  raised: now,
                  run: Option.none(),
                  cleared: Option.none(),
                },
              ],
            },
          }),
        );
      }),
    ),
  );

  it.effect("takes a release moved out of the roadblocked stage as its roadblocks dismissed", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(fullRelease("main"));
        yield* change(state, (fake) => ({ ...fake, stageId: "web-dev" }));
        const found = Option.getOrThrow(yield* ledger.tip("main"));
        expect(Array.map(found.release.roadblocks, (roadblock) => roadblock.cleared)).toEqual([
          ...Array.map(Array.take(tip.release.roadblocks, 3), (roadblock) => roadblock.cleared),
          Option.some({
            _tag: "Dismissed",
            at: now,
            note: Option.some("Moved out of the roadblocked stage in the ledger."),
            run: Option.none(),
          }),
        ]);
      }),
    ),
  );

  it.effect("ignores open releases that Narazu doesn't keep", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({
          ...current,
          releases: [
            foreignRelease("linear-own"),
            ...current.releases,
            foreignRelease("half-promoted", [
              { id: "state", title: STATE_TITLE, content: stateDocument(release("main"), "R") },
              { id: "snapshot", title: SNAPSHOT_TITLE, content: "" },
            ]),
          ],
        }));
        expect(yield* ledger.tip("main")).toEqual(Option.some(tip));
      }),
    ),
  );

  it.effect("refuses to pick between several open releases with Narazu's state", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({
          ...current,
          releases: [
            ...current.releases,
            foreignRelease("copy", [
              { id: "state", title: STATE_TITLE, content: stateDocument(release("main"), "R") },
            ]),
          ],
        }));
        const error = yield* refusal(ledger.tip("main"));
        expect(error).toMatchObject({
          reason: {
            _tag: "SeveralTips",
            pipeline: "web",
            releases: [
              `https://linear.app/narazu/release/${tip.id}`,
              "https://linear.app/narazu/release/copy",
            ],
          },
        });
      }),
    ),
  );

  it.effect("says which release has a state it can't read", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* change(state, (fake) => ({
          ...fake,
          documents: [{ id: "state", title: STATE_TITLE, content: "Narazu's state was here." }],
        }));
        const error = yield* refusal(ledger.tip("main"));
        expect(error).toMatchObject({
          reason: {
            _tag: "DocumentUnreadable",
            title: STATE_TITLE,
            release: `https://linear.app/narazu/release/${tip.id}`,
            problem: "it has no fenced YAML block",
          },
        });
      }),
    ),
  );

  it.effect("refuses a release whose state says it's from another origin", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* change(state, (fake) => withState(fake, release("hotfix")));
        const error = yield* refusal(ledger.tip("main"));
        expect(error).toMatchObject({
          reason: {
            _tag: "StateFromOtherOrigin",
            release: `https://linear.app/narazu/release/${tip.id}`,
            origin: "main",
            stateOrigin: "hotfix",
          },
        });
      }),
    ),
  );

  it.effect("says when a release's state document is empty", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* change(state, (fake) => ({
          ...fake,
          documents: [{ id: "state", title: STATE_TITLE, content: null }],
        }));
        const error = yield* refusal(ledger.tip("main"));
        expect(error).toMatchObject({
          reason: {
            _tag: "DocumentUnreadable",
            title: "Narazu",
            release: `https://linear.app/narazu/release/${tip.id}`,
            problem: "it's empty",
          },
        });
      }),
    ),
  );

  it.effect.each<readonly [string, string | null, string]>([
    ["edited", "Narazu's snapshot was here.", "it has no fenced YAML block"],
    ["empty", null, "it's empty"],
  ])("says when a promoted release's snapshot document is %s", ([, content, problem]) =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* ledger.markPromoted(snapshotOf(tip));
        yield* change(state, (fake) => ({
          ...fake,
          documents: Array.map(fake.documents, (document) =>
            document.title === SNAPSHOT_TITLE ? { ...document, content } : document,
          ),
        }));
        const error = yield* refusal(ledger.snapshot("main", snapshotOf(tip).versions.final));
        expect(error).toMatchObject({
          reason: {
            _tag: "DocumentUnreadable",
            title: "Narazu snapshot",
            release: `https://linear.app/narazu/release/${tip.id}`,
            problem,
          },
        });
      }),
    ),
  );

  it.effect("refuses to update a release from another origin's pipeline", () =>
    withLinear((ledger) =>
      Effect.gen(function* () {
        yield* ledger.open(release("main"));
        const hotfix = yield* ledger.open(release("hotfix"));
        const error = yield* refusal(ledger.update({ id: hotfix.id, release: release("main") }));
        expect(error).toMatchObject({
          reason: {
            _tag: "ReleaseInOtherPipeline",
            release: `https://linear.app/narazu/release/${hotfix.id}`,
            origin: "main",
          },
        });
      }),
    ),
  );

  it.effect("refuses to mark promoted a release that was moved out of its started stages", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* change(state, (fake) => ({ ...fake, stageId: "web-canceled" }));
        const error = yield* refusal(ledger.markPromoted(snapshotOf(tip)));
        expect(error).toMatchObject({
          reason: {
            _tag: "NotTip",
            release: `https://linear.app/narazu/release/${tip.id}`,
            origin: "main",
          },
        });
        expect(
          Array.map((yield* onlyRelease(state)).documents, (document) => document.title),
        ).toEqual(["Narazu"]);
      }),
    ),
  );

  it.effect("refuses to update a release that was moved out of its started stages", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* change(state, (fake) => ({ ...fake, stageId: "web-canceled" }));
        const error = yield* refusal(ledger.update(tip));
        expect(error).toMatchObject({
          reason: {
            _tag: "NotTip",
            release: `https://linear.app/narazu/release/${tip.id}`,
            origin: "main",
          },
        });
      }),
    ),
  );
});

describe("The Linear ledger's errors", () => {
  const failing = (
    operation: string,
    reason: GraphQLClientError.GraphQLClientError["reason"],
  ): FakeLinearState => ({ ...initialLinearState, failing: [{ operation, reason }] });

  it.effect("points to the API key when Linear refuses it", () =>
    Effect.gen(function* () {
      const error = yield* startupError(
        failing("Pipeline", responseError("Authentication required", "AUTHENTICATION_ERROR")),
      );
      expect(error).toMatchObject({
        reason: {
          _tag: "LinearNotAllowed",
          doing: "reading the release pipeline `web` of the origin `main`",
          messages: ["Authentication required"],
        },
      });
    }),
  );

  it.effect(
    "passes on every error Linear gives, and points to the API key if one is about it",
    () =>
      Effect.gen(function* () {
        const error = yield* startupError(
          failing(
            "Pipeline",
            new GraphQLClientError.ResponseError({
              errors: [
                { message: "Too many requests" },
                {
                  message: "Authentication required",
                  extensions: { code: "AUTHENTICATION_ERROR" },
                },
              ],
            }),
          ),
        );
        expect(error).toMatchObject({
          reason: {
            _tag: "LinearNotAllowed",
            messages: ["Too many requests", "Authentication required"],
          },
        });
      }),
  );

  /**
   * Opens a tip of `main`, then has Linear fail at `operation` from then on.
   * The error `act` fails with, and the tip.
   */
  const failingAfterOpening = (
    operation: string,
    act: (ledger: Ledger["Service"], tip: Tip) => Effect.Effect<unknown, LedgerError>,
  ) =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({
          ...current,
          failing: [{ operation, reason: responseError("Something broke", "INTERNAL_ERROR") }],
        }));
        return { error: yield* refusal(act(ledger, tip)), tip };
      }),
    );

  it.effect.each<
    readonly [
      string,
      string,
      (ledger: Ledger["Service"], tip: Tip) => Effect.Effect<unknown, LedgerError>,
      (tip: Tip) => string,
    ]
  >([
    [
      "ReleaseOpen",
      "opening",
      (ledger) => ledger.open(release("hotfix")),
      () => "opening a release",
    ],
    [
      "LinkCreate",
      "opening",
      (ledger) => ledger.open(fullRelease("hotfix")),
      () => "linking a workflow run to the release",
    ],
    [
      "IssueToReleaseCreate",
      "opening",
      (ledger) => ledger.open({ ...release("hotfix"), issues: ["NAR-12"] }),
      () => "adding the issue NAR-12 to the release",
    ],
    [
      "Release",
      "updating",
      (ledger, tip) => ledger.update(tip),
      (tip) => `reading the release ${tip.id}`,
    ],
    [
      "ReleaseAndStateUpdate",
      "updating",
      (ledger, tip) => ledger.update(tip),
      () => "updating the release",
    ],
    [
      "DocumentCreate",
      "promoting",
      (ledger, tip) => ledger.markPromoted(snapshotOf(tip)),
      () => "writing the Narazu snapshot document",
    ],
    [
      "ReleaseUpdate",
      "promoting",
      (ledger, tip) => ledger.markPromoted(snapshotOf(tip)),
      () => "marking the release promoted",
    ],
    [
      "PromotedRelease",
      "reading a snapshot",
      (ledger) => ledger.snapshot("main", version("1.3.0")),
      () => "reading the promoted release 1.3.0",
    ],
  ])("says when %s fails while %s", ([operation, , act, doing]) =>
    Effect.gen(function* () {
      const { error, tip } = yield* failingAfterOpening(operation, act);
      expect(error).toMatchObject({
        reason: { _tag: "LinearAnswered", doing: doing(tip), messages: ["Something broke"] },
      });
    }),
  );

  it.effect("links each workflow run once, however many times it deployed the release", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const inRun = (run: string, environment = "dev") => ({
          ...deployment(environment, sha("a"), "2026-12-16T15:00:00Z"),
          run: `https://example.com/${run}`,
        });
        yield* ledger.open({
          ...release("main"),
          deployments: [inRun("1"), inRun("2"), inRun("1"), inRun("2", "staging"), inRun("3")],
        });
        expect(Array.map((yield* onlyRelease(state)).links, (link) => link.url)).toEqual([
          "https://example.com/1",
          "https://example.com/2",
          "https://example.com/3",
        ]);
      }),
    ),
  );

  it.effect.each(["ReleaseUpdate", "DocumentUpdate"])(
    "catches up when an update that Linear refused %s of runs again",
    (refused) =>
      withLinear((ledger, state) =>
        Effect.gen(function* () {
          const tip = yield* ledger.open(release("main"));
          const deployed = {
            ...tip.release,
            deployments: Array.append(
              tip.release.deployments,
              deployment("dev", sha("b"), "2026-12-16T17:00:00Z"),
            ),
          };
          yield* Ref.update(state, (current) => ({ ...current, refusing: [refused] }));
          yield* refusal(ledger.update({ ...tip, release: deployed }));

          yield* Ref.update(state, (current) => ({ ...current, refusing: [] }));
          yield* ledger.update({ ...tip, release: deployed });
          expect(yield* ledger.tip("main")).toEqual(Option.some({ ...tip, release: deployed }));
          expect(yield* onlyRelease(state)).toMatchObject({
            stageId: "web-dev",
            commitSha: sha("b"),
          });
        }),
      ),
  );

  it.effect("updates the release's state even when Linear can't add an issue to it", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const deployed = { ...tip.release, issues: ["NAR-99"] };
        expect(yield* refusal(ledger.update({ ...tip, release: deployed }))).toMatchObject({
          reason: { doing: "adding the issue NAR-99 to the release" },
        });
        expect(yield* ledger.tip("main")).toEqual(Option.some({ ...tip, release: deployed }));
        expect((yield* onlyRelease(state)).issues).toEqual([]);
      }),
    ),
  );

  it.effect("says when Linear refuses to link another workflow run to the release", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({ ...current, refusing: ["LinkCreate"] }));
        const deployed = { ...tip.release, deployments: fullRelease("main").deployments };
        expect(yield* refusal(ledger.update({ ...tip, release: deployed }))).toMatchObject({
          reason: { _tag: "LinearRefused", doing: "to link a workflow run to the release" },
        });
      }),
    ),
  );

  it.effect("says when Linear refuses to add an issue to the release", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        yield* Ref.update(state, (current) => ({ ...current, refusing: ["IssueToReleaseCreate"] }));
        expect(
          yield* refusal(ledger.open({ ...release("main"), issues: ["NAR-12"] })),
        ).toMatchObject({
          reason: { _tag: "LinearRefused", doing: "to add the issue NAR-12 to the release" },
        });
      }),
    ),
  );

  it.effect("says when Linear refuses to write the snapshot", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({ ...current, refusing: ["DocumentCreate"] }));
        expect(yield* refusal(ledger.markPromoted(snapshotOf(tip)))).toMatchObject({
          reason: { _tag: "LinearRefused", doing: "to write the Narazu snapshot document" },
        });
      }),
    ),
  );

  it.effect("says when Linear's answer isn't what Narazu expects", () =>
    withLinear(
      (ledger) =>
        Effect.gen(function* () {
          const error = yield* refusal(ledger.tip("main"));
          expect(error).toMatchObject({
            reason: {
              _tag: "LinearUnreadable",
              doing: "reading the open releases of the pipeline `web`",
              problem: 'Expected string, got null at ["releases"]',
            },
          });
        }),
      failing(
        "OpenReleases",
        new GraphQLClientError.DecodeError({
          description: 'Expected string, got null at ["releases"]',
        }),
      ),
    ),
  );

  it.effect("passes on why a request didn't reach Linear", () =>
    withLinear(
      (ledger) =>
        Effect.gen(function* () {
          const error = yield* refusal(ledger.tip("main"));
          expect(error).toMatchObject({
            reason: {
              _tag: "LinearUnreachable",
              doing: "reading the open releases of the pipeline `web`",
              problem: "connection reset",
            },
          });
        }),
      failing(
        "OpenReleases",
        new GraphQLClientError.TransportError({ description: "connection reset" }),
      ),
    ),
  );

  it.effect.each<readonly [string, string]>([
    ["ReleaseCreate", "to open a release"],
    ["DocumentCreate", `to write the ${STATE_TITLE} document`],
    ["LinkCreate", "to link a workflow run to the release"],
  ])("says when Linear refuses %s", ([operation, doing]) =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        yield* Ref.update(state, (current) => ({ ...current, refusing: [operation] }));
        expect(yield* refusal(ledger.open(release("main")))).toMatchObject({
          reason: { _tag: "LinearRefused", doing },
        });
      }),
    ),
  );

  it.effect.each<readonly [string, string]>([
    ["ReleaseUpdate", "to update the release"],
    ["DocumentUpdate", `to update the ${STATE_TITLE} document`],
  ])("says when Linear refuses %s", ([operation, doing]) =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        yield* Ref.update(state, (current) => ({ ...current, refusing: [operation] }));
        expect(yield* refusal(ledger.update(tip))).toMatchObject({
          reason: { _tag: "LinearRefused", doing },
        });
      }),
    ),
  );

  it.effect("writes a release's publications to a document, and updates it after", () =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const snapshot = yield* ledger.markPromoted(snapshotOf(tip));
        yield* ledger.recordPublications(snapshot, publications);
        yield* ledger.recordPublications(snapshot, {});
        const documents = (yield* onlyRelease(state)).documents;
        expect(Array.map(documents, (document) => document.title)).toEqual([
          "Narazu",
          "Narazu snapshot",
          "Narazu publications",
        ]);
        expect(yield* ledger.publications(snapshot)).toEqual({});
      }),
    ),
  );

  it.effect("refuses publications for a release that isn't promoted, and says why", () =>
    withLinear((ledger) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        expect(yield* refusal(ledger.publications(snapshotOf(tip)))).toMatchObject({
          reason: { _tag: "NotPromoted", release: `https://linear.app/narazu/release/${tip.id}` },
        });
      }),
    ),
  );

  it.effect.each<readonly [string, string, string]>([
    ["DocumentCreate", "to write the Narazu publications document", "writing"],
    ["DocumentUpdate", "to update the Narazu publications document", "updating"],
  ])("says when Linear refuses %s for publications, or fails", ([operation, refused, failed]) =>
    withLinear((ledger, state) =>
      Effect.gen(function* () {
        const tip = yield* ledger.open(release("main"));
        const snapshot = yield* ledger.markPromoted(snapshotOf(tip));
        if (operation === "DocumentUpdate") yield* ledger.recordPublications(snapshot, {});

        yield* Ref.update(state, (current) => ({ ...current, refusing: [operation] }));
        expect(yield* refusal(ledger.recordPublications(snapshot, publications))).toMatchObject({
          reason: { _tag: "LinearRefused", doing: refused },
        });

        yield* Ref.update(state, (current) => ({
          ...current,
          refusing: [],
          failing: [
            {
              operation,
              reason: new GraphQLClientError.TransportError({ description: "connection reset" }),
            },
          ],
        }));
        expect(yield* refusal(ledger.recordPublications(snapshot, publications))).toMatchObject({
          reason: {
            _tag: "LinearUnreachable",
            doing: `${failed} the Narazu publications document`,
            problem: "connection reset",
          },
        });
      }),
    ),
  );
});
