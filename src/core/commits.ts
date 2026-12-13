/** A commit as Git gives it. */
export interface Commit {
  readonly sha: string;
  readonly message: string;
}

/** What Narazu reads from a commit's message. */
export interface ParsedCommit {
  readonly sha: string;
  /** The Conventional Commits type, lowercased, or null if the subject has none. */
  readonly type: string | null;
  /** A `!` after the type or scope, or a `BREAKING CHANGE:` footer. */
  readonly breaking: boolean;
  /** The SHA (possibly abbreviated) from a `This reverts commit <SHA>.` line, or null. */
  readonly reverts: string | null;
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
    type: match?.groups?.type?.toLowerCase() ?? null,
    breaking: match?.groups?.bang !== undefined || BREAKING_FOOTER.test(commit.message),
    reverts: [...commit.message.matchAll(REVERTS)].at(-1)?.groups?.sha ?? null,
  };
}
