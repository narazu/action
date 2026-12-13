import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Commit } from "./core/commits.ts";

/** What Narazu needs from Git. Tests use a real repository, so there's one implementation. */
export interface Git {
  /** Whether the clone is shallow, which hides the commits and tags Narazu needs. */
  isShallow(): Promise<boolean>;
  /** The SHA of `HEAD`. */
  head(): Promise<string>;
  /** Every tag's name. */
  tags(): Promise<string[]>;
  /** The tags reachable from a commit: those on it or its ancestors. */
  tagsMergedInto(sha: string): Promise<string[]>;
  /** The tags on exactly this commit. */
  tagsPointingAt(sha: string): Promise<string[]>;
  /** The commits after the tag `fromTag` up to `to`, newest first. All of `to`'s history if `fromTag` is null. */
  commits(fromTag: string | null, to: string): Promise<Commit[]>;
}

const run = promisify(execFile);

// Separate commits and their fields in `git log` output.
const RECORD = "\x1e";
const FIELD = "\x1f";

export class CliGit implements Git {
  readonly #cwd: string;

  constructor(cwd: string) {
    this.#cwd = cwd;
  }

  async #git(...args: string[]): Promise<string> {
    const { stdout } = await run("git", args, { cwd: this.#cwd, maxBuffer: 256 * 1024 * 1024 });
    return stdout;
  }

  async #lines(...args: string[]): Promise<string[]> {
    return (await this.#git(...args)).split("\n").filter((line) => line !== "");
  }

  async isShallow(): Promise<boolean> {
    return (await this.#git("rev-parse", "--is-shallow-repository")).trim() === "true";
  }

  async head(): Promise<string> {
    return (await this.#git("rev-parse", "HEAD")).trim();
  }

  tags(): Promise<string[]> {
    return this.#lines("tag", "--list");
  }

  tagsMergedInto(sha: string): Promise<string[]> {
    return this.#lines("tag", "--list", "--merged", sha);
  }

  tagsPointingAt(sha: string): Promise<string[]> {
    return this.#lines("tag", "--list", "--points-at", sha);
  }

  async commits(fromTag: string | null, to: string): Promise<Commit[]> {
    const range = fromTag === null ? to : `refs/tags/${fromTag}..${to}`;
    const out = await this.#git("log", `--format=${RECORD}%H${FIELD}%B`, range, "--");
    return out
      .split(RECORD)
      .slice(1)
      .map((record) => {
        const [sha = "", message = ""] = record.split(FIELD);
        return { sha, message: message.trimEnd() };
      });
  }
}
