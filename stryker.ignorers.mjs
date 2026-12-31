// Stryker plugins of Narazu's own, loaded by stryker.config.mjs.

/**
 * Calls whose first argument, a string, only names something. Changing it
 * can't change what Narazu does, so Stryker doesn't mutate it.
 *
 * Each is matched by how it's called: `Effect.fn("name")(...)` is a call of
 * `Effect.fn`, and `Context.Service<...>()("id")` is a call of the result of
 * calling `Context.Service`.
 */
const NAMING_CALLS = [
  { module: "Effect", function: "fn", curried: false, reason: "only names the span in traces" },
  {
    module: "Effect",
    function: "withSpan",
    curried: false,
    reason: "only names the span in traces",
  },
  { module: "Context", function: "Service", curried: true, reason: "only names the service" },
  {
    module: "GraphQLMiddleware",
    function: "Service",
    curried: true,
    reason: "only names the middleware",
  },
  { module: "Schema", function: "TaggedError", curried: true, reason: "only names the error" },
];

/** Whether `node` is `module.function`, such as `Effect.fn`. */
function isMember(node, module, name) {
  return (
    node.type === "MemberExpression" &&
    node.object.type === "Identifier" &&
    node.object.name === module &&
    node.property.type === "Identifier" &&
    node.property.name === name
  );
}

/** Skips the string that names a span, a service or an error. */
const effectNames = {
  shouldIgnore(path) {
    if (!path.isStringLiteral() || !path.parentPath.isCallExpression()) return undefined;
    const call = path.parentPath.node;
    if (call.arguments[0] !== path.node) return undefined;
    const naming = NAMING_CALLS.find((candidate) =>
      candidate.curried
        ? call.callee.type === "CallExpression" &&
          isMember(call.callee.callee, candidate.module, candidate.function)
        : isMember(call.callee, candidate.module, candidate.function),
    );
    return naming?.reason;
  },
};

/** Whether `node` is `concurrency: ...` in an object. */
function isConcurrency(node) {
  return (
    node.type === "ObjectProperty" &&
    !node.computed &&
    node.key.type === "Identifier" &&
    node.key.name === "concurrency"
  );
}

/** Whether `node` is a call of one of `Effect`'s functions, such as `Effect.forEach(...)`. */
function isEffectCall(node) {
  return (
    node?.type === "CallExpression" &&
    node.callee.type === "MemberExpression" &&
    node.callee.object.type === "Identifier" &&
    node.callee.object.name === "Effect"
  );
}

/**
 * Skips the `concurrency` that's given to one of `Effect`'s functions. It
 * changes how fast the work goes and how many requests share a batch, not
 * what comes of it. Options given next to it, such as `mode`, are still
 * mutated.
 */
const effectConcurrency = {
  shouldIgnore(path) {
    const reason = "concurrency changes how fast the work goes, not what comes of it";
    // Options with nothing else are skipped whole, so they aren't emptied.
    if (path.isObjectExpression()) {
      const { properties } = path.node;
      return isEffectCall(path.parent) && properties.length === 1 && isConcurrency(properties[0])
        ? reason
        : undefined;
    }
    return isConcurrency(path.node) && isEffectCall(path.parentPath?.parent) ? reason : undefined;
  },
};

export const strykerPlugins = [
  { kind: "Ignore", name: "effect-names", value: effectNames },
  { kind: "Ignore", name: "effect-concurrency", value: effectConcurrency },
];
