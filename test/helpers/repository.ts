import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

// Keep the user's and the system's Git configuration (signing, hooks, ...) out of tests.
const ENVIRONMENT = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: "Narazu tests",
  GIT_AUTHOR_EMAIL: "tests@narazu.invalid",
  GIT_COMMITTER_NAME: "Narazu tests",
  GIT_COMMITTER_EMAIL: "tests@narazu.invalid",
};

/** A throwaway Git repository in a temporary folder. */
export class TestRepository {
  readonly directory: string;
  #counter = 0;

  private constructor(directory: string) {
    this.directory = directory;
  }

  static create(): TestRepository {
    const repository = new TestRepository(mkdtempSync(join(tmpdir(), "narazu-test-")));
    repository.git("init", "--quiet", "--initial-branch=main");
    return repository;
  }

  git(...gitArguments: string[]): string {
    return execFileSync("git", gitArguments, {
      cwd: this.directory,
      env: ENVIRONMENT,
      encoding: "utf8",
    }).trim();
  }

  /** Commits a change to a file, so every commit has a diff (which `git revert` needs). Returns the SHA. */
  commit(message: string): string {
    this.#counter += 1;
    writeFileSync(join(this.directory, `file-${this.#counter}.txt`), message);
    this.git("add", ".");
    // On standard input, since Linux limits one argument to 128 KiB, and a test needs a longer message.
    execFileSync("git", ["commit", "--quiet", "--file", "-"], {
      cwd: this.directory,
      env: ENVIRONMENT,
      input: message,
    });
    return this.head();
  }

  /**
   * Adds many commits on top of `HEAD` at once, much faster than {@link commit}.
   * They change no files, and the working tree isn't updated.
   */
  importCommits(messages: readonly string[]): void {
    const branch = this.git("symbolic-ref", "HEAD");
    const commands = messages.map((message, index) => {
      const from = index === 0 ? `from ${this.head()}\n` : "";
      const data = Buffer.byteLength(message);
      return `commit ${branch}\ncommitter Narazu tests <tests@narazu.invalid> ${index} +0000\ndata ${data}\n${message}\n${from}`;
    });
    execFileSync("git", ["fast-import", "--quiet"], {
      cwd: this.directory,
      env: ENVIRONMENT,
      input: commands.join("\n"),
    });
  }

  /** Reverts a commit the way `git revert` does, with its `This reverts commit` line. */
  revert(sha: string): string {
    this.git("revert", "--no-edit", sha);
    return this.head();
  }

  tag(name: string, ref = "HEAD"): void {
    this.git("tag", name, ref);
  }

  branch(name: string, from = "HEAD"): void {
    this.git("switch", "--quiet", "--create", name, from);
  }

  switch(name: string): void {
    this.git("switch", "--quiet", name);
  }

  merge(branch: string): void {
    this.git("merge", "--quiet", "--no-ff", "--no-edit", branch);
  }

  head(): string {
    return this.git("rev-parse", "HEAD");
  }

  write(path: string, content: string): void {
    mkdirSync(dirname(join(this.directory, path)), { recursive: true });
    writeFileSync(join(this.directory, path), content);
  }

  /** A shallow clone of this repository, as `actions/checkout` makes by default. */
  shallowClone(): TestRepository {
    const clone = new TestRepository(mkdtempSync(join(tmpdir(), "narazu-clone-")));
    execFileSync(
      "git",
      ["clone", "--quiet", "--depth=1", `file://${this.directory}`, clone.directory],
      {
        env: ENVIRONMENT,
      },
    );
    return clone;
  }

  remove(): void {
    rmSync(this.directory, { recursive: true, force: true });
  }
}
