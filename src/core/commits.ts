import { Option } from "effect";

/** A commit as Git gives it. */
export interface Commit {
  readonly sha: string;
  readonly message: string;
}

/** What Narazu reads from a commit's message. */
export interface ParsedCommit {
  readonly sha: string;
  /** The Conventional Commits type, lowercased, if the subject has one. */
  readonly type: Option.Option<string>;
  /** A `!` after the type or scope, or a `BREAKING CHANGE:` footer. */
  readonly breaking: boolean;
  /** The SHA (possibly abbreviated) from a `This reverts commit <SHA>.` line, if there is one. */
  readonly reverts: Option.Option<string>;
}

// type(scope)!: description
const SUBJECT = /^(?<type>[A-Za-z][\w-]*)(?:\([^()\r\n]*\))?(?<bang>!)?: \S/;
const BREAKING_FOOTER = /^BREAKING[ -]CHANGE: /m;
// The line `git revert` writes at the end of the message. A message can quote
// others (a squashed branch, say), so the last one is the one that counts.
const REVERTS = /^This reverts commit (?<sha>[0-9a-f]{7,40})\b/gm;

export function parseCommit(commit: Commit): ParsedCommit {
  const subject = commit.message.split(/\r?\n/, 1)[0] ?? "";
  const match = SUBJECT.exec(subject);
  return {
    sha: commit.sha,
    type: Option.fromNullishOr(match?.groups?.type?.toLowerCase()),
    breaking: match?.groups?.bang !== undefined || BREAKING_FOOTER.test(commit.message),
    reverts: Option.fromNullishOr([...commit.message.matchAll(REVERTS)].at(-1)?.groups?.sha),
  };
}
