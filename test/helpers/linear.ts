import { Array, DateTime, Effect, Layer, Number, Option, Ref } from "effect";
import { GraphQLClientError } from "effect/graphql";
import { LinearClient } from "../../src/backends/linear/client.ts";
import type {
  DocumentCreate,
  DocumentUpdate,
  LinkCreate,
} from "../../src/backends/linear/operations/attachments.graphql.ts";
import type {
  ReleaseOpen,
  ReleaseUpdate,
} from "../../src/backends/linear/operations/releases.graphql.ts";
import { linearIssueTracker } from "../../src/backends/linear/issue-tracker.ts";
import { linearLedger } from "../../src/backends/linear/ledger.ts";
import type { LinearConfiguration } from "../../src/configuration.ts";

type StageType = "planned" | "started" | "completed" | "canceled";

export interface FakeStage {
  readonly id: string;
  readonly name: string;
  readonly type: StageType;
  readonly position: number;
}

export interface FakePipeline {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly type: "scheduled" | "continuous";
  /** Linear's "Move open issues to the next release", which Narazu needs off. */
  readonly rolloverIssuesOnCompletion: boolean;
  readonly stages: ReadonlyArray<FakeStage>;
}

export interface FakeDocument {
  readonly id: string;
  readonly title: string;
  /** Null when it's empty, as Linear answers. */
  readonly content: string | null;
}

export interface FakeRelease {
  readonly id: string;
  readonly pipelineId: string;
  readonly name: string;
  readonly version: string | null;
  readonly commitSha: string | null;
  readonly stageId: string;
  readonly documents: ReadonlyArray<FakeDocument>;
  readonly links: ReadonlyArray<{ readonly url: string; readonly label: string }>;
  /** The identifiers of the issues added to it. */
  readonly issues: ReadonlyArray<string>;
}

/** An attachment that links an issue to a URL, as Linear's GitHub integration links a pull request. */
export interface FakeAttachment {
  readonly url: string;
  readonly issue: string;
}

/** Everything in the fake Linear workspace, for tests to set up and inspect. */
export interface FakeLinearState {
  readonly pipelines: ReadonlyArray<FakePipeline>;
  /** Oldest first. */
  readonly releases: ReadonlyArray<FakeRelease>;
  /** The identifiers of the workspace's issues, such as `NAR-12`. */
  readonly issues: ReadonlyArray<string>;
  readonly attachments: ReadonlyArray<FakeAttachment>;
  /** Operations that answer `success: false`. */
  readonly refusing: ReadonlyArray<string>;
  /** Operations that fail, and why. */
  readonly failing: ReadonlyArray<{
    readonly operation: string;
    readonly reason: GraphQLClientError.GraphQLClientError["reason"];
  }>;
}

/** A scheduled pipeline set up the way Narazu needs, with Linear's default stages too. */
export const pipeline = (slug: string, overrides: Partial<FakePipeline> = {}): FakePipeline => ({
  id: `pipeline-${slug}`,
  slug,
  name: `Pipeline ${slug}`,
  type: "scheduled",
  rolloverIssuesOnCompletion: false,
  stages: [
    { id: `${slug}-planned`, name: "Planned", type: "planned", position: 0 },
    { id: `${slug}-in-progress`, name: "In Progress", type: "started", position: 1 },
    { id: `${slug}-dev`, name: "Dev", type: "started", position: 2 },
    { id: `${slug}-staging`, name: "Staging", type: "started", position: 3 },
    { id: `${slug}-roadblocked`, name: "Roadblocked", type: "started", position: 4 },
    { id: `${slug}-released`, name: "Released", type: "completed", position: 6 },
    { id: `${slug}-shipped`, name: "Shipped", type: "completed", position: 5 },
    { id: `${slug}-canceled`, name: "Canceled", type: "canceled", position: 7 },
  ],
  ...overrides,
});

/** The configuration the contract tests use: `main` and `hotfix`, deployed to `dev` and `staging`. */
export const linearConfiguration: LinearConfiguration = {
  pipelines: { main: "web", hotfix: "web-hotfixes" },
  stages: { dev: "Dev", staging: "Staging" },
  roadblockedStage: "Roadblocked",
};

export const initialLinearState: FakeLinearState = {
  pipelines: [pipeline("web"), pipeline("web-hotfixes")],
  releases: [],
  issues: ["NAR-12", "NAR-13", "NAR-14", "NAR-15"],
  attachments: [],
  refusing: [],
  failing: [],
};

/** How many links or issues Linear answers with at once, as Narazu asks. */
const PAGE_SIZE = 250;

/** A page of `items`, after the cursor of the last one the previous page had. */
const pageOf = <Item>(items: ReadonlyArray<Item>, after?: string | null) => {
  const start = after === undefined || after === null ? 0 : globalThis.Number(after);
  const end = start + PAGE_SIZE;
  return {
    nodes: Array.take(Array.drop(items, start), PAGE_SIZE),
    pageInfo: { hasNextPage: end < items.length, endCursor: globalThis.String(end) },
  };
};

/** A GraphQL error answer, as Linear gives it, with its `extensions.code`. */
export const responseError = (message: string, code: string) =>
  new GraphQLClientError.ResponseError({ errors: [{ message, extensions: { code } }] });

const notFound = (operation: string, what: string) =>
  new GraphQLClientError.GraphQLClientError({
    operation,
    reason: responseError(`Entity not found: ${what}`, "INPUT_ERROR"),
  });

/**
 * A Linear workspace in memory, behind the real `LinearClient` interface.
 * It answers each operation the way Linear does, as far as Narazu uses it.
 */
export const makeFakeLinear = (initial: FakeLinearState = initialLinearState) =>
  Effect.gen(function* () {
    const state = yield* Ref.make(initial);
    const nextId = yield* Ref.make(1);
    const newId = (prefix: string) =>
      Effect.map(Ref.getAndUpdate(nextId, Number.increment), (id) => `${prefix}-${id}`);

    /** Fails or refuses as the test asked, and otherwise runs `answer`. */
    const operation =
      <V, A>(
        name: string,
        answer: (variables: V) => Effect.Effect<A, GraphQLClientError.GraphQLClientError>,
      ) =>
      (variables: V) =>
        Effect.gen(function* () {
          const current = yield* Ref.get(state);
          const failure = Array.findFirst(current.failing, (failing) => failing.operation === name);
          if (Option.isSome(failure)) {
            return yield* new GraphQLClientError.GraphQLClientError({
              operation: name,
              reason: failure.value.reason,
            });
          }
          return yield* answer(variables);
        });
    const success = (name: string) =>
      Effect.map(Ref.get(state), (current) => !Array.contains(current.refusing, name));

    const stageOf = (release: FakeRelease) =>
      Effect.map(Ref.get(state), (current) =>
        Option.getOrThrow(
          Array.findFirst(
            Array.flatMap(current.pipelines, (candidate) => candidate.stages),
            (stage) => stage.id === release.stageId,
          ),
        ),
      );

    const asLedgerRelease = (release: FakeRelease) =>
      Effect.map(stageOf(release), (stage) => ({
        id: release.id,
        url: `https://linear.app/narazu/release/${release.id}`,
        version: release.version,
        commitSha: release.commitSha,
        updatedAt: DateTime.makeUnsafe("2026-12-16T00:00:00Z"),
        stage: { id: stage.id, type: stage.type },
        documents: { nodes: release.documents },
        links: pageOf(Array.map(release.links, (link) => ({ url: link.url }))),
        issues: pageOf(Array.map(release.issues, (identifier) => ({ identifier }))),
      }));

    const releasesWhere = (keep: (release: FakeRelease, stage: FakeStage) => boolean) =>
      Effect.gen(function* () {
        const current = yield* Ref.get(state);
        const nodes = [];
        for (const release of current.releases) {
          if (keep(release, yield* stageOf(release))) nodes.push(yield* asLedgerRelease(release));
        }
        return { releases: { nodes } };
      });

    const changeRelease = (id: string, change: (release: FakeRelease) => FakeRelease) =>
      Ref.update(state, (current) => ({
        ...current,
        releases: Array.map(current.releases, (release) =>
          release.id === id ? change(release) : release,
        ),
      }));

    const findRelease = (operationName: string, id: string) =>
      Effect.flatMap(Ref.get(state), (current) =>
        Effect.mapError(
          Effect.fromOption(Array.findFirst(current.releases, (release) => release.id === id)),
          () => notFound(operationName, `Release ${id}`),
        ),
      );

    /** Does what a mutation's field does, unless the test has Linear refuse it, and says whether it did. */
    const unlessRefused = <E>(name: string, change: Effect.Effect<void, E>) =>
      Effect.tap(success(name), (succeeded) => (succeeded ? change : Effect.void));

    const createRelease = (input: ReleaseOpen.Variables["release"]) =>
      unlessRefused(
        "ReleaseCreate",
        Ref.update(state, (current) => ({
          ...current,
          releases: Array.append(current.releases, {
            id: input.id ?? "",
            pipelineId: input.pipelineId,
            name: input.name,
            version: input.version ?? null,
            commitSha: input.commitSha ?? null,
            stageId: input.stageId ?? "",
            documents: [],
            links: [],
            issues: [],
          }),
        })),
      );

    const updateRelease = (
      operationName: string,
      id: string,
      input: ReleaseUpdate.Variables["input"],
    ) =>
      Effect.andThen(
        findRelease(operationName, id),
        unlessRefused(
          "ReleaseUpdate",
          changeRelease(id, (release) => ({
            ...release,
            name: input.name ?? release.name,
            version: input.version ?? release.version,
            commitSha: input.commitSha ?? release.commitSha,
            stageId: input.stageId ?? release.stageId,
          })),
        ),
      );

    const createDocument = (input: DocumentCreate.Variables["input"]) =>
      Effect.flatMap(newId("document"), (id) =>
        unlessRefused(
          "DocumentCreate",
          changeRelease(input.releaseId ?? "", (release) => ({
            ...release,
            documents: Array.append(release.documents, {
              id,
              title: input.title,
              content: input.content ?? "",
            }),
          })),
        ),
      );

    const updateDocument = (id: string, input: DocumentUpdate.Variables["input"]) =>
      unlessRefused(
        "DocumentUpdate",
        Ref.update(state, (current) => ({
          ...current,
          releases: Array.map(current.releases, (release) => ({
            ...release,
            documents: Array.map(release.documents, (document) =>
              document.id === id
                ? { ...document, content: input.content ?? document.content }
                : document,
            ),
          })),
        })),
      );

    const createLink = (input: LinkCreate.Variables["input"]) =>
      unlessRefused(
        "LinkCreate",
        changeRelease(input.releaseId ?? "", (release) => ({
          ...release,
          links: Array.append(release.links, { url: input.url, label: input.label }),
        })),
      );

    const client = LinearClient.layerTest({
      Pipeline: operation("Pipeline", ({ id }: { readonly id: string }) =>
        Effect.gen(function* () {
          const current = yield* Ref.get(state);
          const found = yield* Effect.mapError(
            Effect.fromOption(
              Array.findFirst(
                current.pipelines,
                (candidate) => candidate.id === id || candidate.slug === id,
              ),
            ),
            () => notFound("Pipeline", `ReleasePipeline ${id}`),
          );
          return {
            releasePipeline: {
              id: found.id,
              name: found.name,
              type: found.type,
              rolloverIssuesOnCompletion: found.rolloverIssuesOnCompletion,
              url: `https://linear.app/narazu/pipeline/${found.slug}`,
              stages: { nodes: found.stages },
            },
          };
        }),
      ),

      Release: operation("Release", ({ id }: { readonly id: string }) =>
        Effect.gen(function* () {
          const release = yield* findRelease("Release", id);
          return {
            release: { pipeline: { id: release.pipelineId }, ...(yield* asLedgerRelease(release)) },
          };
        }),
      ),

      ReleaseLinks: operation(
        "ReleaseLinks",
        ({ id, after }: { readonly id: string; readonly after?: string | null | undefined }) =>
          Effect.map(findRelease("ReleaseLinks", id), (release) => ({
            release: {
              links: pageOf(
                Array.map(release.links, (link) => ({ url: link.url })),
                after,
              ),
            },
          })),
      ),

      ReleaseIssues: operation(
        "ReleaseIssues",
        ({ id, after }: { readonly id: string; readonly after?: string | null | undefined }) =>
          Effect.map(findRelease("ReleaseIssues", id), (release) => ({
            release: {
              issues: pageOf(
                Array.map(release.issues, (identifier) => ({ identifier })),
                after,
              ),
            },
          })),
      ),

      OpenReleases: operation("OpenReleases", ({ pipeline: id }: { readonly pipeline: string }) =>
        releasesWhere((release, stage) => release.pipelineId === id && stage.type === "started"),
      ),

      PromotedRelease: operation(
        "PromotedRelease",
        ({ pipeline: id, version }: { readonly pipeline: string; readonly version: string }) =>
          releasesWhere(
            (release, stage) =>
              release.pipelineId === id &&
              stage.type === "completed" &&
              release.version === version,
          ),
      ),

      // The mutations' fields run in order, and each can be refused by itself.
      ReleaseOpen: operation("ReleaseOpen", ({ release, document, link }) =>
        Effect.gen(function* () {
          const created = yield* createRelease(release);
          const written = yield* createDocument(document);
          const linked = yield* createLink(link);
          return {
            releaseCreate: { success: created },
            documentCreate: { success: written },
            entityExternalLinkCreate: { success: linked },
          };
        }),
      ),

      ReleaseAndStateUpdate: operation(
        "ReleaseAndStateUpdate",
        ({ releaseId, release, documentId, document }) =>
          Effect.gen(function* () {
            const updated = yield* updateRelease("ReleaseAndStateUpdate", releaseId, release);
            const written = yield* updateDocument(documentId, document);
            return { releaseUpdate: { success: updated }, documentUpdate: { success: written } };
          }),
      ),

      ReleaseUpdate: operation("ReleaseUpdate", ({ id, input }) =>
        Effect.map(updateRelease("ReleaseUpdate", id, input), (updated) => ({
          releaseUpdate: { success: updated },
        })),
      ),

      DocumentCreate: operation("DocumentCreate", ({ input }) =>
        Effect.map(createDocument(input), (written) => ({ documentCreate: { success: written } })),
      ),

      DocumentUpdate: operation("DocumentUpdate", ({ id, input }) =>
        Effect.map(updateDocument(id, input), (written) => ({
          documentUpdate: { success: written },
        })),
      ),

      IssueByNumber: operation(
        "IssueByNumber",
        ({ team, number }: { readonly team: string; readonly number: number }) =>
          Effect.map(Ref.get(state), (current) => ({
            issues: {
              nodes: Array.map(
                Array.filter(current.issues, (identifier) => identifier === `${team}-${number}`),
                (identifier) => ({ identifier }),
              ),
            },
          })),
      ),

      AttachmentsForUrl: operation("AttachmentsForUrl", ({ url }: { readonly url: string }) =>
        Effect.map(Ref.get(state), (current) => ({
          attachmentsForURL: {
            nodes: Array.map(
              Array.filter(current.attachments, (attachment) => attachment.url === url),
              (attachment) => ({ issue: { identifier: attachment.issue } }),
            ),
          },
        })),
      ),

      IssueToReleaseCreate: operation("IssueToReleaseCreate", ({ input }) =>
        Effect.gen(function* () {
          yield* findRelease("IssueToReleaseCreate", input.releaseId);
          const current = yield* Ref.get(state);
          if (!Array.contains(current.issues, input.issueId)) {
            return yield* notFound("IssueToReleaseCreate", `Issue ${input.issueId}`);
          }
          const succeeded = yield* success("IssueToReleaseCreate");
          if (succeeded) {
            yield* changeRelease(input.releaseId, (release) => ({
              ...release,
              issues: Array.append(release.issues, input.issueId),
            }));
          }
          return { issueToReleaseCreate: { success: succeeded } };
        }),
      ),

      LinkCreate: operation("LinkCreate", ({ input }) =>
        Effect.map(createLink(input), (linked) => ({
          entityExternalLinkCreate: { success: linked },
        })),
      ),
    });

    return { client, state };
  });

/** The Linear ledger over a fake Linear workspace, and the workspace's state, for tests to inspect. */
export const fakeLinearLedger = (
  initial: FakeLinearState = initialLinearState,
  configuration: LinearConfiguration = linearConfiguration,
) =>
  Effect.map(makeFakeLinear(initial), ({ client, state }) => ({
    layer: linearLedger(configuration).pipe(Layer.provide(client)),
    state,
  }));

/** The Linear ledger over a fresh fake Linear workspace, for the contract tests. */
export const fakeLinearLedgerLayer = Layer.unwrap(
  Effect.map(fakeLinearLedger(), ({ layer }) => layer),
);

/** The Linear issue tracker over a fake Linear workspace, and the workspace's state. */
export const fakeLinearIssueTracker = (initial: FakeLinearState = initialLinearState) =>
  Effect.map(makeFakeLinear(initial), ({ client, state }) => ({
    layer: linearIssueTracker.pipe(Layer.provide(client)),
    state,
  }));
