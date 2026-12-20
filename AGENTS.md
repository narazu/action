# Notes for agents

Read this before working on Narazu. People follow [CONTRIBUTING.md](CONTRIBUTING.md), and so do you.

## Effect

Narazu is written with [Effect](https://effect.website).

- **Before writing any Effect code, read `node_modules/effect/AGENTS.md` completely**, and follow its links when you need them.
- **Search `node_modules/effect/src`** for APIs the guide doesn't cover. It's the installed version, so trust it over what you remember: Effect 4 changed many APIs from Effect 3.

## Narazu's terms

The [glossary](https://github.com/narazu/documentation/blob/main/GLOSSARY.md) defines every term: release, origin, tip, stage, roadblock, promote, ledger, publisher and the rest. Use its words, with its meanings, in code, comments and docs. If the code needs a term the glossary doesn't have, or contradicts it, raise it with a person. Don't invent one.

## Code

- **No abbreviations.** Write `dependencies`, not `deps`, and no single-letter names. Shorten a word only when the short form is completely clear (`sha`, `cwd`, `CI`, `YAML`) or the glossary defines it.
- **Prefer Effect's helpers to the built-in ones** (`Array`, `String`, `Record`, `Option` and the rest), as much as possible. They give better types, such as `Option` instead of `undefined` and a `NonEmptyArray` from `String.split`, and they fit in a `pipe`. The same goes for Node's modules: use Effect's `FileSystem`, `Path` and `ChildProcess`, in tests too. `pnpm lint` runs Effect's own rules, which point these out. Importing Effect's `String` or `Array` hides the global one: write `globalThis.String(value)` to turn a value into a string.
- **The rules live in `src/core/`**, as plain functions with nothing about GitHub or Linear in them. Everything external is a service with a live layer and a test layer.
- **Tests:** [TESTING.md](TESTING.md) says which kind a change needs.

## Before you commit

- `pnpm pipeline` passes: typecheck, lint, formatting, tests and the generated code. `pnpm format` fixes formatting.
- `pnpm build` is run, and `dist/` committed with it. GitHub runs the actions from `dist/`, and CI fails if it's out of date.

## Pull requests

- **Don't push or open a pull request until a person has reviewed the change.**
- **Never tick a checklist box that states something about a person**, such as "I understand every line of this change" or the license box. Don't write that a person reviewed something unless they did.
- Say in the AI assistance section what you did.
