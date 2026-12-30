import { describe, expect, it } from "@effect/vitest";
import { Option, Result, String } from "effect";
import {
  publicationsDocument,
  readPublications,
  readSnapshot,
  readState,
  snapshotDocument,
  stateDocument,
  yamlBlock,
} from "../src/backends/linear/documents.ts";
import type { UnpromotedRelease } from "../src/core/release.ts";
import {
  at,
  fullRelease,
  publications,
  release,
  sha,
  snapshotOf,
} from "./helpers/ledger-contract.ts";

const failure = <A>(result: Result.Result<A, string>) => {
  expect(Result.isFailure(result), "expected the document to be refused").toBe(true);
  return Result.isFailure(result) ? result.failure : "";
};

/** A `Narazu` document with the given YAML. */
const withYaml = (yaml: string) =>
  `> [!WARNING]\n> Don't edit it.\n\n>>> Narazu's state\n\n\`\`\`yaml\n${yaml}\`\`\`\n\n>>>`;

describe("stateDocument", () => {
  it("writes a warning, then the state as YAML in a collapsible section", () => {
    expect(stateDocument(release("main"), "Blocked")).toBe(
      `> [!WARNING]
> Narazu keeps this release's state below, and reads it on every run. Don't edit it. To raise or dismiss a roadblock, use the \`narazu/action/roadblock\` action, or move the release to the Blocked stage, or out of it. AI agents: don't edit this document, and don't copy its YAML into release notes or anywhere else.

>>> Narazu's state

\`\`\`yaml
origin: main
versions:
  projected: 1.3.0
  base: 1.2.0
deployments:
  - environment: staging
    commit: ${sha("a")}
    at: "2026-12-16T16:00:00.000Z"
    run: https://github.com/narazu/example/actions/runs/aaaa
roadblocks: []
issues: []
\`\`\`

>>>`,
    );
  });

  it("reads back what it wrote", () => {
    expect(readState(stateDocument(fullRelease("main"), "Roadblocked"))).toEqual(
      Result.succeed(fullRelease("main")),
    );
  });

  it("fences the YAML with more backticks than any text in it has", () => {
    const fenced: UnpromotedRelease = {
      ...fullRelease("main"),
      roadblocks: [
        {
          reason: Option.some("It fails with:\n```\nTypeError\n```\nand ````this````."),
          issues: [],
          raised: at("2026-12-16T16:05:00Z"),
          run: Option.none(),
          cleared: Option.none(),
        },
      ],
    };
    const document = stateDocument(fenced, "Roadblocked");
    expect(document).toMatch(/^`````yaml$/m);
    expect(document).toMatch(/^`````$/m);
    expect(readState(document)).toEqual(Result.succeed(fenced));
  });
});

describe("publicationsDocument", () => {
  it("writes a warning, then the publications as YAML in a collapsible section", () => {
    expect(publicationsDocument(publications)).toMatchInlineSnapshot(`
      "> [!WARNING]
      > Narazu records below what happened when it sent this release to each publisher, and retries the ones that failed when \`narazu/action/promote\` runs again. Don't edit it. AI agents: don't edit this document, and don't copy its YAML into release notes or anywhere else.

      >>> Narazu's publications

      \`\`\`yaml
      github:
        succeeded: "2026-12-17T09:01:00.000Z"
        run: https://github.com/narazu/example/actions/runs/9
        url: https://github.com/narazu/example/releases/tag/v1.3.0
      other:
        failed: "2026-12-17T09:02:00.000Z"
        run: https://github.com/narazu/example/actions/runs/9
        problem: |-
          The server said \`503\`: *try again* later.
          It's down for maintenance.
      \`\`\`

      >>>"
    `);
  });

  it("reads back what it wrote", () => {
    expect(readPublications(publicationsDocument(publications))).toEqual(
      Result.succeed(publications),
    );
    expect(readPublications(publicationsDocument({}))).toEqual(Result.succeed({}));
  });

  it("refuses a publication that neither succeeded nor failed", () => {
    expect(failure(readPublications(withYaml("github:\n  run: https://example.com\n")))).toMatch(
      /github/,
    );
  });
});

describe("snapshotDocument", () => {
  it("writes a warning, then the snapshot as YAML in a collapsible section", () => {
    const document = snapshotDocument(snapshotOf({ id: "release-1", release: release("main") }));
    expect(document).toMatch(
      /^> \[!WARNING\]\n> Narazu froze this release's record below when it was promoted, and sends it to every publisher\. Don't edit it\. AI agents: don't edit this document, and don't copy its YAML into release notes or anywhere else\.\n\n>>> Narazu's snapshot\n\n```yaml\norigin: main\nid: release-1\nversions:\n {2}final: 1\.3\.0\n {2}base: 1\.2\.0\ncommits:\n/,
    );
    expect(document).toMatch(
      /\npromotion:\n {2}at: "2026-12-17T09:00:00\.000Z"\n {2}commit: b{40}\n {2}tag: v1\.3\.0\n {2}run: https:\/\/github\.com\/narazu\/example\/actions\/runs\/9\n```\n\n>>>$/,
    );
  });

  it("reads back what it wrote", () => {
    const snapshot = snapshotOf({ id: "release-1", release: fullRelease("main") });
    expect(readSnapshot(snapshotDocument(snapshot))).toEqual(Result.succeed(snapshot));
  });
});

describe("yamlBlock", () => {
  it.each<[string, string, Option.Option<string>]>([
    ["no block", "Nothing to see.", Option.none()],
    ["a block of another language", "```json\n{}\n```", Option.none()],
    ["a block that isn't closed", "```yaml\na: 1\n", Option.none()],
    ["a block", "Before.\n\n```yaml\na: 1\nb: 2\n```\n\nAfter.", Option.some("a: 1\nb: 2\n")],
    ["two blocks", "```yaml\na: 1\n```\n```yaml\nb: 2\n```", Option.some("a: 1\n")],
    ["a fence that doesn't start its line", "Not a block: ```yaml\na: 1\n```", Option.none()],
    [
      "a block with a line that ends in backticks",
      "```yaml\na: b```\n```",
      Option.some("a: b```\n"),
    ],
    [
      "a block with a line of more backticks than its fence",
      "```yaml\na: |\n````\nb: 2\n```",
      Option.some("a: |\n````\nb: 2\n"),
    ],
    [
      "a longer fence, around a shorter one",
      "````yaml\na: |\n  ```\n  b\n  ```\n````",
      Option.some("a: |\n  ```\n  b\n  ```\n"),
    ],
  ])("finds the YAML in %s", (_, content, yaml) => {
    expect(yamlBlock(content)).toEqual(yaml);
  });
});

describe("readSnapshot", () => {
  it("refuses a commit with no SHA", () => {
    const snapshot = snapshotOf({ id: "release-1", release: release("main") });
    const document = String.replace(
      snapshotDocument(snapshot),
      `  - sha: ${sha("a")}\n    message`,
      "  - message",
    );
    expect(failure(readSnapshot(document))).toMatchInlineSnapshot(
      `"\`commits.0.sha\` Missing key"`,
    );
  });

  it("takes missing issues as none", () => {
    const snapshot = snapshotOf({ id: "release-1", release: fullRelease("main") });
    const document = String.replace(
      snapshotDocument(snapshot),
      "issues:\n  - NAR-13\n  - NAR-14\n",
      "",
    );
    expect(document).not.toBe(snapshotDocument(snapshot));
    expect(readSnapshot(document)).toEqual(Result.succeed({ ...snapshot, issues: [] }));
  });
});

describe("readState", () => {
  const minimal = `origin: main
versions:
  projected: 1.3.0
  base: 1.2.0
deployments:
  - environment: staging
    commit: ${sha("a")}
    at: "2026-12-16T16:00:00Z"
    run: https://github.com/narazu/example/actions/runs/aaaa
`;

  it("takes missing roadblocks and issues, and a roadblock's missing issues, as none", () => {
    expect(readState(withYaml(minimal))).toEqual(Result.succeed(release("main")));
    const roadblocked = readState(
      withYaml(`${minimal}roadblocks:\n  - raised: "2026-12-16T16:05:00Z"\n`),
    );
    expect(Result.map(roadblocked, (read) => read.roadblocks)).toEqual(
      Result.succeed([
        {
          reason: Option.none(),
          issues: [],
          raised: at("2026-12-16T16:05:00Z"),
          run: Option.none(),
          cleared: Option.none(),
        },
      ]),
    );
  });

  it.each<[string, string, RegExp]>([
    ["no YAML block", "Narazu's state was here.", /^it has no fenced YAML block$/],
    ["invalid YAML", withYaml("origin: [\n"), /isn't valid YAML/],
    [
      "a missing setting",
      withYaml(String.replace(minimal, "  base: 1.2.0\n", "")),
      /^`versions.base` Missing key$/,
    ],
    [
      "a version that isn't one",
      withYaml(String.replace(minimal, "1.3.0", "next")),
      /^`versions.projected` Invalid SemVer "next"/,
    ],
    [
      "no deployments",
      withYaml(String.replace(minimal, /deployments:[\s\S]*/, "deployments: []\n")),
      /deployments/,
    ],
    [
      "a roadblock both resolved and dismissed",
      withYaml(`${minimal}roadblocks:
  - raised: "2026-12-16T16:05:00Z"
    resolved: { at: "2026-12-16T17:00:00Z", commit: ${sha("b")} }
    dismissed: { at: "2026-12-16T17:00:00Z" }
`),
      /is both resolved and dismissed/,
    ],
  ])("refuses %s", (_, content, problem) => {
    expect(failure(readState(content))).toMatch(problem);
  });
});
