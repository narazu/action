import type { Runner } from "../../src/runner.ts";

/** A runner with set inputs and environment, which records what the action reports. */
export class FakeRunner implements Runner {
  readonly outputs = new Map<string, string>();
  readonly logs: string[] = [];
  readonly notices: string[] = [];
  readonly #inputs: Record<string, string>;
  readonly #env: Record<string, string>;

  constructor({
    inputs = {},
    env = {},
  }: { inputs?: Record<string, string>; env?: Record<string, string> } = {}) {
    this.#inputs = inputs;
    this.#env = env;
  }

  input(name: string): string {
    return this.#inputs[name]?.trim() ?? "";
  }

  env(name: string): string | undefined {
    return this.#env[name];
  }

  output(name: string, value: string): void {
    this.outputs.set(name, value);
  }

  info(message: string): void {
    this.logs.push(message);
  }

  notice(message: string): void {
    this.notices.push(message);
  }
}
