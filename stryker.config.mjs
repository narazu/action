export default {
  testRunner: "vitest",
  // Stryker looks for plugins next to its own package, and pnpm keeps them
  // apart, so the runner is named here.
  plugins: ["@stryker-mutator/vitest-runner", "./stryker.ignorers.mjs"],
  // Names of spans, services and errors, and how much runs at once, which can't
  // change what Narazu does.
  ignorers: ["effect-names", "effect-concurrency"],
  // The entrypoints only wire the services together, graphqlgen writes the
  // *.graphql.ts files, and openapigen the *.openapi.ts ones.
  mutate: ["src/**/*.ts", "!src/entries/**", "!src/**/*.graphql.ts", "!src/**/*.openapi.ts"],
  reporters: ["progress", "clear-text", "html", "json"],
  // Two workers on your machine, so a run doesn't take every core and heat it
  // up. CI's runner has nothing else to do, so there Stryker takes them all.
  ...(process.env["CI"] === "true" ? {} : { concurrency: 2 }),
  // Re-tests only the mutants whose code or tests changed since the last run,
  // from reports/stryker-incremental.json. CI has no such file, so it tests
  // them all.
  incremental: true,
  incrementalFile: "reports/stryker-incremental.json",
  // Every change should be caught (TESTING.md), so a survivor fails the run.
  thresholds: { high: 100, low: 100, break: 100 },
  htmlReporter: { fileName: "reports/mutation/index.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  // Stryker rewrites tsconfig.json's `extends` and `references` with
  // TypeScript's JavaScript API, which TypeScript 7 doesn't have. Ours has
  // neither, so naming a file that doesn't exist skips the rewrite.
  tsconfigFile: "tsconfig.not-rewritten.json",
};
