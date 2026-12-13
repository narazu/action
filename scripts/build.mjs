// Bundles each action's entrypoint into dist/, which action.yaml files run.
// dist/ is committed: GitHub runs actions straight from the repository.
import { build } from "esbuild";

const actions = ["version"];

await build({
  entryPoints: Object.fromEntries(actions.map((name) => [name, `src/entries/${name}.ts`])),
  outdir: "dist",
  outExtension: { ".js": ".mjs" },
  bundle: true,
  platform: "node",
  target: "node24",
  format: "esm",
  // Some dependencies still call require(); give the ESM bundle one.
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
  legalComments: "linked",
  logLevel: "info",
});
