import { describe, expect, it } from "@effect/vitest";
import { Array } from "effect";
import { GitCouldNotRun, GitError, GitFailed } from "../src/git.ts";
import { LedgerError, LedgerNotABackend, NotPromoted, NotTip, TipTaken } from "../src/ledger.ts";
import {
  OutputFileMissing,
  OutputHasDelimiter,
  OutputUnwritable,
  RunnerError,
} from "../src/runner.ts";

describe("The messages of the services' errors", () => {
  it("say what the ledger refused, and why", () => {
    expect(
      Array.map(
        [
          new TipTaken({ origin: "main", tip: "release-1" }),
          new NotTip({ release: "release-1", origin: "main" }),
          new NotPromoted({ release: "release-1" }),
          new LedgerNotABackend({ ledger: "linear" }),
        ],
        (reason) => new LedgerError({ reason }).message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "The origin \`main\` already has a tip, release-1.",
        "The release release-1 isn't the tip of \`main\`.",
        "The release release-1 isn't promoted, so it has no publications.",
        "The ledger \`linear\` isn't set up under \`backends\`.",
      ]
    `);
  });

  it("say which `git` command failed, and how", () => {
    expect([
      new GitError({
        command: "git rev-parse HEAD",
        reason: new GitCouldNotRun({ cause: new Error("spawn git ENOENT") }),
      }).message,
      new GitError({
        command: "git log v9.9.9..HEAD",
        reason: new GitFailed({ exitCode: 128, output: "fatal: bad revision 'v9.9.9..HEAD'" }),
      }).message,
    ]).toMatchInlineSnapshot(`
      [
        "\`git rev-parse HEAD\` couldn't run: Error: spawn git ENOENT",
        "\`git log v9.9.9..HEAD\` failed with exit code 128: fatal: bad revision 'v9.9.9..HEAD'",
      ]
    `);
  });

  it("say what the runner couldn't be told", () => {
    expect(
      Array.map(
        [
          new OutputFileMissing(),
          new OutputHasDelimiter({ output: "version" }),
          new OutputUnwritable({ output: "version", cause: new Error("EISDIR") }),
        ],
        (reason) => new RunnerError({ reason }).message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "GITHUB_OUTPUT isn't set, so the action can't set outputs. Is it running in GitHub Actions?",
        "The value of the output version contains its delimiter, so it can't be set.",
        "Couldn't set the output version: Error: EISDIR",
      ]
    `);
  });
});
