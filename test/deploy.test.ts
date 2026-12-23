import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";
import { type DeploymentRecord, fixes, recordDeployment } from "../src/core/deploy.ts";
import type { Clearing, Roadblock, UnpromotedRelease } from "../src/core/release.ts";
import { at, deployment, release, sha, version } from "./helpers/ledger-contract.ts";

const roadblock = (reason: string, issues: ReadonlyArray<string> = []): Roadblock => ({
  reason: Option.some(reason),
  issues,
  raised: at("2026-12-16T16:05:00Z"),
  run: Option.none(),
  cleared: Option.none(),
});
const dismissed: Clearing = {
  _tag: "Dismissed",
  at: at("2026-12-16T16:30:00Z"),
  note: Option.none(),
  run: Option.none(),
};

/** A deployment of `c` to dev, projecting 1.4.0 and shipping the issues. */
const deploymentOf = (shipped: ReadonlyArray<string>): DeploymentRecord => ({
  origin: "main",
  deployment: deployment("dev", sha("c"), "2026-12-16T18:00:00Z"),
  versions: { projected: version("1.4.0"), base: version("1.2.0") },
  shipped,
});
const resolvedBy = (record: DeploymentRecord): Clearing => ({
  _tag: "Resolved",
  at: record.deployment.at,
  commit: record.deployment.commit,
});

describe("fixes", () => {
  it.each<[string, ReadonlyArray<string>, ReadonlyArray<string>, boolean]>([
    ["no linked issues, shipping nothing", [], [], true],
    ["no linked issues, shipping an issue", [], ["NAR-1"], true],
    ["a linked issue that's shipped", ["NAR-1"], ["NAR-1"], true],
    ["one of its linked issues shipped", ["NAR-1", "NAR-2"], ["NAR-3", "NAR-2"], true],
    ["a linked issue, shipping nothing", ["NAR-1"], [], false],
    ["a linked issue, shipping others", ["NAR-1"], ["NAR-2", "NAR-3"], false],
  ])("a roadblock with %s", (_, issues, shipped, expected) => {
    expect(fixes(roadblock("broken", issues), shipped)).toBe(expected);
  });
});

describe("recordDeployment", () => {
  it("opens a release with the deployment when there's no tip", () => {
    const record = deploymentOf(["NAR-1", "NAR-2", "NAR-1"]);
    expect(recordDeployment(Option.none(), record)).toEqual({
      release: {
        origin: "main",
        versions: record.versions,
        deployments: [record.deployment],
        roadblocks: [],
        issues: ["NAR-1", "NAR-2"],
      },
      resolved: [],
    });
  });

  it("adds the deployment to the tip, with the new versions and the issues it ships", () => {
    const tip: UnpromotedRelease = { ...release("main"), issues: ["NAR-1", "NAR-2"] };
    const record = deploymentOf(["NAR-2", "NAR-3"]);
    expect(recordDeployment(Option.some(tip), record)).toEqual({
      release: {
        ...tip,
        versions: record.versions,
        deployments: [...tip.deployments, record.deployment],
        issues: ["NAR-1", "NAR-2", "NAR-3"],
      },
      resolved: [],
    });
  });

  it("resolves the open roadblocks it fixes, and leaves the others", () => {
    const fixed = roadblock("broken login", ["NAR-1"]);
    const unlinked = roadblock("waiting for legal");
    const notFixed = roadblock("slow checkout", ["NAR-9"]);
    const alreadyDismissed = { ...roadblock("old", []), cleared: Option.some(dismissed) };
    const tip: UnpromotedRelease = {
      ...release("main"),
      roadblocks: [fixed, alreadyDismissed, unlinked, notFixed],
    };
    const record = deploymentOf(["NAR-1"]);
    const { release: recorded, resolved } = recordDeployment(Option.some(tip), record);
    expect(recorded.roadblocks).toEqual([
      { ...fixed, cleared: Option.some(resolvedBy(record)) },
      alreadyDismissed,
      { ...unlinked, cleared: Option.some(resolvedBy(record)) },
      notFixed,
    ]);
    expect(resolved).toEqual([fixed, unlinked]);
  });
});
