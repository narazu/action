import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect, Layer } from "effect";
import { roadblock } from "../actions/roadblock.ts";
import { Backends } from "../backends.ts";
import { reportFailure, Runner } from "../runner.ts";

// Stack traces point at src/, through dist/'s source map. See tsdown.config.ts.
process.setSourceMapsEnabled(true);

const live = Layer.mergeAll(Runner.layer, Backends.layer).pipe(
  Layer.provideMerge(NodeServices.layer),
);

roadblock.pipe(
  reportFailure,
  Effect.provide(live),
  NodeRuntime.runMain({ disableErrorReporting: true }),
);
