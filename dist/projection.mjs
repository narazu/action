import { Bi as unappend, Bt as make, Dn as join$1, G as String, Gr as trim, Hi as unprepend, Ii as map$2, J as TaggedError, Jt as decodeText, Kr as trimEnd, Lr as isNonEmpty, Pi as join, Qn as gen, Sa as isSome, Si as filter, Ta as match, Ur as split, Ut as ChildProcessSpawner, Wn as fn, Yn as forkScoped, _ as promotedVersion, an as map$1, b as finishBump, bn as unwrap, ca as Service, cn as mapError, ei as effect, g as highestBy, h as baseVersion, ki as getSomes, m as applyBump, mn as runFold, nr as map, on as mapAccum, ot as is, p as workspace, qt as concat, tn as fromEffectDrain, un as mkString, wa as map$3, x as startBump, y as addCommit } from "./origin.mjs";
// src/git.ts
var GitError = class extends TaggedError()("GitError", { message: String }) {};
var ShallowCloneError = class extends TaggedError()("ShallowCloneError", { message: String }) {};
/** What Narazu needs from Git. Tests use a real repository, so there's only the live layer. */
var Git = class Git extends Service()("narazu/Git") {
	/** Runs `git` in the workspace. */
	static layer = effect(Git, gen(function* () {
		const spawner = yield* ChildProcessSpawner;
		const directory = yield* workspace;
		/** `git`'s standard output, as it arrives. Fails if `git` exits with an error. */
		const output = (gitArguments) => {
			const command = `git ${join(gitArguments, " ")}`;
			const failure = (cause) => new GitError({ message: `\`${command}\` couldn't run: ${globalThis.String(cause)}` });
			return gen(function* () {
				const handle = yield* spawner.spawn(make("git", gitArguments, { cwd: directory }));
				const errorOutput = yield* handle.stderr.pipe(decodeText(), mkString, forkScoped);
				const checkExitCode = gen(function* () {
					const exitCode = yield* handle.exitCode;
					if (Number(exitCode) !== 0) {
						const message = trim(yield* join$1(errorOutput));
						return yield* new GitError({ message: `\`${command}\` failed with exit code ${exitCode}: ${message}` });
					}
				});
				return handle.stdout.pipe(decodeText(), concat(fromEffectDrain(checkExitCode)));
			}).pipe(unwrap, mapError((cause) => is(GitError)(cause) ? cause : failure(cause)));
		};
		const text = (gitArguments) => mkString(output(gitArguments));
		const lines = (gitArguments) => map(text(gitArguments), (all) => filter(split(all, "\n"), isNonEmpty));
		return Git.of({
			requireFullHistory: gen(function* () {
				const shallow = yield* text(["rev-parse", "--is-shallow-repository"]);
				if (trim(shallow) === "true") return yield* new ShallowCloneError({ message: "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`)." });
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
				"--format=%H%n%B",
				match(from, {
					onNone: () => to,
					onSome: (revision) => `${revision}..${to}`
				}),
				"--"
			]).pipe(splitOn("\0"), map$1(parseLogRecord))
		});
	}));
};
/** Splits a stream of text into the pieces between separators, however the text is chunked. */
function splitOn(separator) {
	return (self) => mapAccum(self, () => "", (pending, chunk) => {
		const [pieces, rest] = unappend(split(pending + chunk, separator));
		return [rest, pieces];
	}, { onHalt: (rest) => rest === "" ? [] : [rest] });
}
/**
* One commit from `git log -z --format=%H%n%B`: its SHA on the first line,
* then its message. The format always puts a newline after the SHA.
*/
function parseLogRecord(record) {
	const [sha, lines] = unprepend(split(record, "\n"));
	return {
		sha,
		message: trimEnd(join(lines, "\n"))
	};
}
// src/projection.ts
/**
* The commit's version: the promoted version its tag gives it, or else its
* projected version, from the commits since the nearest promoted tag in its
* history. Needs the full history.
*/
const projectVersion = fn("projectVersion")(function* (configuration, commit) {
	const git = yield* Git;
	const promotedTags = (tags) => getSomes(map$2(tags, (tag) => map$3(promotedVersion(tag, configuration.tagPrefix), (version) => ({
		tag,
		version
	}))));
	const onCommit = highestBy(promotedTags(yield* git.tagsPointingAt(commit)), (tag) => tag.version);
	if (isSome(onCommit)) return {
		_tag: "Promoted",
		version: onCommit.value.version,
		tag: onCommit.value.tag
	};
	const allPromoted = promotedTags(yield* git.tags);
	const ancestors = promotedTags(yield* git.tagsMergedInto(commit));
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
/** The revision of a tag, which a branch of the same name can't shadow. */
const tagRevision = (tag) => `refs/tags/${tag}`;
export { tagRevision as n, Git as r, projectVersion as t };

//# sourceMappingURL=projection.mjs.map