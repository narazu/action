// The GraphQL operations Narazu sends to Linear, generated into typed
// `effect/graphql` operations by `pnpm generate` (graphqlgen). The schema is
// Linear's own, copied from its SDK by `pnpm linear:api`. The ones under
// `test/` are only for the contract tests.
import { defineConfig } from "@effect/graphql-generator/Config";

export default defineConfig({
  schema: "./src/backends/linear/schema.graphql",
  documents: ["src/backends/linear/operations/*.graphql", "test/helpers/operations/*.graphql"],
  // Dates without a time, which Narazu never sets.
  scalars: { TimelessDate: "effect/Schema#String" },
});
