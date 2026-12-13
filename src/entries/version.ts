import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import * as core from "@actions/core";
import { runVersion } from "../actions/version.ts";
import { CliGit } from "../git.ts";
import { ActionsRunner } from "../runner.ts";

const workspace = process.env.GITHUB_WORKSPACE ?? process.cwd();

try {
  await runVersion({
    runner: new ActionsRunner(),
    git: new CliGit(workspace),
    readFile: async (path) => {
      try {
        return await readFile(resolve(workspace, path), "utf8");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
  });
} catch (error) {
  core.setFailed(error instanceof Error ? error.message : String(error));
}
