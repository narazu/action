import { NodeServices } from "@effect/platform-node";
import { describe, expect, it } from "@effect/vitest";
import { Array, Effect, FileSystem, Option, Path, Record, String } from "effect";

/** A step's `uses:` of an action from another repository, with its version comment. */
const USES = /^\s*(?:-\s+)?uses:\s*([\w.-]+\/[\w.-]+)(?:\/[\w./-]*)?@(\S+)(\s+#.*)?$/;

/** Each workflow in a folder, with the actions its steps use, by `file:line`. */
const actionsUsed = (folder: string) =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const directory = path.resolve(import.meta.dirname, "..", folder);
    const files = Array.sort(
      Array.filter(yield* fileSystem.readDirectory(directory), String.endsWith(".yaml")),
      String.Order,
    );
    const used: Array<{ where: string; action: string; pin: string }> = [];
    for (const file of files) {
      const lines = String.split(
        yield* fileSystem.readFileString(path.join(directory, file)),
        "\n",
      );
      for (const [index, line] of lines.entries()) {
        const match = USES.exec(line);
        if (match === null) continue;
        const [, action = "", reference = "", comment = ""] = match;
        used.push({
          where: `${folder}/${file}:${index + 1}`,
          action,
          pin: `${reference}${String.trimEnd(comment)}`,
        });
      }
    }
    return used;
  });

const OURS = ".github/workflows";
const EXAMPLE = "test/end-to-end/example/.github/workflows";

/** The actions used from other repositories: the end-to-end tests pin Narazu's own steps in the example. */
const thirdParty = (folder: string) =>
  Effect.map(
    actionsUsed(folder),
    Array.filter(({ action }) => action !== "narazu/action"),
  );

describe("the workflow files", () => {
  it.effect("pin every action to a commit, with its version in a comment", () =>
    Effect.gen(function* () {
      const used = [...(yield* thirdParty(OURS)), ...(yield* thirdParty(EXAMPLE))];
      expect(Array.filter(used, ({ pin }) => !/^[0-9a-f]{40} # v\d+\.\d+\.\d+$/.test(pin))).toEqual(
        [],
      );
    }).pipe(Effect.provide(NodeServices.layer)),
  );

  it.effect("pin each action to one commit", () =>
    Effect.gen(function* () {
      const pins = Record.map(
        Array.groupBy(yield* thirdParty(OURS), ({ action }) => action),
        (uses) => Array.dedupe(Array.map(uses, ({ pin }) => pin)),
      );
      expect(Record.filter(pins, (distinct) => distinct.length > 1)).toEqual({});
    }).pipe(Effect.provide(NodeServices.layer)),
  );

  // Dependabot reads workflows only from the root's `.github/workflows`, so it
  // updates ours but not the example's. Each action the example uses must be
  // pinned as ours are: when Dependabot moves ours, this fails until the
  // example follows.
  it.effect("pin the example's actions to the commits ours use", () =>
    Effect.gen(function* () {
      const ours = yield* thirdParty(OURS);
      const example = yield* thirdParty(EXAMPLE);
      const pins = Record.fromEntries(Array.map(ours, ({ action, pin }) => [action, pin]));
      expect(
        Record.fromEntries(
          Array.map(example, ({ where, action, pin }) => [where, `${action}@${pin}`]),
        ),
      ).toEqual(
        Record.fromEntries(
          Array.map(example, ({ where, action }) => [
            where,
            Option.match(Record.get(pins, action), {
              onNone: () =>
                `${action}: not used in .github/workflows, so Dependabot won't update it`,
              onSome: (pin) => `${action}@${pin}`,
            }),
          ]),
        ),
      );
    }).pipe(Effect.provide(NodeServices.layer)),
  );
});
