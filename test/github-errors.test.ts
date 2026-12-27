import { describe, expect, it } from "@effect/vitest";
import { Array, Option } from "effect";
import {
  GitHubAnswered,
  GitHubNotAllowed,
  GitHubRepositoryNotFound,
  GitHubUnreachable,
  GitHubUnreadable,
} from "../src/github/errors.ts";
import { ExistingReleaseUnreadable, PublishError } from "../src/publisher.ts";
import { ExistingTagUnreadable, TagError } from "../src/tags.ts";

const reasons = [
  new GitHubNotAllowed({ status: 403 }),
  new GitHubAnswered({
    status: 422,
    explanation: Option.some("Validation Failed. See the errors."),
    problems: ["object invalid", "ref is protected"],
  }),
  new GitHubAnswered({ status: 404, explanation: Option.some("Not Found"), problems: [] }),
  new GitHubAnswered({ status: 409, explanation: Option.none(), problems: ["sha missing"] }),
  new GitHubAnswered({ status: 500, explanation: Option.none(), problems: [] }),
  new GitHubUnreadable({ problem: 'Missing key at ["sha"]', cause: new Error("Missing key") }),
  new GitHubUnreachable({ problem: "getaddrinfo ENOTFOUND", cause: new Error("ENOTFOUND") }),
  new GitHubRepositoryNotFound({ repository: "narazu/example" }),
];

describe("The messages of GitHub's failures", () => {
  it("say what GitHub answered, and what to do", () => {
    expect(Array.map(reasons, (reason) => reason.message)).toMatchInlineSnapshot(`
      [
        "GitHub answered 403: the \`token\` input isn't allowed to. Give the job \`contents: write\`, or pass a token that can.",
        "GitHub answered 422: Validation Failed. See the errors: object invalid; ref is protected.",
        "GitHub answered 404: Not Found.",
        "GitHub answered 409: sha missing.",
        "GitHub answered 500.",
        "GitHub answered something Narazu can't read: Missing key at ["sha"]",
        "Narazu couldn't reach GitHub (getaddrinfo ENOTFOUND).",
        "GitHub can't find the repository narazu/example, or the \`token\` input can't see it.",
      ]
    `);
  });

  it("say which tag couldn't be created, and why", () => {
    expect([
      new TagError({ tag: "v1.3.0", reason: new GitHubNotAllowed({ status: 401 }) }).message,
      new TagError({
        tag: "v1.3.0",
        reason: new ExistingTagUnreadable({
          reason: new GitHubAnswered({ status: 500, explanation: Option.none(), problems: [] }),
        }),
      }).message,
    ]).toMatchInlineSnapshot(`
      [
        "Narazu couldn't create the tag v1.3.0. GitHub answered 401: the \`token\` input isn't allowed to. Give the job \`contents: write\`, or pass a token that can.",
        "Narazu couldn't create the tag v1.3.0. There's a tag of that name already, and Narazu couldn't read it: GitHub answered 500.",
      ]
    `);
  });

  it("say which release couldn't be created, and why", () => {
    expect([
      new PublishError({ tag: "v1.3.0", reason: new GitHubNotAllowed({ status: 403 }) }).message,
      new PublishError({
        tag: "v1.3.0",
        reason: new ExistingReleaseUnreadable({
          reason: new GitHubAnswered({ status: 500, explanation: Option.none(), problems: [] }),
        }),
      }).message,
    ]).toMatchInlineSnapshot(`
      [
        "Narazu couldn't create the release v1.3.0. GitHub answered 403: the \`token\` input isn't allowed to. Give the job \`contents: write\`, or pass a token that can.",
        "Narazu couldn't create the release v1.3.0. It looks for an earlier run's release of the tag first, and couldn't: GitHub answered 500.",
      ]
    `);
  });
});
