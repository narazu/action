import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect, Layer } from "effect";
import { promote } from "../actions/promote.ts";
import { Backends } from "../backends.ts";
import { Git } from "../git.ts";
import { reportFailure, Runner } from "../runner.ts";

// Stack traces point at src/, through dist/'s source map. See tsdown.config.ts.
process.setSourceMapsEnabled(true);

const live = Layer.mergeAll(Git.layer, Runner.layer, Backends.layer).pipe(
  Layer.provideMerge(NodeServices.layer),
);

promote.pipe(
  reportFailure,
  Effect.provide(live),
  NodeRuntime.runMain({ disableErrorReporting: true }),
);
