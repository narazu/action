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
> Narazu is in early development. This repository is a template: the actions aren't written yet.

Using Narazu (the actions, their inputs and outputs, setting up Linear) will be documented in the
**[documentation repository](https://github.com/narazu/documentation)**. This repository's READMEs are about the code.

## How it fits together

- **One script, separate actions.** The release logic is a single script, split into actions that each do one step. Narazu records deployments; it doesn't make them.
- **Stages.** A release is deployed to environments, can be roadblocked, and is promoted when it's ready. Its stage is kept in a ledger, such as Linear.
- **The tip.** Each origin (`main`, say) has at most one unpromoted release, which every new deployment from it updates.
- **Promotion.** Promoting a release tags it and publishes it to the other backends, such as GitHub Releases.

The [glossary](https://github.com/narazu/documentation/blob/main/GLOSSARY.md) defines these terms.

## Development

To be written with the first action.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Licensed under the [MIT License](LICENSE).
