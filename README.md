<p align="center">
  <img src=".github/assets/narazu-logo.png" width="88" height="88" alt="">
</p>

<h1 align="center">Narazu</h1>

<p align="center">
  <strong>Release in stages. Promote when it's ready.</strong><br>
  A release action for software: separate GitHub Actions that record each deployment of a release,
  track its stages in Linear, and tag it when it's promoted.
</p>

<p align="center">
  <a href="https://github.com/narazu/documentation"><strong>Documentation</strong></a> ·
  <a href="https://github.com/narazu/action/discussions">Discussions</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-9c1009" alt="License: MIT"></a>
</p>

> [!NOTE]
> Narazu is in early development. Every action works, and Linear can be its ledger and its issue tracker. There are no publishers yet: promoting tags the release and marks it promoted in the ledger, and doesn't publish it anywhere else.
>
> The deploy action finds a pull request from the message GitHub writes for a squash merge or a merge commit. A rebase merge names no pull request, so for its commits, only the issue IDs in their messages are found.

Using Narazu (the actions, their inputs and outputs, setting up Linear) will be documented in the
**[documentation repository](https://github.com/narazu/documentation)**. This repository's READMEs are about the code.

## How it fits together

- **One script, separate actions.** The release logic is a single script, split into actions that each do one step. Narazu records deployments; it doesn't make them.
- **Stages.** A release is deployed to environments, can be roadblocked, and is promoted when it's ready. Its stage is kept in a ledger, such as Linear.
- **The tip.** Each origin (`main`, say) has at most one unpromoted release, which every new deployment from it updates.
- **Promotion.** Promoting a release tags it and publishes it to the other backends, such as GitHub Releases.

The [glossary](https://github.com/narazu/documentation/blob/main/GLOSSARY.md) defines these terms.

## Development

Narazu is written in TypeScript with [Effect](https://effect.website), and needs Node.js 24 and pnpm 12.

```sh
pnpm install
pnpm pipeline  # typecheck, lint (with Effect's rules), check formatting, test and check the generated code
pnpm format    # format everything with Oxfmt
pnpm build     # bundle the actions into dist/ with tsdown
pnpm test:mutation  # check that the tests catch bugs, with Stryker (a few minutes)
pnpm generate       # regenerate the GraphQL operations Narazu sends to Linear
pnpm linear:schema  # download Linear's latest schema, and regenerate
```

- `src/core/` holds the rules from the [glossary](https://github.com/narazu/documentation/blob/main/GLOSSARY.md), with nothing about GitHub or Linear in it.
- `src/git.ts`, `src/runner.ts` and `src/configuration.ts` reach outside: Git, the GitHub Actions runner and the configuration file. `Git` and `Runner` are Effect services.
- `src/ledger.ts` is the `Ledger` service: the origins' tips, and the snapshots of promoted releases. `src/issue-tracker.ts` is the `IssueTracker` service: the issues a deployment ships, which tell which roadblocks it fixes. `src/backends/` holds each backend, as a layer of each service it can provide, and `src/backends.ts` picks them from the configuration.
- `src/backends/linear/` keeps the ledger in Linear's releases, and finds the issues a deployment ships, with [`effect/graphql`](https://effect.website). Each operation is written in a `.graphql` file under `operations/`, and `@effect/graphql-generator` turns it into the `.graphql.ts` beside it, checked against Linear's schema in `schema.graphql`. Don't edit the generated files: change the `.graphql` file and run `pnpm generate`. CI fails if they're out of date. The [Linear schema](.github/workflows/linear-schema.yaml) workflow downloads the schema every week, and opens a pull request when it changes.
- `src/actions/` holds each action, as an Effect program that uses those services. `src/entries/` provides their live layers and runs it.
- Each action has a folder with its `action.yaml`, which runs its bundle from `dist/`. `dist/` is committed, because GitHub runs actions straight from the repository: rebuild it with every change, and CI checks that you did.

`pnpm pipeline` runs the checks at once, and reports every one that fails. They're listed in `pnpm-workspace.yaml`, which also denies what dependencies don't need to do, such as running build scripts.

`pnpm lint` runs Oxlint through `effect-tsgo`, which adds Effect's rules. `@effect/tsgo` supports exact versions of `oxlint` and `oxlint-tsgolint`, so the three are pinned: to upgrade Oxlint, upgrade all three to versions its README lists together.

[TESTING.md](TESTING.md) describes the tests.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Licensed under the [MIT License](LICENSE).
