import { Context, type Effect, Schema } from "effect";
import { GitHubFailure } from "./github/errors.ts";

/** There's a tag of that name already, and Narazu couldn't read it to see where it is. */
export class ExistingTagUnreadable extends Schema.TaggedError<ExistingTagUnreadable>()(
  "ExistingTagUnreadable",
  { reason: GitHubFailure },
) {
  override get message() {
    return `There's a tag of that name already, and Narazu couldn't read it: ${this.reason.message}`;
  }
}

/** The tag couldn't be created. The reason says why. */
export class TagError extends Schema.TaggedError<TagError>()("TagError", {
  tag: Schema.String,
  reason: Schema.Union([...GitHubFailure.members, ExistingTagUnreadable]),
}) {
  override get message() {
    return `Narazu couldn't create the tag ${this.tag}. ${this.reason.message}`;
  }
}

/** The repository has a tag of that name already, on another commit. */
export class TagTakenError extends Schema.TaggedError<TagTakenError>()("TagTakenError", {
  tag: Schema.String,
}) {}

/**
 * Whether the tag was made now, or was there already on the commit, made by
 * an earlier run.
 */
export type TagCreation = "Created" | "Existing";

/**
 * The repository's tags, where the workflow runs: `narazu/action/promote`
 * creates the Git tag of a promoted release through them. Its live layer is
 * GitHub's API, so its errors are GitHub's.
 */
export class Tags extends Context.Service<
  Tags,
  {
    /**
     * Creates an annotated tag on the commit, with the message, in the
     * repository. Fails if a tag of that name is on another commit.
     */
    readonly create: (
      name: string,
      commit: string,
      message: string,
    ) => Effect.Effect<TagCreation, TagError | TagTakenError>;
  }
>()("narazu/Tags") {}
