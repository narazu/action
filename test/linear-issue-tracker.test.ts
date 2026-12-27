import { describe, expect, it } from "@effect/vitest";
import { Array, Effect } from "effect";
import { GraphQLClientError } from "effect/graphql";
import { namedIdentifiers } from "../src/backends/linear/issue-tracker.ts";
import type { Commit } from "../src/core/commits.ts";
import { type Changes, IssueTracker } from "../src/issue-tracker.ts";
import { sha } from "./helpers/ledger-contract.ts";
import {
  type FakeLinearState,
  fakeLinearIssueTracker,
  initialLinearState,
  responseError,
} from "./helpers/linear.ts";

const PULL_REQUEST = "https://github.com/narazu/example/pull/5";

const commit = (message: string): Commit => ({ sha: sha("a"), author: "Ada", message });

/** The issues the Linear issue tracker finds the changes ship, over a fake Linear workspace. */
const shipped = (changes: Changes, initial: FakeLinearState = initialLinearState) =>
  Effect.gen(function* () {
    const { layer } = yield* fakeLinearIssueTracker(initial);
    return yield* Effect.provide(
      IssueTracker.use((issueTracker) => issueTracker.shipped(changes)),
      layer,
    );
  });

describe("namedIdentifiers", () => {
  it.each<[string, string, ReadonlyArray<string>]>([
    ["none", "fix: the ledger", []],
    ["one in the subject", "fix: the ledger (NAR-12)", ["NAR-12"]],
    ["several, each once", "Fixes NAR-12 and NAR-13.\n\nSee NAR-12.", ["NAR-12", "NAR-13"]],
    ["a lowercase branch name", "Merge pull request #5 from narazu/nar-2", ["NAR-2"]],
    ["team keys with digits", "fix: A1B-7", ["A1B-7"]],
    ["the same number in two teams", "fix: NAR-12 and WEB-12", ["NAR-12", "WEB-12"]],
    ["lookalikes, which only Linear can rule out", "Use UTF-8 and node-24", ["UTF-8", "NODE-24"]],
    ["nothing inside a longer word", "fix: xNAR-12y and NAR-12b", []],
  ])("finds %s", (_, message, expected) => {
    expect(
      Array.map(
        namedIdentifiers(message),
        (identifier) => `${identifier.team}-${identifier.number}`,
      ),
    ).toEqual(expected);
  });
});

describe("The Linear issue tracker", () => {
  it.effect("ships the issues the commits name, if Linear has them", () =>
    Effect.gen(function* () {
      const found = yield* shipped({
        commits: [commit("fix: the login (NAR-12)"), commit("chore: UTF-8, see nar-13 and NAR-99")],
        pullRequests: [],
      });
      expect(found).toEqual(["NAR-12", "NAR-13"]);
    }),
  );

  it.effect("ships the issues linked to the pull requests, after the named ones, each once", () =>
    Effect.gen(function* () {
      const found = yield* shipped(
        {
          commits: [commit("Fix the login (#5)\n\nNAR-14")],
          pullRequests: [PULL_REQUEST, "https://github.com/narazu/example/pull/6"],
        },
        {
          ...initialLinearState,
          attachments: [
            { url: PULL_REQUEST, issue: "NAR-12" },
            { url: PULL_REQUEST, issue: "NAR-14" },
            { url: "https://github.com/narazu/other/pull/5", issue: "NAR-15" },
          ],
        },
      );
      expect(found).toEqual(["NAR-14", "NAR-12"]);
    }),
  );

  it.effect("ships nothing when nothing is named or linked", () =>
    Effect.gen(function* () {
      expect(yield* shipped({ commits: [], pullRequests: [] })).toEqual([]);
    }),
  );

  const failing = (
    operation: string,
    reason: GraphQLClientError.GraphQLClientError["reason"],
  ): FakeLinearState => ({ ...initialLinearState, failing: [{ operation, reason }] });

  it.effect("says which issue it was looking for when Linear fails", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        shipped(
          { commits: [commit("fix: NAR-12")], pullRequests: [] },
          failing("IssueByNumber", responseError("Something broke", "INTERNAL_ERROR")),
        ),
      );
      expect(error).toMatchObject({
        _tag: "IssueTrackerError",
        reason: {
          _tag: "LinearAnswered",
          doing: "looking for the issue NAR-12",
          messages: ["Something broke"],
        },
      });
    }),
  );

  it.effect("says which pull request it was looking at when Linear fails", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        shipped(
          { commits: [], pullRequests: [PULL_REQUEST] },
          failing(
            "AttachmentsForUrl",
            new GraphQLClientError.TransportError({ description: "The connection was reset" }),
          ),
        ),
      );
      expect(error).toMatchObject({
        reason: {
          _tag: "LinearUnreachable",
          doing: `looking for the issues linked to ${PULL_REQUEST}`,
        },
      });
    }),
  );
});
