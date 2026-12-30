import { describe, layer } from "@effect/vitest";
import { Config, Effect, Layer, Option } from "effect";
import { ledgerContractWith } from "./helpers/ledger-contract.ts";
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
    // Requests need the real clock, and the pipelines' names need real randomness.
    excludeTestServices: true,
    timeout: "2 minutes",
  })("The run's pipelines", (it) => {
    ledgerContractWith(it, "The Linear ledger", linearPipelinesLedger);
  });
});
