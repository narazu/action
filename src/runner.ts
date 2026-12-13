import * as core from "@actions/core";

/** What an action needs from the GitHub Actions runner. Tests use a fake. */
export interface Runner {
  /** An input's value, trimmed, or "" if it isn't set. */
  input(name: string): string;
  /** An environment variable, such as `GITHUB_REF`. */
  env(name: string): string | undefined;
  output(name: string, value: string): void;
  info(message: string): void;
  notice(message: string): void;
}

export class ActionsRunner implements Runner {
  input(name: string): string {
    return core.getInput(name);
  }

  env(name: string): string | undefined {
    return process.env[name];
  }

  output(name: string, value: string): void {
    core.setOutput(name, value);
  }

  info(message: string): void {
    core.info(message);
  }

  notice(message: string): void {
    core.notice(message);
  }
}
