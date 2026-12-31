import { describe, expect, layer } from "@effect/vitest";
import { Array, Config, Effect, Layer, Option } from "effect";
import { linearIssueTracker } from "../src/backends/linear/issue-tracker.ts";
import { IssueTracker } from "../src/issue-tracker.ts";
import { ledgerContractWith, sha } from "./helpers/ledger-contract.ts";
import {
  LINEAR_TEST_API_KEY,
  LinearPipelines,
  linearPipelinesLedger,
  liveLinearClients,
} from "./helpers/linear-pipelines.ts";

const key = Effect.runSync(Config.option(Config.String(LINEAR_TEST_API_KEY)));

// Against the real Linear, in the Narazu team (TESTING.md), when there's a key
// for it. Each test makes many requests, one after the other.
describe.skipIf(Option.isNone(key))("Real Linear", { timeout: 120_000 }, () => {
  layer(LinearPipelines.layer.pipe(Layer.provideMerge(liveLinearClients)), {
    // Requests need the real clock.
    excludeTestServices: true,
    timeout: "2 minutes",
  })("The tests' pipelines", (it) => {
    ledgerContractWith(it, "The Linear ledger", linearPipelinesLedger);

    // Only reads. There are enough of each that Narazu fills a request with
    // them, which has to stay under the points Linear allows one.
    it.effect("The Linear issue tracker finds issues by their names and pull requests", () =>
      Effect.gen(function* () {
        const names = ["NAR-13", "nar-14", ...Array.makeBy(60, (index) => `UTF-${index + 1}`)];
        const shipped = yield* IssueTracker.use((issueTracker) =>
          issueTracker.shipped({
            commits: Array.map(names, (name) => ({
              sha: sha("a"),
              author: "Ada",
              message: `fix: the login (${name})`,
            })),
            // Number 19 closed NAR-18, and Linear linked them.
            pullRequests: Array.makeBy(
              45,
              (index) => `https://github.com/narazu/action/pull/${index + 1}`,
            ),
          }),
        );
        expect(Array.take(shipped, 2)).toEqual(["NAR-13", "NAR-14"]);
        expect(shipped).toContain("NAR-18");
      }).pipe(Effect.provide(linearIssueTracker)),
    );
  });
});
