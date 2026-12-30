# Contributing to Narazu

This is the short version of how we work. It will grow into a full guide in the [documentation](https://github.com/narazu/documentation).

- **The critical rule: understand your code.** If you can't explain your change and how it fits the system without an AI tool's help, don't submit it.
- **Disclose AI use.** Name the tool and how much it did, in the pull request. A human reads and edits everything sent to the project.
- **Bugs:** search issues and discussions (closed ones too), then file a bug report with the issue form. Fill it in completely.
- **Ideas and questions:** open a discussion (Ideas, Q&A). A maintainer turns a well-defined idea into an issue.
- **Pull requests implement an issue.** Small fixes can go straight to a pull request; anything non-trivial starts with an issue so we agree on the shape first. Don't use a pull request to design a feature.
- **Set up:** see [Development](README.md#development) in the README. Commit `dist/` rebuilt with `pnpm build`.
- **Tests are required**, in the smallest kind that covers the change. Anything only tested against a fake of an external service (GitHub, Linear, ...) is said so in the pull request. [TESTING.md](TESTING.md) describes the kinds of tests and when each runs.
- **Workflows pin every action to a full commit SHA**, with its version in a comment, such as `actions/checkout@<sha> # v5.1.0`. A tag can be moved to other code by whoever controls the action; a commit can't. Dependabot opens a pull request when a new version comes out.
- **Commits** say what changed and why in the subject, explain behavior and reasoning in the body, and stay focused.
- **License:** contributions are licensed under the [MIT License](LICENSE), like the rest of Narazu.

Security issues: use the repository's Security tab ("Report a vulnerability"), not a public issue.

Adapted from [Ghostty's contributing guide](https://github.com/ghostty-org/ghostty/blob/main/CONTRIBUTING.md), © Mitchell Hashimoto and Ghostty contributors, MIT License.
