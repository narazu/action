import { Array, Option } from "effect";
import {
  type Clearing,
  type Deployment,
  isCleared,
  type Roadblock,
  type UnpromotedRelease,
} from "./release.ts";

/**
 * Whether a deployment that ships these issues fixes the roadblock: it has no
 * linked issues, or the deployment ships one of them.
 */
export function fixes(roadblock: Roadblock, shipped: ReadonlyArray<string>): boolean {
  return (
    !Array.isReadonlyArrayNonEmpty(roadblock.issues) ||
    Array.some(roadblock.issues, (issue) => Array.contains(shipped, issue))
  );
}

/** A deployment, and what Narazu worked out for it. */
export interface DeploymentRecord {
  readonly origin: string;
  readonly deployment: Deployment;
  /** The release's versions, worked out for the deployed commit. */
  readonly versions: UnpromotedRelease["versions"];
  /** The issues the commits the deployment brings in ship. */
  readonly shipped: ReadonlyArray<string>;
}

export interface RecordedDeployment {
  readonly release: UnpromotedRelease;
  /** The roadblocks the deployment resolved, as they were before. */
  readonly resolved: ReadonlyArray<Roadblock>;
}

/**
 * Records a deployment on the origin's tip, or opens a release with it if
 * there's no tip. It takes the deployed commit's versions, adds the issues it
 * ships, and resolves the roadblocks it fixes.
 */
export function recordDeployment(
  tip: Option.Option<UnpromotedRelease>,
  record: DeploymentRecord,
): RecordedDeployment {
  return Option.match(tip, {
    onNone: () => ({
      release: {
        origin: record.origin,
        versions: record.versions,
        deployments: [record.deployment],
        roadblocks: [],
        issues: Array.dedupe(record.shipped),
      },
      resolved: [],
    }),
    onSome: (release) => {
      const resolution: Clearing = {
        _tag: "Resolved",
        at: record.deployment.at,
        commit: record.deployment.commit,
      };
      const resolves = (roadblock: Roadblock) =>
        !isCleared(roadblock) && fixes(roadblock, record.shipped);
      return {
        release: {
          ...release,
          versions: record.versions,
          deployments: Array.append(release.deployments, record.deployment),
          roadblocks: Array.map(release.roadblocks, (roadblock) =>
            resolves(roadblock) ? { ...roadblock, cleared: Option.some(resolution) } : roadblock,
          ),
          issues: Array.union(release.issues, record.shipped),
        },
        resolved: Array.filter(release.roadblocks, resolves),
      };
    },
  });
}
