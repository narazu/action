// Copies GitHub's REST API description, trimmed to the operations Narazu
// uses, to src/github/openapi.json, which `pnpm generate` turns into
// a client. The end-to-end tests' own operations go to a second file, so
// Narazu's client doesn't grow with them. Run by `pnpm github:api`.
import { NodeRuntime, NodeServices } from "@effect/platform-node";
import { Array, Effect, FileSystem, Layer, Predicate, Record, Schema, String } from "effect";
import { FetchHttpClient, HttpClient, HttpClientResponse } from "effect/http";
import { GITHUB_API_VERSION } from "../src/github/api-version.ts";

const DESCRIPTION_URL = `https://raw.githubusercontent.com/github/rest-api-description/main/descriptions/api.github.com/api.github.com.${GITHUB_API_VERSION}.json`;

/** Each file written, with the operations it keeps, by their operation ID. */
const OUTPUTS = [
  {
    // The operations Narazu calls.
    path: "src/github/openapi.json",
    operations: [
      "git/create-tag",
      "git/create-ref",
      "git/get-ref",
      "git/get-tag",
      "repos/create-release",
      "repos/get-release-by-tag",
      "repos/generate-release-notes",
    ],
  },
  {
    // The operations the end-to-end tests call on narazu/example.
    path: "test/helpers/github/openapi.json",
    operations: [
      "actions/create-workflow-dispatch",
      "actions/list-workflow-runs",
      "actions/get-workflow-run",
      "actions/list-jobs-for-workflow-run",
      "git/list-matching-refs",
      "git/delete-ref",
      "repos/list-releases",
      "repos/delete-release",
    ],
  },
];

/** Keys that only document, which the generated client doesn't need. */
const DOCUMENTATION_ONLY = ["example", "examples", "x-github"];

/** The parts of the description that are kept. */
const Description = Schema.Struct({
  openapi: Schema.String,
  info: Schema.Struct({ title: Schema.String, version: Schema.String }),
  servers: Schema.Unknown,
  paths: Schema.Record(Schema.String, Schema.Record(Schema.String, Schema.Unknown)),
  components: Schema.Record(Schema.String, Schema.Record(Schema.String, Schema.Unknown)),
});
type Description = typeof Description.Type;

/** The value without the keys that only document, at any depth. */
const withoutDocumentation = (value: unknown): unknown => {
  if (Array.isArray(value)) return Array.map(value, withoutDocumentation);
  if (!Predicate.isObject(value)) return value;
  return Record.map(
    Record.filter(value, (_, key) => !Array.contains(DOCUMENTATION_ONLY, key)),
    withoutDocumentation,
  );
};

/** Every `$ref` in the value, such as `#/components/schemas/release`. */
const referencesIn = (value: unknown): ReadonlyArray<string> => {
  if (Array.isArray(value)) return Array.flatMap(value, referencesIn);
  if (!Predicate.isObject(value)) return [];
  return Array.flatMap(Record.toEntries(value), ([key, inner]) =>
    key === "$ref" && Predicate.isString(inner) ? [inner] : referencesIn(inner),
  );
};

/** Whether the path item's entry is one of the operations. */
const isOneOf =
  (operations: ReadonlyArray<string>) =>
  (operation: unknown): boolean =>
    Predicate.isObject(operation) &&
    Predicate.isString(operation["operationId"]) &&
    Array.contains(operations, operation["operationId"]);

/**
 * The description with only the operations, and the components they
 * reference, directly or through other components.
 */
const trim = (description: Description, operations: ReadonlyArray<string>) => {
  const paths = Record.filter(
    Record.map(description.paths, (item) =>
      Record.map(Record.filter(item, isOneOf(operations)), withoutDocumentation),
    ),
    (item) => !Record.isEmptyRecord(item),
  );

  const components: Record<string, Record<string, unknown>> = {};
  const pending = [...referencesIn(paths)];
  const seen = new Set<string>();
  for (let reference = pending.pop(); reference !== undefined; reference = pending.pop()) {
    if (seen.has(reference)) continue;
    seen.add(reference);
    const [, , kind = "", name = ""] = String.split(reference, "/");
    const component = withoutDocumentation(description.components[kind]?.[name]);
    components[kind] = { ...components[kind], [name]: component };
    pending.push(...referencesIn(component));
  }

  return {
    openapi: description.openapi,
    info: description.info,
    servers: description.servers,
    paths,
    components,
  };
};

/** The value with its keys sorted, so the file only changes when the API does. */
const sorted = (value: unknown): unknown => {
  if (Array.isArray(value)) return Array.map(value, sorted);
  if (!Predicate.isObject(value)) return value;
  return Record.fromEntries(
    Array.map(Array.sort(Record.keys(value), String.Order), (key) => [key, sorted(value[key])]),
  );
};

Effect.gen(function* () {
  const client = yield* HttpClient.HttpClient;
  const description = yield* client
    .get(DESCRIPTION_URL)
    .pipe(Effect.flatMap(HttpClientResponse.schemaBodyJson(Description)));
  const fileSystem = yield* FileSystem.FileSystem;
  for (const { path, operations } of OUTPUTS) {
    const json = yield* Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown, { space: 2 }))(
      sorted(trim(description, operations)),
    );
    yield* fileSystem.writeFileString(path, `${json}\n`);
    yield* Effect.log(`Wrote ${path}, with ${Array.join(operations, ", ")}.`);
  }
}).pipe(
  Effect.provide(Layer.merge(FetchHttpClient.layer, NodeServices.layer)),
  NodeRuntime.runMain,
);
