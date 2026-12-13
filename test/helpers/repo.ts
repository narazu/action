import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

// Keep the user's and the system's Git configuration (signing, hooks, ...) out of tests.
const ENV = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: "Narazu tests",
  GIT_AUTHOR_EMAIL: "tests@narazu.invalid",
  GIT_COMMITTER_NAME: "Narazu tests",
  GIT_COMMITTER_EMAIL: "tests@narazu.invalid",
};

/** A throwaway Git repository in a temporary folder. */
export class TestRepo {
  readonly dir: string;
  #counter = 0;

  private constructor(dir: string) {
    this.dir = dir;
  }

  static create(): TestRepo {
    const repo = new TestRepo(mkdtempSync(join(tmpdir(), "narazu-test-")));
    repo.git("init", "--quiet", "--initial-branch=main");
    return repo;
  }

  git(...args: string[]): string {
    return execFileSync("git", args, { cwd: this.dir, env: ENV, encoding: "utf8" }).trim();
  }

  /** Commits a change to a file, so every commit has a diff (which `git revert` needs). Returns the SHA. */
  commit(message: string): string {
    this.#counter += 1;
    writeFileSync(join(this.dir, `file-${this.#counter}.txt`), message);
    this.git("add", ".");
    this.git("commit", "--quiet", "--message", message);
    return this.head();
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
    mkdirSync(dirname(join(this.dir, path)), { recursive: true });
    writeFileSync(join(this.dir, path), content);
  }

  /** A shallow clone of this repository, as `actions/checkout` makes by default. */
  shallowClone(): TestRepo {
    const clone = new TestRepo(mkdtempSync(join(tmpdir(), "narazu-clone-")));
    execFileSync("git", ["clone", "--quiet", "--depth=1", `file://${this.dir}`, clone.dir], {
      env: ENV,
    });
    return clone;
  }

  remove(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}
