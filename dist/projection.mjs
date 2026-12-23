import { $n as gen, Ci as drop, Ea as isSome, Gn as fn, Gr as split, Jr as trimEnd, Jt as concat, K as String, Kn as fnUntraced, Li as join, Mi as getSomes, Nn as asVoid, Oa as map$3, On as join$1, Pi as headNonEmpty, S as startBump, Sa as getOrElse, Ti as filter, Vt as make, Wi as unappend, Wt as ChildProcessSpawner, Xn as forkScoped, Y as TaggedError, Yt as decodeText, _ as highestBy, b as addCommit, bi as contains, dn as mkString, fa as Service, g as baseVersion, h as applyBump, hn as runFold, ji as get, ka as match, ln as mapError, m as workspace, ni as effect, nn as fromEffectDrain, on as map$1, qr as trim, rr as map, sn as mapAccum, st as is, v as promotedVersion, x as finishBump, xn as unwrap, zi as map$2, zr as isNonEmpty } from "./origin.mjs";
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
				"--format=%H%n%an%n%B",
				match(from, {
					onNone: () => to,
					onSome: (revision) => `${revision}..${to}`
				}),
				"--"
			]).pipe(splitOn("\0"), map$1(parseLogRecord)),
			createTag: (name, commit, message) => asVoid(text([
				"-c",
				`user.name=${TAGGER.name}`,
				"-c",
				`user.email=${TAGGER.email}`,
				"tag",
				"--annotate",
				"--message",
				message,
				"--end-of-options",
				name,
				commit
			])),
			pushTag: (name) => asVoid(text([
				"push",
				"--quiet",
				"origin",
				tagRevision(name)
			])),
			deleteTag: (name) => asVoid(text([
				"tag",
				"--delete",
				"--end-of-options",
				name
			])),
			remoteHasTag: (name) => map(text([
				"ls-remote",
				"--tags",
				"origin",
				tagRevision(name)
			]), (found) => isNonEmpty(trim(found)))
		});
	}));
};
/** The tagger of the tags Narazu makes: GitHub's own bot for workflows. */
const TAGGER = {
	name: "github-actions[bot]",
	email: "41898282+github-actions[bot]@users.noreply.github.com"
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
export { tagRevision as i, projectVersion as n, Git as r, projectBeforePromotion as t };

//# sourceMappingURL=projection.mjs.map