import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { Array, Effect, FileSystem, Path, Predicate, Record, Schema, String } from "effect";
import { YamlDocument } from "../src/yaml.ts";

/** Each action's folder: the folders at the repository's root with an `action.yaml`. */
const actionFiles = Effect.gen(function* () {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = path.resolve(import.meta.dirname, "..");
  const entries = yield* fileSystem.readDirectory(root);
  return yield* Effect.filter(
    Array.map(Array.sort(entries, String.Order), (entry) => path.join(root, entry, "action.yaml")),
    // `exists` fails, not false, when the entry is a file, such as `.gitignore`.
    (file) => Effect.orElseSucceed(fileSystem.exists(file), () => false),
  );
});

/** Every string in a YAML value, with the path of keys that leads to it. */
const strings = (value: unknown, path: ReadonlyArray<string> = []): Array<[string, string]> => {
  if (Predicate.isString(value)) return [[Array.join(path, "."), value]];
  if (Array.isArray(value)) {
    return Array.flatMap(value, (item, index) =>
      strings(item, [...path, globalThis.String(index)]),
    );
  }
  if (Predicate.isObject(value)) {
    return Array.flatMap(Record.toEntries(value), ([key, item]) => strings(item, [...path, key]));
  }
  return [];
};

describe("the action files", () => {
  it.effect("are found", () =>
    Effect.gen(function* () {
      const path = yield* Path.Path;
      const files = yield* actionFiles;
      expect(Array.map(files, (file) => path.basename(path.dirname(file)))).toEqual([
        "deploy",
        "promote",
        "roadblock",
        "version",
      ]);
    }).pipe(Effect.provide(NodeServices.layer)),
  );

  // GitHub evaluates `${{ }}` everywhere in an action's file, descriptions
  // included, and refuses to load the action if an expression uses a context
  // it doesn't allow there, such as `secrets`. Only an input's default may
  // hold one.
  it.effect("hold an expression only in an input's default", () =>
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      for (const file of yield* actionFiles) {
        const document = yield* Schema.decodeEffect(YamlDocument)(
          yield* fileSystem.readFileString(file),
        );
        const misplaced = Array.filter(
          strings(document),
          ([key, text]) => String.includes("${{")(text) && !/^inputs\.[^.]+\.default$/.test(key),
        );
        expect(
          Array.map(misplaced, ([key]) => key),
          path.basename(path.dirname(file)),
        ).toEqual([]);
      }
    }).pipe(Effect.provide(NodeServices.layer)),
  );
});
