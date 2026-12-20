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

export const strykerPlugins = [{ kind: "Ignore", name: "effect-names", value: effectNames }];
