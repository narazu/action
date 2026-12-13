// Bundles each action's entrypoint into dist/, which its action.yaml runs.
// dist/ is committed: GitHub runs actions straight from the repository,
// with no node_modules, so every dependency is inlined.
import { defineConfig } from "tsdown";

const actions = ["version"];

export default defineConfig({
  entry: Object.fromEntries(actions.map((name) => [name, `src/entries/${name}.ts`])),
  outDir: "dist",
  format: "esm",
  platform: "node",
  target: "node24",
  fixedExtension: true,
  hash: false,
  dts: false,
  clean: true,
  deps: {
    alwaysBundle: [/.*/],
    // The output may import nothing but Node's built-in modules.
    onlyImport: [],
  },
});
