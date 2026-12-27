import { Array, Effect, Number, Option, Ref } from "effect";
import type { Snapshot } from "../../src/core/release.ts";
import { type Publisher, PublishError } from "../../src/publisher.ts";

/**
 * A publisher that records what it's sent, and fails with `failing`'s
 * reason while it's set. Like a real one, it writes each release once: one
 * it has already gets its URL again.
 */
export const makeFakePublisher = (name: string, title: string) =>
  Effect.gen(function* () {
    /** The snapshots it wrote, oldest first. */
    const written = yield* Ref.make<ReadonlyArray<Snapshot>>([]);
    /** How many times it was asked to publish. */
    const asked = yield* Ref.make(0);
    const failing = yield* Ref.make(Option.none<PublishError["reason"]>());

    const publisher: Publisher = {
      name,
      title,
      publish: (snapshot) =>
        Effect.gen(function* () {
          yield* Ref.update(asked, Number.increment);
          const reason = yield* Ref.get(failing);
          if (Option.isSome(reason)) {
            return yield* new PublishError({ tag: snapshot.promotion.tag, reason: reason.value });
          }
          const before = yield* Ref.get(written);
          if (!Array.some(before, (sent) => sent.promotion.tag === snapshot.promotion.tag)) {
            yield* Ref.set(written, Array.append(before, snapshot));
          }
          return `https://${name}.example.com/${snapshot.promotion.tag}`;
        }),
    };
    return { publisher, written, asked, failing };
  });

export type FakePublisher = Effect.Success<ReturnType<typeof makeFakePublisher>>;
