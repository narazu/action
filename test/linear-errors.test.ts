import { describe, expect, it } from "@effect/vitest";
import { Array } from "effect";
import {
  DocumentUnreadable,
  EnvironmentWithoutStage,
  LinearAnswered,
  LinearNotAllowed,
  LinearRefused,
  LinearUnreachable,
  LinearUnreadable,
  OriginWithoutPipeline,
  PipelineNotSetUp,
  ReleaseInOtherPipeline,
  SeveralTips,
  StateFromOtherOrigin,
} from "../src/backends/linear/failures.ts";
import { IssueTrackerError } from "../src/issue-tracker.ts";
import { LedgerError } from "../src/ledger.ts";

const RELEASE = "https://linear.app/narazu/release/1";
const doing = "reading the release 1";

describe("The messages of Linear's failures", () => {
  it("say what Narazu was doing, and what Linear answered", () => {
    expect(
      Array.map(
        [
          new LinearNotAllowed({
            doing,
            messages: ["Too many requests", "Authentication required"],
          }),
          new LinearAnswered({ doing, messages: ["Something broke", "Try again"] }),
          new LinearUnreadable({
            doing,
            problem: 'Expected string, got null at ["releases"]',
            cause: new Error("decode"),
          }),
          new LinearUnreachable({ doing, problem: "connection reset", cause: new Error("reset") }),
          new LinearRefused({ doing: "to update the release" }),
        ],
        (reason) => reason.message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "Linear failed while reading the release 1: Too many requests; Authentication required. Check the \`linear-api-key\` input: it must be a Linear API key that can read issues, and read and write releases. Keep the key in a repository secret, and set the input from it in your workflow, such as \`linear-api-key: \${{ secrets.LINEAR_API_KEY }}\`.",
        "Linear failed while reading the release 1: Something broke; Try again",
        "Linear failed while reading the release 1: Linear's answer isn't what Narazu expects (Expected string, got null at ["releases"]). Linear may have changed its API.",
        "Linear failed while reading the release 1: connection reset",
        "Linear refused to update the release, without saying why.",
      ]
    `);
  });

  it("say what's wrong with the Linear ledger, and what to do", () => {
    expect(
      Array.map(
        [
          new OriginWithoutPipeline({ origin: "beta" }),
          new EnvironmentWithoutStage({ environment: "production" }),
          new PipelineNotSetUp({
            pipeline: "Pipeline web",
            url: "https://linear.app/narazu/pipeline/web",
            origin: "main",
            problems: [
              "It has no completed stage, which promoted releases move to.",
              "It has no stage called `Roadblocked`, which roadblocked releases move to.",
            ],
          }),
          new DocumentUnreadable({ title: "Narazu", release: RELEASE, problem: "it's empty" }),
          new SeveralTips({ pipeline: "web", releases: [RELEASE, `${RELEASE}-copy`] }),
          new ReleaseInOtherPipeline({ release: RELEASE, origin: "main" }),
          new StateFromOtherOrigin({ release: RELEASE, origin: "main", stateOrigin: "hotfix" }),
        ],
        (reason) => reason.message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "The origin \`beta\` has no pipeline under \`backends.linear.pipelines\`.",
        "The environment \`production\` has no stage under \`backends.linear.environments\`.",
        "The Linear release pipeline \`Pipeline web\` (https://linear.app/narazu/pipeline/web), for the origin \`main\`, isn't set up for Narazu:
      - It has no completed stage, which promoted releases move to.
      - It has no stage called \`Roadblocked\`, which roadblocked releases move to.",
        "Narazu can't read the Narazu document of the release https://linear.app/narazu/release/1: it's empty. Narazu writes it, so it may have been edited by hand.",
        "Several open releases in the pipeline \`web\` have Narazu's state: https://linear.app/narazu/release/1, https://linear.app/narazu/release/1-copy. An origin has one tip at most, so all but one were opened outside Narazu, or by an older run. Move the others out of their started stage.",
        "The release https://linear.app/narazu/release/1 isn't in the pipeline of the origin \`main\`.",
        "The release https://linear.app/narazu/release/1 is in the pipeline of \`main\`, but its state says it's from \`hotfix\`.",
      ]
    `);
  });

  it("are the ledger's and the issue tracker's messages", () => {
    const reason = new LinearAnswered({ doing, messages: ["Something broke"] });
    expect([new LedgerError({ reason }).message, new IssueTrackerError({ reason }).message])
      .toMatchInlineSnapshot(`
      [
        "Linear failed while reading the release 1: Something broke",
        "Linear failed while reading the release 1: Something broke",
      ]
    `);
  });
});
