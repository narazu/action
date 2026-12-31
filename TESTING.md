# Testing Narazu

How Narazu is tested, from the fastest tests to the most realistic. The terms used here (release, origin, ledger, publisher, promote, ...) are defined in the [glossary](https://github.com/narazu/documentation/blob/main/GLOSSARY.md).

> [!NOTE]
> This is the plan: not every action is written yet. Narazu is written in TypeScript, as JavaScript actions.

| Layer                             | What it tests                                | Against                                  | When it runs                                                              |
| --------------------------------- | -------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------- |
| [Unit](#unit-tests)               | The core's rules                             | Nothing external                         | Every pull request                                                        |
| [Integration](#integration-tests) | The core, actions and Git together           | Fake backends, real Git                  | Every pull request                                                        |
| [Contract](#contract-tests)       | Each backend against its service's interface | The fake, and real Linear and GitHub     | Pushes to `main`, pull requests that touch the Linear code, and on demand |
| [End to end](#end-to-end-tests)   | Narazu in a real repository's workflows      | `narazu/example`, real Linear and GitHub | Before every Narazu release, and on demand                                |

## How the code is split

Tests are cheap because the code keeps a **pure core** apart from everything external:

- **The core** knows nothing about GitHub or Linear. It works out versions (bumps, the base, projected and final versions), applies deployments and roadblocks to a release record, decides the stage a release can move to, and plans the steps of `narazu/action/promote`. It takes data and returns decisions.
- **Services** stand between the core and the outside. They're [Effect](https://effect.website) services, each with a live layer, and a test layer where a test needs to see or control what happens:
  - `Ledger`: reads and writes the origins' tips, marks a tip promoted, and keeps its snapshot. Each backend that can be the ledger is a layer of it, such as Linear's. Its test layer is a fake, in memory.
  - `IssueTracker`: the issues a deployment ships, from its commits and their pull requests. Each backend that can be the issue tracker is a layer of it, such as Linear's. Its test layer is a fake, in memory, which records what it was asked.
  - `Publishers`: the backends a promoted release is sent to, each of which publishes a snapshot and gives where it shows it. GitHub Releases is one. Its test layer is a list of fakes (`test/helpers/publisher.ts`), which record what they were sent, and fail on demand.
  - `Git`: checking the clone isn't shallow, commits in a range, as a stream, ancestry and reading tags. It has only a live layer: tests use real repositories.
  - `Tags`: creates the Git tag of a promoted release, where the repository is hosted. Its live layer is GitHub's API. Its test layer is a fake, in memory, which also tags the test repository, as the next run's checkout would fetch the tag.
  - `Runner`: outputs, notices and errors. Its test layer records them. Inputs and the `GITHUB_*` context come from the environment, through Effect's `Config`, so tests set them with a `ConfigProvider`.
  - Effect's own clock and random numbers, so tests control time and identity.

**Messages** that users read (errors, logs and notices) are checked with inline snapshots, `toMatchInlineSnapshot()`, so the whole text is in the test. To change one, change the code and run `pnpm test -u`, which rewrites the snapshots: the diff then shows the new wording, for review. A message with parts that change from run to run, such as a commit's SHA or a temporary path, keeps `toBe` or `toMatch`, and so does one checked in an `it.each` table, since Vitest refuses an inline snapshot that's checked more than once from the same line.

**Errors** say why something failed with a `reason`: a tagged error with fields, such as `TipTaken { origin, tip }` or `GitFailed { exitCode, output }`. Tests check failures by their reasons (`toMatchObject({ reason: { _tag, … } })`), not by their messages. Each error class's messages are checked in one place, with inline snapshots: `test/github-errors.test.ts`, `test/linear-errors.test.ts`, `test/service-errors.test.ts` and `test/action-errors.test.ts`.

A rule from the glossary belongs in the core, where a unit test can reach it. The core's tests are plain Vitest. Tests of anything that runs as an Effect use [`@effect/vitest`](https://www.npmjs.com/package/@effect/vitest), including its property tests, which generate inputs from schemas.

### Mutation tests

`pnpm test:mutation` runs [Stryker](https://stryker-mutator.io), which makes many small changes to `src/` (a `>` for a `>=`, a condition that's always true, a string left empty) and runs the tests against each. A change no test notices is a bug the tests would miss. The report is in `reports/mutation/index.html`. On your machine it runs two workers (CI takes every core), and only re-tests the mutants whose code or tests changed since your last run (`reports/stryker-incremental.json`): delete that file, or pass `--force`, to test them all. A full run takes a while, so it isn't part of `pnpm pipeline`: the [Mutation tests](.github/workflows/mutation.yaml) workflow runs it every Monday, and on demand, and keeps the report.

Every change should be caught, so the score stays at 100%, and a run with a survivor fails. When one survives, write the test that catches it. If it really can't make a difference, mark it in the source, with the reason:

```ts
// Stryker disable next-line EqualityOperator: when the two are equal, either answer is the same
return ORDER[first] >= ORDER[second] ? first : second;
```

The report lists marked changes as ignored, with their reasons, and leaves them out of the score.

Changes to names that only label something, such as a span's name in `Effect.fn` or `Effect.withSpan`, a service's id or an error's tag, need no mark: `stryker.ignorers.mjs` skips them everywhere. It skips the `concurrency` given to `Effect`'s functions too, which changes how fast the work goes, not what comes of it.

## Unit tests

Fast and deterministic, with nothing external.

- **Versions**, table-driven, one case per rule:
  - `fix` is a patch, `feat` beats `fix`, and `!` is a major, or a minor while the major version is 0.
  - A release of only `chore` commits is a patch.
  - The first release starts from `0.0.0`, or from `initial-version`.
  - A revert of a commit in the same release cancels its bump. A revert of a promoted commit is a patch.
- **Property tests** on versions: adding a commit and then its revert leaves the projected version unchanged. The highest bump wins, in any order of commits.
- **Stages:** a deployment resolves the roadblocks it fixes: those with no linked issues, and those with an issue it ships. `narazu/action/promote` refuses a roadblocked or promoted release. An undeclared environment fails, and so does a branch that matches no origin.
- **Roadblocks:** a roadblock's number is its place among the release's roadblocks, from 1. Dismissing refuses a number the release doesn't have, and a roadblock already cleared. The `issues` input is split on commas and whitespace, uppercased and deduplicated.
- **Snapshots:** a release's snapshot keeps its commits oldest first, each with its author and the bump it contributed, and the release's deployments, roadblocks and issues.
- **Configuration:** parsing and validating `.github/narazu.yaml`. One ledger at most, which names a backend that's set up under `backends`.
- **Action files:** each action's `action.yaml` holds an expression (`${{ }}`) only in an input's default. GitHub evaluates expressions anywhere in the file, descriptions included, and refuses to load an action whose expression uses a context it doesn't allow there, such as `secrets`.

## Integration tests

The core, the actions and Git together, with fake backends.

- **The fake backends** are in memory, and can be inspected: what's in the ledger, what the issue tracker was asked, what each publisher received.
- **Git is real.** Tests build throwaway repositories in a temporary folder, with real commits, tags, merges and rewritten history. That covers ancestry checks, collisions between origins (a hotfix promotes 1.2.1, and `main` then projects 1.2.2) and rewritten history, without faking Git.
- **Faults on demand for `narazu/action/promote`.** The fake fails wherever a test asks: before the tag, after the tag but before the ledger, or at one publisher of several. Running `narazu/action/promote` again must then be idempotent. It must not tag twice, it must finish the ledger, and it must retry only the failed publications, from the same snapshot.
- **The actions** run with their live layers, except the runner's test layer, and with simulated inputs and `GITHUB_*` variables. `test/helpers/action-world.ts` sets that up: a repository with the configuration file, the fake backends, and `runAction`.
- **Long histories:** `git log` is read as a stream, and a test with thousands of commits checks the result.

## Contract tests

A fake is only as good as its likeness to the real thing. **One suite of tests, written against the `Ledger` interface, runs against the fake and against each real backend** (`test/helpers/ledger-contract.ts`). If the fake passes and the Linear backend fails, the fake is wrong and gets fixed.

- **Linear, over a fake API** (`test/ledger.test.ts`): the suite runs against the Linear backend over `test/helpers/linear.ts`, which answers each GraphQL operation from memory. That checks the backend's own logic, but not that Linear answers the way the fake does.
- **Linear itself** (`test/linear-contract.test.ts`): the same suite, and the issue tracker's lookups, in the Narazu team of our own Linear workspace, on [two pipelines kept for these tests](#running-them-against-linear). It runs when `LINEAR_TEST_API_KEY` is set, and is skipped otherwise.
- **GitHub's tags** (`test/github-tags.test.ts`) run over a fake GitHub API (`test/helpers/github.ts`), which answers the Git operations Narazu calls from memory: what Narazu sends, tags already there, and GitHub's errors. They check why a request failed by the error's `reason`.
- **GitHub Releases** (`test/github-publisher.test.ts`) run over the same fake GitHub API, which answers the release operations too, with any status a test asks for. Its release notes only link the changes since the previous tag, so the tests check which tag Narazu asks GitHub to start from, not GitHub's own notes. They check failures by the error's `reason` too.
- **The Linear backend's own tests** (`test/linear-ledger.test.ts` and `test/linear-issue-tracker.test.ts`) use the same fake Linear API, for what the suite can't see: its checks of each pipeline when it starts, what it writes to Linear, releases people changed in Linear's UI, the issues it finds, and Linear's errors.
- **What the clients send** (`test/linear-requests.test.ts` and `test/github-client.test.ts`): the real clients, over an HTTP client that answers from memory. They check how many requests a long history takes, and which requests are sent again after a failure.
- **GitHub Releases:** a sandbox repository in the `narazu` organization.
- Tests name what they create uniquely, and clean it up afterwards.

### Running them against Linear

The tests have two permanent release pipelines in the Narazu team, `Narazu contract tests main` and `Narazu contract tests hotfix`, one for each origin (`test/helpers/linear-pipelines.ts`). **Each test moves every release in them to Linear's trash before it starts and after it ends**, so a run that was killed doesn't break the next one. Releases aren't archived, because an archived release keeps its version, and the next test uses it again. The tests refuse a pipeline with another name, or that belongs to any other team. `test/linear-pipelines.test.ts` checks all of this over the fake Linear API.

The [Linear contract tests](.github/workflows/linear-contract.yaml) workflow runs them on pushes to `main`, on pull requests that touch the code they cover, and by hand on any branch. It needs a secret, which pull requests from forks don't get: there the tests show up as skipped. To test one, a maintainer reads the change, pushes it to a branch of this repository, and runs the workflow on that branch. Whatever code runs there can read the key, so read it first.

On your machine, with a key limited as [below](#setting-up-linear):

```sh
LINEAR_TEST_API_KEY=... pnpm test test/linear-contract.test.ts
```

The variable isn't called `LINEAR_API_KEY`, which you may have set for something else, so `pnpm test` never writes to Linear by surprise.

People work in this workspace, so:

- The releases ship two issues made only for these tests, NAR-13 and NAR-14. Don't delete, close or archive them. No other issue is touched.
- Don't keep a release in the tests' pipelines, or rename them.
- Only one run can use the pipelines at a time. The workflow's runs wait for each other, but a run on your machine doesn't: check that the workflow isn't running first.

### Setting up Linear

A person does this once:

1. In Linear's release settings, create two **scheduled** pipelines that belong only to the Narazu team: `Narazu contract tests main`, with the slug `narazu-contract-tests-main`, and `Narazu contract tests hotfix`, with the slug `narazu-contract-tests-hotfix`. Give each the started stages `Dev`, `Staging` and `Roadblocked`, and keep Linear's own completed stage. This takes a workspace admin or an owner of the team.
2. Create an API key with the Read and Write permissions, **limited to the Narazu team**. Don't give it Admin: any code the workflow runs can read this key.
3. Add it to this repository as the Actions secret `LINEAR_TEST_API_KEY`, and run the workflow by hand. A run first checks that the key finds both issues and both pipelines, and says what's missing.
4. Check that no automation acts on the Narazu team's releases, or on issues when a release completes: it would act on the tests' too.

## End-to-end tests

Narazu in a real repository, the way a user runs it.

### The example repository

`narazu/example` is a minimal app whose workflows use Narazu:

- A push to `main` runs `narazu/action/version`, a stand-in deployment step (an `echo`), and `narazu/action/deploy` to `dev`.
- `hotfix/*` branches are a second origin.
- `workflow_dispatch` workflows deploy to `staging`, and run `narazu/action/roadblock` and `narazu/action/promote`. With two environments, the tests can check that a deployment moves a release between stages, and that a cleared roadblock returns it to the environment of its last deployment.
- Linear is the ledger and the issue tracker, with a permanent release pipeline for each origin in the Narazu team. GitHub Releases is a publisher.
- A workflow triggered by tags shows the difference between `GITHUB_TOKEN`, which doesn't start it, and a GitHub App token, which does.

It also serves as the documentation's working example.

### The driver

`test/end-to-end/scenarios.test.ts` runs scenarios against `narazu/example`. It pushes commits with Git, runs workflows through the GitHub API, waits for them, and checks their logs and the results in Linear and GitHub. The example's workflows use Narazu **at the commit under test**: the example's files live in `test/end-to-end/example/`, and each reset pushes them with every `narazu/action/…@main` replaced by that commit. A change to Narazu and to its example is tested together.

Each scenario starts from a reset example, with nothing promoted, so its versions start from 0.0.0:

1. A first `fix` projects 0.0.1. A `feat` makes it 0.1.0. Reverting the `feat` takes it back to 0.0.1.
2. A release deployed to `staging` is moved to the roadblocked stage in Linear, and `narazu/action/promote` refuses it. A deployment resolves the roadblock, and `narazu/action/promote` then creates the tag, the Linear release and the GitHub release. The tag starts the example's Release workflow.
3. A roadblock raised with `narazu/action/roadblock` is dismissed without a deployment, and the release is back in `staging`.
4. A hotfix origin promotes 0.0.1 while `main` projects 0.0.1. The next deployment from `main` projects 0.0.2.
5. A force-push rewrites history without the release's commit, deploying nothing. `narazu/action/promote` fails, since the repository doesn't have that commit. A deployment warns about it, and promoting then works.
6. A release marked promoted directly in Linear is reported as an inconsistency, and Narazu doesn't act on it. Narazu doesn't detect this yet (NAR-19), so this scenario waits for it.

### Running them

- **When:** before every Narazu release, and when a maintainer runs them. They're slow and depend on two outside services, so they aren't a check on every pull request.
- **One at a time:** a `concurrency` group serializes runs, since they share one sandbox.
- **Reset before, not after:** each scenario starts by deleting the example's tags and releases, deleting its branches but `main`, moving its Linear releases to the trash, and force-pushing `main` as one commit of the example's files. That commit says `[skip ci]`, so it deploys nothing. A failed run doesn't clean up after itself.
- **How:** the "End-to-end tests" workflow, run by hand on any branch. It needs `EXAMPLE_GITHUB_TOKEN`, a token from the narazu GitHub App for `narazu/example`, and the contract tests' `LINEAR_TEST_API_KEY`. Without them, `pnpm test` skips the scenarios. To run them on your machine, set both, and `NARAZU_COMMIT` to a pushed commit of this repository, then run `pnpm test:end-to-end`.

## Dogfooding

Once Narazu works end to end, Narazu releases itself: this repository gets its own `narazu.yaml`, with Linear as the ledger and GitHub Releases as a publisher. The end-to-end tests still run first, so a release of Narazu is tested before it releases itself.
