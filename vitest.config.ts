import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // Integration tests run real Git in temporary repositories.
    testTimeout: 20_000,
  },
});
