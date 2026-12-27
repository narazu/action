import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";
import { publishedUrl, unpublished } from "../src/core/publish.ts";
import type { Publication } from "../src/core/release.ts";
import { at } from "./helpers/ledger-contract.ts";

const succeeded: Publication = {
  _tag: "Succeeded",
  at: at("2026-12-17T09:00:00Z"),
  run: "https://github.com/narazu/example/actions/runs/7",
  url: "https://example.com/v1.3.0",
};
const failed: Publication = {
  _tag: "Failed",
  at: at("2026-12-17T09:00:00Z"),
  run: "https://github.com/narazu/example/actions/runs/7",
  problem: "It's down.",
};

describe("unpublished", () => {
  it("is every publisher, in order, before anything was published", () => {
    expect(unpublished(["github", "linear"], {})).toEqual(["github", "linear"]);
  });

  it("leaves out the publishers that have the release, and keeps the ones that failed", () => {
    expect(
      unpublished(["github", "linear", "slack"], { github: succeeded, linear: failed }),
    ).toEqual(["linear", "slack"]);
  });

  it("ignores publications to publishers that aren't configured any more", () => {
    expect(unpublished(["github"], { github: succeeded, gone: failed })).toEqual([]);
  });
});

describe("publishedUrl", () => {
  it("is where the publisher shows the release, once it's published", () => {
    expect(publishedUrl(succeeded)).toEqual(Option.some("https://example.com/v1.3.0"));
  });

  it("is none for a publication that failed", () => {
    expect(publishedUrl(failed)).toEqual(Option.none());
  });
});
