import { Array, Effect, Option, Record, Ref } from "effect";
import { TagError, TagTakenError, Tags } from "../../src/tags.ts";
import type { TestRepository } from "./repository.ts";

/** A tag the fake made, as `narazu/action/promote` asked for it. */
export interface FakeTag {
  readonly name: string;
  readonly commit: string;
  readonly message: string;
}

/** Everything the fake tags hold, for tests to set up and inspect. */
export interface FakeTagsState {
  /** The tags it made, oldest first. */
  readonly created: ReadonlyArray<FakeTag>;
  /** Tags the repository's host has, by name, on these commits, that the checkout doesn't. */
  readonly elsewhere: Record.ReadonlyRecord<string, string>;
  /** Why every request fails, while it's set. */
  readonly failing: Option.Option<TagError["reason"]>;
}

/**
 * The repository's tags, faked like GitHub's: a tag of a name that's there
 * already succeeds as `Existing` on its own commit, and is taken on another.
 * A tag it makes is also made in the test repository, as the next run's
 * checkout would fetch it.
 */
export const makeFakeTags = (repository: TestRepository) =>
  Effect.gen(function* () {
    const state = yield* Ref.make<FakeTagsState>({
      created: [],
      elsewhere: {},
      failing: Option.none(),
    });

    const tags = Tags.of({
      create: (name, commit, message) =>
        Effect.gen(function* () {
          const current = yield* Ref.get(state);
          if (Option.isSome(current.failing)) {
            return yield* new TagError({ tag: name, reason: current.failing.value });
          }
          const existing = Option.orElse(
            Option.map(
              Array.findFirst(current.created, (tag) => tag.name === name),
              (tag) => tag.commit,
            ),
            () => Record.get(current.elsewhere, name),
          );
          if (Option.isSome(existing)) {
            if (existing.value !== commit) return yield* new TagTakenError({ tag: name });
            return "Existing" as const;
          }
          yield* Ref.update(state, (before) => ({
            ...before,
            created: Array.append(before.created, { name, commit, message }),
          }));
          yield* Effect.orDie(repository.tag(name, commit));
          return "Created" as const;
        }),
    });
    return { tags, state };
  });
