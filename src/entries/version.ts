import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Cause, Effect, Layer, Predicate } from "effect";
import { version } from "../actions/version.ts";
import { Git } from "../git.ts";
import { Runner } from "../runner.ts";

const live = Layer.mergeAll(Git.layer, Runner.layer).pipe(Layer.provideMerge(NodeServices.layer));

version().pipe(
  // Report the failure the way GitHub shows it: the expected errors' own
  // message, or the whole cause for anything unexpected.
  Effect.tapCause((cause) =>
    Effect.gen(function* () {
      const runner = yield* Runner;
      const failure = Cause.findErrorOption(cause);
      yield* runner.error(
        failure._tag === "Some" && Predicate.hasProperty(failure.value, "message")
          ? String(failure.value.message)
          : Cause.pretty(cause),
      );
    }),
  ),
  Effect.provide(live),
  NodeRuntime.runMain({ disableErrorReporting: true }),
);
