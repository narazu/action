import { Effect, Fiber } from "effect";
import { TestClock } from "effect/testing";

/** Runs an effect that waits before it sends a request again, without the wait. */
export const withoutWaiting = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.gen(function* () {
    const fiber = yield* Effect.forkChild(effect);
    yield* TestClock.adjust("5 minutes");
    return yield* Fiber.join(fiber);
  });
