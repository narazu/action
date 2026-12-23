import { describe, expect, it } from "@effect/vitest";
import { Result, Schema } from "effect";
import { YamlDocument } from "../src/yaml.ts";

describe("YamlDocument", () => {
  it("says why a value can't be written as YAML", () => {
    const written = Schema.encodeUnknownResult(YamlDocument)(10n);
    expect(Result.isFailure(written)).toBe(true);
    expect(
      globalThis.String(Result.isFailure(written) && written.failure.message),
    ).toMatchInlineSnapshot(`"can't be written as YAML: Cannot print a bigint at value"`);
  });
});
