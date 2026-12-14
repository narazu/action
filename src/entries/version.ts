import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Effect, Layer } from "effect";
import { version } from "../actions/version.ts";
import { Git } from "../git.ts";
import { reportFailure, Runner } from "../runner.ts";

const live = Layer.mergeAll(Git.layer, Runner.layer).pipe(Layer.provideMerge(NodeServices.layer));

version().pipe(
  reportFailure,
  Effect.provide(live),
  NodeRuntime.runMain({ disableErrorReporting: true }),
);
