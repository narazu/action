export default {
  testRunner: "vitest",
  // Stryker looks for plugins next to its own package, and pnpm keeps them
  // apart, so the runner is named here.
  plugins: ["@stryker-mutator/vitest-runner", "./stryker.ignorers.mjs"],
  // Names of spans, services and errors, which can't change what Narazu does.
  ignorers: ["effect-names"],
  // The entrypoints only wire the services together, and graphqlgen writes
  // the *.graphql.ts files.
  mutate: ["src/**/*.ts", "!src/entries/**", "!src/**/*.graphql.ts"],
  reporters: ["progress", "clear-text", "html", "json"],
  // Every change should be caught (TESTING.md), so a survivor fails the run.
  thresholds: { high: 100, low: 100, break: 100 },
  htmlReporter: { fileName: "reports/mutation/index.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  // Stryker rewrites tsconfig.json's `extends` and `references` with
  // TypeScript's JavaScript API, which TypeScript 7 doesn't have. Ours has
  // neither, so naming a file that doesn't exist skips the rewrite.
  tsconfigFile: "tsconfig.not-rewritten.json",
};
