import { describe, expect, it } from "@effect/vitest";
import { Array, Option } from "effect";
import { DeployError } from "../src/actions/deploy.ts";
import {
  CommitMissing,
  PromoteError,
  PublicationsFailed,
  ReleaseRoadblocked,
  VersionTaken,
} from "../src/actions/promote.ts";
import {
  BothReasonAndDismiss,
  IssuesWhenDismissing,
  NeitherReasonNorDismiss,
  NoSuchRoadblock,
  NotARoadblockNumber,
  NoteWhenRaising,
  RoadblockAlreadyCleared,
  RoadblockError,
} from "../src/actions/roadblock.ts";
import {
  ConfigurationError,
  ConfigurationInvalid,
  ConfigurationUnreadable,
  NoLedger,
} from "../src/configuration.ts";
import { ShallowCloneError } from "../src/git.ts";
import { NoTipError } from "../src/ledger.ts";
import {
  BranchInSeveralOrigins,
  BranchWithoutOrigin,
  NotOnBranch,
  OriginError,
  UnknownOrigin,
} from "../src/origin.ts";

describe("The messages of the actions' errors", () => {
  it("say what's wrong with the configuration", () => {
    expect(
      Array.map(
        [
          new ConfigurationInvalid({
            source: ".github/narazu.yaml",
            problem: "`tag_prefix` isn't a setting Narazu knows",
          }),
          new ConfigurationUnreadable({ path: ".github/narazu.yaml", cause: new Error("EISDIR") }),
          new NoLedger(),
        ],
        (reason) => new ConfigurationError({ reason }).message,
      ),
    ).toMatchInlineSnapshot(`
      [
        ".github/narazu.yaml: \`tag_prefix\` isn't a setting Narazu knows",
        ".github/narazu.yaml: couldn't be read (Error: EISDIR)",
        "The configuration names no ledger, which holds the releases this action works on. Set \`ledger\` to one of the \`backends\`.",
      ]
    `);
  });

  it("say why there's no origin", () => {
    expect(
      Array.map(
        [
          new BranchInSeveralOrigins({
            branch: "hotfix/login",
            origins: ["hotfix", "all-hotfixes"],
          }),
          new UnknownOrigin({ origin: "release", origins: ["main", "hotfix"] }),
          new UnknownOrigin({ origin: "release", origins: [] }),
          new NotOnBranch(),
          new BranchWithoutOrigin({ branch: "nar-6" }),
        ],
        (reason) => new OriginError({ reason }).message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "The branch \`hotfix/login\` matches more than one origin (\`hotfix\`, \`all-hotfixes\`). A branch belongs to one origin at most.",
        "There's no origin called \`release\`. The origins are \`main\`, \`hotfix\`.",
        "There's no origin called \`release\`. No origins are configured.",
        "This run isn't on a branch, so it has no origin. Set the \`origin\` input.",
        "The branch \`nar-6\` matches no origin. Add an origin for it to the configuration, or set the \`origin\` input.",
      ]
    `);
  });

  it("say there's no tip, and whether promote has anything to retry", () => {
    expect([
      new NoTipError({ origin: "main", purpose: "roadblock", sentLatest: Option.none() }).message,
      new NoTipError({ origin: "main", purpose: "promote", sentLatest: Option.some("1.3.0") })
        .message,
    ]).toMatchInlineSnapshot(`
      [
        "The origin \`main\` has no unpromoted release, so there's nothing to roadblock.",
        "The origin \`main\` has no unpromoted release, so there's nothing to promote, and its latest promoted release, 1.3.0, has been sent to every publisher.",
      ]
    `);
  });

  it("say how to fix a shallow clone", () => {
    expect(new ShallowCloneError().message).toMatchInlineSnapshot(
      `"The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with \`fetch-depth: 0\` (in \`actions/checkout\`)."`,
    );
  });

  it("say which environments are declared", () => {
    expect([
      new DeployError({ environment: "production", declared: ["dev", "staging"] }).message,
      new DeployError({ environment: "production", declared: [] }).message,
    ]).toMatchInlineSnapshot(`
      [
        "The environment \`production\` isn't declared in the configuration. The environments are \`dev\`, \`staging\`.",
        "The environment \`production\` isn't declared in the configuration. There are none: declare them under \`environments\`.",
      ]
    `);
  });

  it("say why promote failed", () => {
    expect(
      Array.map(
        [
          new PublicationsFailed({
            version: "1.3.0",
            failures: [
              { publisher: "GitHub Releases", problem: "GitHub answered 503." },
              { publisher: "Other", problem: "Other answered 503." },
            ],
          }),
          new CommitMissing({ commit: "0123456789abcdef0123456789abcdef01234567" }),
          new ReleaseRoadblocked({ release: "release-1", roadblocks: "roadblock 2 (Legal.)" }),
          new VersionTaken({ version: "1.3.0", tag: "v1.3.0" }),
        ],
        (reason) => new PromoteError({ reason }).message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "Narazu promoted 1.3.0, but couldn't publish it to every publisher:
      - GitHub Releases: GitHub answered 503.
      - Other: Other answered 503.
      Run \`narazu/action/promote\` again to retry them.",
        "The repository doesn't have 0123456, the commit the release was last deployed with, so history may have been rewritten. Deploy the release again, then promote it.",
        "The release release-1 is roadblocked, by roadblock 2 (Legal.), so it can't be promoted. Fix or dismiss them first.",
        "Another release took 1.3.0 first: the repository has the tag v1.3.0 already, on another commit. Nothing was changed. Run \`narazu/action/promote\` again to promote the release as the next version.",
      ]
    `);
  });

  it("say why a roadblock can't be raised or dismissed", () => {
    expect(
      Array.map(
        [
          new BothReasonAndDismiss(),
          new NeitherReasonNorDismiss(),
          new NoteWhenRaising(),
          new IssuesWhenDismissing(),
          new NotARoadblockNumber({ dismiss: "one" }),
          new NoSuchRoadblock({ number: 3, count: 2, open: Option.some("roadblock 1 (a)") }),
          new RoadblockAlreadyCleared({
            number: 1,
            clearing: "resolved, by the deployment of 0123456",
            open: Option.none(),
          }),
        ],
        (reason) => new RoadblockError({ reason }).message,
      ),
    ).toMatchInlineSnapshot(`
      [
        "Both \`reason\` and \`dismiss\` are set. Set \`reason\` to raise a roadblock, or \`dismiss\` to dismiss one.",
        "Neither \`reason\` nor \`dismiss\` is set. Set \`reason\` to raise a roadblock, or \`dismiss\` to dismiss one.",
        "\`note\` is for dismissing a roadblock. Leave it out when raising one.",
        "\`issues\` is for raising a roadblock. Leave it out when dismissing one.",
        "\`dismiss\` is \`one\`, which isn't a roadblock's number. Roadblocks are numbered from 1.",
        "The release has no roadblock 3: it has 2. The open ones are roadblock 1 (a).",
        "Roadblock 1 is already resolved, by the deployment of 0123456. None of its roadblocks are open.",
      ]
    `);
  });
});
