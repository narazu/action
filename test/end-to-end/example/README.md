# Narazu example

A minimal app whose workflows use [Narazu](https://github.com/narazu/action) to release in stages. It's the [documentation](https://github.com/narazu/documentation)'s working example, and the sandbox Narazu's end-to-end tests run against, so its history, tags and releases are reset often. Its files come from [`test/end-to-end/example/`](https://github.com/narazu/action/tree/main/test/end-to-end/example) in narazu/action: change them there.

The app is one file, [`src/greeting.js`](src/greeting.js). Nothing is really deployed: each deployment step is an `echo`, where your workflow would deploy.

## How it releases

[`.github/narazu.yaml`](.github/narazu.yaml) configures Narazu:

- **Origins:** releases come from `main` and from `hotfix/*` branches.
- **Environments:** `dev` and `staging`. Production isn't an environment: promoting a release takes it to production.
- **Backends:** Linear holds each release and its stage, in one release pipeline per origin. GitHub Releases shows each promoted release.

The workflows:

| Workflow                                                   | Runs on                        | What it does                                                                                                    |
| ---------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| [Deploy to dev](.github/workflows/deploy-dev.yaml)         | A push to `main` or `hotfix/*` | Deploys to `dev`. The first deployment from an origin opens its release in Linear, and the next ones update it. |
| [Deploy to staging](.github/workflows/deploy-staging.yaml) | Run by hand, on a branch       | Deploys to `staging`, and moves the release to the staging stage.                                               |
| [Roadblock](.github/workflows/roadblock.yaml)              | Run by hand, on a branch       | Raises a roadblock on the branch's release, which stops it from being promoted, or dismisses one.               |
| [Promote](.github/workflows/promote.yaml)                  | Run by hand, on a branch       | Promotes the branch's release: tags it, completes its Linear release and creates its GitHub release.            |
| [Release](.github/workflows/release.yaml)                  | A `v*` tag                     | Publishes the promoted release.                                                                                 |

Promote creates the tag with a GitHub App's token. A tag created with the workflow's own `GITHUB_TOKEN` wouldn't start the Release workflow, because GitHub doesn't start workflows for what that token does.

## Versions

Narazu works each release's version out from its commits' [Conventional Commits](https://www.conventionalcommits.org) types: a `fix` bumps the patch version, a `feat` the minor version, and a breaking change the major version.

## License

[MIT](LICENSE).
