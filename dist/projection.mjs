import { $ as TaggedError, C as startBump, Ma as Service, P as Defect, Qi as headNonEmpty, R as Int, Ri as contains, Rn as join$1, S as finishBump, Tn as runFold, Ua as getOrElse, Ui as filter, Vi as drop, X as String, Xa as match, Xi as getSomes, Xt as make, Ya as map$3, Yi as get, _ as baseVersion, _n as mapAccum, an as decodeText, ar as fnUntraced, ca as unappend, ei as isNonEmpty, en as ChildProcessSpawner, fn as fromEffectDrain, fr as gen, g as applyBump, gn as map$1, gr as map, h as workspace, in as concat, ir as fn, jn as unwrap, li as trim, lr as forkScoped, nt as Union, pt as is, qa as isSome, ra as map$2, si as split, ta as join, ui as trimEnd, v as highestBy, vi as effect, x as addCommit, xn as mkString, y as promotedVersion, yn as mapError } from "./origin.mjs";
// src/git.ts
/** `git` couldn't be started, or its output couldn't be read. */
var GitCouldNotRun = class extends TaggedError()("GitCouldNotRun", { cause: Defect() }) {
	get message() {
		return `couldn't run: ${globalThis.String(this.cause)}`;
	}
};
/** `git` ran, and exited with an error. */
var GitFailed = class extends TaggedError()("GitFailed", {
	exitCode: Int,
	/** What it wrote to its error output, trimmed. */
	output: String
}) {
	get message() {
		return `failed with exit code ${this.exitCode}: ${this.output}`;
	}
};
/** A `git` command failed. The reason says how. */
var GitError = class extends TaggedError()("GitError", {
	/** The command, such as `git rev-parse HEAD`. */
	command: String,
	reason: Union([GitCouldNotRun, GitFailed])
}) {
	get message() {
		return `\`${this.command}\` ${this.reason.message}`;
	}
};
var ShallowCloneError = class extends TaggedError()("ShallowCloneError", {}) {
	get message() {
		return "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`).";
	}
};
/** What Narazu needs from Git. Tests use a real repository, so there's only the live layer. */
var Git = class Git extends Service()("narazu/Git") {
	/** Runs `git` in the workspace. */
	static layer = effect(Git, gen(function* () {
		const spawner = yield* ChildProcessSpawner;
		const directory = yield* workspace;
		/** `git`'s standard output, as it arrives. Fails if `git` exits with an error. */
		const output = (gitArguments) => {
			const command = `git ${join(gitArguments, " ")}`;
			const failure = (cause) => new GitError({
				command,
				reason: new GitCouldNotRun({ cause })
			});
			return gen(function* () {
				const handle = yield* spawner.spawn(make("git", gitArguments, {
					cwd: directory,
					env: { GIT_NO_LAZY_FETCH: "1" },
					extendEnv: true
				}));
				const errorOutput = yield* handle.stderr.pipe(decodeText(), mkString, forkScoped);
				const checkExitCode = gen(function* () {
					const exitCode = yield* handle.exitCode;
					if (Number(exitCode) !== 0) return yield* new GitError({
						command,
						reason: new GitFailed({
							exitCode: Number(exitCode),
							output: trim(yield* join$1(errorOutput))
						})
					});
				});
				return handle.stdout.pipe(decodeText(), concat(fromEffectDrain(checkExitCode)));
			}).pipe(unwrap, mapError((cause) => is(GitError)(cause) ? cause : failure(cause)));
		};
		const text = (gitArguments) => mkString(output(gitArguments));
		const lines = (gitArguments) => map(text(gitArguments), (all) => filter(split(all, "\n"), isNonEmpty));
		return Git.of({
			requireFullHistory: gen(function* () {
				const shallow = yield* text(["rev-parse", "--is-shallow-repository"]);
				if (trim(shallow) === "true") return yield* new ShallowCloneError();
			}),
			head: map(text(["rev-parse", "HEAD"]), trim),
			tags: lines(["tag", "--list"]),
			tagsMergedInto: (sha) => lines([
				"tag",
				"--list",
				"--merged",
				sha
			]),
			tagsPointingAt: (sha) => lines([
				"tag",
				"--list",
				"--points-at",
				sha
			]),
			hasCommit: (sha) => map(text([
				"rev-list",
				"--no-walk",
				"--ignore-missing",
				"--end-of-options",
				sha
			]), (found) => isNonEmpty(trim(found))),
			commits: (from, to) => output([
				"log",
				"-z",
				"--format=%H%n%an%n%B",
				match(from, {
					onNone: () => to,
					onSome: (revision) => `${revision}..${to}`
				}),
				"--"
			]).pipe(splitOn("\0"), map$1(parseLogRecord))
		});
	}));
};
/** The revision of a tag, which a branch of the same name can't shadow. */
const tagRevision = (tag) => `refs/tags/${tag}`;
/** Splits a stream of text into the pieces between separators, however the text is chunked. */
function splitOn(separator) {
	return (self) => mapAccum(self, () => "", (pending, chunk) => {
		const [pieces, rest] = unappend(split(pending + chunk, separator));
		return [rest, pieces];
	}, { onHalt: (rest) => rest === "" ? [] : [rest] });
}
/**
* One commit from `git log -z --format=%H%n%an%n%B`: its SHA on the first
* line, its author's name on the second, then its message. The format always
* puts a newline after the SHA and the name.
*/
function parseLogRecord(record) {
	const lines = split(record, "\n");
	return {
		sha: headNonEmpty(lines),
		author: getOrElse(get(lines, 1), () => ""),
		message: trimEnd(join(drop(lines, 2), "\n"))
	};
}
// src/projection.ts
const promotedTags = (configuration, tags) => getSomes(map$2(tags, (tag) => map$3(promotedVersion(tag, configuration.tagPrefix), (version) => ({
	tag,
	version
}))));
/**
* The commit's version: the promoted version its tag gives it, or else its
* projected version, from the commits since the nearest promoted tag in its
* history. Needs the full history.
*/
const projectVersion = fn("projectVersion")(function* (configuration, commit) {
	const tagsOnCommit = yield* (yield* Git).tagsPointingAt(commit);
	const onCommit = highestBy(promotedTags(configuration, tagsOnCommit), (tag) => tag.version);
	if (isSome(onCommit)) return {
		_tag: "Promoted",
		version: onCommit.value.version,
		tag: onCommit.value.tag
	};
	return yield* projectIgnoring(configuration, commit, tagsOnCommit);
});
/**
* The commit's projection as it was before it was promoted: its own tags are
* left out, so its base version and commits are the ones it was promoted
* with. Needs the full history.
*/
const projectBeforePromotion = fn("projectBeforePromotion")(function* (configuration, commit) {
	const git = yield* Git;
	return yield* projectIgnoring(configuration, commit, yield* git.tagsPointingAt(commit));
});
/**
* The latest promoted version in the commit's history: the highest promoted
* tag on it or its ancestors, with its version. None before anything was
* promoted.
*/
const latestPromotedIn = fn("latestPromotedIn")(function* (configuration, commit) {
	const git = yield* Git;
	return highestBy(promotedTags(configuration, yield* git.tagsMergedInto(commit)), (tag) => tag.version);
});
/** The commit's projected version, as if the `ignored` tags weren't there. */
const projectIgnoring = fnUntraced(function* (configuration, commit, ignored) {
	const git = yield* Git;
	const counted = (tags) => promotedTags(configuration, filter(tags, (tag) => !contains(ignored, tag)));
	const allPromoted = counted(yield* git.tags);
	const ancestors = counted(yield* git.tagsMergedInto(commit));
	const since = map$3(highestBy(ancestors, (tag) => tag.version), (nearest) => nearest.tag);
	const progress = yield* runFold(git.commits(map$3(since, tagRevision), commit), () => startBump(configuration.bumpRules), addCommit);
	const { bump, contributions } = finishBump(progress);
	const base = baseVersion(map$2(allPromoted, (tag) => tag.version), configuration.initialVersion);
	return {
		_tag: "Projected",
		versions: {
			projected: applyBump(base, bump),
			base
		},
		bump,
		contributions,
		since
	};
});
export { tagRevision as a, Git as i, projectBeforePromotion as n, projectVersion as r, latestPromotedIn as t };

//# sourceMappingURL=projection.mjs.map