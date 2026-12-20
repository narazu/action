import {
  Array,
  Effect,
  Result,
  Schema,
  SchemaGetter,
  SchemaIssue,
  SchemaTransformation,
} from "effect";
import { Yaml } from "effect/encoding";

/** A YAML document, parsed and printed: like `Schema.fromJsonString`, for YAML. */
export const YamlDocument = Schema.String.pipe(
  Schema.decodeTo(
    Schema.Unknown,
    SchemaTransformation.makeTransformation({
      decode: SchemaGetter.transformEffect((text: string, options) => {
        const document = Yaml.parse(text);
        return Result.isSuccess(document)
          ? Effect.succeed(document.success)
          : Effect.fail(
              new SchemaIssue.InvalidValue(
                { message: `isn't valid YAML: ${document.failure.message}` },
                text,
                options,
              ),
            );
      }),
      encode: SchemaGetter.transformEffect((value: unknown, options) => {
        const text = Yaml.stringify(value);
        return Result.isSuccess(text)
          ? Effect.succeed(text.success)
          : Effect.fail(
              new SchemaIssue.InvalidValue(
                { message: `can't be written as YAML: ${text.failure.message}` },
                value,
                options,
              ),
            );
      }),
    }),
  ),
);

const formatIssue = SchemaIssue.makeFormatterStandardSchemaV1();

/**
 * What's wrong with a YAML document, one line per problem, each starting
 * with the setting it's about, such as `origins.main.branch`.
 */
export function describeIssue(issue: SchemaIssue.Issue): string {
  const lines = Array.map(formatIssue(issue).issues, (problem) => {
    // Stryker disable next-line ArrayDeclaration: every problem has a path, if only an empty one
    const path = Array.join(Array.map(problem.path ?? [], globalThis.String), ".");
    return path === "" ? problem.message : `\`${path}\` ${problem.message}`;
  });
  return Array.join(lines, "\n");
}
