import * as OS from "node:os";
import * as NodeChildProcess from "node:child_process";
import { PassThrough, finished } from "node:stream";
import * as Crypto from "node:crypto";
import * as NFS from "node:fs";
import * as Path from "node:path";
import * as NodeUrl from "node:url";
import * as readline from "node:readline";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Pipeable.js
/**
* The `Pipeable` module defines the shared interface and implementation helpers
* for values that support Effect-style method chaining with `.pipe(...)`.
*
* A `Pipeable` value can pass itself through a sequence of unary functions from
* left to right, so code can be written as `value.pipe(f, g, h)` instead of
* deeply nesting calls. This is the method form used by many Effect data types
* to compose transformations, validations, and effectful operations while
* keeping the original value as the starting point of the pipeline.
*
* @stability stable
* @since 2.0.0
*/
/**
* Applies a `pipe` method's variadic arguments to an initial value from left
* to right.
*
* **When to use**
*
* Use to implement a custom `.pipe(...)` method from JavaScript's `arguments`
* object.
*
* **Details**
*
* This helper is intended for implementing `Pipeable.pipe` methods that
* receive JavaScript's `arguments` object. With no functions it returns the
* original value; otherwise it feeds each result into the next function.
*
* **Example** (Implementing a pipe method)
*
* ```ts import.meta.vitest
* import { Pipeable } from "effect"
*
* class NumberBox {
*   constructor(readonly value: number) {}
*
*   pipe(..._fns: ReadonlyArray<(value: number) => number>): number {
*     return Pipeable.pipeArguments(this.value, arguments) as number
*   }
* }
*
* const result = new NumberBox(5).pipe(
*   (n) => n + 2,
*   (n) => n * 3
* )
* result // => 21
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const pipeArguments = (self, args) => {
	let ret = self;
	for (let i = 0; i < args.length; i++) ret = args[i](ret);
	return ret;
};
/**
* Reusable prototype that implements `Pipeable.pipe`.
*
* **When to use**
*
* Use when classes or object prototypes can reuse this value when they need the
* standard pipe implementation backed by `pipeArguments`.
*
* @stability stable
* @category prototypes
* @since 3.15.0
*/
const Prototype$1 = { pipe() {
	return pipeArguments(this, arguments);
} };
/**
* Provides a base constructor whose instances implement the standard `Pipeable.pipe`
* method.
*
* **When to use**
*
* Use when you need to define a class that supports Effect-style method
* chaining through `.pipe(...)`.
*
* @stability stable
* @category constructors
* @since 3.15.0
*/
const Class$1 = /*#__PURE__*/ function() {
	function PipeableBase() {}
	PipeableBase.prototype = Prototype$1;
	return PipeableBase;
}();
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Function.js
/**
* Creates a function that can be called in data-first style or data-last
* (`pipe`-friendly) style.
*
* **When to use**
*
* Use to expose one implementation through both direct and `pipe`-friendly
* call styles.
*
* **Details**
*
* Pass either the arity of the uncurried function or a predicate that decides
* whether the current call is data-first. Arity is the common case. Use a
* predicate when optional arguments make arity ambiguous.
*
* **Example** (Selecting data-first or data-last style by arity)
*
* ```ts import.meta.vitest
* import { Function, pipe } from "effect"
*
* const sum = Function.dual<
*   (that: number) => (self: number) => number,
*   (self: number, that: number) => number
* >(2, (self, that) => self + that)
*
* sum(2, 3) // => 5
* pipe(2, sum(3)) // => 5
* ```
*
* **Example** (Defining overloads with call signatures)
*
* ```ts import.meta.vitest
* import { Function, pipe } from "effect"
*
* const sum: {
*   (that: number): (self: number) => number
*   (self: number, that: number): number
* } = Function.dual(2, (self: number, that: number): number => self + that)
*
* sum(2, 3) // => 5
* pipe(2, sum(3)) // => 5
* ```
*
* **Example** (Selecting data-first or data-last style with a predicate)
*
* ```ts import.meta.vitest
* import { Function, pipe } from "effect"
*
* const sum = Function.dual<
*   (that: number) => (self: number) => number,
*   (self: number, that: number) => number
* >(
*   (args) => args.length === 2,
*   (self, that) => self + that
* )
*
* sum(2, 3) // => 5
* pipe(2, sum(3)) // => 5
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const dual = function(arity, body) {
	switch (arity) {
		case 0:
		case 1: throw new RangeError(`Invalid arity ${arity}`);
		case 2: return function(a, b) {
			if (arguments.length >= 2) return body(a, b);
			return function(self) {
				return body(self, a);
			};
		};
		case 3: return function(a, b, c) {
			if (arguments.length >= 3) return body(a, b, c);
			return function(self) {
				return body(self, a, b);
			};
		};
	}
	return function() {
		if (typeof arity === "function" ? arity(arguments) : arguments.length >= arity) return body.apply(this, arguments);
		const args = Array.prototype.slice.call(arguments);
		return (self) => body(self, ...args);
	};
};
/**
* Returns its input argument unchanged.
*
* **When to use**
*
* Use to return a value unchanged where a function is required.
*
* **Example** (Returning the same value)
*
* ```ts import.meta.vitest
* import { identity } from "effect"
*
* identity(5) // => 5
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const identity = (a) => a;
/**
* Creates a zero-argument function that always returns the provided value.
*
* **When to use**
*
* Use when you need a thunk or callback that returns the same value on every
* invocation.
*
* **Example** (Creating a constant thunk)
*
* ```ts import.meta.vitest
* import { Function } from "effect"
*
* const constNull = Function.constant(null)
*
* constNull() // => null
* constNull() // => null
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const constant = (value) => () => value;
/**
* Returns `true` when called.
*
* **When to use**
*
* Use when you need a thunk that returns `true` on every invocation.
*
* **Example** (Returning true from a thunk)
*
* ```ts import.meta.vitest
* import { Function } from "effect"
*
* Function.constTrue() // => true
* ```
*
* @stability stable
* @category constants
* @since 2.0.0
*/
const constTrue = /*#__PURE__*/ constant(true);
/**
* Returns `false` when called.
*
* **When to use**
*
* Use when you need a thunk that returns `false` on every invocation.
*
* **Example** (Returning false from a thunk)
*
* ```ts import.meta.vitest
* import { Function } from "effect"
*
* Function.constFalse() // => false
* ```
*
* @stability stable
* @category constants
* @since 2.0.0
*/
const constFalse = /*#__PURE__*/ constant(false);
/**
* Returns `undefined` when called.
*
* **When to use**
*
* Use when you need a thunk that returns `undefined` on every invocation.
*
* **Example** (Returning undefined from a thunk)
*
* ```ts import.meta.vitest
* import { Function } from "effect"
*
* Function.constUndefined() // => undefined
* ```
*
* @stability stable
* @category constants
* @since 2.0.0
*/
const constUndefined = /*#__PURE__*/ constant(void 0);
/**
* Returns no meaningful value when called.
*
* **When to use**
*
* Use when you need a thunk that is called only for its effect and has no
* meaningful return value.
*
* **Example** (Returning void from a thunk)
*
* ```ts import.meta.vitest
* import { Function } from "effect"
*
* Function.constVoid() // => undefined
* ```
*
* @stability stable
* @category constants
* @since 2.0.0
*/
const constVoid = constUndefined;
function pipe(a, ...args) {
	return pipeArguments(a, args);
}
/**
* Creates a memoized function whose input is an object, caching results by
* object identity.
*
* **When to use**
*
* Use to reuse the result of a synchronous computation whose output is stable
* for a given object reference.
*
* **Details**
*
* Each memoized wrapper owns a private `WeakMap` keyed by object identity.
*
* **Gotchas**
*
* `undefined` is reserved to represent a cache miss and is therefore not
* supported as a return value.
*
* Structurally equal objects do not share cache entries. If the same object is
* mutated after its first call, later calls still return the cached result for
* that reference.
*
* @stability stable
* @category caching
* @since 4.0.0
*/
function memoize(f) {
	const cache = /* @__PURE__ */ new WeakMap();
	return (a) => {
		const cached = cache.get(a);
		if (cached !== void 0) return cached;
		const result = f(a);
		cache.set(a, result);
		return result;
	};
}
/**
* Creates a memoized idempotent object transformation that caches both inputs
* and their outputs by object identity.
*
* **When to use**
*
* Use when an object transformation is idempotent and its output can be safely
* reused as a fixed point.
*
* **Details**
*
* After computing an input, the returned function caches both the input and
* the output. Calling it with either reference returns the output without
* invoking the supplied function again.
*
* **Gotchas**
*
* The returned function treats each computed output as a fixed point. If
* applying the supplied function to an output would produce an observably
* different value, this memoization changes that behavior.
*
* @see {@link memoize} for memoizing functions without an idempotence requirement
* @stability stable
* @category caching
* @since 4.0.0
*/
function memoizeIdempotent(f) {
	const cache = /* @__PURE__ */ new WeakMap();
	return (a) => {
		const cached = cache.get(a);
		if (cached !== void 0) return cached;
		const result = f(a);
		cache.set(a, result);
		if (result !== a) cache.set(result, result);
		return result;
	};
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/equal.js
const errorSiteKeys = [
	"line",
	"column",
	"sourceURL",
	"originalLine",
	"originalColumn"
];
const ownKeys = (obj) => {
	const names = Object.getOwnPropertyNames(obj);
	const syms = Object.getOwnPropertySymbols(obj);
	return syms.length > 0 ? [...names, ...syms] : names;
};
/** @internal */
const getAllObjectKeys = (obj) => {
	const own = ownKeys(obj);
	const proto = Object.getPrototypeOf(obj);
	if (proto === Object.prototype || proto === null) return own;
	const keys = new Set(own);
	if (obj instanceof Error) {
		keys.delete("stack");
		for (const key of errorSiteKeys) if (!Object.prototype.propertyIsEnumerable.call(obj, key)) keys.delete(key);
	}
	let current = proto;
	while (current !== null && current !== Object.prototype) {
		for (const key of ownKeys(current)) keys.add(key);
		current = Object.getPrototypeOf(current);
	}
	if (typeof obj.constructor === "function" && proto === obj.constructor.prototype) keys.delete("constructor");
	return keys;
};
/** @internal */
const byReferenceInstances = /*#__PURE__*/ new WeakSet();
/**
* DOM nodes and ranges compare and hash by reference: walking their properties
* traverses the document and can throw. `Node.prototype` owns `DOCUMENT_NODE`
* and `nodeType` in every realm. Browsers tag `AbstractRange.prototype` (the
* base of `Range` and `StaticRange`); happy-dom's `Range.prototype` instead owns
* `compareBoundaryPoints` and `startOffset`. Only own descriptors are read, so
* no getter runs.
*
* @internal
*/
const isDomReference = (u) => {
	for (let p = Object.getPrototypeOf(u); p !== null; p = Object.getPrototypeOf(p)) if (Object.hasOwn(p, "DOCUMENT_NODE") && Object.hasOwn(p, "nodeType") || Object.getOwnPropertyDescriptor(p, Symbol.toStringTag)?.value === "AbstractRange" || Object.hasOwn(p, "compareBoundaryPoints") && Object.hasOwn(p, "startOffset")) return true;
	return false;
};
/** @internal */
const objectKind = (u) => Array.isArray(u) ? 5 : ArrayBuffer.isView(u) ? u instanceof DataView ? 7 : 6 : Object.getPrototypeOf(u) === Object.prototype ? 0 : u instanceof Date ? 1 : u instanceof RegExp ? 2 : u instanceof Map ? 3 : u instanceof Set ? 4 : u instanceof ArrayBuffer ? 8 : typeof SharedArrayBuffer !== "undefined" && u instanceof SharedArrayBuffer ? 9 : 0;
/**
* Returns `undefined` for detached buffers, which can no longer be read.
*
* @internal
*/
const toBytes = (u, kind) => {
	try {
		return kind === 7 ? new Uint8Array(u.buffer, u.byteOffset, u.byteLength) : new Uint8Array(u);
	} catch {
		return;
	}
};
/**
* Back-edge count used to avoid caching entry-point-dependent hashes and
* comparisons.
*
* @internal
*/
let backEdges = 0;
/** @internal */
const addBackEdge = () => {
	backEdges++;
};
/** @internal */
const hashCache = /*#__PURE__*/ new WeakMap();
/** @internal */
const mix = (h) => {
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	return h ^ h >>> 16;
};
/**
* Data-first `Hash.combine` used by `Hash.ts` and runtime data types so
* hashing does not pull in `Function.dual`.
*
* @internal
*/
const combine$1 = (self, b) => mix(Math.imul(self, 0x9e3779b1) + Math.imul(b, 0x85ebca6b));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/predicate.js
/**
* Data-first `Predicate.hasProperty`.
*
* The guards of the runtime data types call this directly, so bundles that only
* run an effect do not carry `Function.dual` for the curried form.
*
* @internal
*/
const hasProperty$1 = (self, property) => (typeof self === "object" && self !== null || typeof self === "function") && property in self;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Hash.js
/**
* Computes Effect hash values and defines the interface for objects that want
* to provide their own hash implementation. Hashes are small numeric
* fingerprints used by Effect data structures to bucket values quickly; they
* are not cryptographic digests and they are not proof that two values are
* equal. The module also includes helpers for primitive, structure, array, and
* reference-based hashes, plus functions for combining and optimizing numeric
* hash values.
*
* @stability stable
* @since 2.0.0
*/
/**
* Defines the unique identifier used to identify objects that implement the Hash interface.
*
* **When to use**
*
* Use as the computed property key for the method that supplies a custom hash
* value on a `Hash` implementor.
*
* @see {@link Hash} for the interface implemented with this symbol
* @see {@link isHash} for checking whether a value implements `Hash`
* @see {@link hash} for computing hash values
*
* @stability stable
* @category symbols
* @since 2.0.0
*/
const symbol$1 = "~effect/Hash";
/**
* Computes a hash value for any given value.
*
* **When to use**
*
* Use to compute an Effect hash for primitives, collections, and hashable
* objects.
*
* **Details**
*
* This function can hash primitives (numbers, strings, booleans, etc.) as well as
* objects, arrays, and other complex data structures. It automatically handles
* different types and provides a consistent hash value for equivalent inputs.
* Functions, DOM nodes, and DOM ranges without a `Hash` implementation hash by
* reference.
*
* **Gotchas**
*
* Objects being hashed must be treated as immutable after their first hash
* computation. Hash results are cached, so mutating an object after hashing will
* lead to stale cached values and broken hash-based operations. For mutable
* objects, implement a custom `Hash` interface that hashes the object reference
* rather than its content.
*
* **Example** (Hashing different values)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* Hash.hash(42) === Hash.hash(42) // => true
* Hash.hash("hello") === Hash.hash("hello") // => true
* Hash.hash([1, 2, 3]) === Hash.hash([1, 2, 3]) // => true
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const hash = (self) => {
	switch (typeof self) {
		case "number": return number$1(self);
		case "bigint": return string$1(self.toString(10));
		case "string": return string$1(self);
		case "function":
		case "object": {
			if (self === null) break;
			const kind = objectKind(self);
			if (kind === 1) {
				if (Number.isNaN(self.getTime())) return string$1("Invalid Date");
				return string$1(self.toISOString());
			} else if (kind === 2) return string$1(self.toString());
			else {
				if (byReferenceInstances.has(self)) return random$1(self);
				const cached = hashCache.get(self);
				if (cached !== void 0) return cached;
				if (visitedObjects.has(self)) {
					addBackEdge();
					return string$1("[Circular]");
				}
				visitedObjects.add(self);
				const seen = backEdges;
				let h;
				try {
					if (isHash(self)) h = self[symbol$1]();
					else if (typeof self === "function") h = random$1(self);
					else if (kind >= 7) {
						const bytes = toBytes(self, kind);
						h = bytes === void 0 ? random$1(self) : hashIndexed(bytes);
					} else if (kind >= 5) h = hashIndexed(self);
					else if (kind === 3) h = hashUnordered(mapSeed, self, hashMapEntry);
					else if (kind === 4) h = hashUnordered(setSeed, self, hashSetElement);
					else h = isDomReference(self) ? random$1(self) : structure(self);
				} finally {
					visitedObjects.delete(self);
				}
				if (seen === backEdges) hashCache.set(self, h);
				return h;
			}
		}
	}
	return optimize(mix(string$1(String(self))));
};
/**
* Generates a random hash value for an object and caches it.
*
* **When to use**
*
* Use to hash an object by reference identity instead of structural content.
*
* **Details**
*
* This function creates a random hash value for objects that don't have their own
* hash implementation. The hash value is cached using a WeakMap, so the same object
* will always return the same hash value during its lifetime.
*
* **Example** (Hashing objects by reference)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* const obj1 = { a: 1 }
* const obj2 = { a: 1 }
*
* Hash.random(obj1) === Hash.random(obj1) // => true
*
* typeof Hash.random(obj2) // => "number"
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const random$1 = (self) => {
	let h = randomHashCache.get(self);
	if (h === void 0) randomHashCache.set(self, h = optimize(Math.random() * 4294967296 | 0));
	return h;
};
/**
* Combines two hash values into a single hash value.
*
* **When to use**
*
* Use to build a hash for a composite value by folding together hash values for
* its parts.
*
* **Details**
*
* Supports direct and pipeable usage. Argument order affects the result.
*
* **Example** (Combining hash values)
*
* ```ts import.meta.vitest
* import { Hash, pipe } from "effect"
*
* const hash1 = Hash.hash("hello")
* const hash2 = Hash.hash("world")
*
* const combined = Hash.combine(hash2)(hash1)
* combined === pipe(hash1, Hash.combine(hash2)) // => true
* ```
*
* @see {@link hash} for computing hash values from arbitrary inputs
* @see {@link structureKeys} for hashing selected object fields without manual combination
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const combine = /*#__PURE__*/ dual(2, combine$1);
/**
* Applies bit manipulation techniques to optimize a hash value.
*
* **When to use**
*
* Use to improve the bit distribution of a raw numeric hash value.
*
* **Details**
*
* This function takes a hash value and applies bitwise operations to improve
* the distribution of hash values, reducing the likelihood of collisions.
*
* **Example** (Optimizing a hash value)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* Hash.optimize(1234567890) // => 160826066
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const optimize = (n) => n & 0xbfffffff | n >>> 1 & 0x40000000;
/**
* Checks whether a value implements the Hash interface.
*
* **When to use**
*
* Use to detect whether an unknown value provides a custom hash implementation.
*
* **Details**
*
* This function determines whether a given value has a function under the Hash
* symbol, indicating that it can provide its own hash value implementation.
* Data that merely carries the key, such as parsed JSON, is hashed as data.
*
* **Example** (Checking for Hash support)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* class MyHashable implements Hash.Hash {
*   [Hash.symbol]() {
*     return 42
*   }
* }
*
* Hash.isHash(new MyHashable()) // => true
* Hash.isHash({}) // => false
* Hash.isHash("string") // => false
* ```
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isHash = (u) => hasProperty$1(u, "~effect/Hash") && typeof u["~effect/Hash"] === "function";
const float64 = /*#__PURE__*/ new DataView(/*#__PURE__*/ new ArrayBuffer(8));
/**
* Computes a hash value for a number.
*
* **When to use**
*
* Use to hash a JavaScript number with Effect's numeric hash semantics.
*
* **Details**
*
* Int32 values hash to themselves. Other numbers hash from their IEEE-754 bits,
* with a canonical representation for `NaN`.
*
* **Example** (Hashing numbers)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* Number.isInteger(Hash.number(42)) // => true
* Number.isInteger(Hash.number(3.14)) // => true
* Hash.number(NaN) === Hash.number(NaN) // => true
* Hash.number(Infinity) === Hash.number(Infinity) // => true
* Hash.number(100) === Hash.number(100) // => true
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const number$1 = (n) => {
	const h = n | 0;
	if (h === n) return optimize(h);
	float64.setFloat64(0, n !== n ? NaN : n);
	return optimize(combine$1(float64.getInt32(0), float64.getInt32(4)));
};
/**
* Computes a hash value for a string using the djb2 algorithm.
*
* **When to use**
*
* Use when you need a string field to contribute to a custom structural hash
* implementation.
*
* **Details**
*
* This function implements a variation of the djb2 hash algorithm, which is
* known for its good distribution properties and speed. It processes each
* character of the string to produce a consistent hash value.
*
* **Example** (Hashing strings)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* Hash.string("hello") // => 181380007
* Hash.string("world") // => 164394279
* Hash.string("") // => 5381
* Hash.string("test") === Hash.string("test") // => true
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const string$1 = (str) => {
	let h = 5381, i = str.length;
	while (i) h = h * 33 ^ str.charCodeAt(--i);
	return optimize(h);
};
/**
* Computes a hash value for an object using only the specified keys.
*
* **When to use**
*
* Use to hash an object by a selected set of property keys.
*
* **Details**
*
* This function allows you to hash an object by considering only specific keys,
* which is useful when you want to create a hash based on a subset of an object's
* properties.
*
* **Example** (Hashing selected object keys)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* const person = { name: "John", age: 30, city: "New York" }
*
* const hash1 = Hash.structureKeys(person, ["name", "age"])
* const hash2 = Hash.structureKeys(person, ["name", "city"])
*
* hash1 // => -731887653
* hash2 // => 148523102
*
* const person2 = { name: "John", age: 30, city: "Boston" }
* const hash3 = Hash.structureKeys(person2, ["name", "age"])
* hash1 === hash3 // => true
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const structureKeys = (o, keys) => hashUnordered(12289, keys, (key) => combine$1(hash(key), hash(o[key])));
/**
* Computes a structural hash for an object using Effect's object key collection.
*
* **When to use**
*
* Use to hash an object from all structural keys collected by Effect.
*
* **Details**
*
* The hash is based on the object's structural keys and their values, including
* symbol keys and relevant prototype keys for non-plain objects.
*
* **Example** (Hashing object structures)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* const obj1 = { name: "John", age: 30 }
* const obj2 = { name: "Jane", age: 25 }
* const obj3 = { name: "John", age: 30 }
*
* Hash.structure(obj1) // => -731887653
* Hash.structure(obj2) // => -222100417
* Hash.structure(obj3) // => -731887653
* Hash.structure(obj1) === Hash.structure(obj3) // => true
* ```
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const structure = (o) => structureKeys(o, getAllObjectKeys(o));
const hashUnordered = (seed, iter, f) => {
	let h = seed;
	for (const element of iter) h ^= f(element);
	return optimize(h);
};
/**
* Computes a hash value for an iterable by hashing all of its elements.
*
* **When to use**
*
* Use to hash the values yielded by an iterable with Effect hash semantics.
*
* **Details**
*
* Folds element hashes with {@link combine}, so order and length affect the
* result.
*
* **Gotchas**
*
* A hash is not an equality proof. Distinct inputs can still share a hash.
*
* **Example** (Hashing arrays)
*
* ```ts import.meta.vitest
* import { Hash } from "effect"
*
* const arr1 = [1, 2, 3]
* const arr2 = [1, 2, 3]
* const arr3 = [3, 2, 1]
*
* Hash.array(arr1) === Hash.array(arr2) // => true
* Hash.array(arr1) === Hash.array(arr3) // => false
* ```
*
* @see {@link hash} for the general-purpose hash dispatcher
*
* @stability stable
* @category hashing
* @since 2.0.0
*/
const array = (arr) => {
	let h = 6151;
	for (const element of arr) h = combine$1(h, hash(element));
	return optimize(h);
};
const hashIndexed = (arr) => {
	let h = 6151;
	for (let i = 0; i < arr.length; i++) h = combine$1(h, hash(arr[i]));
	return optimize(h);
};
const mapSeed = /*#__PURE__*/ string$1("Map");
const setSeed = /*#__PURE__*/ string$1("Set");
const hashMapEntry = ([k, v]) => combine$1(hash(k), hash(v));
const hashSetElement = (element) => combine$1(setSeed, hash(element));
const randomHashCache = /*#__PURE__*/ new WeakMap();
const visitedObjects = /*#__PURE__*/ new WeakSet();
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Equal.js
/**
* Defines the unique string identifier for the `Equal` interface.
*
* **When to use**
*
* Use when you implement custom equality and need the computed property key for
* the equality method.
*
* **Details**
*
* This is a pure constant with no allocation or side effects.
*
* **Example** (Implementing Equal on a class)
*
* ```ts import.meta.vitest
* import { Equal, Hash } from "effect"
*
* class UserId implements Equal.Equal {
*   constructor(readonly id: string) {}
*
*   [Equal.symbol](that: Equal.Equal): boolean {
*     return that instanceof UserId && this.id === that.id
*   }
*
*   [Hash.symbol](): number {
*     return Hash.string(this.id)
*   }
* }
*
* Equal.equals(new UserId("1"), new UserId("1")) // => true
* Equal.equals(new UserId("1"), new UserId("2")) // => false
* ```
*
* @see {@link Equal} — the interface that uses this symbol
* @see {@link isEqual} — type guard for `Equal` implementors
* @stability stable
* @category symbols
* @since 2.0.0
*/
const symbol = "~effect/Equal";
function equals$1() {
	if (arguments.length === 1) return (self) => compareBoth(self, arguments[0]);
	return compareBoth(arguments[0], arguments[1]);
}
function compareBoth(self, that) {
	if (self == null || that == null) return self === that;
	const selfType = typeof self;
	if (selfType !== "object" && selfType !== "function") return self === that || self !== self && that !== that;
	if (self === that) {
		if (pathLeft.length > 0 && !hashCache.has(self)) hash(self);
		return true;
	}
	if (selfType !== typeof that || byReferenceInstances.has(self) || byReferenceInstances.has(that)) return false;
	return compareObjects(self, that);
}
function compareObjects(self, that) {
	const depth = pathLeft.length;
	const prev = seen.get(self);
	if (prev === that) return true;
	let known;
	if (!depth || prev !== void 0) {
		known = results.get(self);
		const cached = known?.get(that);
		if (cached !== void 0) return cached;
	}
	let revisited = false;
	for (let i = depth; i-- > 0;) {
		const sameLeft = pathLeft[i] === self;
		if (sameLeft || pathRight[i] === that) {
			addBackEdge();
			if (sameLeft && pathRight[i] === that) return true;
			revisited = true;
		}
	}
	if (revisited && hash(self) !== hash(that)) return false;
	const seenBack = backEdges;
	pathLeft.push(self);
	pathRight.push(that);
	let result;
	try {
		result = compareStructure(self, that);
	} finally {
		pathLeft.pop();
		pathRight.pop();
		if (!depth) seen.clear();
	}
	if (seenBack !== backEdges) return result && hash(self) === hash(that);
	if (depth && prev === void 0) {
		if (result) seen.set(self, that);
	} else {
		if (!known) results.set(self, known = /* @__PURE__ */ new WeakMap());
		known.set(that, result);
	}
	return result;
}
const pathLeft = [];
const pathRight = [];
const seen = /*#__PURE__*/ new Map();
const results = /*#__PURE__*/ new WeakMap();
function compareStructure(self, that) {
	const selfHash = hashCache.get(self);
	if (selfHash !== void 0 && selfHash !== (hashCache.get(that) ?? selfHash)) return false;
	const kind = objectKind(self);
	if (kind === 1 || kind === 2) {
		if (objectKind(that) !== kind) return false;
		if (kind === 2) return self.toString() === that.toString();
		if (hash(self) !== hash(that)) return false;
		const a = self.getTime();
		const b = that.getTime();
		return a === b || a !== a && b !== b;
	}
	const bothEquals = isEqual(self);
	if (bothEquals !== isEqual(that) || typeof self === "function" && !bothEquals) return false;
	if ((bothEquals || isHash(self) || isHash(that)) && hash(self) !== hash(that)) return false;
	if (bothEquals) return self[symbol](that);
	if (kind !== objectKind(that)) return false;
	if (kind >= 7) {
		const selfBytes = toBytes(self, kind);
		const thatBytes = toBytes(that, kind);
		return selfBytes !== void 0 && thatBytes !== void 0 && compareTypedArrays(selfBytes, thatBytes);
	} else if (kind === 5) return compareArrays(self, that);
	else if (kind === 6) return self.byteLength === that.byteLength && compareTypedArrays(self, that);
	else if (kind === 3) return self.size === that.size && compareHashed(self, that, entryHash, equalEntries);
	else if (kind === 4) return self.size === that.size && compareHashed(self, that, hash, compareBoth);
	return !isDomReference(self) && !isDomReference(that) && compareRecords(self, that);
}
function compareArrays(self, that) {
	if (self.length !== that.length) return false;
	for (let i = 0; i < self.length; i++) if (!compareBoth(self[i], that[i])) return false;
	return true;
}
function compareTypedArrays(self, that) {
	if (self.length !== that.length) return false;
	for (let i = 0; i < self.length; i++) if (self[i] !== that[i]) return false;
	return true;
}
function compareRecords(self, that) {
	const selfKeys = getAllObjectKeys(self);
	const thatKeys = getAllObjectKeys(that);
	const thatIsSet = thatKeys instanceof Set;
	if ((selfKeys instanceof Set ? selfKeys.size : selfKeys.length) !== (thatIsSet ? thatKeys.size : thatKeys.length)) return false;
	for (const key of selfKeys) if (!(thatIsSet ? thatKeys.has(key) : Object.hasOwn(that, key)) || !compareBoth(self[key], that[key])) return false;
	return true;
}
function compareHashed(self, that, hashOf, equivalent) {
	const groups = /* @__PURE__ */ new Map();
	let remaining = 0;
	for (const item of that) {
		const h = hashOf(item);
		const group = groups.get(h);
		if (group) group.push(item);
		else groups.set(h, [item]);
		remaining++;
	}
	outer: for (const item of self) {
		const group = groups.get(hashOf(item));
		if (group) {
			for (let i = 0; i < group.length; i++) if (equivalent(item, group[i])) {
				group[i] = group[group.length - 1];
				group.pop();
				remaining--;
				continue outer;
			}
		}
		return false;
	}
	return remaining === 0;
}
const entryHash = (entry) => hash(entry[0]);
const equalEntries = (self, that) => compareBoth(self[0], that[0]) && compareBoth(self[1], that[1]);
/**
* Checks whether a value implements the {@link Equal} interface.
*
* **When to use**
*
* Use when you need generic utility code to distinguish `Equal` implementors
* from plain values before calling `[Equal.symbol]` directly.
*
* **Details**
*
* - Pure function, no side effects.
* - Returns `true` if and only if `u` has a function keyed by {@link symbol}.
*   Data that merely carries the key, such as parsed JSON, is not `Equal`.
* - Acts as a TypeScript type guard, narrowing the input to {@link Equal}.
*
* **Example** (Checking Equal values)
*
* ```ts import.meta.vitest
* import { Equal, Hash } from "effect"
*
* class Token implements Equal.Equal {
*   constructor(readonly value: string) {}
*   [Equal.symbol](that: Equal.Equal): boolean {
*     return that instanceof Token && this.value === that.value
*   }
*   [Hash.symbol](): number {
*     return Hash.string(this.value)
*   }
* }
*
* Equal.isEqual(new Token("abc")) // => true
* Equal.isEqual({ x: 1 }) // => false
* Equal.isEqual(42) // => false
* ```
*
* @see {@link Equal} — the interface being checked
* @see {@link symbol} — the property key that signals `Equal` support
* @stability stable
* @category guards
* @since 2.0.0
*/
const isEqual = (u) => hasProperty$1(u, "~effect/Equal") && typeof u["~effect/Equal"] === "function";
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/record.js
/**
* Lists own enumerable string and symbol keys without reading property values.
* Use this when discovering struct fields; explicitly selected fields are read
* independently of their enumerability.
*
* @internal
*/
function ownEnumerableKeys(self) {
	const keys = Object.keys(self);
	for (const key of Object.getOwnPropertySymbols(self)) if (Object.prototype.propertyIsEnumerable.call(self, key)) keys.push(key);
	return keys;
}
/** @internal */
function assignProperty(self, key, value) {
	if (key === "__proto__") Object.defineProperty(self, key, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
	else self[key] = value;
}
/** @internal */
function assignProperties(self, source) {
	if (!Object.hasOwn(source, "__proto__")) {
		Object.assign(self, source);
		return;
	}
	for (const key of ownEnumerableKeys(source)) assignProperty(self, key, source[key]);
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Predicate.js
/**
* Defines runtime checks for values.
*
* A `Predicate<A>` returns `true` or `false` for an `A`. A
* `Refinement<A, B>` is a predicate that also narrows the TypeScript type when
* it succeeds. This module includes guards for common JavaScript values,
* property and tag checks, tuple and struct checks, boolean combinators, and
* helpers for composing predicates and refinements.
*
* @stability stable
* @since 2.0.0
*/
/**
* Checks whether a value is a `string`.
*
* **When to use**
*
* Use when you need a `Predicate` guard to narrow an `unknown` value to a
* string.
*
* **Details**
*
* Uses `typeof input === "string"`.
*
* **Example** (Guarding strings)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const data: unknown = "hi"
*
* if (Predicate.isString(data)) {
*   data.toUpperCase() // => "HI"
* }
* ```
*
* @see {@link isNumber}
* @see {@link isBoolean}
* @see {@link Refinement}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isString$1(input) {
	return typeof input === "string";
}
/**
* Checks whether a value is a `number`.
*
* **When to use**
*
* Use when you need a `Predicate` guard to narrow an `unknown` value to a
* number.
*
* **Details**
*
* Uses `typeof input === "number"` and does not exclude `NaN` or `Infinity`.
*
* **Example** (Guarding numbers)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const data: unknown = 42
*
* if (Predicate.isNumber(data)) {
*   data + 1 // => 43
* }
* ```
*
* @see {@link isBigInt}
* @see {@link isString}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isNumber(input) {
	return typeof input === "number";
}
/**
* Checks whether a value is a `symbol`.
*
* **When to use**
*
* Use when you need a `Predicate` guard to narrow an `unknown` value to a
* symbol.
*
* **Details**
*
* Uses `typeof input === "symbol"`.
*
* **Example** (Guarding symbols)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const data: unknown = Symbol.for("id")
*
* if (Predicate.isSymbol(data)) {
*   data.description // => "id"
* }
* ```
*
* @see {@link isPropertyKey}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isSymbol(input) {
	return typeof input === "symbol";
}
/**
* Checks whether a value is a valid `PropertyKey` (string, number, or symbol).
*
* **When to use**
*
* Use when you need a `Predicate` guard for unknown property keys before
* indexing.
*
* **Details**
*
* Uses `isString`, `isNumber`, and `isSymbol`.
*
* **Example** (Guarding property keys)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const key: unknown = "name"
* const obj: Record<PropertyKey, unknown> = { name: "Ada" }
*
* if (Predicate.isPropertyKey(key) && key in obj) {
*   obj[key] // => "Ada"
* }
* ```
*
* @see {@link isString}
* @see {@link isNumber}
* @see {@link isSymbol}
* @stability stable
* @category guards
* @since 4.0.0
*/
function isPropertyKey(u) {
	return isString$1(u) || isNumber(u) || isSymbol(u);
}
/**
* Checks whether a value is a `function`.
*
* **When to use**
*
* Use when narrowing a union that includes a known function type.
*
* **Details**
*
* Uses `typeof input === "function"`.
*
* **Gotchas**
*
* - Guarding an `unknown` value narrows it to the global `Function` type, so
*   calling it returns `any`. With type-aware lint rules enabled, the call
*   triggers `no-unsafe-call` and assigning the result triggers
*   `no-unsafe-assignment`.
* - ES class constructors also pass this guard, but throw a `TypeError` when
*   called without `new`.
*
* **Example** (Narrowing a union containing a function)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* function format(value: string | ((n: number) => string)) {
*   if (Predicate.isFunction(value)) {
*     return value(1) // inferred as string
*   }
*   return value
* }
*
* format((n) => `#${n}`) // => "#1"
* format("static") // => "static"
* ```
*
* @see {@link isObjectKeyword}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isFunction(input) {
	return typeof input === "function";
}
/**
* Checks whether a value is `undefined`.
*
* **When to use**
*
* Use when you need a `Predicate` guard for values that are exactly
* `undefined`.
*
* **Details**
*
* Uses `input === undefined`.
*
* **Example** (Guarding undefined values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const data: unknown = undefined
*
* Predicate.isUndefined(data) // => true
* ```
*
* @see {@link isNotUndefined}
* @see {@link isNullish}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isUndefined(input) {
	return input === void 0;
}
/**
* Checks whether a value is not `undefined`.
*
* **When to use**
*
* Use when you need a `Predicate` refinement that filters out `undefined`
* while preserving other falsy values.
*
* **Details**
*
* Returns a refinement that excludes `undefined`.
*
* **Example** (Filtering undefined values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const values = [1, undefined, 2]
* const defined = values.filter(Predicate.isNotUndefined) // => [1, 2]
* ```
*
* @see {@link isUndefined}
* @see {@link isNotNullish}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isNotUndefined(input) {
	return input !== void 0;
}
/**
* Checks whether a value is `null`.
*
* **When to use**
*
* Use when you need a `Predicate` guard for nullable values.
*
* **Details**
*
* Uses `input === null`.
*
* **Example** (Guarding null values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const data: unknown = null
*
* Predicate.isNull(data) // => true
* ```
*
* @see {@link isNotNull}
* @see {@link isNullish}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isNull(input) {
	return input === null;
}
/**
* Checks whether a value is not `null`.
*
* **When to use**
*
* Use when you need a `Predicate` refinement that filters out `null` while
* preserving other falsy values.
*
* **Details**
*
* Returns a refinement that excludes `null`.
*
* **Example** (Filtering null values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const values = [1, null, 2]
* const nonNull = values.filter(Predicate.isNotNull) // => [1, 2]
* ```
*
* @see {@link isNull}
* @see {@link isNotNullish}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isNotNull(input) {
	return input !== null;
}
/**
* Checks whether a value is `null` or `undefined`.
*
* **When to use**
*
* Use when you need a `Predicate` guard for nullish values.
*
* **Details**
*
* Uses `input === null || input === undefined`.
*
* **Example** (Guarding nullish values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const values = [0, null, "", undefined]
* const nullish = values.filter(Predicate.isNullish) // => [null, undefined]
* ```
*
* @see {@link isNotNullish}
* @see {@link isUndefined}
* @see {@link isNull}
* @stability stable
* @category guards
* @since 4.0.0
*/
function isNullish(input) {
	return input === null || input === void 0;
}
/**
* Checks whether a value is not `null` and not `undefined`.
*
* **When to use**
*
* Use when you need a `Predicate` refinement that filters out nullish values
* but keeps other falsy ones.
*
* **Details**
*
* Uses `input != null`.
*
* **Example** (Filtering non-nullish values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const values = [0, null, "", undefined]
* const present = values.filter(Predicate.isNotNullish) // => [0, ""]
* ```
*
* @see {@link isNullish}
* @see {@link isNotNull}
* @see {@link isNotUndefined}
* @stability stable
* @category guards
* @since 4.0.0
*/
function isNotNullish(input) {
	return input != null;
}
/**
* Type guard that always returns `true`.
*
* **When to use**
*
* Use when you need a `Predicate` that always accepts, e.g. as a placeholder.
*
* **Example** (Matching every value)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* Predicate.isUnknown(123) // => true
* ```
*
* @see {@link isNever}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isUnknown(_) {
	return true;
}
/**
* Checks whether a value is a non-null object value that is not an array.
*
* **When to use**
*
* Use to narrow unknown input to a non-null, non-array object with a
* `Predicate` guard.
*
* **Details**
*
* This is a structural runtime check using `typeof input === "object"`, so it
* also accepts object instances such as `Date`, `Map`, class instances, and
* typed arrays. It excludes `null` and arrays.
*
* **Example** (Guarding objects)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* Predicate.isObject({ a: 1 }) // => true
* Predicate.isObject([1, 2]) // => false
* ```
*
* @see {@link isObjectOrArray}
* @see {@link isReadonlyObject}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isObject(input) {
	return typeof input === "object" && input !== null && !Array.isArray(input);
}
/**
* Checks whether a value is an `object` in the JavaScript sense (objects, arrays, functions).
*
* **When to use**
*
* Use when you need a `Predicate` guard that accepts arrays and functions as
* well as objects.
*
* **Details**
*
* Returns `true` for arrays and functions, and `false` for `null`.
*
* **Example** (Checking object keywords)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* Predicate.isObjectKeyword(() => 1) // => true
* Predicate.isObjectKeyword(null) // => false
* ```
*
* @see {@link isObject}
* @see {@link isObjectOrArray}
* @stability stable
* @category guards
* @since 4.0.0
*/
function isObjectKeyword(input) {
	return typeof input === "object" && input !== null || isFunction(input);
}
/**
* Checks whether a value has a given property key.
*
* **When to use**
*
* Use when you need a `Predicate` guard for property access on `unknown`
* values with a simple structural object check.
*
* **Details**
*
* Uses the `in` operator and `isObjectKeyword`. This does not check property
* value types.
*
* **Example** (Guarding object properties)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const hasName = Predicate.hasProperty("name")
* const data: unknown = { name: "Ada" }
*
* if (hasName(data)) {
*   data.name // => "Ada"
* }
* ```
*
* @see {@link isTagged}
* @see {@link isObjectKeyword}
* @stability stable
* @category guards
* @since 2.0.0
*/
const hasProperty = /*#__PURE__*/ dual(2, hasProperty$1);
/**
* Checks whether a value has a `_tag` property equal to the given tag.
*
* **When to use**
*
* Use when you model tagged unions with a `_tag` field and want a quick
* `Predicate` guard for tagged values.
*
* **Details**
*
* Uses `hasProperty` and strict equality on `_tag`.
*
* **Example** (Guarding tagged values)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const isOk = Predicate.isTagged("Ok")
*
* isOk({ _tag: "Ok", value: 1 }) // => true
* ```
*
* @see {@link hasProperty}
* @stability stable
* @category guards
* @since 2.0.0
*/
const isTagged = /*#__PURE__*/ dual(2, (self, tag) => hasProperty(self, "_tag") && self["_tag"] === tag);
/**
* Checks whether a value is iterable.
*
* **When to use**
*
* Use when you need a `Predicate` guard before iterating an unknown value.
*
* **Details**
*
* Accepts strings as iterable and uses `hasProperty` for `Symbol.iterator`.
*
* **Example** (Guarding iterables)
*
* ```ts import.meta.vitest
* import { Predicate } from "effect"
*
* const data: unknown = [1, 2, 3]
*
* Predicate.isIterable(data) // => true
* ```
*
* @see {@link isSet}
* @see {@link isMap}
* @stability stable
* @category guards
* @since 2.0.0
*/
function isIterable(input) {
	return hasProperty(input, Symbol.iterator) || isString$1(input);
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Redactable.js
/**
* Defines the symbol used to identify objects that implement the {@link Redactable}
* protocol.
*
* **When to use**
*
* Use as the property key when implementing the `Redactable` protocol.
*
* **Details**
*
* Add a method under this key to make an object redactable. The method receives
* the current `Context` and must return the replacement value. The symbol is
* registered globally via `Symbol.for("~effect/Redactable")`, so it is
* identical across multiple copies of the library at runtime.
*
* **Example** (Masking an API key)
*
* ```ts import.meta.vitest
* import { Context, Redactable } from "effect"
*
* class ApiKey {
*   constructor(readonly raw: string) {}
*
*   [Redactable.symbolRedactable](_ctx: Context.Context<never>) {
*     return this.raw.slice(0, 4) + "..."
*   }
* }
*
* Redactable.redact(new ApiKey("secret-key")) // => "secr..."
* ```
*
* @see {@link Redactable} for the interface this symbol belongs to
* @see {@link isRedactable} to check whether a value has this symbol
* @stability stable
* @category symbols
* @since 3.10.0
*/
const symbolRedactable = /*#__PURE__*/ Symbol.for("~effect/Redactable");
/**
* Type guard that checks whether a value implements the {@link Redactable}
* interface.
*
* **When to use**
*
* Use to narrow an unknown value before calling redaction-specific helpers.
*
* @see {@link Redactable} for the interface being checked
* @see {@link redact} to apply redaction if the value is redactable
* @stability stable
* @category guards
* @since 3.10.0
*/
const isRedactable = (u) => hasProperty(u, symbolRedactable);
/**
* Returns a redacted value if it implements {@link Redactable}, otherwise returns it
* unchanged.
*
* **When to use**
*
* Use as the general-purpose entry point for redaction when the input may
* or may not implement the redaction protocol.
*
* **Details**
*
* This function calls {@link isRedactable} and, when it returns `true`,
* delegates to {@link getRedacted}.
*
* **Gotchas**
*
* Redaction is not recursive. Nested redactable values inside the returned
* object are not automatically redacted.
*
* @see {@link isRedactable} to check before redacting
* @see {@link getRedacted} for the lower-level variant for known redactables
* @stability stable
* @category destructors
* @since 3.10.0
*/
function redact$2(u) {
	if (isRedactable(u)) return getRedacted(u);
	return u;
}
/**
* Returns the result of calling `[symbolRedactable]` on a value that is
* already known to be {@link Redactable}.
*
* **When to use**
*
* Use when you need to read the redacted representation from a value already
* verified as `Redactable`.
*
* **Details**
*
* This function reads the current fiber's `Context` from the global fiber
* reference and passes it to the redaction method.
*
* **Gotchas**
*
* If no fiber is active, an empty `Context` is passed to the redaction method.
*
* @see {@link redact} for the higher-level variant that handles non-redactable values
* @see {@link isRedactable} for the type guard to verify before calling this
* @stability stable
* @category destructors
* @since 4.0.0
*/
function getRedacted(redactable) {
	return redactable[symbolRedactable](globalThis["~effect/Fiber/currentFiber"]?.context ?? emptyContext$1);
}
/** @internal */
const currentFiberTypeId = "~effect/Fiber/currentFiber";
const emptyMap = /*#__PURE__*/ new Map();
const emptyContext$1 = {
	"~effect/Context": {},
	base: emptyMap,
	depth: 0,
	mapUnsafe: emptyMap,
	pipe() {
		return pipeArguments(this, arguments);
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Formatter.js
/**
* Formats JavaScript values into readable strings.
*
* `format` is intended for logs, diagnostics, and error messages. It handles
* primitives, objects, arrays, dates, regular expressions, maps, sets, class
* instances, errors, circular references, and redactable values. `formatJson`
* wraps JSON formatting with redaction and circular-reference handling, and the
* module also includes helpers for property keys, paths, and dates.
*
* @stability stable
* @since 4.0.0
*/
/**
* Converts any JavaScript value into a human-readable string.
*
* **When to use**
*
* Use when you need to format arbitrary JavaScript values for debugging,
* logging, or error messages.
*
* **Details**
*
* - Output is **not** valid JSON; use {@link formatJson} when you need
*   parseable JSON.
* - Handles `BigInt`, `Symbol`, `Set`, `Map`, `Date`, `RegExp`, and class
*   instances that `JSON.stringify` cannot represent.
* - Circular references are shown as `"[Circular]"` instead of throwing.
* - Failures while inspecting a value are rendered as diagnostic placeholders instead of throwing.
* - Primitives: stringified naturally (`null`, `undefined`, `123`, `true`).
*   Strings are JSON-quoted.
* - Objects with a custom `toString` (not `Object.prototype.toString`):
*   `toString()` is called unless `ignoreToString` is `true`.
* - Errors with a `cause`: formatted as `"<message> (cause: <cause>)"`.
* - Iterables (`Set`, `Map`, etc.): formatted as
*   `ClassName([...elements])`.
* - Class instances: wrapped as `ClassName({...})`.
* - When listing object properties, includes own string and symbol keys,
*   including non-enumerable ones. Inherited properties are not listed.
* - `Redactable` values are automatically redacted.
* - Arrays/objects with 0–1 entries are inline; larger ones are
*   pretty-printed when `space` is set.
* - `space` — indentation unit (number of spaces, or a string like
*   `"\t"`). Defaults to `0` (compact).
* - `ignoreToString` — skip calling `toString()`. Defaults to `false`.
*
* **Example** (Formatting compact output)
*
* ```ts import.meta.vitest
* import { Formatter } from "effect"
*
* Formatter.format({ a: 1, b: [2, 3] }) // => "{\"a\":1,\"b\":[2,3]}"
* ```
*
* **Example** (Pretty-printed output)
*
* ```ts import.meta.vitest
* import { Formatter } from "effect"
*
* const output = Formatter.format({ a: 1, b: [2, 3] }, { space: 2 })
* output // => "{\n  \"a\": 1,\n  \"b\": [\n    2,\n    3\n  ]\n}"
* ```
*
* **Example** (Handling circular references)
*
* ```ts import.meta.vitest
* import { Formatter } from "effect"
*
* const obj: any = { name: "loop" }
* obj.self = obj
* Formatter.format(obj) // => "{\"name\":\"loop\",\"self\":[Circular]}"
* ```
*
* @see {@link formatJson}
* @see {@link Formatter}
* @stability stable
* @category formatting
* @since 2.0.0
*/
function format$2(input, options) {
	const space = options?.space ?? 0;
	const ancestors = /* @__PURE__ */ new WeakSet();
	const gap = !space ? "" : typeof space === "number" ? " ".repeat(space) : space;
	const ind = (d) => gap.repeat(d);
	const wrap = (v, body) => {
		const ctor = v?.constructor;
		return ctor && ctor !== Object.prototype.constructor && ctor.name ? `${ctor.name}(${body})` : body;
	};
	const ownKeys = (o) => {
		try {
			return Reflect.ownKeys(o);
		} catch {
			return ["[ownKeys threw]"];
		}
	};
	function recur(v, d = 0) {
		try {
			return recurUnsafe(v, d);
		} catch {
			if (typeof v === "object" && v !== null || typeof v === "function") ancestors.delete(v);
			return "[inspection threw]";
		}
	}
	function recurUnsafe(v, d = 0) {
		if (typeof v === "string") return JSON.stringify(v);
		if (typeof v === "number" || v == null || typeof v === "boolean" || typeof v === "symbol") return String(v);
		if (typeof v === "bigint") return String(v) + "n";
		if (typeof v === "object" || typeof v === "function") {
			if (ancestors.has(v)) return CIRCULAR;
			ancestors.add(v);
			let output;
			if (symbolRedactable in v) output = recur(getRedacted(v), d);
			else if (Array.isArray(v)) output = !gap || v.length <= 1 ? `[${v.map((x) => recur(x, d)).join(",")}]` : `[\n${ind(d + 1)}${v.map((x) => recur(x, d + 1)).join(",\n" + ind(d + 1))}\n${ind(d)}]`;
			else if (v instanceof Date) output = formatDate(v);
			else if (!options?.ignoreToString && hasProperty$1(v, "toString") && typeof v["toString"] === "function" && v["toString"] !== Object.prototype.toString && v["toString"] !== Array.prototype.toString) {
				const s = safeToString(v);
				output = v instanceof Error && v.cause !== void 0 ? `${s} (cause: ${recur(v.cause, d)})` : s;
			} else if (Symbol.iterator in v) output = `${v.constructor.name}(${recur(Array.from(v), d)})`;
			else {
				const keys = ownKeys(v);
				if (!gap || keys.length <= 1) {
					const body = `{${keys.map((k) => `${formatPropertyKey(k)}:${recur(safeGet(v, k), d)}`).join(",")}}`;
					output = wrap(v, body);
				} else {
					const body = `{\n${keys.map((k) => `${ind(d + 1)}${formatPropertyKey(k)}: ${recur(safeGet(v, k), d + 1)}`).join(",\n")}\n${ind(d)}}`;
					output = wrap(v, body);
				}
			}
			ancestors.delete(v);
			return output;
		}
		return String(v);
	}
	return recur(input, 0);
}
const CIRCULAR = "[Circular]";
/**
* @internal
*/
function formatPropertyKey(name) {
	return typeof name === "string" ? JSON.stringify(name) : String(name);
}
/**
* Formats an array of property keys as a bracket-notation path string.
*
* @internal
*/
function formatPath(path) {
	return path.map((key) => `[${formatPropertyKey(key)}]`).join("");
}
/**
* Formats a `Date` as an ISO 8601 string, returning `"Invalid Date"` for
* invalid dates instead of throwing.
*
* @internal
*/
function formatDate(date) {
	try {
		return date.toISOString();
	} catch {
		return "Invalid Date";
	}
}
function safeToString(input) {
	try {
		const s = input.toString();
		return typeof s === "string" ? s : String(s);
	} catch {
		return "[toString threw]";
	}
}
function safeGet(input, key) {
	try {
		return input[key];
	} catch {
		return "[property access threw]";
	}
}
/**
* Stringifies a value to JSON safely, silently dropping circular references.
*
* **When to use**
*
* Use when you need valid JSON output, unlike `format`, and the input may
* contain circular references that should be silently omitted rather than
* throwing a `TypeError`.
*
* **Details**
*
* Uses `JSON.stringify` internally with a replacer that tracks the current
* object ancestry. Circular references are replaced with `undefined`, which
* omits them from object output. `Redactable` values are automatically redacted
* before serialization. `BigInt` values are stringified with an `n` suffix.
* `Error` instances without a `toJSON` property include their enumerable
* properties plus `name` and `message`. Errors with `toJSON` keep their custom
* representation. Other values follow standard `JSON.stringify` behavior. The
* `space` parameter controls indentation and defaults to `0`.
*
* **Gotchas**
*
* When the root input is `undefined`, a symbol, or a function, `formatJson`
* returns `"null"` instead of the `undefined` returned by `JSON.stringify`.
* Nested values retain standard `JSON.stringify` behavior.
*
* **Example** (Formatting compact JSON)
*
* ```ts import.meta.vitest
* import { Formatter } from "effect"
*
* Formatter.formatJson({ name: "Alice", age: 30 }) // => "{\"name\":\"Alice\",\"age\":30}"
* ```
*
* **Example** (Handling circular references)
*
* ```ts import.meta.vitest
* import { Formatter } from "effect"
*
* const obj: any = { name: "test" }
* obj.self = obj
* Formatter.formatJson(obj) // => "{\"name\":\"test\"}"
* ```
*
* **Example** (Pretty-printed JSON)
*
* ```ts import.meta.vitest
* import { Formatter } from "effect"
*
* const output = Formatter.formatJson({ name: "Alice", age: 30 }, { space: 2 })
* output // => "{\n  \"name\": \"Alice\",\n  \"age\": 30\n}"
* ```
*
* @see {@link format}
* @see {@link Formatter}
* @stability stable
* @category serialization
* @since 4.0.0
*/
function formatJson(input, options) {
	const ancestors = [];
	let sources;
	return JSON.stringify(input, function(key, value) {
		const original = Object.getOwnPropertyDescriptor(sources?.get(this) ?? this, key)?.value;
		const redacted = hasProperty$1(original, symbolRedactable) ? redact$2(original) : redact$2(value);
		if (typeof redacted === "bigint") return format$2(redacted);
		if (typeof redacted !== "object" || redacted === null) return redacted;
		const current = redacted instanceof Error && !hasProperty$1(redacted, "toJSON") ? {
			...redacted,
			name: redacted.name,
			message: redacted.message
		} : redacted;
		while (ancestors.length > 0 && ancestors[ancestors.length - 1] !== this) ancestors.pop();
		if (ancestors.includes(redacted)) return;
		ancestors.push(redacted);
		if (current !== redacted) ancestors.push(current);
		if (!hasGetter(current) || isJsonPrimitiveWrapper(current)) return current;
		const view = redactingView(current);
		(sources ??= /* @__PURE__ */ new WeakMap()).set(view, current);
		ancestors.push(view);
		return view;
	}, options?.space) ?? "null";
}
const lookupGetter = Object.prototype.__lookupGetter__;
function hasGetter(object) {
	const keys = Object.getOwnPropertyNames(object);
	for (let i = 0; i < keys.length; i++) if ((lookupGetter !== void 0 ? lookupGetter.call(object, keys[i]) : Object.getOwnPropertyDescriptor(object, keys[i])?.get) !== void 0) return true;
	return false;
}
function redactingView(object) {
	const view = Array.isArray(object) ? [] : {};
	const keys = Array.isArray(object) ? Array.from({ length: object.length }, (_, i) => String(i)) : Object.keys(object);
	for (const key of keys) Object.defineProperty(view, key, {
		enumerable: true,
		get: () => {
			const value = Reflect.get(object, key);
			return Object.getOwnPropertyDescriptor(object, key)?.get !== void 0 ? redact$2(value) : value;
		}
	});
	return view;
}
function isJsonPrimitiveWrapper(object) {
	for (const valueOf of [
		Number.prototype.valueOf,
		Boolean.prototype.valueOf,
		String.prototype.valueOf
	]) try {
		Reflect.apply(valueOf, object, []);
		return true;
	} catch {}
	return false;
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Inspectable.js
/**
* Controls how values appear in logs and debugging output.
*
* Effect data types use `Inspectable` to provide stable string, JSON, and
* Node.js inspection output. This keeps custom values readable in logs, REPLs,
* test failures, and diagnostics. This module defines the Node inspect symbol,
* the `Inspectable` interface, safe conversion helpers, and shared prototype or
* class implementations for custom values.
*
* @stability stable
* @since 2.0.0
*/
/**
* Defines the symbol used by Node.js for custom object inspection.
*
* **When to use**
*
* Use to implement Node.js custom inspection for a value.
*
* **Details**
*
* This symbol is recognized by Node.js's `util.inspect()` function and the REPL
* for custom object representation. When an object has a method with this symbol,
* it will be called to determine how the object should be displayed.
*
* **Example** (Defining custom Node inspection)
*
* ```ts import.meta.vitest
* import { Inspectable } from "effect"
*
* class CustomObject {
*   constructor(private value: string) {}
*
*   [Inspectable.NodeInspectSymbol]() {
*     return `CustomObject(${this.value})`
*   }
* }
*
* const obj = new CustomObject("hello")
* obj[Inspectable.NodeInspectSymbol]() // => "CustomObject(hello)"
* ```
*
* @stability stable
* @category symbols
* @since 2.0.0
*/
const NodeInspectSymbol = /*#__PURE__*/ Symbol.for("nodejs.util.inspect.custom");
/**
* Converts a value to its structured inspection representation.
*
* **When to use**
*
* Use when you need the structured representation of an inspectable value
* without risking unhandled errors.
*
* **Details**
*
* This function applies redaction before extracting data from objects that
* implement `toJSON`, recursively processes arrays, and handles errors
* gracefully. Plain objects are returned unchanged, so the result is not
* guaranteed to be accepted by `JSON.stringify`; it may still contain values
* such as `BigInt`, functions, or circular references.
*
* @see {@link toStringUnknown} for converting unknown values to strings
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const toJson = (input) => {
	try {
		input = redact$2(input);
		if (hasProperty(input, "toJSON") && isFunction(input["toJSON"]) && input["toJSON"].length === 0) return input.toJSON();
		else if (Array.isArray(input)) return input.map(toJson);
		return input;
	} catch {
		return "[toJSON threw]";
	}
};
/**
* Converts an unknown value to a string for diagnostics.
*
* **When to use**
*
* Use to produce a diagnostic string from a value whose runtime type is unknown.
*
* **Details**
*
* Strings are returned unchanged. Objects are formatted as JSON using the
* provided whitespace setting when possible, and values that cannot be
* formatted are converted with `String`.
*
* @stability stable
* @category converting
* @since 2.0.0
*/
const toStringUnknown = (u, whitespace = 2) => {
	if (typeof u === "string") return u;
	try {
		return typeof u === "object" ? formatJson(u, { space: whitespace }) : format$2(u, { space: whitespace });
	} catch {
		return String(u);
	}
};
/**
* A base prototype object that implements the {@link Inspectable} interface.
*
* **When to use**
*
* Use as a prototype for plain objects that should share standard inspectable behavior.
*
* **Details**
*
* This object provides default implementations for the {@link Inspectable} methods.
* It can be used as a prototype for objects that want to be inspectable,
* or as a mixin to add inspection capabilities to existing objects.
*
* **Example** (Using the base inspectable prototype)
*
* ```ts import.meta.vitest
* import { Inspectable } from "effect"
*
* // Use as prototype
* const myObject = Object.create(Inspectable.BaseProto)
* myObject.name = "example"
* myObject.value = 42
*
* myObject.toString() // => "\"[toJSON threw]\""
*
* // Or extend in a constructor
* function MyClass(this: any, name: string) {
*   this.name = name
* }
* MyClass.prototype = Object.create(Inspectable.BaseProto)
* MyClass.prototype.constructor = MyClass
* ```
*
* @stability stable
* @category prototypes
* @since 2.0.0
*/
const BaseProto = {
	toJSON() {
		return toJson(this);
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	toString() {
		return format$2(this.toJSON());
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/stackTraceLimit.js
/**
* Check if `Error.stackTraceLimit` is writable.
* Returns `false` if the property is frozen, non-writable, or `Error` is non-extensible.
*
* @internal
*/
const isStackTraceLimitWritable = () => {
	const desc = Object.getOwnPropertyDescriptor(Error, "stackTraceLimit");
	if (desc === void 0) return Object.isExtensible(Error);
	return Object.hasOwn(desc, "writable") ? desc.writable === true : desc.set !== void 0;
};
const canWriteStackTraceLimit = /*#__PURE__*/ isStackTraceLimitWritable();
/**
* Get the current `Error.stackTraceLimit` value.
* Returns `undefined` if the property doesn't exist.
*
* @internal
*/
const getStackTraceLimit = () => Error.stackTraceLimit;
/**
* Safely set `Error.stackTraceLimit` if possible, otherwise no-op.
*
* Accepts `undefined` so a value read via {@link getStackTraceLimit} can be
* restored faithfully.
*
* @internal
*/
const setStackTraceLimit = (value) => {
	if (canWriteStackTraceLimit) Error.stackTraceLimit = value;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Utils.js
/**
* Yields its wrapped value exactly once, then completes with the value sent
* back in.
*
* **When to use**
*
* Use to implement `[Symbol.iterator]()` on Effect-like types so they can be
* `yield*`-ed inside generator functions, such as `Effect.gen` and
* `Option.gen`.
*
* **Details**
*
* The first call to `next()` returns a fresh `{ value: self, done: false }`.
* Every subsequent call returns `{ value: a, done: true }` where `a` is the
* argument passed to `next()`. To keep `yield*` cheap, the completion result
* is the iterator itself rather than a new object, so only the iterator and
* the single yielded result are allocated per `yield*`.
*
* **Example** (Yielding a wrapped value in a generator)
*
* ```ts import.meta.vitest
* import { Utils } from "effect"
*
* const gen = new Utils.SingleShotGen<string, number>("hello")
*
* gen.next(0).value // => "hello"
*
* gen.next(42).value // => 42
* ```
*
* @see {@link Gen} for the type-level signature that relies on `SingleShotGen`
* @stability stable
* @category constructors
* @since 2.0.0
*/
var SingleShotGen = class {
	constructor(self) {
		this.value = self;
		this.done = false;
	}
	/**
	* Yields the stored value once, then completes with the value sent back in.
	*
	* **When to use**
	*
	* Use to advance a `SingleShotGen` through its single yield and completion
	* step.
	*
	* @since 2.0.0
	*/
	next(a) {
		if (this.done) {
			this.value = a;
			return this;
		}
		this.done = true;
		return {
			value: this.value,
			done: false
		};
	}
};
const pickInternalCall = () => {
	const InternalTypeId = "~effect/Utils/internal";
	const standard = { [InternalTypeId]: (body) => {
		return body();
	} };
	const forced = { [InternalTypeId]: (body) => {
		try {
			return body();
		} finally {}
	} };
	const limit = getStackTraceLimit();
	if (limit === 0) return forced[InternalTypeId];
	setStackTraceLimit(2);
	const error = standard[InternalTypeId](() => /* @__PURE__ */ new Error());
	setStackTraceLimit(limit);
	return error.stack?.includes(InternalTypeId) === true ? standard[InternalTypeId] : forced[InternalTypeId];
};
/** @internal */
const internalCall = /*#__PURE__*/ pickInternalCall();
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/core.js
/** @internal */
const EffectTypeId = `~effect/Effect`;
/** @internal */
const ExitTypeId = `~effect/Exit`;
const effectVariance = {
	_A: identity,
	_E: identity,
	_R: identity
};
/** @internal */
const identifier = `${EffectTypeId}/identifier`;
/** @internal */
const args = `${EffectTypeId}/args`;
/** @internal */
const evaluate$1 = `${EffectTypeId}/evaluate`;
/** @internal */
const contA = `${EffectTypeId}/successCont`;
/** @internal */
const contE = `${EffectTypeId}/failureCont`;
/** @internal */
const contAll = `${EffectTypeId}/ensureCont`;
/** @internal */
const Yield = /*#__PURE__*/ Symbol.for("effect/Effect/Yield");
/** @internal */
const PipeInspectableProto = {
	pipe() {
		return pipeArguments(this, arguments);
	},
	toJSON() {
		return { ...this };
	},
	toString() {
		return format$2(this.toJSON(), {
			ignoreToString: true,
			space: 2
		});
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
};
/** @internal */
const EffectProto = {
	[EffectTypeId]: effectVariance,
	...PipeInspectableProto,
	[Symbol.iterator]() {
		return new SingleShotGen(this);
	}
};
/** @internal */
const isEffect$1 = (u) => hasProperty$1(u, EffectTypeId);
/** @internal */
const isExit = (u) => hasProperty$1(u, ExitTypeId);
/** @internal */
const CauseTypeId = "~effect/Cause";
/** @internal */
const CauseReasonTypeId = "~effect/Cause/Reason";
/** @internal */
const isCause$1 = (self) => hasProperty$1(self, CauseTypeId);
/** @internal */
var CauseImpl = class {
	constructor(failures) {
		this[CauseTypeId] = CauseTypeId;
		this.reasons = failures;
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
	toJSON() {
		return {
			_id: "Cause",
			reasons: this.reasons.map((f) => f.toJSON())
		};
	}
	toString() {
		return `Cause(${format$2(this.reasons)})`;
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	[symbol](that) {
		return isCause$1(that) && this.reasons.length === that.reasons.length && this.reasons.every((e, i) => equals$1(e, that.reasons[i]));
	}
	[symbol$1]() {
		return array(this.reasons);
	}
};
const annotationsMap = /*#__PURE__*/ new WeakMap();
const annotateReasonMap = (reason, annotations, options) => {
	if (annotations.size === 0) return reason;
	const overwrite = options?.overwrite === true;
	const newAnnotations = new Map(reason.annotations);
	for (const [key, value] of annotations) if (overwrite || !newAnnotations.has(key)) newAnnotations.set(key, value);
	if (!overwrite && newAnnotations.size === reason.annotations.size) return reason;
	const self = Object.assign(Object.create(Object.getPrototypeOf(reason)), reason);
	self.annotations = newAnnotations;
	return self;
};
/** @internal */
var ReasonBase = class {
	constructor(_tag, annotations, originalError) {
		if (annotations !== constEmptyAnnotations && typeof originalError === "object" && originalError !== null && annotations.size > 0) {
			const prevAnnotations = annotationsMap.get(originalError);
			if (prevAnnotations) annotations = new Map([...prevAnnotations, ...annotations]);
			annotationsMap.set(originalError, annotations);
		}
		this[CauseReasonTypeId] = CauseReasonTypeId;
		this.annotations = annotations;
		this._tag = _tag;
	}
	annotate(annotations, options) {
		return annotateReasonMap(this, annotations.mapUnsafe, options);
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
	[NodeInspectSymbol]() {
		return this.toString();
	}
};
/** @internal */
const constEmptyAnnotations = /*#__PURE__*/ new Map();
/** @internal */
var Fail = class extends ReasonBase {
	constructor(error, annotations = constEmptyAnnotations) {
		super("Fail", annotations, error);
		this.error = error;
	}
	toString() {
		return `Fail(${format$2(this.error)})`;
	}
	toJSON() {
		return {
			_tag: "Fail",
			error: this.error
		};
	}
	[symbol](that) {
		return isFailReason$1(that) && equals$1(this.error, that.error) && equals$1(this.annotations, that.annotations);
	}
	[symbol$1]() {
		const error = hash(this.error);
		return combine$1(combine$1(hash(this.annotations), error), string$1(this._tag));
	}
};
/** @internal */
const causeFromReasons = (reasons) => new CauseImpl(reasons);
const dedupeReasons = (self, that) => {
	const buckets = /* @__PURE__ */ new Map();
	const out = [];
	for (const reason of self.concat(that)) {
		const hash$2 = hash(reason);
		const bucket = buckets.get(hash$2);
		if (bucket === void 0) buckets.set(hash$2, [reason]);
		else if (bucket.some((previous) => equals$1(previous, reason))) continue;
		else bucket.push(reason);
		out.push(reason);
	}
	return out;
};
/** @internal */
const causeCombine = /*#__PURE__*/ dual(2, (self, that) => {
	if (self.reasons.length === 0) return that;
	else if (that.reasons.length === 0) return self;
	const reasons = dedupeReasons(self.reasons, that.reasons);
	return reasons.length === self.reasons.length && reasons.every((reason, i) => reason === self.reasons[i]) ? self : new CauseImpl(reasons);
});
/**
* Appends the interrupts from `interrupts` that `self` does not contain yet.
* Unlike `causeCombine`, it never calls hash or equality methods, which can be
* user-defined, random, or throwing.
*
* @internal
*/
const causeAddInterrupts = (self, interrupts) => {
	const reasons = self.reasons.slice();
	for (const reason of interrupts.reasons) if (isInterruptReason(reason) && !reasons.some((r) => isInterruptReason(r) && r.fiberId === reason.fiberId && r.annotations === reason.annotations)) reasons.push(reason);
	return reasons.length === self.reasons.length ? self : new CauseImpl(reasons);
};
/** @internal */
const causeEmpty = /*#__PURE__*/ new CauseImpl([]);
/** @internal */
const causeFail = (error) => new CauseImpl([new Fail(error)]);
/** @internal */
var Die = class extends ReasonBase {
	constructor(defect, annotations = constEmptyAnnotations) {
		super("Die", annotations, defect);
		this.defect = defect;
	}
	toString() {
		return `Die(${format$2(this.defect)})`;
	}
	toJSON() {
		return {
			_tag: "Die",
			defect: this.defect
		};
	}
	[symbol](that) {
		return isDieReason$1(that) && equals$1(this.defect, that.defect) && equals$1(this.annotations, that.annotations);
	}
	[symbol$1]() {
		const defect = hash(this.defect);
		return combine$1(combine$1(hash(this.annotations), defect), string$1(this._tag));
	}
};
/** @internal */
const causeDie = (defect) => new CauseImpl([new Die(defect)]);
/**
* Data-first `causeAnnotate` taking a plain annotation map, so the fiber
* runtime does not pull in `Function.dual` or wrap maps in a `Context`.
*
* @internal
*/
const causeAnnotateMap = (self, annotations, options) => {
	if (annotations.size === 0) return self;
	return new CauseImpl(self.reasons.map((f) => annotateReasonMap(f, annotations, options)));
};
/** @internal */
const isFailReason$1 = (self) => self._tag === "Fail";
/** @internal */
const isDieReason$1 = (self) => self._tag === "Die";
/** @internal */
const isInterruptReason = (self) => self._tag === "Interrupt";
function defaultEvaluate(_fiber) {
	return exitDie(`Effect.evaluate: Not implemented`);
}
/** @internal */
const makePrimitiveProto = (options) => ({
	...EffectProto,
	toJSON() {
		return {
			_id: "Effect",
			op: this[identifier],
			..."~effect/Effect/args" in this ? { args: this[args] } : void 0
		};
	},
	[identifier]: options.op,
	[evaluate$1]: options["~effect/Effect/evaluate"] ?? defaultEvaluate,
	[contA]: options[contA],
	[contE]: options[contE],
	[contAll]: options[contAll]
});
/** @internal */
const makePrimitive = (options) => {
	const Proto = makePrimitiveProto(options);
	const PrimitiveImpl = function(value) {
		this[args] = value;
	};
	PrimitiveImpl.prototype = Proto;
	return function(value) {
		return new PrimitiveImpl(value);
	};
};
/** @internal */
const makeExit = (options) => {
	const opHash = string$1(options.op);
	const Proto = {
		[ExitTypeId]: ExitTypeId,
		_tag: options.op,
		get [options.prop]() {
			return this[args];
		},
		...EffectProto,
		[identifier]: options.op,
		[evaluate$1]: options[evaluate$1],
		toString() {
			return `${options.op}(${format$2(this[args])})`;
		},
		toJSON() {
			return {
				_id: "Exit",
				_tag: options.op,
				[options.prop]: this[args]
			};
		},
		[symbol](that) {
			return isExit(that) && that._tag === this._tag && equals$1(this["~effect/Effect/args"], that["~effect/Effect/args"]);
		},
		[symbol$1]() {
			return combine$1(opHash, hash(this[args]));
		}
	};
	const ExitPrimitive = function(value) {
		this[args] = value;
	};
	ExitPrimitive.prototype = Proto;
	return function(value) {
		return new ExitPrimitive(value);
	};
};
/** @internal */
const exitSucceed = /*#__PURE__*/ makeExit({
	op: "Success",
	prop: "value",
	[evaluate$1](fiber) {
		const cont = fiber.getCont(contA);
		return cont ? cont[contA](this[args], fiber, this) : fiber.yieldWith(this);
	}
});
/** @internal */
const StackTraceKey = "effect/Cause/StackTrace";
/** @internal */
const InterruptorStackTrace = { key: "effect/Cause/InterruptorStackTrace" };
const needsStackFrame = (cause) => {
	for (let i = 0; i < cause.reasons.length; i++) if (!cause.reasons[i].annotations.has("effect/Cause/StackTrace")) return true;
	return false;
};
/** @internal */
const exitFailCause = /*#__PURE__*/ makeExit({
	op: "Failure",
	prop: "cause",
	[evaluate$1](fiber) {
		let cause = this[args];
		let annotated = false;
		if (fiber.cache.stackFrame && needsStackFrame(cause)) {
			cause = causeAnnotateMap(cause, /* @__PURE__ */ new Map([[StackTraceKey, fiber.cache.stackFrame]]));
			annotated = true;
		}
		let cont = fiber.getCont(contE);
		const interruptedCause = fiber._interruptedCause;
		if (interruptedCause && fiber.interruptible) {
			let skippedHandler = false;
			while (cont && fiber.interruptible) {
				skippedHandler ||= identifier in cont;
				cont = fiber.getCont(contE);
			}
			if (skippedHandler) cause = causeFromReasons(cause.reasons.filter((reason) => reason._tag !== "Fail"));
			cause = causeAddInterrupts(cause, interruptedCause);
			annotated = true;
		}
		return cont ? cont[contE](cause, fiber, annotated ? void 0 : this) : fiber.yieldWith(annotated ? exitFailCause(cause) : this);
	}
});
/** @internal */
const exitFail = (e) => exitFailCause(causeFail(e));
/** @internal */
const exitDie = (defect) => exitFailCause(causeDie(defect));
/** @internal */
const withFiber$1 = /*#__PURE__*/ makePrimitive({
	op: "WithFiber",
	[evaluate$1](fiber) {
		return this[args](fiber);
	}
});
/**
* Accesses the current fiber to compute a value without a separate `succeed`
* operation.
*
* @internal
*/
const withFiberSucceed = /*#__PURE__*/ makePrimitive({
	op: "WithFiberSucceed",
	[evaluate$1](fiber) {
		const value = this[args](fiber);
		const cont = fiber.getCont(contA);
		return cont ? cont[contA](value, fiber) : fiber.yieldWith(exitSucceed(value));
	}
});
/** @internal */
const YieldableError = /*#__PURE__*/ function() {
	class YieldableError extends globalThis.Error {}
	const proto = /*#__PURE__*/ makePrimitiveProto({
		op: "YieldableError",
		[evaluate$1]() {
			return exitFail(this);
		}
	});
	delete proto.toString;
	Object.assign(YieldableError.prototype, proto);
	return YieldableError;
}();
/** @internal */
const Error$3 = /*#__PURE__*/ function() {
	const plainArgsSymbol = /*#__PURE__*/ Symbol.for("effect/Data/Error/plainArgs");
	return class Base extends YieldableError {
		constructor(args) {
			super(args?.message, args?.cause ? { cause: args.cause } : void 0);
			if (args) {
				assignProperties(this, args);
				Object.defineProperty(this, plainArgsSymbol, {
					value: args,
					enumerable: false
				});
			}
		}
		toJSON() {
			return {
				...this[plainArgsSymbol],
				...this
			};
		}
	};
}();
/** @internal */
const TaggedError$2 = (tag) => {
	class Base extends Error$3 {
		_tag = tag;
	}
	Base.prototype.name = tag;
	return Base;
};
/** @internal */
const DoneTypeId = "~effect/Cause/Done";
/** @internal */
const isDone$1 = (u) => hasProperty$1(u, DoneTypeId);
const DoneVoid = {
	[DoneTypeId]: DoneTypeId,
	_tag: "Done",
	value: void 0
};
/** @internal */
const Done$1 = (value) => {
	if (value === void 0) return DoneVoid;
	return {
		[DoneTypeId]: DoneTypeId,
		_tag: "Done",
		value
	};
};
const doneVoid = /*#__PURE__*/ exitFail(DoneVoid);
/** @internal */
const done$2 = (value) => {
	if (value === void 0) return doneVoid;
	return exitFail(Done$1(value));
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Effectable.js
/**
* Create a low-level `Effect` prototype.
*
* **When to use**
*
* Use when you need to create a custom Effect-like value without extending a
* class, by providing a label and an evaluate function that receives the
* current fiber.
*
* **Details**
*
* When the effect is evaluated, it calls `evaluate` with the current fiber.
*
* @see {@link Class} for a class-based approach to defining custom Effect values
* @see {@link Mixin} for wrapping an existing class constructor
*
* @stability stable
* @category prototypes
* @since 4.0.0
*/
const Prototype = (options) => makePrimitiveProto({
	op: options.label,
	[evaluate$1]: options.evaluate
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/fiberCachedKeys.js
/**
* Reading cached services by key lets bundlers drop unused service constructors.
*/
/** @internal */
const SchedulerKey = "effect/Scheduler";
/** @internal */
const MaxOpsBeforeYieldKey = "effect/Scheduler/MaxOpsBeforeYield";
/** @internal */
const PreventSchedulerYieldKey = "effect/Scheduler/PreventSchedulerYield";
/** @internal */
const TracerKey = "effect/Tracer";
/** @internal */
const ParentSpanKey$1 = "effect/Tracer/ParentSpan";
/** @internal */
const TracerEnabledKey = "effect/References/TracerEnabled";
/** @internal */
const CurrentStackFrameKey = "effect/References/CurrentStackFrame";
/** @internal */
const CurrentLogLevelKey = "effect/References/CurrentLogLevel";
/** @internal */
const MinimumLogLevelKey = "effect/References/MinimumLogLevel";
/** @internal */
const FiberRuntimeMetricsKey = "effect/Metric/FiberRuntimeMetrics";
/** @internal */
const SupervisorKey = "effect/Supervisor";
/**
* Pre-register runtime keys so cache invalidation survives tree-shaking of
* their service constructors. `fiberCached: true` registers additional keys.
*
* @internal
*/
const fiberCachedKeys = /*#__PURE__*/ new Set([
	SchedulerKey,
	TracerKey,
	TracerEnabledKey,
	ParentSpanKey$1,
	CurrentLogLevelKey,
	MinimumLogLevelKey,
	CurrentStackFrameKey,
	FiberRuntimeMetricsKey,
	SupervisorKey,
	MaxOpsBeforeYieldKey,
	PreventSchedulerYieldKey
]);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Equivalence.js
/**
* Creates a custom equivalence relation with an optimized reference equality check.
*
* **When to use**
*
* Use when you need an equality rule that the built-in instances and input
* mapping helpers cannot express, and you can provide a law-abiding comparison.
*
* **Details**
*
* The returned equivalence first checks reference equality (`===`) for
* performance. If the values are not the same reference, it falls back to the
* provided equivalence function, which must satisfy reflexive, symmetric, and
* transitive properties.
*
* **Example** (Case-insensitive string equivalence)
*
* ```ts import.meta.vitest
* import { Equivalence } from "effect"
*
* const caseInsensitive = Equivalence.make<string>((a, b) =>
*   a.toLowerCase() === b.toLowerCase()
* )
*
* caseInsensitive("Hello", "HELLO") // => true
* caseInsensitive("foo", "bar") // => false
*
* // Same reference optimization
* const str = "test"
* caseInsensitive(str, str) // => true
* ```
*
* **Example** (Comparing numbers with tolerance)
*
* ```ts import.meta.vitest
* import { Equivalence } from "effect"
*
* const tolerance = Equivalence.make<number>((a, b) => Math.abs(a - b) < 0.0001)
*
* tolerance(1.0, 1.001) // => false
* tolerance(1.0, 1.00001) // => true
* ```
*
* @see {@link strictEqual}
* @see {@link mapInput}
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$35 = (isEquivalent) => (self, that) => self === that || isEquivalent(self, that);
const isStrictEquivalent = (x, y) => x === y;
/**
* Creates an equivalence relation that uses strict equality (`===`) to compare values.
*
* **When to use**
*
* Use when you need strict equality (`===`) as the comparison.
*
* **Details**
*
* Uses JavaScript's strict equality operator (`===`). Primitives compare by
* value. Objects compare by reference, so only the same object instance is
* equivalent. Use this as a building block for more complex equivalences via
* `mapInput` or `combine`.
*
* **Gotchas**
*
* `NaN !== NaN`, so `NaN` values are never considered equivalent.
*
* **Example** (Comparing primitive types)
*
* ```ts import.meta.vitest
* import { Equivalence } from "effect"
*
* const strictEq = Equivalence.strictEqual<number>()
*
* strictEq(1, 1) // => true
* strictEq(1, 2) // => false
* strictEq(NaN, NaN) // => false
* ```
*
* **Example** (Comparing objects by reference)
*
* ```ts import.meta.vitest
* import { Equivalence } from "effect"
*
* const obj = { value: 42 }
* const strictObjEq = Equivalence.strictEqual<typeof obj>()
*
* strictObjEq(obj, obj) // => true
* strictObjEq(obj, { value: 42 }) // => false
* ```
*
* @see {@link make}
* @see `Equal` for structural equality
* @stability stable
* @category constructors
* @since 4.0.0
*/
const strictEqual = () => isStrictEquivalent;
/**
* @since 4.0.0
*/
function Array_(item) {
	return make$35((self, that) => {
		if (self.length !== that.length) return false;
		for (let i = 0; i < self.length; i++) if (!item(self[i], that[i])) return false;
		return true;
	});
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/option.js
/**
* @since 2.0.0
*/
const TypeId$37 = "~effect/Option";
const CommonProto$1 = {
	[TypeId$37]: { _A: (_) => _ },
	...PipeInspectableProto,
	[Symbol.iterator]() {
		return new SingleShotGen(this);
	}
};
const SomeProto = /*#__PURE__*/ Object.defineProperty(/*#__PURE__*/ Object.assign(/*#__PURE__*/ Object.create(CommonProto$1), {
	_tag: "Some",
	_op: "Some",
	[symbol](that) {
		return isOption$1(that) && isSome$1(that) && equals$1(this.value, that.value);
	},
	[symbol$1]() {
		return combine(hash(this._tag))(hash(this.value));
	},
	toString() {
		return `some(${format$2(this.value)})`;
	},
	toJSON() {
		return {
			_id: "Option",
			_tag: this._tag,
			value: toJson(this.value)
		};
	}
}), "valueOrUndefined", { get() {
	return this.value;
} });
const NoneHash = /*#__PURE__*/ hash("None");
const NoneProto = /*#__PURE__*/ Object.assign(/*#__PURE__*/ Object.create(CommonProto$1), {
	_tag: "None",
	_op: "None",
	valueOrUndefined: void 0,
	[symbol](that) {
		return isOption$1(that) && isNone$1(that);
	},
	[symbol$1]() {
		return NoneHash;
	},
	toString() {
		return `none()`;
	},
	toJSON() {
		return {
			_id: "Option",
			_tag: this._tag
		};
	}
});
/** @internal */
const isOption$1 = (input) => hasProperty(input, TypeId$37);
/** @internal */
const isNone$1 = (fa) => fa._tag === "None";
/** @internal */
const isSome$1 = (fa) => fa._tag === "Some";
/** @internal */
const none$2 = /*#__PURE__*/ Object.create(NoneProto);
/** @internal */
const SomeImpl = function(value) {
	this.value = value;
};
SomeImpl.prototype = SomeProto;
/** @internal */
const some$1 = (value) => new SomeImpl(value);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/result.js
const TypeId$36 = "~effect/Result";
const CommonProto = {
	[TypeId$36]: {
		/* v8 ignore next 2 */
		_A: (_) => _,
		_E: (_) => _
	},
	...PipeInspectableProto,
	[Symbol.iterator]() {
		return new SingleShotGen(this);
	}
};
const SuccessProto = /*#__PURE__*/ Object.assign(/*#__PURE__*/ Object.create(CommonProto), {
	_tag: "Success",
	_op: "Success",
	[symbol](that) {
		return isResult(that) && isSuccess$2(that) && equals$1(this.success, that.success);
	},
	[symbol$1]() {
		return combine(hash(this._tag))(hash(this.success));
	},
	toString() {
		return `success(${format$2(this.success)})`;
	},
	toJSON() {
		return {
			_id: "Result",
			_tag: this._tag,
			success: toJson(this.success)
		};
	}
});
const FailureProto = /*#__PURE__*/ Object.assign(/*#__PURE__*/ Object.create(CommonProto), {
	_tag: "Failure",
	_op: "Failure",
	[symbol](that) {
		return isResult(that) && isFailure$2(that) && equals$1(this.failure, that.failure);
	},
	[symbol$1]() {
		return combine(hash(this._tag))(hash(this.failure));
	},
	toString() {
		return `failure(${format$2(this.failure)})`;
	},
	toJSON() {
		return {
			_id: "Result",
			_tag: this._tag,
			failure: toJson(this.failure)
		};
	}
});
/** @internal */
const isResult = (input) => hasProperty(input, TypeId$36);
/** @internal */
const isFailure$2 = (result) => result._tag === "Failure";
/** @internal */
const isSuccess$2 = (result) => result._tag === "Success";
/** @internal */
const FailureImpl = function(failure) {
	this.failure = failure;
};
FailureImpl.prototype = FailureProto;
/** @internal */
const fail$9 = (failure) => new FailureImpl(failure);
/** @internal */
const SuccessImpl = function(success) {
	this.success = success;
};
SuccessImpl.prototype = SuccessProto;
/** @internal */
const succeed$6 = (success) => new SuccessImpl(success);
/** @internal */
const getSuccess$1 = (self) => isFailure$2(self) ? none$2 : some$1(self.success);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Order.js
/**
* Defines comparison functions for ordered values.
*
* An `Order<A>` compares two `A` values and returns whether the first is less
* than, equal to, or greater than the second. Orders are used for sorting,
* choosing minimum or maximum values, checking ranges, and building ordered data
* structures. This module includes built-in orders, constructors for custom
* orders, tools for reversing and combining comparisons, tuple and struct
* helpers, comparison predicates, clamping, and reducer support.
*
* @stability stable
* @since 2.0.0
*/
/**
* Creates a new `Order` instance from a comparison function.
*
* **When to use**
*
* Use when you need a sorting rule not covered by the built-in orders or input
* mapping helpers, and you can provide a total comparison.
*
* **Details**
*
* Uses reference equality (`===`) as a shortcut: if `self === that`, it returns
* `0` without calling the comparison function. The comparison function should
* return `-1`, `0`, or `1`, and the returned order satisfies total ordering
* laws when the comparison function does.
*
* **Example** (Creating an Order)
*
* ```ts import.meta.vitest
* import { Order } from "effect"
*
* const byAge = Order.make<{ name: string; age: number }>((self, that) => {
*   if (self.age < that.age) return -1
*   if (self.age > that.age) return 1
*   return 0
* })
*
* byAge({ name: "Alice", age: 30 }, { name: "Bob", age: 25 }) // => 1
* byAge({ name: "Alice", age: 25 }, { name: "Bob", age: 30 }) // => -1
* ```
*
* @see {@link mapInput} to transform an order by mapping the input type
* @see {@link combine} to combine multiple orders
* @stability stable
* @category constructors
* @since 2.0.0
*/
function make$34(compare) {
	return (self, that) => self === that ? 0 : compare(self, that);
}
/**
* Order instance for strings that compares them lexicographically using JavaScript's `<` operator.
*
* **When to use**
*
* Use when you need lexicographic string ordering.
*
* **Details**
*
* Uses lexicographic dictionary ordering. The empty string is less than any
* non-empty string, and comparisons are case-sensitive.
*
* **Example** (Ordering strings)
*
* ```ts import.meta.vitest
* import { Order } from "effect"
*
* Order.String("apple", "banana") // => -1
* Order.String("banana", "apple") // => 1
* Order.String("apple", "apple") // => 0
* ```
*
* @see {@link mapInput} to compare objects by a string property
* @see {@link Struct} to combine with other orders for struct comparison
* @stability stable
* @category instances
* @since 4.0.0
*/
const String$6 = /*#__PURE__*/ make$34((self, that) => self < that ? -1 : 1);
/**
* Order instance for numbers that compares them numerically.
*
* **When to use**
*
* Use when you need numeric ordering for numbers.
*
* **Details**
*
* `0` is considered equal to `-0`. All `NaN` values are considered equal to
* each other, and any `NaN` is considered less than any non-`NaN` number. All
* other values use standard numeric comparison.
*
* **Example** (Ordering numbers)
*
* ```ts import.meta.vitest
* import { Order } from "effect"
*
* Order.Number(1, 1) // => 0
* Order.Number(1, 2) // => -1
* Order.Number(2, 1) // => 1
*
* Order.Number(0, -0) // => 0
* Order.Number(NaN, 1) // => -1
* ```
*
* @see {@link mapInput} to compare objects by a number property
* @see {@link BigInt} for bigint comparisons
* @stability stable
* @category instances
* @since 4.0.0
*/
const Number$4 = /*#__PURE__*/ make$34((self, that) => {
	if (globalThis.Number.isNaN(self) && globalThis.Number.isNaN(that)) return 0;
	if (globalThis.Number.isNaN(self)) return -1;
	if (globalThis.Number.isNaN(that)) return 1;
	return self < that ? -1 : 1;
});
/**
* Transforms an `Order` on type `A` into an `Order` on type `B` by providing a function that
* maps values of type `B` to values of type `A`.
*
* **When to use**
*
* Use when you need to adapt an `Order` to compare a larger value by one
* derived property.
*
* **Details**
*
* Applies the mapping function to both values before comparison. The mapping
* function should be pure and not have side effects so the ordering properties
* of the original order are preserved.
*
* **Example** (Mapping Input)
*
* ```ts import.meta.vitest
* import { Order } from "effect"
*
* const byLength = Order.mapInput(Order.Number, (s: string) => s.length)
*
* byLength("a", "bb") // => -1
* byLength("bb", "a") // => 1
* byLength("aa", "bb") // => 0
* ```
*
* @see {@link combine} to combine mapped orders for multi-criteria comparison
* @see {@link Struct} to create orders for structs with multiple fields
* @stability stable
* @category mapping
* @since 2.0.0
*/
const mapInput = /*#__PURE__*/ dual(2, (self, f) => make$34((b1, b2) => self(f(b1), f(b2))));
/**
* Checks whether one value is strictly greater than another according to the given order.
*
* **When to use**
*
* Use when you need a boolean greater-than predicate using an `Order`.
*
* **Details**
*
* Returns `true` if the order returns `1`, meaning the first value is greater
* than the second. Equal or lesser values return `false`.
*
* **Example** (Checking greater-than comparisons)
*
* ```ts import.meta.vitest
* import { Order } from "effect"
*
* const isGreaterThanNumber = Order.isGreaterThan(Order.Number)
*
* isGreaterThanNumber(2, 1) // => true
* isGreaterThanNumber(1, 2) // => false
* isGreaterThanNumber(1, 1) // => false
* ```
*
* @see {@link isGreaterThanOrEqualTo} for non-strict greater than or equal
* @see {@link isLessThan} for strict less than
* @stability stable
* @category predicates
* @since 4.0.0
*/
const isGreaterThan$2 = (O) => dual(2, (self, that) => O(self, that) === 1);
/**
* Checks whether one value is greater than or equal to another according to the given order.
*
* **When to use**
*
* Use when you need a boolean greater-than-or-equal predicate using an
* `Order`.
*
* **Details**
*
* Returns `true` if the order returns `1` or `0`, and returns `false` only if
* the order returns `-1`.
*
* **Example** (Checking greater-than-or-equal comparisons)
*
* ```ts import.meta.vitest
* import { Order } from "effect"
*
* const isGreaterThanOrEqualToNumber = Order.isGreaterThanOrEqualTo(Order.Number)
*
* isGreaterThanOrEqualToNumber(2, 1) // => true
* isGreaterThanOrEqualToNumber(1, 1) // => true
* isGreaterThanOrEqualToNumber(1, 2) // => false
* ```
*
* @see {@link isGreaterThan} for strict greater than
* @see {@link isLessThanOrEqualTo} for less than or equal
* @stability stable
* @category predicates
* @since 4.0.0
*/
const isGreaterThanOrEqualTo$1 = (O) => dual(2, (self, that) => O(self, that) !== -1);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Option.js
/**
* Creates an `Option` representing the absence of a value.
*
* **When to use**
*
* Use to represent a missing or uninitialized value, such as returning "no
* result" from a function.
*
* **Details**
*
* - Returns `Option<never>`, which is a subtype of `Option<A>` for any `A`
* - Always returns the same singleton instance
*
* **Example** (Creating an empty Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* //      ┌─── Option<never>
* //      ▼
* const noValue = Option.none() // => Option.none()
* ```
*
* @see {@link some} for the opposite operation.
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const none$1 = () => none$2;
/**
* Wraps the given value into an `Option` to represent its presence.
*
* **When to use**
*
* Use to wrap a known present value as `Option`
* - Returning a successful result from a partial function
*
* **Details**
*
* - Always returns `Some<A>`
* - Does not filter `null` or `undefined`; use {@link fromNullishOr} for that
*
* **Example** (Wrapping a value)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* //      ┌─── Option<number>
* //      ▼
* const value = Option.some(1) // => Option.some(1)
* ```
*
* @see {@link none} for the opposite operation.
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const some = some$1;
/**
* Determines whether the given value is an `Option`.
*
* **When to use**
*
* Use to validate unknown values at runtime boundaries, such as type-narrowing
* in union types.
*
* **Details**
*
* - Returns `true` for both `Some` and `None` instances
* - Acts as a type guard, narrowing the input to `Option<unknown>`
*
* **Example** (Checking if a value is an Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.isOption(Option.some(1)) // => true
* Option.isOption(Option.none()) // => true
* Option.isOption({}) // => false
* ```
*
* @see {@link isNone} to check for `None` specifically
* @see {@link isSome} to check for `Some` specifically
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isOption = isOption$1;
/**
* Checks whether an `Option` is `None` (absent).
*
* **When to use**
*
* Use when you need to branch on an absent `Option` before accessing `.value`.
*
* **Details**
*
* - Acts as a type guard, narrowing to `None<A>`
*
* **Example** (Checking for None)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.isNone(Option.some(1)) // => false
* Option.isNone(Option.none()) // => true
* ```
*
* @see {@link isSome} for the opposite check.
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isNone = isNone$1;
/**
* Checks whether an `Option` contains a value (`Some`).
*
* **When to use**
*
* Use when you need to branch on a present `Option` before accessing `.value`.
*
* **Details**
*
* - Acts as a type guard, narrowing to `Some<A>`
*
* **Example** (Checking for Some)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.isSome(Option.some(1)) // => true
* Option.isSome(Option.none()) // => false
* ```
*
* @see {@link isNone} for the opposite check.
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isSome = isSome$1;
/**
* Pattern-matches on an `Option`, handling both `None` and `Some` cases.
*
* **When to use**
*
* Use when you need to handle both `Some` and `None` in one expression and
* transform an `Option` into a plain value.
*
* **Details**
*
* - If `None`, calls `onNone` and returns its result
* - If `Some`, calls `onSome` with the value and returns its result
* - Supports the `dual` API (data-last and data-first)
*
* **Example** (Matching on an Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.match(Option.some(1), {
*   onNone: () => "Option is empty",
*   onSome: (value) => `Option has a value: ${value}`
* }) // => "Option has a value: 1"
* ```
*
* @see {@link getOrElse} for unwrapping with a default
*
* @stability stable
* @category pattern matching
* @since 2.0.0
*/
const match$6 = /*#__PURE__*/ dual(2, (self, { onNone, onSome }) => isNone(self) ? onNone() : onSome(self.value));
/**
* Extracts the value from a `Some`, or evaluates a fallback thunk on `None`.
*
* **When to use**
*
* Use when providing a default value for an absent `Option`
* - Unwrapping with lazy evaluation of the fallback
*
* **Details**
*
* - `Some` → returns the inner value
* - `None` → calls `onNone()` and returns its result
* - `onNone` is only called when needed (lazy)
*
* **Example** (Unwrapping with a fallback)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.some(1).pipe(Option.getOrElse(() => 0)) // => 1
* Option.none().pipe(Option.getOrElse(() => 0)) // => 0
* ```
*
* @see {@link getOrNull} to fall back to `null`
* @see {@link getOrUndefined} to fall back to `undefined`
* @see {@link getOrThrow} to throw on `None`
*
* @stability stable
* @category getters
* @since 2.0.0
*/
const getOrElse = /*#__PURE__*/ dual(2, (self, onNone) => isNone(self) ? onNone() : self.value);
/**
* Returns the fallback `Option` if `self` is `None`; otherwise returns `self`.
*
* **When to use**
*
* Use when you need a lazy fallback `Option`, such as when building priority
* chains of optional values.
*
* **Details**
*
* - `Some` → returns `self` unchanged
* - `None` → evaluates and returns `that()`
* - `that` is lazily evaluated
*
* **Example** (Providing a fallback Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.none().pipe(Option.orElse(() => Option.some("b"))) // => Option.some("b")
* Option.some("a").pipe(Option.orElse(() => Option.some("b"))) // => Option.some("a")
* ```
*
* @see {@link orElseSome} to wrap the fallback value in `Some` automatically
* @see {@link firstSomeOf} to pick the first `Some` from a collection
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const orElse = /*#__PURE__*/ dual(2, (self, that) => isNone(self) ? that() : self);
/**
* Converts a nullable value (`null` or `undefined`) into an `Option`.
*
* **When to use**
*
* Use when you need JavaScript nullish values to become absence at an API
* boundary while all other values, including falsy ones, remain present.
*
* **Details**
*
* - `null` or `undefined` → `None`
* - Any other value → `Some` (typed as `NonNullable<A>`)
*
* **Example** (Converting nullable values to an Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.fromNullishOr(undefined) // => Option.none()
* Option.fromNullishOr(null) // => Option.none()
* Option.fromNullishOr(1) // => Option.some(1)
* ```
*
* @see {@link fromNullOr} to only treat `null` as absent
* @see {@link fromUndefinedOr} to only treat `undefined` as absent
* @see {@link liftNullishOr} to lift a nullable-returning function
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const fromNullishOr = (a) => a == null ? none$1() : some(a);
/**
* Converts a possibly `undefined` value into an `Option`, leaving `null`
* as a valid `Some`.
*
* **When to use**
*
* Use when you want to treat only `undefined` as absent while preserving `null`
* as a meaningful value.
*
* **Details**
*
* - `undefined` → `None`
* - Any other value (including `null`) → `Some`
*
* **Example** (Converting possibly undefined values to an Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.fromUndefinedOr(undefined) // => Option.none()
* Option.fromUndefinedOr(null) // => Option.some(null)
* Option.fromUndefinedOr(42) // => Option.some(42)
* ```
*
* @see {@link fromNullishOr} to treat both `null` and `undefined` as absent
* @see {@link fromNullOr} to only treat `null` as absent
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const fromUndefinedOr = (a) => a === void 0 ? none$1() : some(a);
/**
* Extracts the value from a `Some`, or returns `undefined` for `None`.
*
* **When to use**
*
* Use when you need to pass absent `Option` values to APIs that expect
* `undefined`.
*
* **Details**
*
* - `Some` → the inner value
* - `None` → `undefined`
*
* **Example** (Unwrapping to undefined)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.getOrUndefined(Option.some(1)) // => 1
* Option.getOrUndefined(Option.none()) // => undefined
* ```
*
* @see {@link getOrNull} to return `null` instead
* @see {@link getOrElse} for a custom fallback
*
* @stability stable
* @category getters
* @since 2.0.0
*/
const getOrUndefined$1 = /*#__PURE__*/ getOrElse(constUndefined);
/**
* Transforms the value inside a `Some` using the provided function, leaving
* `None` unchanged.
*
* **When to use**
*
* Use to apply a pure transformation to an `Option`'s present value, especially
* when chaining transformations in a pipeline.
*
* **Details**
*
* - `Some` → applies `f` and wraps the result in a new `Some`
* - `None` → returns `None` unchanged
*
* **Example** (Mapping over an Option)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* Option.map(Option.some(2), (n) => n * 2) // => Option.some(4)
* Option.map(Option.none(), (n: number) => n * 2) // => Option.none()
* ```
*
* @see {@link flatMap} when `f` returns an `Option`
* @see {@link as} to replace the value with a constant
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map$8 = /*#__PURE__*/ dual(2, (self, f) => isNone(self) ? none$1() : some(f(self.value)));
/**
* Applies a function that returns an `Option` to the value of a `Some`,
* flattening the result. Returns `None` if the input is `None`.
*
* **When to use**
*
* Use when you need to chain dependent `Option` computations where each step
* may return `None`.
*
* **Details**
*
* - `Some` → applies `f` to the value and returns its `Option` result
* - `None` → returns `None` without calling `f`
* - Equivalent to `map` followed by {@link flatten}
*
* **Example** (Chaining optional lookups)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* interface User {
*   readonly name: string
*   readonly address: Option.Option<{ readonly street: Option.Option<string> }>
* }
*
* const user: User = {
*   name: "John",
*   address: Option.some({ street: Option.some("123 Main St") })
* }
*
* user.address.pipe(
*   Option.flatMap((addr) => addr.street)
* ) // => Option.some("123 Main St")
* ```
*
* @see {@link map} when `f` returns a plain value
* @see {@link andThen} for a more flexible variant
* @see {@link flatten} to unwrap a nested `Option<Option<A>>`
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const flatMap$4 = /*#__PURE__*/ dual(2, (self, f) => isNone(self) ? none$1() : f(self.value));
/**
* Filters an `Option` using a predicate. Returns `None` if the predicate is
* not satisfied or the input is `None`.
*
* **When to use**
*
* Use when you need to discard an `Option`'s present value when it does not
* meet a condition, while narrowing the type via a refinement predicate.
*
* **Details**
*
* - `None` → `None`
* - `Some` where `predicate(value)` is `true` → `Some(value)`
* - `Some` where `predicate(value)` is `false` → `None`
* - Supports refinements for type narrowing
*
* **Example** (Filtering with a predicate)
*
* ```ts import.meta.vitest
* import { Option } from "effect"
*
* const removeEmpty = (input: Option.Option<string>) =>
*   Option.filter(input, (value) => value !== "")
*
* removeEmpty(Option.some("hello")) // => Option.some("hello")
* removeEmpty(Option.some("")) // => Option.none()
* removeEmpty(Option.none()) // => Option.none()
* ```
*
* @see {@link filterMap} to transform and filter simultaneously
* @see {@link exists} to test without filtering
*
* @stability stable
* @category filtering
* @since 2.0.0
*/
const filter = /*#__PURE__*/ dual(2, (self, predicate) => isNone(self) ? none$1() : predicate(self.value) ? some(self.value) : none$1());
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Context.js
/**
* Runtime type identifier attached to `Context` service keys and used by
* `isKey` to recognize them.
*
* @stability stable
* @category type IDs
* @since 4.0.0
*/
const ServiceTypeId = "~effect/Context/Service";
/**
* Creates a `Context` service key.
*
* **When to use**
*
* Use when you need to define a context service key for a dependency that must
* be provided by the surrounding context.
*
* **Details**
*
* Call `Context.Service("Key")` for a function-style key, or use the two-stage
* form `Context.Service<Self, Shape>()("Key")` for class-style service
* declarations. The returned key can be yielded as an Effect and passed to
* `Context.make`, `Context.add`, and the Context getter functions.
*
* **Gotchas**
*
* The string key is the runtime identity of the service. Reusing the same key
* string for unrelated services makes them occupy the same slot in a
* `Context`.
*
* **Example** (Creating service keys)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* // Create a simple service
* const Database = Context.Service<{
*   query: (sql: string) => string
* }>("Database")
*
* // Create a service class
* class Config extends Context.Service<Config, {
*   port: number
* }>()("Config") {}
*
* // Use the services to create contexts
* const db = Context.make(Database, {
*   query: (sql) => `Result: ${sql}`
* })
* const config = Context.make(Config, { port: 8080 })
* Context.get(db, Database).query("SELECT 1") // => "Result: SELECT 1"
* Context.get(config, Config).port // => 8080
* ```
*
* @see {@link Reference} for service keys with default values
*
* @stability stable
* @category services
* @since 4.0.0
*/
const Service = function() {
	function KeyClass() {}
	const self = KeyClass;
	Object.setPrototypeOf(self, ServiceProto);
	const init = (key, options) => {
		self.key = key;
		if (options?.defaultValue) {
			self[ReferenceTypeId] = ReferenceTypeId;
			self.defaultValue = options.defaultValue;
		}
		if (options?.make) self.make = options.make;
		if (options?.fiberCached) fiberCachedKeys.add(key);
		return self;
	};
	return arguments.length > 0 ? init(arguments[0], arguments[1]) : init;
};
const ServiceProto = /*#__PURE__*/ Object.assign({ [ServiceTypeId]: ServiceTypeId }, /*#__PURE__*/ Prototype({
	label: "Service",
	evaluate(fiber) {
		return exitSucceed(get$2(fiber.context, this));
	}
}), {
	toJSON() {
		return {
			_id: "Service",
			key: this.key
		};
	},
	of(self) {
		return self;
	},
	context(self) {
		return make$33(this, self);
	},
	use(f) {
		return withFiber$1((fiber) => f(get$2(fiber.context, this)));
	},
	useSync(f) {
		return withFiber$1((fiber) => exitSucceed(f(get$2(fiber.context, this))));
	}
});
const ReferenceTypeId = "~effect/Context/Reference";
const TypeId$35 = "~effect/Context";
const FlattenAfterBaseHits = 8;
const makeFlat = (cacheRoot, base, maxDepth) => {
	const self = Object.create(Proto$8);
	self.cacheRoot = cacheRoot ?? {};
	self.base = base;
	self.depth = 0;
	self.maxDepth = maxDepth;
	return self;
};
const makeOverlay = (cacheRoot, base, overlay, depth, maxDepth) => {
	const self = Object.create(OverlayProto);
	self.cacheRoot = cacheRoot ?? {};
	self.base = base;
	self.overlay = overlay;
	self.depth = depth;
	self._flat = void 0;
	self.baseHits = 0;
	self.maxDepth = maxDepth;
	return self;
};
const applyOverlays = (map, overlay) => {
	if (!overlay) return;
	applyOverlays(map, overlay.parent);
	map.set(overlay.key, overlay.value);
};
const replaceOverlay = (overlay, key, value) => {
	let target = overlay;
	while (target !== void 0 && target.key !== key) target = target.parent;
	if (target === void 0) return void 0;
	const replaced = {
		key,
		value,
		parent: target.parent
	};
	let head;
	let tail;
	for (let node = overlay; node !== target; node = node.parent) {
		const copy = {
			key: node.key,
			value: node.value,
			parent: replaced
		};
		if (tail === void 0) head = copy;
		else tail.parent = copy;
		tail = copy;
	}
	return head ?? replaced;
};
const flatten$1 = (self) => {
	if (self._flat) return self._flat;
	if (!self.overlay) return self._flat = self.base;
	const map = new Map(self.base);
	applyOverlays(map, self.overlay);
	return self._flat = map;
};
const copyMap = (self) => {
	const map = new Map(self._flat ?? self.base);
	if (!self._flat) applyOverlays(map, self.overlay);
	return map;
};
const notFound = /*#__PURE__*/ Symbol();
const lookup = (self, key) => {
	const impl = self;
	if (impl.overlay !== void 0) return overlayLookup(impl, key);
	const value = impl.base.get(key);
	return value === void 0 && !impl.base.has(key) ? notFound : value;
};
const overlayLookup = (self, key) => {
	for (let overlay = self.overlay; overlay; overlay = overlay.parent) if (overlay.key === key) return overlay.value;
	const value = self.base.get(key);
	if (value === void 0 && !self.base.has(key)) return notFound;
	if (++self.baseHits >= self.base.size && self.baseHits >= FlattenAfterBaseHits) {
		self.base = self.mapUnsafe;
		self.overlay = void 0;
		self.depth = 0;
	}
	return value;
};
/**
* Creates a `Context` from an existing service map.
*
* **When to use**
*
* Use when constructing a low-level `Context` from a trusted map whose lifecycle
* you control.
*
* **Details**
*
* `options.maxDepth` sets how many distinct services `add` or `merge` keep as
* overlays before the context is rebased into a flat map (default `8`).
* Re-adding an overlaid service replaces it and does not count toward the
* limit. Lower values make lookups cheaper, higher values make additions to a
* large base cheaper. Invalid values fall back to the default.
*
* Contexts derived with `add`, `pick`, `omit`, and `merge` keep the setting
* (`merge` from its first non-empty argument). `make`, `empty`, and `mergeAll`
* use the default. Layers are combined with `mergeAll`, so apply it to the
* final context rather than inside a layer.
*
* **Gotchas**
*
* Excessively large `maxDepth` values can cause stack overflow when overlays
* are materialized or rebased. Choose a modest value.
*
* The provided map is retained without copying and must not be mutated after
* construction. Prefer `empty`, `make`, `add`, or `merge` for normal Context
* construction.
*
* **Example** (Creating a context from a map)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* // Create a context from a Map (unsafe)
* const map = new Map([
*   ["Logger", { log: (_msg: string) => {} }]
* ])
*
* const context = Context.makeUnsafe(map)
* context.mapUnsafe.size // => 1
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeUnsafe$7 = (mapUnsafe, options) => {
	const maxDepth = options?.maxDepth;
	return makeFlat(void 0, mapUnsafe, Number.isInteger(maxDepth) && maxDepth >= 0 ? maxDepth : 8);
};
const Proto$8 = {
	get mapUnsafe() {
		return this.base;
	},
	...PipeInspectableProto,
	[TypeId$35]: { _Services: identity },
	toJSON() {
		return {
			_id: "Context",
			services: Array.from(this.mapUnsafe, ([key, value]) => ({
				key,
				value
			}))
		};
	},
	[symbol](that) {
		if (!isContext(that)) return false;
		const self = this.mapUnsafe;
		const other = that.mapUnsafe;
		if (self.size !== other.size) return false;
		for (const [key, value] of self) if (!other.has(key) || !equals$1(value, other.get(key))) return false;
		return true;
	},
	[symbol$1]() {
		return number$1(this.mapUnsafe.size);
	}
};
const OverlayProto = /*#__PURE__*/ Object.create(Proto$8, { mapUnsafe: {
	get() {
		return flatten$1(this);
	},
	enumerable: true,
	configurable: true
} });
/** @internal */
const hasSameCache = (self, that) => self.cacheRoot === that.cacheRoot;
/**
* Checks whether the provided argument is a `Context`.
*
* **When to use**
*
* Use to narrow an unknown value before passing it to APIs that require a
* `Context`.
*
* **Details**
*
* This checks the runtime `Context` marker and does not inspect which services
* the context contains.
*
* **Gotchas**
*
* This guard only proves that the value is a `Context`; it does not prove that
* any specific service is present.
*
* **Example** (Checking for contexts)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
* Context.isContext(Context.empty()) // => true
* ```
*
* @see {@link isKey} for checking service keys
* @see {@link isReference} for checking references with defaults
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isContext = (u) => hasProperty$1(u, TypeId$35);
/**
* Checks whether the provided argument is a `Reference`.
*
* **Example** (Checking for references)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* const LoggerRef = Context.Reference("Logger", {
*   defaultValue: () => ({ log: (_msg: string) => {} })
* })
*
* Context.isReference(LoggerRef) // => true
* Context.isReference(Context.Service("Key")) // => false
* ```
*
* @stability stable
* @category guards
* @since 3.11.0
*/
const isReference = (u) => !!u[ReferenceTypeId];
/**
* Returns an empty `Context`.
*
* **Example** (Creating an empty context)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
* Context.empty().mapUnsafe.size // => 0
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const empty$5 = () => emptyContext;
const emptyContext = /*#__PURE__*/ makeUnsafe$7(/*#__PURE__*/ new Map());
/**
* Creates a new `Context` with a single service associated to the key.
*
* **Example** (Creating a context with one service)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
*
* const context = Context.make(Port, { PORT: 8080 })
*
* Context.get(context, Port).PORT // => 8080
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$33 = (key, service) => makeUnsafe$7(/* @__PURE__ */ new Map([[key.key, service]]));
/**
* Adds a service to a given `Context`.
*
* **When to use**
*
* Use when you need to store a known service value in a `Context`.
*
* **Details**
*
* If the context already contains the same service key, the new service
* replaces the previous one.
*
* **Example** (Adding a service to a context)
*
* ```ts import.meta.vitest
* import { Context, pipe } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
* const Timeout = Context.Service<{ TIMEOUT: number }>("Timeout")
*
* const someContext = Context.make(Port, { PORT: 8080 })
*
* const context = pipe(
*   someContext,
*   Context.add(Timeout, { TIMEOUT: 5000 })
* )
*
* const values = [Context.get(context, Port).PORT, Context.get(context, Timeout).TIMEOUT]
* values // => [8080, 5000]
* ```
*
* @see {@link addOrOmit} for adding or removing a service from an `Option`
*
* @stability stable
* @category combining
* @since 2.0.0
*/
const add = /*#__PURE__*/ dual(3, (self, key, service) => addUnsafe(self, key.key, service));
/**
* Adds a service by key to a given `Context` using a string key.
*
* @stability stable
* @category combining
* @since 4.0.0
*/
const addUnsafe = (self, key, service) => {
	const impl = self;
	const cacheRoot = fiberCachedKeys.has(key) ? void 0 : impl.cacheRoot;
	const overlay = replaceOverlay(impl.overlay, key, service);
	if (overlay !== void 0) return makeOverlay(cacheRoot, impl.base, overlay, impl.depth, impl.maxDepth);
	if (impl.depth >= impl.maxDepth) {
		const map = copyMap(impl);
		map.set(key, service);
		return makeFlat(cacheRoot, map, impl.maxDepth);
	}
	return makeOverlay(cacheRoot, impl.base, {
		key,
		value: service,
		parent: impl.overlay
	}, impl.depth + 1, impl.maxDepth);
};
/**
* Returns the service currently stored for a key, or `undefined` when the key
* is absent.
*
* **When to use**
*
* Use when you need to read the service stored for a key without resolving
* `Context.Reference` defaults.
*
* **Gotchas**
*
* This is a raw lookup and does not resolve default values for
* `Context.Reference` keys.
*
* @see {@link getOption} for a reference-aware optional lookup
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const getOrUndefined = /*#__PURE__*/ dual(2, (self, key) => getOrUndefinedUnsafe(self, key.key));
/** @internal */
const getOrUndefinedUnsafe = (self, key) => {
	const value = lookup(self, key);
	return value === notFound ? void 0 : value;
};
/**
* Gets the service for a key, throwing if an absent non-reference key cannot be
* resolved.
*
* **When to use**
*
* Use when you need to read a service from a context whose type does not prove
* the service is present.
*
* **Details**
*
* If the key is a `Context.Reference` and no override is stored in the
* context, its cached default value is returned. For absent non-reference keys,
* this function throws a {@link ServiceNotFoundError}.
*
* **Example** (Getting services unsafely)
*
* ```ts import.meta.vitest
* import { Context, Option } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
* const Timeout = Context.Service<{ TIMEOUT: number }>("Timeout")
*
* const context = Context.make(Port, { PORT: 8080 })
*
* Context.getUnsafe(context, Port).PORT // => 8080
* Context.getOption(context, Timeout) // => Option.none()
* ```
*
* @see {@link get} for type-checked service access
* @see {@link getOption} for optional service access
*
* @stability stable
* @category unsafe
* @since 4.0.0
*/
const getUnsafe = /*#__PURE__*/ dual(2, (self, service) => {
	const value = lookup(self, service.key);
	if (value === notFound) {
		if (isReference(service)) return getDefaultValue(service);
		throw serviceNotFoundError(service);
	}
	return value;
});
/**
* Gets a service from the context that corresponds to the given key.
*
* **When to use**
*
* Use when you need type-checked access to a service already included in the
* context type.
*
* **Example** (Getting a service from a context)
*
* ```ts import.meta.vitest
* import { Context, pipe } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
* const Timeout = Context.Service<{ TIMEOUT: number }>("Timeout")
*
* const context = pipe(
*   Context.make(Port, { PORT: 8080 }),
*   Context.add(Timeout, { TIMEOUT: 5000 })
* )
*
* Context.get(context, Timeout).TIMEOUT // => 5000
* ```
*
* @see {@link getOption} for optional service access
* @see {@link getOrElse} for fallback values
*
* @stability stable
* @category getters
* @since 2.0.0
*/
const get$2 = getUnsafe;
const defaultValueCacheKey = "~effect/Context/defaultValue";
const getDefaultValue = (ref) => {
	if (defaultValueCacheKey in ref) return ref[defaultValueCacheKey];
	return ref[defaultValueCacheKey] = ref.defaultValue();
};
/**
* Reads a reference, falling back to its cached default.
*
* @internal
*/
const getReferenceUnsafe = (self, ref) => {
	const value = lookup(self, ref.key);
	return value === notFound ? getDefaultValue(ref) : value;
};
const ServiceNotFoundErrorTypeId = "~effect/Context/ServiceNotFoundError";
const serviceNotFoundError = (service) => {
	const error = Object.assign(/* @__PURE__ */ new Error(`Service not found${service.key ? `: ${service.key}` : ""}`), { key: service.key });
	Object.defineProperty(error, ServiceNotFoundErrorTypeId, { value: ServiceNotFoundErrorTypeId });
	if (error.stack) {
		const lines = error.stack.split("\n");
		lines.splice(1, 3);
		error.stack = lines.join("\n");
	}
	return error;
};
/**
* Gets the service for a key safely wrapped in an `Option`.
*
* **When to use**
*
* Use when you need to read a `Context` service as an `Option` so absence is
* represented as data.
*
* **Details**
*
* Returns `Option.some` when the service is stored in the context. If the key
* is a `Context.Reference` and no override is stored, returns `Option.some` of
* the cached default value. Missing non-reference keys return `Option.none`.
*
* **Example** (Getting optional services)
*
* ```ts import.meta.vitest
* import { Context, Option } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
* const Timeout = Context.Service<{ TIMEOUT: number }>("Timeout")
*
* const context = Context.make(Port, { PORT: 8080 })
*
* Context.getOption(context, Port) // => Option.some({ PORT: 8080 })
* Context.getOption(context, Timeout) // => Option.none()
* ```
*
* @see {@link getOrElse} for returning a fallback value directly
*
* @stability stable
* @category getters
* @since 2.0.0
*/
const getOption = /*#__PURE__*/ dual(2, (self, service) => {
	const value = lookup(self, service.key);
	if (value !== notFound) return some(value);
	return isReference(service) ? some(getDefaultValue(service)) : none$1();
});
/**
* Merges two `Context`s into one.
*
* **When to use**
*
* Use when you need to combine two contexts.
*
* **Details**
*
* When both contexts contain the same service key, the service from `that`
* overrides the service from `self`.
*
* The result shares the map underlying `self` when the overlays of `self` and
* the services of `that` together have at most `maxDepth` distinct keys (see
* {@link makeUnsafe}) and none of those keys is in that map. Otherwise `self`
* is copied, so a replaced service is not kept alive.
*
* **Example** (Merging two contexts)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
* const Timeout = Context.Service<{ TIMEOUT: number }>("Timeout")
*
* const firstContext = Context.make(Port, { PORT: 8080 })
* const secondContext = Context.make(Timeout, { TIMEOUT: 5000 })
*
* const context = Context.merge(firstContext, secondContext)
*
* const values = [Context.get(context, Port).PORT, Context.get(context, Timeout).TIMEOUT]
* values // => [8080, 5000]
* ```
*
* @see {@link mergeAll} for merging more than two contexts at once
*
* @stability stable
* @category combining
* @since 2.0.0
*/
const merge$2 = /*#__PURE__*/ dual(2, (self, that) => {
	const impl = self;
	if (impl.overlay === void 0 && impl.base.size === 0) return that;
	const right = that.mapUnsafe;
	if (right.size === 0) return self;
	let cacheRoot = isContext(impl.cacheRoot) ? void 0 : impl.cacheRoot;
	right.forEach((_, key) => {
		if (fiberCachedKeys.has(key)) cacheRoot = void 0;
	});
	if (right.size <= impl.maxDepth) {
		const entries = /* @__PURE__ */ new Map();
		applyOverlays(entries, impl.overlay);
		right.forEach((value, key) => entries.set(key, value));
		let overlay;
		for (const [key, value] of entries) {
			if (entries.size > impl.maxDepth || impl.base.has(key)) {
				overlay = void 0;
				break;
			}
			overlay = {
				key,
				value,
				parent: overlay
			};
		}
		if (overlay) return makeOverlay(cacheRoot, impl.base, overlay, entries.size, impl.maxDepth);
	}
	const map = copyMap(impl);
	right.forEach((value, key) => map.set(key, value));
	return makeFlat(cacheRoot, map, impl.maxDepth);
});
/**
* Merges any number of `Context`s into one.
*
* **When to use**
*
* Use when you need to combine a variadic list of contexts.
*
* **Details**
*
* When multiple contexts contain the same service key, the service from the
* last context with that key is kept.
*
* **Example** (Merging multiple contexts)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* const Port = Context.Service<{ PORT: number }>("Port")
* const Timeout = Context.Service<{ TIMEOUT: number }>("Timeout")
* const Host = Context.Service<{ HOST: string }>("Host")
*
* const firstContext = Context.make(Port, { PORT: 8080 })
* const secondContext = Context.make(Timeout, { TIMEOUT: 5000 })
* const thirdContext = Context.make(Host, { HOST: "localhost" })
*
* const context = Context.mergeAll(
*   firstContext,
*   secondContext,
*   thirdContext
* )
*
* context.mapUnsafe.size // => 3
* ```
*
* @see {@link merge} for merging two contexts
*
* @stability stable
* @category combining
* @since 3.12.0
*/
const mergeAll$2 = (...ctxs) => {
	const map = /* @__PURE__ */ new Map();
	for (let i = 0; i < ctxs.length; i++) ctxs[i].mapUnsafe.forEach((value, key) => {
		map.set(key, value);
	});
	return makeUnsafe$7(map);
};
/**
* Creates a context key with a default value.
*
* **When to use**
*
* Use when you need to define a context key with a lazily computed default
* value.
*
* **Details**
*
* `Context.Reference` allows you to create a key that can hold a value. You
* can provide a default value for the service, which will automatically be used
* when the context is accessed, or override it with a custom implementation
* when needed. The default value is computed lazily and cached on the
* reference.
*
* **Example** (Creating references with default values)
*
* ```ts import.meta.vitest
* import { Context } from "effect"
*
* // Create a reference with a default value
* const messages: Array<string> = []
* const LoggerRef = Context.Reference("Logger", {
*   defaultValue: () => ({ log: (msg: string) => messages.push(`Default: ${msg}`) })
* })
*
* // The reference provides the default value when accessed from an empty context
* const context = Context.empty()
* const logger = Context.get(context, LoggerRef)
*
* // You can also override the default value
* const customContext = Context.make(LoggerRef, {
*   log: (msg: string) => messages.push(`Custom: ${msg}`)
* })
* const customLogger = Context.get(customContext, LoggerRef)
* logger.log("default")
* customLogger.log("message")
* messages // => ["Default: default", "Custom: message"]
* ```
*
* @see {@link Service} for required services without default values
*
* @stability stable
* @category services
* @since 3.11.0
*/
const Reference = Service;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Duration.js
const TypeId$34 = "~effect/Duration";
const bigint0$3 = /*#__PURE__*/ BigInt(0);
const bigint1$2 = /*#__PURE__*/ BigInt(1);
const bigint2 = /*#__PURE__*/ BigInt(2);
const bigint10$1 = /*#__PURE__*/ BigInt(10);
const bigint1e3 = /*#__PURE__*/ BigInt(1e3);
const bigint1e6 = /*#__PURE__*/ BigInt(1e6);
const bigint1e9 = /*#__PURE__*/ BigInt(1e9);
const bigintNanosPerMinute = /*#__PURE__*/ BigInt(6e10);
const bigintNanosPerHour = /*#__PURE__*/ BigInt(36e11);
const bigintNanosPerDay = /*#__PURE__*/ BigInt(864e11);
const bigintNanosPerWeek = /*#__PURE__*/ BigInt(6048e11);
const roundTiesAwayFromZero = (input) => BigInt(Math.sign(input) * Math.round(Math.abs(input)));
const roundMillisToNanos = (millis) => Number.isInteger(millis) ? BigInt(millis) * bigint1e6 : roundTiesAwayFromZero(millis * 1e6);
const fromNanosNumber = (nanos) => make$32(Number.isFinite(nanos) ? roundTiesAwayFromZero(nanos) : nanos);
const nanosToUnit = (nanos, divisor) => {
	const value = Number(nanos);
	if (Number.isFinite(value)) return value / divisor;
	const scale = BigInt(divisor);
	return Number(nanos / scale) + Number(nanos % scale) / divisor;
};
const parseNanos = (input, scale) => {
	const decimalIndex = input.indexOf(".");
	if (decimalIndex === -1) return BigInt(input) * scale;
	const isNegative = input[0] === "-";
	const fractional = input.slice(decimalIndex + 1);
	const fractionalScale = bigint10$1 ** BigInt(fractional.length);
	const scaled = (BigInt(input.slice(isNegative ? 1 : 0, decimalIndex)) * fractionalScale + BigInt(fractional)) * scale;
	return divideTiesAwayFromZero(isNegative ? -scaled : scaled, fractionalScale);
};
const divideTiesAwayFromZero = (numerator, denominator) => {
	const absolute = numerator < bigint0$3 ? -numerator : numerator;
	const rounded = absolute / denominator + (absolute % denominator * bigint2 >= denominator ? bigint1$2 : bigint0$3);
	return numerator < bigint0$3 ? -rounded : rounded;
};
const fromMillisString = (input, scale) => {
	const millis = Number(input) * scale;
	if (!Number.isFinite(millis)) return make$32(millis);
	const nanos = parseNanos(input, BigInt(scale) * bigint1e6);
	return make$32(Number.isInteger(millis) && BigInt(millis) * bigint1e6 === nanos ? millis : nanos);
};
const DURATION_REGEXP = /^(-?\d+(?:\.\d+)?)\s+(nanos?|micros?|millis?|seconds?|minutes?|hours?|days?|weeks?)$/;
/**
* Decodes a `Duration.Input` into a `Duration`.
*
* **When to use**
*
* Use when the input has already been validated or comes from a trusted source
* and throwing is acceptable for invalid duration syntax.
*
* **Gotchas**
*
* If the input is not a valid `Duration.Input`, it throws an error.
*
* **Example** (Decoding duration inputs)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.fromInputUnsafe(1000) // => Duration.millis(1000)
* Duration.fromInputUnsafe("5 seconds") // => Duration.seconds(5)
* Duration.fromInputUnsafe("Infinity") // => Duration.infinity
* Duration.fromInputUnsafe([2, 500_000_000]) // => Duration.nanos(2_500_000_000n)
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromInputUnsafe$1 = (input) => {
	switch (typeof input) {
		case "number": return millis(input);
		case "bigint": return nanos(input);
		case "string": {
			if (input === "Infinity") return infinity;
			if (input === "-Infinity") return negativeInfinity;
			const match = DURATION_REGEXP.exec(input);
			if (!match) break;
			const [_, valueStr, unit] = match;
			if (unit === "nano" || unit === "nanos") return nanos(parseNanos(valueStr, bigint1$2));
			if (unit === "micro" || unit === "micros") return nanos(parseNanos(valueStr, bigint1e3));
			switch (unit) {
				case "milli":
				case "millis": return fromMillisString(valueStr, 1);
				case "second":
				case "seconds": return fromMillisString(valueStr, 1e3);
				case "minute":
				case "minutes": return fromMillisString(valueStr, 6e4);
				case "hour":
				case "hours": return fromMillisString(valueStr, 36e5);
				case "day":
				case "days": return fromMillisString(valueStr, 864e5);
				case "week":
				case "weeks": return fromMillisString(valueStr, 6048e5);
			}
			break;
		}
		case "object": {
			if (input === null) break;
			if (TypeId$34 in input) return input;
			if (Array.isArray(input)) {
				if (input.length !== 2 || !input.every(isNumber)) return invalid$3(input);
				if (Number.isNaN(input[0]) || Number.isNaN(input[1])) return zero$1;
				if (input[0] === -1e400 || input[1] === -1e400) return negativeInfinity;
				if (input[0] === 1e400 || input[1] === 1e400) return infinity;
				const nanos = input[0] * 1e9 + input[1];
				return Number.isFinite(nanos) && Number.isInteger(input[0]) && Number.isInteger(input[1]) ? make$32(BigInt(input[0]) * bigint1e9 + BigInt(input[1])) : fromNanosNumber(nanos);
			}
			const obj = input;
			let millis = 0;
			if (obj.weeks) millis += obj.weeks * 6048e5;
			if (obj.days) millis += obj.days * 864e5;
			if (obj.hours) millis += obj.hours * 36e5;
			if (obj.minutes) millis += obj.minutes * 6e4;
			if (obj.seconds) millis += obj.seconds * 1e3;
			if (obj.milliseconds) millis += obj.milliseconds;
			if (!obj.microseconds && !obj.nanoseconds) {
				if (!Number.isFinite(millis)) return make$32(millis);
				const exact = sumObjectNanos(obj);
				return exact === void 0 || BigInt(millis) * bigint1e6 === exact ? make$32(millis) : make$32(exact);
			}
			const nanos = millis * 1e6 + (obj.microseconds ?? 0) * 1e3 + (obj.nanoseconds ?? 0);
			const exact = Number.isFinite(nanos) ? sumObjectNanos(obj) : void 0;
			return exact === void 0 ? fromNanosNumber(nanos) : make$32(exact);
		}
	}
	return invalid$3(input);
};
const isIntegerOrUnset = (n) => !n || Number.isInteger(n);
const sumObjectNanos = (obj) => {
	if (!isIntegerOrUnset(obj.weeks) || !isIntegerOrUnset(obj.days) || !isIntegerOrUnset(obj.hours) || !isIntegerOrUnset(obj.minutes) || !isIntegerOrUnset(obj.seconds) || !isIntegerOrUnset(obj.milliseconds) || !isIntegerOrUnset(obj.microseconds) || !isIntegerOrUnset(obj.nanoseconds)) return void 0;
	let nanos = bigint0$3;
	if (obj.weeks) nanos += BigInt(obj.weeks) * bigintNanosPerWeek;
	if (obj.days) nanos += BigInt(obj.days) * bigintNanosPerDay;
	if (obj.hours) nanos += BigInt(obj.hours) * bigintNanosPerHour;
	if (obj.minutes) nanos += BigInt(obj.minutes) * bigintNanosPerMinute;
	if (obj.seconds) nanos += BigInt(obj.seconds) * bigint1e9;
	if (obj.milliseconds) nanos += BigInt(obj.milliseconds) * bigint1e6;
	if (obj.microseconds) nanos += BigInt(obj.microseconds) * bigint1e3;
	if (obj.nanoseconds) nanos += BigInt(obj.nanoseconds);
	return nanos;
};
const invalid$3 = (input) => {
	throw new Error(`Invalid Input: ${input}`);
};
const zeroDurationValue = {
	_tag: "Millis",
	millis: 0
};
const infinityDurationValue = { _tag: "Infinity" };
const negativeInfinityDurationValue = { _tag: "NegativeInfinity" };
const DurationProto = {
	[TypeId$34]: TypeId$34,
	[symbol$1]() {
		switch (this.value._tag) {
			case "Millis": return hash(roundMillisToNanos(this.value.millis));
			case "Nanos": return hash(this.value.nanos);
			default: return structure(this.value);
		}
	},
	[symbol](that) {
		return isDuration(that) && equals(this, that);
	},
	toString() {
		switch (this.value._tag) {
			case "Infinity": return "Infinity";
			case "NegativeInfinity": return "-Infinity";
			case "Nanos": return `${this.value.nanos} nanos`;
			case "Millis": return `${this.value.millis} millis`;
		}
	},
	toJSON() {
		switch (this.value._tag) {
			case "Millis": return {
				_id: "Duration",
				_tag: "Millis",
				millis: this.value.millis
			};
			case "Nanos": return {
				_id: "Duration",
				_tag: "Nanos",
				nanos: String(this.value.nanos)
			};
			case "Infinity": return {
				_id: "Duration",
				_tag: "Infinity"
			};
			case "NegativeInfinity": return {
				_id: "Duration",
				_tag: "NegativeInfinity"
			};
		}
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const make$32 = (input) => {
	const duration = Object.create(DurationProto);
	if (typeof input === "number") {
		if (isNaN(input) || input === 0 || Object.is(input, -0)) duration.value = zeroDurationValue;
		else if (!Number.isFinite(input)) duration.value = input > 0 ? infinityDurationValue : negativeInfinityDurationValue;
		else if (!Number.isInteger(input)) duration.value = {
			_tag: "Nanos",
			nanos: roundMillisToNanos(input)
		};
		else duration.value = {
			_tag: "Millis",
			millis: input
		};
	} else if (input === bigint0$3) duration.value = zeroDurationValue;
	else duration.value = {
		_tag: "Nanos",
		nanos: input
	};
	return duration;
};
/**
* Checks whether a value is a Duration.
*
* **Example** (Checking for durations)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.isDuration(Duration.seconds(1)) // => true
* Duration.isDuration(1000) // => false
* ```
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isDuration = (u) => hasProperty(u, TypeId$34);
/**
* Checks whether a Duration is finite (not infinite).
*
* **Example** (Checking finite durations)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.isFinite(Duration.seconds(5)) // => true
* Duration.isFinite(Duration.infinity) // => false
* ```
*
* @stability stable
* @category predicates
* @since 2.0.0
*/
const isFinite$1 = (self) => self.value._tag !== "Infinity" && self.value._tag !== "NegativeInfinity";
/**
* A Duration representing zero time.
*
* **Example** (Referencing the zero duration)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.toMillis(Duration.zero) // => 0
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const zero$1 = /*#__PURE__*/ make$32(0);
/**
* A Duration representing infinite time.
*
* **Example** (Referencing infinite duration)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.toMillis(Duration.infinity) // => Infinity
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const infinity = /*#__PURE__*/ make$32(1e400);
/**
* A Duration representing negative infinite time.
*
* **Example** (Referencing negative infinite duration)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.toMillis(Duration.negativeInfinity) // => -Infinity
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const negativeInfinity = /*#__PURE__*/ make$32(-1e400);
/**
* Creates a Duration from nanoseconds.
*
* **Example** (Creating durations from nanoseconds)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.nanos(500_000_000n) // => Duration.nanos(500_000_000n)
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const nanos = (nanos) => make$32(nanos);
/**
* Creates a Duration from milliseconds.
*
* **Example** (Creating durations from milliseconds)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.toMillis(Duration.millis(1000)) // => 1000
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const millis = (millis) => make$32(millis);
/**
* Converts a Duration to milliseconds.
*
* **Example** (Converting durations to milliseconds)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.toMillis(Duration.seconds(5)) // => 5000
* Duration.toMillis(Duration.minutes(2)) // => 120_000
* ```
*
* @stability stable
* @category getters
* @since 2.0.0
*/
const toMillis = (self) => match$5(fromInputUnsafe$1(self), {
	onMillis: identity,
	onNanos: (nanos) => nanosToUnit(nanos, 1e6),
	onInfinity: () => 1e400,
	onNegativeInfinity: () => -1e400
});
/**
* Gets the duration in nanoseconds as a bigint.
*
* **When to use**
*
* Use when the duration is known to be finite and you need the nanosecond value
* as a `bigint`.
*
* **Details**
*
* Millisecond-backed fractional durations are rounded to the nearest
* nanosecond, with ties away from zero.
*
* **Gotchas**
*
* If the duration is infinite, it throws an error.
*
* **Example** (Reading nanoseconds unsafely)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.toNanosUnsafe(Duration.seconds(2)) // => 2_000_000_000n
*
* // Duration.toNanosUnsafe(Duration.infinity)
* // throws Error: "Cannot convert infinite duration to nanos"
* ```
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const toNanosUnsafe = (input) => {
	const self = fromInputUnsafe$1(input);
	switch (self.value._tag) {
		case "Infinity":
		case "NegativeInfinity": throw new Error("Cannot convert infinite duration to nanos");
		case "Nanos": return self.value.nanos;
		case "Millis": return roundMillisToNanos(self.value.millis);
	}
};
/**
* Pattern matches on the representation of a `Duration`.
*
* **Details**
*
* Provide handlers for millisecond-backed values, nanosecond-backed values,
* and positive infinity. Use `onNegativeInfinity` to handle negative infinity
* separately; otherwise negative infinity is handled by `onInfinity`.
*
* **Example** (Pattern matching on duration representations)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.match(Duration.seconds(5), {
*   onMillis: (millis) => `${millis} milliseconds`,
*   onNanos: (nanos) => `${nanos} nanoseconds`,
*   onInfinity: () => "infinite"
* }) // => "5000 milliseconds"
* ```
*
* @stability stable
* @category pattern matching
* @since 2.0.0
*/
const match$5 = /*#__PURE__*/ dual(2, (self, options) => {
	switch (self.value._tag) {
		case "Millis": return options.onMillis(self.value.millis);
		case "Nanos": return options.onNanos(self.value.nanos);
		case "Infinity": return options.onInfinity();
		case "NegativeInfinity": return (options.onNegativeInfinity ?? options.onInfinity)();
	}
});
/**
* Pattern matches on two `Duration`s, providing handlers that receive both values.
*
* **Example** (Pattern matching on duration pairs)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.matchPair(Duration.seconds(3), Duration.seconds(2), {
*   onMillis: (a, b) => a + b,
*   onNanos: (a, b) => Number(a + b),
*   onInfinity: () => Infinity
* }) // => 5000
* ```
*
* @stability stable
* @category pattern matching
* @since 4.0.0
*/
const matchPair = /*#__PURE__*/ dual(3, (self, that, options) => {
	if (self.value._tag === "Infinity" || self.value._tag === "NegativeInfinity" || that.value._tag === "Infinity" || that.value._tag === "NegativeInfinity") return options.onInfinity(self, that);
	if (self.value._tag === "Millis") return that.value._tag === "Millis" ? options.onMillis(self.value.millis, that.value.millis) : options.onNanos(toNanosUnsafe(self), that.value.nanos);
	else return options.onNanos(self.value.nanos, toNanosUnsafe(that));
});
/**
* Provides an `Equivalence` instance for comparing `Duration` values.
*
* **Example** (Comparing durations for equivalence)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.Equivalence(Duration.seconds(5), Duration.millis(5000)) // => true
* ```
*
* @stability stable
* @category instances
* @since 2.0.0
*/
const Equivalence$4 = (self, that) => matchPair(self, that, {
	onMillis: (self, that) => self === that,
	onNanos: (self, that) => self === that,
	onInfinity: (self, that) => self.value._tag === that.value._tag
});
/**
* Checks whether two Durations are equal.
*
* **Example** (Checking duration equality)
*
* ```ts import.meta.vitest
* import { Duration } from "effect"
*
* Duration.equals(Duration.seconds(5), Duration.millis(5000)) // => true
* ```
*
* @stability stable
* @category predicates
* @since 2.0.0
*/
const equals = /*#__PURE__*/ dual(2, (self, that) => Equivalence$4(self, that));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/array.js
/**
* @since 2.0.0
*/
/** @internal */
const isArrayNonEmpty$1 = (self) => self.length > 0;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/count.js
/**
* Normalizes a collection count to a non-negative integer. `NaN` and
* non-positive values become `0`; positive infinity is preserved.
*
* @internal
*/
const normalize$2 = (n) => n > 0 ? Math.floor(n) : 0;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Result.js
/**
* Creates a `Result` holding a `Success` value.
*
* **Details**
*
* - Use when you have a value and want to lift it into the `Result` type
* - The error type `E` defaults to `never`
*
* **Example** (Wrapping a value)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
*
* Result.succeed(42) // => Result.succeed(42)
* ```
*
* @see {@link fail} to create a Failure
* @see {@link void_ void} for a pre-built `Success<void>`
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const succeed$5 = succeed$6;
/**
* Creates a `Result` holding a `Failure` value.
*
* **When to use**
*
* Use to represent a failed `Result` with a typed failure value.
*
* **Details**
*
* - The success type `A` defaults to `never`
*
* **Example** (Creating a failure)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
*
* Result.fail("Something went wrong") // => Result.fail("Something went wrong")
* ```
*
* @see {@link succeed} to create a Success
* @see {@link mapError} to transform the error
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fail$8 = fail$9;
const try_$2 = (evaluate) => {
	if (isFunction(evaluate)) try {
		return succeed$5(evaluate());
	} catch (e) {
		return fail$8(e);
	}
	else try {
		return succeed$5(evaluate.try());
	} catch (e) {
		return fail$8(evaluate.catch(e));
	}
};
/**
* Checks whether a `Result` is a `Failure`.
*
* **When to use**
*
* Use to narrow a known `Result` to the `Failure` variant.
*
* **Details**
*
* - Acts as a TypeScript type guard, narrowing to `Failure<A, E>`
* - After narrowing, you can access `.failure` to read the error value
*
* **Example** (Narrowing to failure)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
*
* const result = Result.fail("oops")
*
* if (Result.isFailure(result)) {
*   result.failure // => "oops"
* }
* ```
*
* @see {@link isSuccess} for the opposite check
* @see {@link isResult} to check if a value is any Result
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isFailure$1 = isFailure$2;
/**
* Checks whether a `Result` is a `Success`.
*
* **When to use**
*
* Use to narrow a known `Result` to the `Success` variant.
*
* **Details**
*
* - Acts as a TypeScript type guard, narrowing to `Success<A, E>`
* - After narrowing, you can access `.success` to read the value
*
* **Example** (Narrowing to success)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
*
* const result = Result.succeed(42)
*
* if (Result.isSuccess(result)) {
*   result.success // => 42
* }
* ```
*
* @see {@link isFailure} for the opposite check
* @see {@link isResult} to check if a value is any Result
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isSuccess$1 = isSuccess$2;
/**
* Extracts the success value as an `Option`, discarding the failure.
*
* **When to use**
*
* Use when you need to extract the success value from a `Result` as an
* `Option` and discard failure information.
*
* **Details**
*
* - `Success<A>` becomes `Some<A>`
* - `Failure<E>` becomes `None`
*
* **Example** (Extracting the success as an Option)
*
* ```ts import.meta.vitest
* import { Option, Result } from "effect"
*
* Result.getSuccess(Result.succeed("ok")) // => Option.some("ok")
*
* Result.getSuccess(Result.fail("err")) // => Option.none()
* ```
*
* @see {@link getFailure} to extract the error instead
* @see {@link fromOption} for the reverse conversion
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const getSuccess = getSuccess$1;
/**
* Transforms the failure channel of a `Result`, leaving the success channel unchanged.
*
* **When to use**
*
* Use to transform only the failure channel while preserving success values.
*
* **Details**
*
* - If the result is a `Failure`, applies `f` to the error and returns a new `Failure`
* - If the result is a `Success`, returns it as-is
*
* **Example** (Adding context to an error)
*
* ```ts import.meta.vitest
* import { pipe, Result } from "effect"
*
* pipe(
*   Result.fail("not found"),
*   Result.mapError((e) => `Error: ${e}`)
* ) // => Result.fail("Error: not found")
* ```
*
* @see {@link map} to transform only the success value
* @see {@link mapBoth} to transform both channels
*
* @stability stable
* @category mapping
* @since 4.0.0
*/
const mapError$4 = /*#__PURE__*/ dual(2, (self, f) => isFailure$1(self) ? fail$8(f(self.failure)) : self);
/**
* Transforms the success channel of a `Result`, leaving the failure channel unchanged.
*
* **When to use**
*
* Use to apply a transformation to the success value of a `Result` while
* preserving any existing failure.
*
* **Details**
*
* - If the result is a `Success`, applies `f` to the value and returns a new `Success`
* - If the result is a `Failure`, returns it as-is
* - Use {@link flatMap} if `f` returns a `Result` (to avoid nested Results)
*
* **Example** (Doubling the success value)
*
* ```ts import.meta.vitest
* import { pipe, Result } from "effect"
*
* pipe(
*   Result.succeed(3),
*   Result.map((n) => n * 2)
* ) // => Result.succeed(6)
* ```
*
* @see {@link mapError} to transform only the error value
* @see {@link mapBoth} to transform both channels
* @see {@link flatMap} when `f` returns a `Result`
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map$7 = /*#__PURE__*/ dual(2, (self, f) => isSuccess$1(self) ? succeed$5(f(self.success)) : self);
/**
* Folds a `Result` into a single value by applying one of two functions.
*
* **When to use**
*
* Use when a `Result`'s success and failure branches should be collapsed into
* one plain output type.
*
* **Details**
*
* - Applies `onSuccess` if the result is a `Success`
* - Applies `onFailure` if the result is a `Failure`
* - Both branches must return the same type (or a common supertype)
*
* **Example** (Folding to a string)
*
* ```ts import.meta.vitest
* import { pipe, Result } from "effect"
*
* const format = Result.match({
*   onSuccess: (n: number) => `Got ${n}`,
*   onFailure: (e: string) => `Err: ${e}`
* })
*
* format(Result.succeed(42)) // => "Got 42"
*
* format(Result.fail("timeout")) // => "Err: timeout"
* ```
*
* @see {@link merge} to extract `A | E` without mapping
* @see {@link getOrElse} to unwrap only the success with a fallback
*
* @stability stable
* @category pattern matching
* @since 2.0.0
*/
const match$4 = /*#__PURE__*/ dual(2, (self, { onFailure, onSuccess }) => isFailure$1(self) ? onFailure(self.failure) : onSuccess(self.success));
/**
* Extracts the success value or throws the raw failure value `E`.
*
* **When to use**
*
* Use when unchecked boundaries should turn failures into thrown exceptions.
*
* **Details**
*
* - `Success<A>` returns `A`
* - `Failure<E>` throws `E` directly
* - Use {@link getOrThrowWith} for a custom error object
*
* **Example** (Unwrapping or throwing)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
*
* Result.getOrThrow(Result.succeed(1)) // => 1
*
* const failure = Result.try(() => Result.getOrThrow(Result.fail("error")))
* Result.merge(failure) // => "error"
* ```
*
* @see {@link getOrThrowWith} for custom error mapping
* @see {@link getOrElse} for a non-throwing alternative
*
* @stability stable
* @category getters
* @since 2.0.0
*/
const getOrThrow = /*#__PURE__*/ (/* @__PURE__ */ dual(2, (self, onFailure) => {
	if (isSuccess$1(self)) return self.success;
	throw onFailure(self.failure);
}))(identity);
/**
* Collects a structure of `Result`s into a single `Result` of collected values.
*
* **When to use**
*
* Use to collect independent `Result` values into one `Result` while preserving
* the original structure.
*
* **Details**
*
* Accepts:
* - A tuple/array: returns `Result` with a tuple/array of success values
* - A struct (record): returns `Result` with a struct of success values
* - An iterable: returns `Result` with an array of success values
*
* Short-circuits on the first `Failure` encountered; later elements are not inspected.
* Struct inputs use own enumerable string and symbol properties.
* Non-enumerable and inherited properties are ignored.
*
* **Example** (Collecting a tuple and a struct)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
*
* // Tuple
* Result.all([Result.succeed(1), Result.succeed("two")]) // => Result.succeed([1, "two"])
*
* // Struct
* Result.all({ x: Result.succeed(1), y: Result.fail("err") }) // => Result.fail("err")
* ```
*
* @see {@link flatMap} for chaining two Results sequentially
* @see {@link gen} for generator-based composition of multiple Results
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const all$3 = (input) => {
	if (Symbol.iterator in input) {
		const out = [];
		for (const e of input) {
			if (isFailure$1(e)) return e;
			out.push(e.success);
		}
		return succeed$5(out);
	}
	const fields = input;
	const out = {};
	for (const key of ownEnumerableKeys(fields)) {
		const e = fields[key];
		if (isFailure$1(e)) return e;
		assignProperty(out, key, e.success);
	}
	return succeed$5(out);
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Iterable.js
/**
* Gets the first element of an `Iterable` without returning an `Option`.
*
* **When to use**
*
* Use when the `Iterable` is known to be non-empty and direct access to the
* first element is preferred over handling `Option.none`.
*
* **Gotchas**
*
* Throws if the `Iterable` is empty.
*
* **Example** (Getting the first element unsafely)
*
* ```ts import.meta.vitest
* import { Iterable } from "effect"
*
* const numbers = [1, 2, 3]
* Iterable.headUnsafe(numbers) // => 1
*
* const letters = "hello"
* Iterable.headUnsafe(letters) // => "h"
*
* // Iterable.headUnsafe(Iterable.empty<number>())
* // throws Error: "headUnsafe: empty iterable"
*
* // Use only when you're certain the iterable is non-empty
* const nonEmpty = Iterable.range(1, 10)
* Iterable.headUnsafe(nonEmpty) // => 1
* ```
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const headUnsafe = (self) => {
	const result = self[Symbol.iterator]().next();
	if (result.done) throw new Error("headUnsafe: empty iterable");
	return result.value;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Array.js
/**
* Exposes the global array constructor.
*
* **When to use**
*
* Use to access native JavaScript array constructor methods such as `isArray`
* or `from` from the Effect module namespace.
*
* **Example** (Accessing the Array constructor)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.Array === globalThis.Array // => true
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Array$1 = globalThis.Array;
/**
* Converts an `Iterable` to an `Array`.
*
* **When to use**
*
* Use to convert any `Iterable` (Set, Generator, etc.) into an array.
*
* **Details**
*
* If the input is already an array, this returns it by reference without
* copying. Otherwise, it creates a new array from the iterable. Use `copy` if
* you need a fresh array even when the input is already an array.
*
* **Example** (Converting a Set to an array)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.fromIterable(new Set([1, 2, 3])) // => [1, 2, 3]
* ```
*
* @see {@link ensure} — wrap a single value or return an existing array
* @see {@link copy} — create a shallow copy of an array
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fromIterable$1 = (collection) => Array$1.isArray(collection) ? collection : Array$1.from(collection);
/**
* Checks whether a value is an `Array`.
*
* **When to use**
*
* Use to verify a value is a mutable array, narrowing its type to `Array<unknown>`.
*
* **Details**
*
* Acts as a type guard narrowing the input to `Array<unknown>` and delegates to
* `globalThis.Array.isArray`.
*
* **Example** (Type-guarding an unknown value)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.isArray(null) // => false
* Array.isArray([1, 2, 3]) // => true
* ```
*
* @see {@link isArrayEmpty} — check for an empty array
* @see {@link isArrayNonEmpty} — check for a non-empty array
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isArray = Array$1.isArray;
/**
* Checks whether a mutable `Array` is non-empty, narrowing the type to
* `NonEmptyArray`.
*
* **When to use**
*
* Use when you need the narrowed value to remain a mutable `Array` after proving
* it has at least one element.
*
* **Example** (Checking for a non-empty array)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.isArrayNonEmpty([]) // => false
* Array.isArrayNonEmpty([1, 2, 3]) // => true
* ```
*
* @see {@link isReadonlyArrayNonEmpty} — readonly variant
* @see {@link isArrayEmpty} — opposite check
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isArrayNonEmpty = isArrayNonEmpty$1;
/**
* Checks whether a `ReadonlyArray` is non-empty, narrowing the type to
* `NonEmptyReadonlyArray`.
*
* **When to use**
*
* Use when you need to prove a readonly array has at least one element without
* requiring mutable array methods afterward.
*
* **Example** (Checking for a non-empty readonly array)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.isReadonlyArrayNonEmpty([]) // => false
* Array.isReadonlyArrayNonEmpty([1, 2, 3]) // => true
* ```
*
* @see {@link isArrayNonEmpty} — mutable variant
* @see {@link isReadonlyArrayEmpty} — opposite check
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isReadonlyArrayNonEmpty = isArrayNonEmpty$1;
/**
* Checks whether a string represents a JavaScript array index: a non-negative
* integer below `2 ** 32 - 1`, written without leading zeroes, a sign, or
* exponent notation.
*
* @internal
*/
function isCanonicalArrayIndex(key) {
	const index = Number(key);
	return String(index) === key && Number.isInteger(index) && index >= 0 && index < 2 ** 32 - 1;
}
/**
* Sorts an array by the given `Order`, returning a new array.
*
* **When to use**
*
* Use to sort an array using a single `Order` comparator.
*
* **Details**
*
* Preserves `NonEmptyArray` in the return type. Use `sortWith` to sort by a
* derived key, or `sortBy` for multi-key sorting.
*
* **Example** (Sorting numbers)
*
* ```ts import.meta.vitest
* import { Array, Order } from "effect"
*
* Array.sort([3, 1, 4, 1, 5], Order.Number) // => [1, 1, 3, 4, 5]
* ```
*
* @see {@link sortWith} — sort by a mapping function
* @see {@link sortBy} — sort by multiple orders
*
* @stability stable
* @category sorting
* @since 2.0.0
*/
const sort = /*#__PURE__*/ dual(2, (self, O) => {
	const out = Array$1.from(self);
	return out.includes(void 0) ? sortWith(out, identity, O) : out.sort(O);
});
/**
* Sorts an array by a derived key using a mapping function and an `Order` for
* that key.
*
* **When to use**
*
* Use when you need to sort values by a derived key, such as a string length or
* object field, while keeping the original values.
*
* **Details**
*
* Equivalent to `sort(Order.mapInput(order, f))`, but more convenient.
*
* **Example** (Sorting strings by length)
*
* ```ts import.meta.vitest
* import { Array, Order } from "effect"
*
* Array.sortWith(["aaa", "b", "cc"], (s) => s.length, Order.Number) // => ["b", "cc", "aaa"]
* ```
*
* @see {@link sort} for sorting with an `Order` that compares the elements directly
* @see {@link sortBy} for sorting with multiple `Order`s applied in sequence
*
* @stability stable
* @category sorting
* @since 2.0.0
*/
const sortWith = /*#__PURE__*/ dual(3, (self, f, order) => Array$1.from(self).map((a) => [a, f(a)]).sort(([, a], [, b]) => order(a, b)).map(([_]) => _));
/**
* Creates an empty array.
*
* **When to use**
*
* Use to create a typed empty array without allocating placeholder elements.
*
* **Example** (Creating an empty array)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.empty<number>() // => []
* ```
*
* @see {@link of} — create a single-element array
* @see {@link make} — create from multiple values
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const empty$4 = () => [];
/**
* Wraps a single value in a `NonEmptyArray`.
*
* **Example** (Creating a single-element array)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.of(1) // => [1]
* ```
*
* @see {@link make} — create from multiple values
* @see {@link empty} — create an empty array
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const of = (a) => [a];
/**
* Transforms each element using a function, returning a new array.
*
* **When to use**
*
* Use to transform each element independently while preserving the array shape.
*
* **Details**
*
* The function receives `(element, index)`. The return type preserves
* `NonEmptyArray`.
*
* **Example** (Doubling values)
*
* ```ts import.meta.vitest
* import { Array } from "effect"
*
* Array.map([1, 2, 3], (x) => x * 2) // => [2, 4, 6]
* ```
*
* @see {@link flatMap} — map and flatten
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map$6 = /*#__PURE__*/ dual(2, (self, f) => self.map(f));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Filter.js
/**
* Converts a `Filter` into a function that returns `Some` for passed values
* and `None` for filtered-out values.
*
* **When to use**
*
* Use when adapting a `Filter` to `Option`-based code where passed values
* become `Some` and filtered-out inputs become `None`.
*
* @see {@link toResult} for keeping the filter failure value
* @see {@link toPredicate} for plain boolean pass/fail checks
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const toOption$1 = (self) => (input) => {
	const result = self(input);
	return isFailure$1(result) ? none$1() : some(result.success);
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Scheduler.js
let defaultScheduler;
/**
* The scheduler of fibers whose context provides none. `Scheduler` resolves to
* the same instance, so a fiber and `Context.get` agree on the scheduler in use.
*
* @internal
*/
const getDefaultScheduler = () => defaultScheduler ??= new MixedScheduler();
const setMicrotask = (f) => {
	let cancelled = false;
	Promise.resolve().then(() => {
		if (!cancelled) f();
	});
	return () => {
		cancelled = true;
	};
};
const postTask = (scheduler, f) => {
	let cancelled = false;
	scheduler.postTask(() => {
		if (cancelled) return;
		try {
			f();
		} catch (error) {
			setTimeout(() => {
				throw error;
			}, 0);
		}
	});
	return () => {
		cancelled = true;
	};
};
let channel;
const makeChannel = () => {
	const tasks = [];
	const { port1, port2 } = new MessageChannel();
	port1.onmessage = () => tasks.shift()();
	return { postTask(task) {
		port2.postMessage(0);
		tasks.push(task);
	} };
};
const setTimer = typeof globalThis.setImmediate === "function" ? (f) => {
	const timer = globalThis.setImmediate(f);
	return () => globalThis.clearImmediate(timer);
} : (f) => {
	const scheduler = globalThis.scheduler;
	if (typeof scheduler?.postTask === "function") return postTask(scheduler, f);
	if ("onmessage" in globalThis && typeof MessageChannel === "function") return postTask(channel ??= makeChannel(), f);
	const timer = setTimeout(f, 0);
	return () => clearTimeout(timer);
};
/**
* Schedules `f` for the next macrotask and returns a cancellation function.
*
* Falls back to a microtask if the host rejects timer setup, as Cloudflare
* Workers can at module load.
*
* @internal
*/
const setImmediate$1 = (f) => {
	try {
		return setTimer(f);
	} catch {
		return setMicrotask(f);
	}
};
/**
* Provides a scheduler implementation that batches queued tasks and dispatches them by
* priority.
*
* **When to use**
*
* Use when you need the default runtime scheduler directly, including a
* scheduler that batches queued work by priority and preserves FIFO order within
* each priority.
*
* **Details**
*
* `MixedScheduler` supports synchronous and asynchronous execution modes, uses
* operation counts to decide when fibers should yield, and is the default
* scheduler implementation.
*
* **Gotchas**
*
* On Cloudflare Workers, request-owned scheduler timers can be discarded,
* leaving shared fibers suspended. Use `new MixedScheduler("sync")` for the
* whole application; see `HttpRouter.toWebHandler` for a recipe.
* Sync mode does not yield to the event loop: CPU-heavy work delays other
* requests, and I/O-polling loops can exhaust the CPU limit. It does not fix
* request-owned timers (such as `Effect.sleep`) or request-bound async contexts.
*
* @stability stable
* @category models
* @since 2.0.0
*/
var MixedScheduler = class {
	executionMode;
	setImmediate;
	constructor(executionMode = "async", setImmediateFn) {
		this.executionMode = executionMode;
		this.setImmediate = setImmediateFn ?? (executionMode === "sync" ? setMicrotask : setImmediate$1);
	}
	/**
	* Returns whether the fiber has reached its operation budget and should yield.
	*
	* **When to use**
	*
	* Use to decide whether a fiber should yield after consuming its current
	* operation budget.
	*
	* @since 2.0.0
	*/
	shouldYield(fiber) {
		return fiber.currentOpCount >= fiber.cache.maxOpsBeforeYield;
	}
	/**
	* Creates a dispatcher that schedules work through this scheduler.
	*
	* **When to use**
	*
	* Use when you need a standalone dispatcher from a scheduler instance, for
	* example in tests that enqueue tasks and then flush them deterministically.
	*
	* @since 4.0.0
	*/
	makeDispatcher() {
		return new MixedSchedulerDispatcher(this.setImmediate);
	}
};
var MixedSchedulerDispatcher = class {
	buckets = [];
	running = void 0;
	setImmediate;
	constructor(setImmediateFn) {
		this.setImmediate = setImmediateFn;
	}
	/**
	* @since 2.0.0
	*/
	scheduleTask(task, priority) {
		const buckets = this.buckets;
		let index = 0;
		while (index < buckets.length && buckets[index][0] < priority) index++;
		if (index === buckets.length) buckets.push([priority, [task]]);
		else if (buckets[index][0] === priority) buckets[index][1].push(task);
		else buckets.splice(index, 0, [priority, [task]]);
		this.running ??= this.setImmediate(this.afterScheduled);
	}
	/**
	* @since 2.0.0
	*/
	afterScheduled = () => {
		this.running = void 0;
		this.runTasks();
	};
	/**
	* @since 2.0.0
	*/
	runTasks() {
		const buckets = this.buckets;
		this.buckets = [];
		for (let i = 0; i < buckets.length; i++) {
			const toRun = buckets[i][1];
			for (let j = 0; j < toRun.length; j++) toRun[j]();
		}
	}
	/**
	* @since 2.0.0
	*/
	flush() {
		while (this.buckets.length > 0) {
			this.running?.();
			this.running = void 0;
			this.runTasks();
		}
	}
};
/**
* Provides a base class for yieldable errors.
*
* **When to use**
*
* Use when you need yieldable errors that do **not** need tag-based
* discrimination.
*
* **Details**
*
* Extends `Cause.YieldableError`, so instances can be yielded inside
* `Effect.gen` to fail the enclosing effect. Fields are passed as a single
* object; when there are no fields the argument is optional. If a `message`
* field is provided, it becomes the error's `.message`.
*
* **Example** (Defining a yieldable error)
*
* ```ts import.meta.vitest
* import { Data, Effect, Exit } from "effect"
*
* class NetworkError extends Data.Error<{
*   readonly code: number
*   readonly message: string
* }> {}
*
* const program = Effect.gen(function*() {
*   return yield* new NetworkError({ code: 500, message: "timeout" })
* })
*
* Effect.runSync(Effect.exit(program)) // => Exit.fail(new NetworkError({ code: 500, message: "timeout" }))
* ```
*
* @see {@link TaggedError} — adds a `_tag` for `Effect.catchTag`
* @see {@link Class} — non-error data class
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const Error$2 = Error$3;
/**
* Creates a tagged error class with a `_tag` discriminator.
*
* **When to use**
*
* Use when you need domain errors with discriminated-union handling.
*
* **Details**
*
* Like {@link Error}, but instances also carry a `readonly _tag` property,
* enabling `Effect.catchTag` and `Effect.catchTags` for tag-based recovery.
* The `_tag` is excluded from the constructor argument. Yielding an instance
* inside `Effect.gen` fails the effect with this error.
*
* **Example** (Recovering by tag)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class NotFound extends Data.TaggedError("NotFound")<{
*   readonly resource: string
* }> {}
*
* class Forbidden extends Data.TaggedError("Forbidden")<{
*   readonly reason: string
* }> {}
*
* const program = Effect.gen(function*() {
*   return yield* new NotFound({ resource: "/users/42" })
* })
*
* const recovered = program.pipe(
*   Effect.catchTag("NotFound", (e) =>
*     Effect.succeed(`missing: ${e.resource}`))
* )
*
* await Effect.runPromise(recovered) // => "missing: /users/42"
* ```
*
* @see {@link Error} — without a `_tag`
* @see {@link TaggedClass} — tagged class that is not an error
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const TaggedError$1 = TaggedError$2;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/encoding/EncodingError.js
/**
* Shared error type for encoding and decoding operations.
*
* @stability stable
* @since 4.0.0
*/
/**
* Type identifier stored on `EncodingError` values and used by
* `isEncodingError`.
*
* **When to use**
*
* Use when implementing low-level `EncodingError`-compatible values that need
* to carry the runtime marker.
*
* **Details**
*
* This marker is part of the runtime representation of `EncodingError`. Prefer
* `isEncodingError` when narrowing unknown values.
*
* @see {@link isEncodingError} for the public guard that checks this marker
*
* @stability stable
* @category type IDs
* @since 4.0.0
*/
const EncodingErrorTypeId = "~effect/encoding/EncodingError";
/**
* Error returned when an encoding or decoding operation cannot process its input.
*
* **When to use**
*
* Use when you need to handle or inspect failures from encoding or decoding
* operations.
*
* **Details**
*
* The error records whether the failure happened during encoding or decoding,
* which encoding module reported it, the original input, and a human-readable
* message.
*
* @see {@link isEncodingError} for checking whether a value is an EncodingError
*
* @stability stable
* @category errors
* @since 4.0.0
*/
var EncodingError = class extends (/*#__PURE__*/ TaggedError$1("EncodingError")) {
	/**
	* Marks this value as an encoding or decoding error for runtime guards.
	*
	* **When to use**
	*
	* Use to identify `EncodingError` instances through `isEncodingError`.
	*
	* @since 4.0.0
	*/
	[EncodingErrorTypeId] = EncodingErrorTypeId;
};
/**
* Generates a random lowercase hexadecimal string, optimized for lengths that
* are multiples of 8.
*
* **Details**
*
* `length` is not validated. The function generates `length >>> 3` random
* 8-character words, so non-negative lengths below `2 ** 32` are rounded down
* to a multiple of 8 and other values follow JavaScript's unsigned 32-bit
* coercion rules.
*
* This function uses `Math.random()` and is not cryptographically secure. For
* security-sensitive values, draw bytes with the `randomBytes` method of the
* `SecureRandom` service from `effect/crypto/SecureRandom`, and encode them with
* {@link encode}.
*
* @stability stable
* @category encoding
* @since 4.0.0
*/
const random = (length) => {
	switch (length) {
		case 16: return random16();
		case 32: return random32();
		default: {
			let result = "";
			for (let i = length >>> 3; i > 0; i--) result += random8();
			return result;
		}
	}
};
const hexCharCodes = /*#__PURE__*/ Uint8Array.from("0123456789abcdef", (c) => c.charCodeAt(0));
const randomWord = () => Math.random() * 4294967296 >>> 0;
const random8 = () => {
	const a = randomWord();
	return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15]);
};
const random16 = () => {
	const a = randomWord();
	const b = randomWord();
	return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15]);
};
const random32 = () => {
	const a = randomWord();
	const b = randomWord();
	const c = randomWord();
	const d = randomWord();
	return String.fromCharCode(hexCharCodes[a >>> 28], hexCharCodes[a >>> 24 & 15], hexCharCodes[a >>> 20 & 15], hexCharCodes[a >>> 16 & 15], hexCharCodes[a >>> 12 & 15], hexCharCodes[a >>> 8 & 15], hexCharCodes[a >>> 4 & 15], hexCharCodes[a & 15], hexCharCodes[b >>> 28], hexCharCodes[b >>> 24 & 15], hexCharCodes[b >>> 20 & 15], hexCharCodes[b >>> 16 & 15], hexCharCodes[b >>> 12 & 15], hexCharCodes[b >>> 8 & 15], hexCharCodes[b >>> 4 & 15], hexCharCodes[b & 15], hexCharCodes[c >>> 28], hexCharCodes[c >>> 24 & 15], hexCharCodes[c >>> 20 & 15], hexCharCodes[c >>> 16 & 15], hexCharCodes[c >>> 12 & 15], hexCharCodes[c >>> 8 & 15], hexCharCodes[c >>> 4 & 15], hexCharCodes[c & 15], hexCharCodes[d >>> 28], hexCharCodes[d >>> 24 & 15], hexCharCodes[d >>> 20 & 15], hexCharCodes[d >>> 16 & 15], hexCharCodes[d >>> 12 & 15], hexCharCodes[d >>> 8 & 15], hexCharCodes[d >>> 4 & 15], hexCharCodes[d & 15]);
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Tracer.js
/**
* Defines the low-level tracing model used by Effect.
*
* A span records the lifetime of an operation, including its name, parent,
* attributes, links, annotations, sampling decision, kind, and completion
* status. The module also defines the tracer service, parent-span context,
* external span support, trace propagation settings, and the default in-memory
* span implementation.
*
* @stability stable
* @since 2.0.0
*/
/**
* Defines the string key for the parent-span context service.
*
* **When to use**
*
* Use when you need the raw context key for parent span lookup in lower-level
* tracing code.
*
* **Example** (Reading the parent span key)
*
* ```ts import.meta.vitest
* import { Tracer } from "effect"
*
* // The key used to identify parent spans in the context
* Tracer.ParentSpanKey // => "effect/Tracer/ParentSpan"
* ```
*
* @stability stable
* @category constants
* @since 4.0.0
*/
const ParentSpanKey = "effect/Tracer/ParentSpan";
/**
* Context service containing the `Span` or `ExternalSpan` to use as the parent
* of newly-created child spans.
*
* **Example** (Accessing the parent span)
*
* ```ts import.meta.vitest
* import { Effect, Tracer } from "effect"
*
* // Access the parent span from the context
* const program = Effect.gen(function*() {
*   const parentSpan = yield* Effect.service(Tracer.ParentSpan)
*   return parentSpan.spanId
* })
*
* const parent = Tracer.externalSpan({ spanId: "span-123", traceId: "trace-456" })
* await Effect.runPromise(Effect.provideService(program, Tracer.ParentSpan, parent)) // => "span-123"
* ```
*
* @stability stable
* @category services
* @since 2.0.0
*/
var ParentSpan = class extends (/*#__PURE__*/ Service()(ParentSpanKey)) {};
/**
* Creates a `Tracer` value from a tracer implementation object.
*
* **When to use**
*
* Use to create a custom tracing backend value that Effect can use when
* creating spans.
*
* **Details**
*
* `make` returns the supplied implementation object unchanged. The object must
* satisfy the `Tracer` contract, including a `span` method that returns a
* `Span`.
*
* @see {@link Span} for the span values returned by tracer implementations
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$31 = (options) => options;
/**
* Context reference for disabling trace propagation.
*
* **When to use**
*
* Use to prevent spans in a scope from propagating tracing context.
*
* **Details**
*
* When enabled on fiber or span annotations, new spans are created as
* non-propagating no-op spans and disabled spans are skipped when deriving a
* parent span.
*
* **Example** (Disabling span propagation)
*
* ```ts import.meta.vitest
* import { Effect, Tracer } from "effect"
*
* // Disable span propagation for a specific effect
* const program = Tracer.DisablePropagation.pipe(
*   Effect.provideService(Tracer.DisablePropagation, true)
* )
*
* await Effect.runPromise(program) // => true
* ```
*
* @stability stable
* @category services
* @since 3.12.0
*/
const DisablePropagation = /*#__PURE__*/ Reference("effect/Tracer/DisablePropagation", { defaultValue: constFalse });
/**
* Context reference for controlling the current trace level for dynamic filtering.
*
* **When to use**
*
* Use to set the default trace level for spans in a scope when span options do
* not provide `level`.
*
* **Details**
*
* The default value is `"Info"`. Span creation uses `options.level ??
* CurrentTraceLevel` before applying `MinimumTraceLevel`.
*
* @see {@link MinimumTraceLevel} for the threshold that decides whether spans at that level are sampled
*
* @stability stable
* @category services
* @since 4.0.0
*/
const CurrentTraceLevel = /*#__PURE__*/ Reference("effect/Tracer/CurrentTraceLevel", { defaultValue: () => "Info" });
/**
* Context reference for setting the minimum trace level threshold. Spans and their
* descendants below this level will have their sampling decision forced to
* false, preventing them from being exported.
*
* **When to use**
*
* Use to set the trace-level threshold that controls whether spans are sampled
* by default.
*
* **Details**
*
* The default value is `"All"`. Span creation compares the span level from
* `options.level ?? CurrentTraceLevel` against this threshold.
*
* **Gotchas**
*
* Explicit `options.sampled` bypasses threshold computation.
*
* @see {@link CurrentTraceLevel} for the default span level used when options do not specify one
*
* @stability stable
* @category services
* @since 4.0.0
*/
const MinimumTraceLevel = /*#__PURE__*/ Reference("effect/Tracer/MinimumTraceLevel", { defaultValue: () => "All" });
/**
* The default `Tracer` implementation backing the `Tracer` reference. It
* creates in-memory `NativeSpan` instances and does not export them anywhere.
*
* **Details**
*
* Runtime code can compare the active tracer against `nativeTracer` to detect
* that no tracing backend is installed and skip work that only a backend could
* observe, such as recording span attributes.
*
* @stability stable
* @category references
* @since 4.0.0
*/
const nativeTracer = /*#__PURE__*/ make$31({ span: (options) => new NativeSpan(options) });
/**
* Default in-memory `Span` implementation used by the native tracer. It
* generates span and trace identifiers, stores attributes, events, and links,
* and records `Started` or `Ended` status.
*
* **Details**
*
* The constructor initializes the span with `Started` status. Trace and span
* identifiers, the attribute map, and the event list are created lazily on
* first access, so spans that are never inspected allocate as little as
* possible. Attributes, events, links, and status are mutated through `Span`
* methods. Once the span has ended, those methods do nothing, so a second `end`
* keeps the original end time and exit.
*
* @see {@link Span} for the interface implemented by native spans
*
* @stability stable
* @category models
* @since 4.0.0
*/
var NativeSpan = class {
	_tag = "Span";
	sampled;
	name;
	parent;
	annotations;
	links;
	startTime;
	kind;
	status;
	_traceId = void 0;
	_spanId = void 0;
	_attributes = void 0;
	_events = void 0;
	constructor(options) {
		this.name = options.name;
		this.parent = options.parent;
		this.annotations = options.annotations;
		this.links = options.links;
		this.startTime = options.startTime;
		this.kind = options.kind;
		this.sampled = options.sampled;
		this.status = {
			_tag: "Started",
			startTime: options.startTime
		};
	}
	get traceId() {
		return this._traceId ??= getOrUndefined$1(this.parent)?.traceId ?? random(32);
	}
	get spanId() {
		return this._spanId ??= random(16);
	}
	get attributes() {
		return this._attributes ??= /* @__PURE__ */ new Map();
	}
	get events() {
		return this._events ??= [];
	}
	end(endTime, exit) {
		if (this.status._tag === "Ended") return;
		this.status = {
			_tag: "Ended",
			endTime,
			exit,
			startTime: this.status.startTime
		};
	}
	attribute(key, value) {
		if (this.status._tag === "Ended") return;
		this.attributes.set(key, value);
	}
	event(name, startTime, attributes) {
		if (this.status._tag === "Ended") return;
		this.events.push([
			name,
			startTime,
			attributes ?? {}
		]);
	}
	addLinks(links) {
		if (this.status._tag === "Ended") return;
		this.links.push(...links);
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/references.js
/** @internal */
const CurrentStackFrame = /*#__PURE__*/ Reference(CurrentStackFrameKey, { defaultValue: constUndefined });
/** @internal */
const TracerTimingEnabled = /*#__PURE__*/ Reference("effect/References/TracerTimingEnabled", { defaultValue: constTrue });
/** @internal */
const TracerSpanAnnotations = /*#__PURE__*/ Reference("effect/References/TracerSpanAnnotations", { defaultValue: () => ({}) });
/** @internal */
const TracerSpanLinks = /*#__PURE__*/ Reference("effect/References/TracerSpanLinks", { defaultValue: () => [] });
/** @internal */
const CurrentLogAnnotations = /*#__PURE__*/ Reference("effect/References/CurrentLogAnnotations", { defaultValue: () => ({}) });
/** @internal */
const UnhandledLogLevel = /*#__PURE__*/ Reference("effect/References/UnhandledLogLevel", { defaultValue: () => "Error" });
/** @internal */
const CurrentLogSpans = /*#__PURE__*/ Reference("effect/References/CurrentLogSpans", { defaultValue: () => [] });
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/tracer.js
/** @internal */
const makeStackCleaner = (line) => (stack) => {
	let cache;
	return () => {
		if (cache !== void 0) return cache;
		const trace = stack();
		if (!trace) return void 0;
		const lines = trace.split("\n");
		if (lines[line] !== void 0) {
			cache = lines[line].trim();
			return cache;
		}
	};
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/effect.js
/** @internal */
var Interrupt = class extends ReasonBase {
	constructor(fiberId, annotations = constEmptyAnnotations) {
		super("Interrupt", annotations, "Interrupted");
		this.fiberId = fiberId;
	}
	toString() {
		return `Interrupt(${this.fiberId})`;
	}
	toJSON() {
		return {
			_tag: "Interrupt",
			fiberId: this.fiberId
		};
	}
	[symbol](that) {
		return isInterruptReason(that) && this.fiberId === that.fiberId && this.annotations === that.annotations;
	}
	[symbol$1]() {
		return string$1(`${this._tag}:${this.fiberId}`);
	}
};
/** @internal */
const causeInterrupt = (fiberId) => new CauseImpl([new Interrupt(fiberId)]);
/** @internal */
const hasFails = (self) => self.reasons.some(isFailReason$1);
/** @internal */
const findError = (self) => {
	for (let i = 0; i < self.reasons.length; i++) {
		const reason = self.reasons[i];
		if (reason._tag === "Fail") return succeed$5(reason.error);
	}
	return fail$8(self);
};
/** @internal */
const findErrorOption$1 = /*#__PURE__*/ toOption$1(findError);
/** @internal */
const hasDies = (self) => self.reasons.some(isDieReason$1);
/**
* Defects take precedence over typed failures when causes are combined: if
* the cause contains a `Die`, every `Fail` becomes a `Die`. `Done` signals
* stay typed so pulls still complete.
*
* @internal
*/
const causeElectDefects = (self) => hasDies(self) && hasFails(self) ? causeFromReasons(self.reasons.map((reason) => reason._tag === "Fail" && !isDone$1(reason.error) ? new Die(reason.error, reason.annotations) : reason)) : self;
/**
* Selects the first typed error unless a defect is present, in which case
* every `Fail` is elected to `Die`. Interrupts do not block typed recovery.
*
* @internal
*/
const findRecoverableError = (self) => hasDies(self) ? fail$8(causeElectDefects(self)) : findError(self);
/** @internal */
const hasInterrupts = (self) => self.reasons.some(isInterruptReason);
/** @internal */
const hasInterruptsOnly$1 = (self) => self.reasons.length > 0 && self.reasons.every(isInterruptReason);
/** @internal */
const reasonAnnotations$1 = (self) => makeUnsafe$7(self.annotations);
/** @internal */
const causeMap = /*#__PURE__*/ dual(2, (self, f) => {
	let hasFail = false;
	const failures = self.reasons.map((failure) => {
		if (isFailReason$1(failure)) {
			hasFail = true;
			return new Fail(f(failure.error), failure.annotations);
		}
		return failure;
	});
	return hasFail ? causeFromReasons(failures) : self;
});
/** @internal */
const causeSquash = (self) => {
	let die;
	for (const reason of self.reasons) {
		if (reason._tag === "Fail") return reason.error;
		if (reason._tag === "Die") die ??= reason;
	}
	if (die !== void 0) return die.defect;
	if (self.reasons.length > 0) return new globalThis.Error("All fibers interrupted without error");
	return new globalThis.Error("Empty cause");
};
/** @internal */
const causePrettyErrors = (self, options) => {
	const errors = [];
	const interrupts = [];
	if (self.reasons.length === 0) return errors;
	const prevStackLimit = getStackTraceLimit();
	if (prevStackLimit !== 0) setStackTraceLimit(1);
	try {
		for (const failure of self.reasons) {
			if (failure._tag === "Interrupt") {
				interrupts.push(failure);
				continue;
			}
			errors.push(causePrettyError(failure._tag === "Die" ? failure.defect : failure.error, failure.annotations, options));
		}
		if (errors.length === 0) {
			const cause = /* @__PURE__ */ new Error("The fiber was interrupted by:");
			cause.name = "InterruptCause";
			cause.stack = interruptCauseStack(cause, interrupts);
			const error = new globalThis.Error("All fibers interrupted without error", { cause });
			error.name = "InterruptError";
			error.stack = `${error.name}: ${error.message}`;
			errors.push(causePrettyError(error, interrupts[0].annotations, options));
		}
	} finally {
		if (prevStackLimit !== 0) setStackTraceLimit(prevStackLimit);
	}
	return errors;
};
/** @internal */
const causePrettyError = (original, annotations, options, seen = /* @__PURE__ */ new Set()) => {
	const kind = typeof original;
	let error;
	if (original && kind === "object") {
		seen.add(original);
		const cause = original.cause;
		error = new globalThis.Error(causePrettyMessage(original), { cause: cause !== void 0 && !seen.has(cause) ? causePrettyError(cause, void 0, void 0, seen) : void 0 });
		if (typeof original.name === "string") error.name = original.name;
		if (typeof original.stack === "string") error.stack = cleanErrorStack(original.stack, error, annotations);
		else {
			const stack = `${error.name}: ${error.message}`;
			error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
		}
		if (options?.includeCauseInStack) error.stack = renderPrettyError(error);
		for (const key of Object.keys(original)) if (!(key in error)) error[key] = original[key];
	} else {
		error = new globalThis.Error(!original ? `Unknown error: ${original}` : kind === "string" ? original : formatJson(original));
		const stack = `${error.name}: ${error.message}`;
		error.stack = annotations ? addStackAnnotations(stack, annotations) : stack;
	}
	return error;
};
const causePrettyMessage = (u) => {
	if (typeof u.message === "string") return u.message;
	else if (typeof u.toString === "function" && u.toString !== Object.prototype.toString && u.toString !== Array.prototype.toString) try {
		return u.toString();
	} catch {}
	return formatJson(u);
};
const locationRegExp = /\((.*)\)/g;
const cleanErrorStack = (stack, error, annotations) => {
	const message = `${error.name}: ${error.message}`;
	const lines = (stack.startsWith(message) ? stack.slice(message.length) : stack).split("\n");
	const out = [message];
	for (let i = 1; i < lines.length; i++) {
		if (/Generator\.next|~effect\/(?:Effect|Utils)/.test(lines[i])) break;
		out.push(lines[i]);
	}
	return annotations ? addStackAnnotations(out.join("\n"), annotations) : out.join("\n");
};
const addStackAnnotations = (stack, annotations) => {
	const frame = annotations?.get(StackTraceKey);
	if (frame) stack = `${stack}\n${currentStackTrace(frame)}`;
	return stack;
};
const interruptCauseStack = (error, interrupts) => {
	const out = [`${error.name}: ${error.message}`];
	for (const current of interrupts) {
		const fiberId = current.fiberId !== void 0 ? `#${current.fiberId}` : "unknown";
		const frame = current.annotations.get(InterruptorStackTrace.key);
		out.push(`    at fiber (${fiberId})`);
		if (frame) out.push(currentStackTrace(frame));
	}
	return out.join("\n");
};
const currentStackTrace = (frame) => {
	const out = [];
	let current = frame;
	let i = 0;
	while (current && i < 10) {
		const stack = current.stack();
		if (stack) {
			const locationMatchAll = stack.matchAll(locationRegExp);
			let match = false;
			for (const [, location] of locationMatchAll) {
				match = true;
				out.push(`    at ${current.name} (${location})`);
			}
			if (!match) out.push(`    at ${current.name} (${stack.replace(/^at /, "")})`);
		} else out.push(`    at ${current.name}`);
		current = current.parent;
		i++;
	}
	return out.join("\n");
};
/** @internal */
const causePretty = (cause) => causePrettyErrors(cause).map(renderPrettyError).join("\n");
const renderPrettyError = (e) => e.cause ? `${e.stack} {\n${renderErrorCause(e.cause, "  ")}\n}` : e.stack;
const renderErrorCause = (cause, prefix) => {
	const lines = cause.stack.split("\n");
	let stack = `${prefix}[cause]: ${lines[0]}`;
	for (let i = 1, len = lines.length; i < len; i++) stack += `\n${prefix}${lines[i]}`;
	if (cause.cause) stack += ` {\n${renderErrorCause(cause.cause, `${prefix}  `)}\n${prefix}}`;
	return stack;
};
/** @internal */
const FiberTypeId = "~effect/Fiber";
const fiberVariance = {
	_A: identity,
	_E: identity
};
let nextFiberId = 0;
const AsyncResource = /*#__PURE__*/ (() => {
	try {
		return globalThis.process?.getBuiltinModule?.("node:async_hooks")?.AsyncResource;
	} catch {
		return;
	}
})();
const captureAsyncContext = () => AsyncResource === void 0 ? void 0 : new AsyncResource("effect/Fiber");
/** @internal */
const getCurrentFiber = () => globalThis[currentFiberTypeId];
/** @internal */
var FiberImpl = class {
	constructor(context, interruptible = true, parent) {
		this.setContext(context);
		this.id = ++nextFiberId;
		this.currentOpCount = 0;
		this.interruptible = interruptible;
		this._stack = [];
		this._observers = void 0;
		this._exit = void 0;
		this._children = void 0;
		this._interruptedCause = void 0;
		this._yielded = void 0;
		this._autoYielded = false;
		this._running = false;
		this._deferredInterrupt = false;
		this._parent = void 0;
		this._asyncContext = void 0;
		this.cache.runtimeMetrics?.recordFiberStart(this.context);
		this.supervisor = this.cache.supervisor;
		this.supervisor?.onStart(this, parent);
	}
	get [FiberTypeId]() {
		return fiberVariance;
	}
	get currentDispatcher() {
		return this._dispatcher ??= this.cache.scheduler.makeDispatcher();
	}
	getRef(ref) {
		return getReferenceUnsafe(this.context, ref);
	}
	addObserver(cb) {
		if (this._exit) {
			cb(this._exit);
			return constVoid;
		}
		(this._observers ??= []).push(cb);
		return () => this.removeObserver(cb);
	}
	removeObserver(cb) {
		if (this._exit || this._observers === void 0) return;
		const index = this._observers.indexOf(cb);
		if (index >= 0) this._observers.splice(index, 1);
	}
	interruptUnsafe(fiberId, annotations) {
		if (this._exit) return;
		let cause = causeInterrupt(fiberId);
		if (this.cache.stackFrame) cause = causeAnnotateMap(cause, /* @__PURE__ */ new Map([[StackTraceKey, this.cache.stackFrame]]));
		if (annotations) cause = causeAnnotateMap(cause, annotations.mapUnsafe);
		this._interruptedCause = this._interruptedCause ? causeAddInterrupts(this._interruptedCause, cause) : cause;
		if (this.interruptible) {
			if (this._running) this._deferredInterrupt = true;
			else this.evaluate(failCause$5(this._interruptedCause));
		}
	}
	pollUnsafe() {
		return this._exit;
	}
	evaluate(effect) {
		if (this._exit) return;
		else if (this._asyncContext !== void 0) {
			const asyncContext = this._asyncContext;
			this._asyncContext = void 0;
			let entered = false;
			try {
				return asyncContext.runInAsyncScope(() => {
					entered = true;
					return this.evaluate(effect);
				});
			} catch (error) {
				if (entered) throw error;
			} finally {
				asyncContext.emitDestroy();
			}
			return this.evaluate(effect);
		} else if (this._yielded !== void 0) {
			const yielded = this._yielded;
			this._yielded = void 0;
			yielded();
		}
		const exit = this.runLoop(effect);
		if (exit === Yield) {
			this._asyncContext = captureAsyncContext();
			return;
		}
		const interruptChildren = fiberMiddleware.interruptChildren && fiberMiddleware.interruptChildren(this, exit);
		if (interruptChildren !== void 0) {
			this.interruptible = false;
			return this.evaluate(interruptChildren);
		}
		this._exit = exit;
		this.cache.runtimeMetrics?.recordFiberEnd(this.context, exit);
		if (this._parent) {
			this._parent._children?.delete(this);
			this._parent = void 0;
		}
		this.supervisor?.onEnd(this, exit);
		if (this._observers !== void 0) {
			const observers = this._observers;
			this._observers = void 0;
			for (let i = 0; i < observers.length; i++) observers[i](exit);
		}
		this._children = void 0;
		this.context = empty$5();
		const cache = this.cache;
		if (cache.span !== void 0 || cache.stackFrame !== void 0) this.cache = {
			...cache,
			span: void 0,
			stackFrame: void 0
		};
	}
	runLoop(effect) {
		const prevFiber = globalThis[currentFiberTypeId];
		globalThis[currentFiberTypeId] = this;
		const prevRunning = this._running;
		this._running = true;
		let yielding = false;
		let resuming = this._autoYielded;
		this._autoYielded = false;
		let current = effect;
		this.currentOpCount = resuming ? 1 : 0;
		try {
			while (true) try {
				if (this._deferredInterrupt) {
					this._deferredInterrupt = false;
					current = failCause$5(this._interruptedCause);
				}
				this.currentOpCount++;
				const cache = this.cache;
				if (!resuming && !yielding && !cache.preventYield && cache.scheduler.shouldYield(this)) {
					yielding = true;
					current = this.yieldNow(current, 0, true);
				} else {
					resuming = false;
					current = cache.tracerContext ? cache.tracerContext(current, this) : current[evaluate$1](this);
				}
				if (current === Yield) {
					const yielded = this._yielded;
					if ("~effect/Exit" in yielded) {
						this._deferredInterrupt = false;
						this._yielded = void 0;
						return yielded;
					} else if (this._deferredInterrupt) {
						this._yielded = void 0;
						yielded();
						continue;
					}
					return Yield;
				}
			} catch (error) {
				if (!hasProperty$1(current, "~effect/Effect/evaluate")) {
					this._stack.length = 0;
					return exitDie(`Fiber.runLoop: Not a valid effect: ${String(current)}`);
				}
				current = exitDie(error);
			}
		} finally {
			this._running = prevRunning;
			globalThis[currentFiberTypeId] = prevFiber;
		}
	}
	getCont(symbol) {
		if (this._deferredInterrupt) {
			this._deferredInterrupt = false;
			return deferredInterruptCont;
		}
		while (true) {
			const op = this._stack.pop();
			if (!op) return void 0;
			const all = op[contAll];
			if (all !== void 0) {
				const cont = all.call(op, this);
				if (cont) {
					cont[symbol] = cont;
					return cont;
				}
			}
			if (op[symbol]) return op;
		}
	}
	succeedWith(value) {
		if ((++this.currentOpCount & maxInlineSteps - 1) === 0) return exitSucceed(value);
		const cont = this.getCont(contA);
		return cont ? cont[contA](value, this) : this.yieldWith(exitSucceed(value));
	}
	yieldWith(value) {
		this._yielded = value;
		return Yield;
	}
	yieldNow(effect, priority = 0, automatic = false, dispatcher = this.currentDispatcher) {
		let resumed = false;
		dispatcher.scheduleTask(() => {
			if (resumed) return;
			this._autoYielded = automatic;
			this.evaluate(effect);
		}, priority);
		return this.yieldWith(() => {
			resumed = true;
		});
	}
	children() {
		return this._children ??= /* @__PURE__ */ new Set();
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
	setContext(context) {
		const previous = this.context;
		this.context = context;
		if (previous !== void 0 && hasSameCache(previous, context)) return;
		const root = context.cacheRoot;
		const cache = root._fiberCache ??= deriveFiberContextCache(previous, context) ?? makeFiberContextCache(context);
		if (this.cache?.scheduler !== cache.scheduler) this._dispatcher = void 0;
		this.cache = cache;
	}
	get currentSpanLocal() {
		const span = this.cache.span;
		return span?._tag === "Span" ? span : void 0;
	}
};
const deriveFiberContextCache = (previous, context) => {
	const overlay = context.overlay;
	const cache = previous?.cacheRoot._fiberCache;
	if (cache === void 0 || overlay === void 0 || overlay.parent !== previous.overlay || context.base !== previous.base) return;
	if (overlay.key === "effect/Tracer/ParentSpan") return {
		...cache,
		span: overlay.value
	};
	if (overlay.key === "effect/References/CurrentStackFrame") return {
		...cache,
		stackFrame: overlay.value
	};
};
const makeFiberContextCache = (context) => {
	const get = (key) => getOrUndefinedUnsafe(context, key);
	const currentTracer = get(TracerKey);
	return {
		scheduler: get("effect/Scheduler") ?? getDefaultScheduler(),
		tracer: currentTracer,
		tracerContext: currentTracer?.["context"],
		tracerEnabled: get("effect/References/TracerEnabled") ?? true,
		span: get(ParentSpanKey$1),
		logLevel: get("effect/References/CurrentLogLevel") ?? "Info",
		minimumLogLevel: get("effect/References/MinimumLogLevel") ?? "Info",
		stackFrame: get(CurrentStackFrameKey),
		runtimeMetrics: get(FiberRuntimeMetricsKey),
		supervisor: get(SupervisorKey),
		maxOpsBeforeYield: get("effect/Scheduler/MaxOpsBeforeYield") ?? 2048,
		preventYield: get("effect/Scheduler/PreventSchedulerYield") ?? false
	};
};
const deferredInterruptCont = {
	[contA](_value, fiber) {
		return failCause$5(fiber._interruptedCause);
	},
	[contE](_cause, fiber) {
		return failCause$5(fiber._interruptedCause);
	}
};
const maxInlineSteps = 32;
const fiberMiddleware = { interruptChildren: void 0 };
const fiberStackAnnotations = (fiber) => {
	if (!fiber.cache.stackFrame) return void 0;
	const annotations = /* @__PURE__ */ new Map();
	annotations.set(InterruptorStackTrace.key, fiber.cache.stackFrame);
	return makeUnsafe$7(annotations);
};
const fiberInterruptChildren = (fiber, exit) => {
	if (fiber._children === void 0 || fiber._children.size === 0) return;
	return flatMap$2(fiberInterruptAll(fiber._children), () => exit);
};
/** @internal */
const fiberAwait = (self) => {
	const impl = self;
	if (impl._exit) return succeed$4(impl._exit);
	return callbackNoSignal((resume) => {
		if (impl._exit) return resume(succeed$4(impl._exit));
		return sync$1(self.addObserver((exit) => resume(succeed$4(exit))));
	}, impl);
};
/** @internal */
const fiberAwaitAll = (self) => suspend$3(() => {
	const fibers = Array.from(self);
	return callbackNoSignal((resume) => {
		const exits = [];
		let cancel = void 0;
		function loop() {
			while (exits.length < fibers.length) {
				const fiber = fibers[exits.length];
				if (fiber._exit) {
					exits.push(fiber._exit);
					continue;
				}
				cancel = fiber.addObserver((exit) => {
					exits.push(exit);
					loop();
				});
				return;
			}
			resume(succeed$4(exits));
		}
		loop();
		return sync$1(() => cancel?.());
	}, fibers);
});
/** @internal */
const fiberJoin = (self) => {
	const impl = self;
	if (impl._exit) return impl._exit;
	return callbackNoSignal((resume) => {
		if (impl._exit) return resume(impl._exit);
		return sync$1(self.addObserver(resume));
	}, impl);
};
/** @internal */
const fiberInterrupt = (self) => withFiber$1((fiber) => fiberInterruptAs(self, fiber.id));
/** @internal */
const fiberInterruptAs = /*#__PURE__*/ dual((args) => hasProperty$1(args[0], FiberTypeId), (self, fiberId, annotations) => withFiber$1((parent) => {
	let ann = fiberStackAnnotations(parent);
	ann = ann && annotations ? merge$2(ann, annotations) : ann ?? annotations;
	self.interruptUnsafe(fiberId, ann);
	return asVoid$1(fiberAwait(self));
}));
/** @internal */
const fiberInterruptAll = (fibers) => withFiber$1((parent) => {
	const annotations = fiberStackAnnotations(parent);
	let fiberArr = empty$4();
	for (const fiber of fibers) {
		fiber.interruptUnsafe(parent.id, annotations);
		fiberArr.push(fiber);
	}
	return asVoid$1(fiberAwaitAll(fiberArr));
});
/** @internal */
const succeed$4 = exitSucceed;
/** @internal */
const failCause$5 = exitFailCause;
/** @internal */
const fail$7 = exitFail;
/** @internal */
const sync$1 = /*#__PURE__*/ makePrimitive({
	op: "Sync",
	[evaluate$1](fiber) {
		const value = (0, this[args])();
		const cont = fiber.getCont(contA);
		return cont ? cont[contA](value, fiber) : fiber.yieldWith(exitSucceed(value));
	}
});
/** @internal */
const suspend$3 = /*#__PURE__*/ makePrimitive({
	op: "Suspend",
	[evaluate$1](_fiber) {
		return (0, this[args])();
	}
});
/** @internal */
const fromResult$1 = /*#__PURE__*/ match$4({
	onFailure: fail$7,
	onSuccess: succeed$4
});
/** @internal */
const yieldNow$1 = /*#__PURE__*/ (/* @__PURE__ */ makePrimitive({
	op: "Yield",
	[evaluate$1](fiber) {
		return fiber.yieldNow(exitVoid, this["~effect/Effect/args"] ?? 0);
	}
}))(0);
/** @internal */
const succeedNone$1 = /*#__PURE__*/ succeed$4(/*#__PURE__*/ none$1());
/** @internal */
const failCauseSync$1 = (evaluate) => suspend$3(() => failCause$5(evaluate()));
/** @internal */
const die$4 = (defect) => exitDie(defect);
/** @internal */
const failSync$1 = (error) => suspend$3(() => fail$7(error()));
/** @internal */
const void_$2 = /*#__PURE__*/ succeed$4(void 0);
/** @internal */
const try_$1 = (options) => {
	const evaluate = typeof options === "function" ? options : options.try;
	const catcher = typeof options === "function" ? (cause) => new UnknownError$1(cause, "An error occurred in Effect.try") : options.catch;
	return suspend$3(() => {
		try {
			return succeed$4(evaluate());
		} catch (err) {
			return fail$7(catcher(err));
		}
	});
};
/** @internal */
const tryPromise$1 = (options) => {
	const f = typeof options === "function" ? options : options.try;
	const catcher = typeof options === "function" ? (cause) => new UnknownError$1(cause, "An error occurred in Effect.tryPromise") : options.catch;
	return callbackOptions(function(resume, signal) {
		const failWithCatch = (cause) => suspend$3(() => {
			try {
				return fail$7(internalCall(() => catcher(cause)));
			} catch (err) {
				return die$4(err);
			}
		});
		try {
			f(signal).then((a) => resume(succeed$4(a)), (e) => resume(failWithCatch(e)));
		} catch (err) {
			resume(failWithCatch(err));
		}
	}, f.length !== 0);
};
const callbackOptions = /*#__PURE__*/ function() {
	const Proto = /*#__PURE__*/ makePrimitiveProto({
		op: "Async",
		[evaluate$1](fiber) {
			let resumed = false;
			let yielded = false;
			const controller = this.withSignal ? new AbortController() : void 0;
			const onCancel = this.register.call(fiber.cache.scheduler, (effect) => {
				if (resumed) return;
				resumed = true;
				if (yielded) fiber.evaluate(effect);
				else yielded = effect;
			}, controller?.signal);
			if (yielded !== false) return yielded;
			yielded = true;
			fiber.supervisor?.onBlock(fiber, this.blockedOn);
			fiber.yieldWith(() => {
				resumed = true;
				fiber.supervisor?.onUnblock(fiber);
			});
			const cancel = controller === void 0 ? onCancel : suspend$3(() => {
				controller.abort();
				return onCancel ?? exitVoid;
			});
			if (cancel !== void 0) fiber._stack.push(asyncFinalizer(cancel));
			return Yield;
		}
	});
	const AsyncImpl = function(register, withSignal, blockedOn) {
		this.register = register;
		this.withSignal = withSignal;
		this.blockedOn = blockedOn;
	};
	AsyncImpl.prototype = Proto;
	return function(register, withSignal, blockedOn) {
		return new AsyncImpl(register, withSignal, blockedOn);
	};
}();
const asyncFinalizer = /*#__PURE__*/ makePrimitive({
	op: "AsyncFinalizer",
	[contAll](fiber) {
		if (fiber.interruptible) {
			fiber.interruptible = false;
			fiber._stack.push(setInterruptibleTrue);
		}
	},
	[contE](cause, _fiber) {
		return hasInterrupts(cause) ? new ContImpl(combineFinalizerCause(exitFailCause(cause), this[args]), returnPayload, failCause$5(cause)) : failCause$5(cause);
	}
});
/** @internal */
const callback$2 = (register, options) => callbackOptions(register, register.length >= 2, options?.blockedOn);
/**
* `callback` for a register that never reads the AbortSignal. Internal waits
* use it because reading `length` from a fresh closure, as `callback` does to
* decide whether to create a signal, is slow in JavaScriptCore.
*
* @internal
*/
const callbackNoSignal = (register, blockedOn) => callbackOptions(register, false, blockedOn);
/** @internal */
const never$1 = /*#__PURE__*/ (() => {
	const self = /*#__PURE__*/ callback$2(constVoid);
	self.blockedOn = self;
	return self;
})();
/** @internal */
const gen$1 = (...args) => {
	if (args.length === 1) {
		const body = args[0];
		return suspend$3(() => fromIteratorUnsafe(body()));
	}
	const [options, body] = args;
	return suspend$3(() => fromIteratorUnsafe(body.call(options.self)));
};
const fnBody = (bodyOrOptions, pipeables) => typeof bodyOrOptions === "function" ? bodyOrOptions : pipeables.shift().bind(bodyOrOptions.self);
/** @internal */
const fnUntraced$1 = (bodyOrOptions, ...pipeables) => {
	const body = fnBody(bodyOrOptions, pipeables);
	const fn = pipeables.length === 0 ? function() {
		return suspend$3(() => fromIteratorUnsafe(body.apply(this, arguments)));
	} : function(...args) {
		let effect = suspend$3(() => fromIteratorUnsafe(body.apply(this, args)));
		for (let i = 0; i < pipeables.length; i++) effect = pipeables[i](effect, ...args);
		return effect;
	};
	return defineFunctionLength(body.length, fn);
};
const defineFunctionLength = (length, fn) => Object.defineProperty(fn, "length", {
	value: length,
	configurable: true
});
const fnStackCleaner = /*#__PURE__*/ makeStackCleaner(2);
/** @internal */
const fn$1 = function() {
	const nameFirst = typeof arguments[0] === "string";
	const curried = nameFirst || arguments.length === 1 && typeof arguments[0] === "object";
	const name = nameFirst ? arguments[0] : "Effect.fn";
	const options = nameFirst ? arguments[1] : curried ? arguments[0] : void 0;
	const prevLimit = getStackTraceLimit();
	let defError;
	if (prevLimit !== 0) {
		setStackTraceLimit(2);
		defError = new globalThis.Error();
		setStackTraceLimit(prevLimit);
	}
	if (curried) return (body, ...pipeables) => makeFn(name, body, defError, pipeables, nameFirst, options);
	return makeFn(name, arguments[0], defError, Array.prototype.slice.call(arguments, 1), nameFirst, options);
};
const makeFn = (name, bodyOrOptions, defError, pipeables, addSpan, options) => {
	const body = fnBody(bodyOrOptions, pipeables);
	const definitionName = `${name} (definition)`;
	const definitionStack = defError ? fnStackCleaner(() => defError.stack) : constUndefined;
	const definitionFrame = (prev) => ({
		name: definitionName,
		stack: definitionStack,
		parent: prev
	});
	const makeCallFrame = (callError) => (prev) => ({
		name,
		stack: callError ? fnStackCleaner(() => callError.stack) : constUndefined,
		parent: definitionFrame(prev)
	});
	const captureCallSite = options?.captureStackTrace !== false;
	return defineFunctionLength(body.length, function(...args) {
		let result = suspend$3(() => {
			const iter = body.apply(this, args);
			return isEffect$1(iter) ? iter : fromIteratorUnsafe(iter);
		});
		for (let i = 0; i < pipeables.length; i++) result = pipeables[i](result, ...args);
		if (!isEffect$1(result)) return result;
		let frame = definitionFrame;
		if (captureCallSite) {
			const prevLimit = getStackTraceLimit();
			let callError;
			if (prevLimit !== 0) {
				setStackTraceLimit(2);
				callError = new globalThis.Error();
				setStackTraceLimit(prevLimit);
			}
			frame = makeCallFrame(callError);
		}
		return addSpan ? withSpanAndFrame(result, name, options, frame) : updateService(result, CurrentStackFrame, frame);
	});
};
/** @internal */
const fnUntracedEager$1 = (bodyOrOptions, ...pipeables) => {
	const body = fnBody(bodyOrOptions, pipeables);
	return defineFunctionLength(body.length, pipeables.length === 0 ? function() {
		return fromIteratorEagerUnsafe(() => body.apply(this, arguments));
	} : function(...args) {
		let effect = fromIteratorEagerUnsafe(() => body.apply(this, args));
		for (const pipeable of pipeables) effect = pipeable(effect, ...args);
		return effect;
	});
};
const fromIteratorEagerUnsafe = (evaluate) => {
	try {
		const iterator = evaluate();
		let value = void 0;
		while (true) {
			const state = iterator.next(value);
			if (state.done) return succeed$4(state.value);
			const primitive = state.value;
			if (primitive && primitive._tag === "Success") {
				value = primitive.value;
				continue;
			} else if (primitive && primitive._tag === "Failure") return state.value;
			else {
				let isFirstExecution = true;
				return suspend$3(() => {
					if (isFirstExecution) {
						isFirstExecution = false;
						return flatMap$2(state.value, (value) => fromIteratorUnsafe(iterator, value));
					} else return suspend$3(() => fromIteratorUnsafe(evaluate()));
				});
			}
		}
	} catch (error) {
		return die$4(error);
	}
};
const fromIteratorUnsafe = /*#__PURE__*/ function() {
	const Proto = /*#__PURE__*/ makePrimitiveProto({
		op: "Iterator",
		[contA](value, fiber) {
			const iter = this.iterator;
			while (true) {
				const state = iter.next(value);
				if (state.done) return fiber.succeedWith(state.value);
				if (!effectIsExit(state.value)) {
					fiber._stack.push(this);
					return state.value;
				} else if (state.value._tag === "Failure") return state.value;
				value = state.value.value;
			}
		},
		[evaluate$1](fiber) {
			return this[contA](this.initial, fiber);
		}
	});
	const IteratorImpl = function(iterator, initial) {
		this.iterator = iterator;
		this.initial = initial;
	};
	IteratorImpl.prototype = Proto;
	return function(iterator, initial) {
		return new IteratorImpl(iterator, initial);
	};
}();
/** @internal */
const as$1 = /*#__PURE__*/ dual(2, (self, value) => new ContImpl(self, returnPayload, succeed$4(value)));
const evaluateCont = function(fiber) {
	fiber._stack.push(this);
	return this[args];
};
const OnSuccessProto = /*#__PURE__*/ makePrimitiveProto({
	op: "OnSuccess",
	[evaluate$1]: evaluateCont
});
const ContImpl = function(self, cont, payload) {
	this[args] = self;
	this[contA] = cont;
	this.payload = payload;
};
ContImpl.prototype = OnSuccessProto;
const returnPayload = function() {
	return this.payload;
};
const succeedPayload = function(_value, fiber) {
	return fiber.succeedWith(this.payload);
};
const continuationMarksStack = /*#__PURE__*/ (() => {
	const limit = /*#__PURE__*/ getStackTraceLimit();
	if (limit === 0) return false;
	const marker = "~effect/Effect/stackProbe";
	const probe = { [marker]: function stackProbe() {
		return /* @__PURE__ */ new Error();
	} };
	setStackTraceLimit(1);
	const error = /*#__PURE__*/ probe[marker]();
	setStackTraceLimit(limit);
	return error.stack?.includes("[as " + marker + "]") === true;
})();
const mapCont = function(value, fiber) {
	const f = this.payload;
	return fiber.succeedWith(continuationMarksStack ? f(value) : internalCall(() => f(value)));
};
const andThenCont = function(value) {
	return (0, this.payload)(value);
};
const tapCont = function(value) {
	const f = this.payload;
	return new ContImpl(f(value), succeedPayload, value);
};
const tapEffectCont = function(value) {
	return new ContImpl(this.payload, succeedPayload, value);
};
/** @internal */
const asSome = (self) => map$5(self, some);
/** @internal */
const andThen$1 = /*#__PURE__*/ dual(2, (self, f) => new ContImpl(self, isEffect$1(f) ? returnPayload : andThenCont, f));
/** @internal */
const tap$1 = /*#__PURE__*/ dual(2, (self, f) => new ContImpl(self, isEffect$1(f) ? tapEffectCont : tapCont, f));
/** @internal */
const asVoid$1 = (self) => new ContImpl(self, returnPayload, exitVoid);
/** @internal */
const raceAllFirst = (all, options) => withFiber$1((parent) => {
	const fibers = /* @__PURE__ */ new Set();
	onExitUnsafe(parent, () => fibers.size === 0 ? void 0 : fiberInterruptAll(fibers));
	return callbackNoSignal((resume) => {
		let done = false;
		let i = 0;
		for (const effect of all) {
			if (done) break;
			const index = i++;
			const fiber = new FiberImpl(parent.context);
			fibers.add(fiber);
			fiber.addObserver((exit) => {
				fibers.delete(fiber);
				const isWinner = !done;
				done = true;
				resume(exit);
				if (isWinner) {
					interruptRaceLosers(fibers, parent);
					options?.onWinner?.({
						fiber,
						index,
						parentFiber: parent
					});
				}
			});
			if (done) fiber.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
			else fiber.evaluate(effect);
			if (done) break;
		}
	}, fibers);
});
const interruptRaceLosers = (fibers, parent) => {
	const annotations = fiberStackAnnotations(parent);
	for (const fiber of fibers) fiber.interruptUnsafe(parent.id, annotations);
};
/** @internal */
const raceFirst$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[1]), (self, that, options) => raceAllFirst([self, that], options));
/** @internal */
const flatMap$2 = /*#__PURE__*/ dual(2, (self, f) => new ContImpl(self, andThenCont, f));
/** @internal */
const effectIsExit = (effect) => effect[ExitTypeId] !== void 0;
/** @internal */
const flatMapEager$1 = /*#__PURE__*/ dual(2, (self, f) => {
	if (effectIsExit(self)) return self._tag === "Success" ? f(self.value) : self;
	return flatMap$2(self, f);
});
/** @internal */
const map$5 = /*#__PURE__*/ dual(2, (self, f) => new ContImpl(self, mapCont, f));
/** @internal */
const mapEager$1 = /*#__PURE__*/ dual(2, (self, f) => effectIsExit(self) ? exitMap(self, f) : map$5(self, f));
/** @internal */
const mapErrorEager$1 = /*#__PURE__*/ dual(2, (self, f) => effectIsExit(self) ? exitMapError(self, f) : mapError$3(self, f));
/** @internal */
const mapBothEager$1 = /*#__PURE__*/ dual(2, (self, options) => effectIsExit(self) ? exitMapBoth(self, options) : mapBoth(self, options));
/** @internal */
const catchEager$1 = /*#__PURE__*/ dual(2, (self, f) => {
	if (effectIsExit(self)) {
		if (self._tag === "Success") return self;
		const error = findRecoverableError(self.cause);
		if (isFailure$1(error)) return exitFailCause(error.failure);
		return f(error.success);
	}
	return catch_$1(self, f);
});
/** @internal */
const exitInterrupt$1 = (fiberId) => exitFailCause(causeInterrupt(fiberId));
/** @internal */
const exitIsSuccess = (self) => self._tag === "Success";
/** @internal */
const exitIsFailure = (self) => self._tag === "Failure";
/** @internal */
const exitFilterCause = (self) => self._tag === "Failure" ? succeed$5(self.cause) : fail$8(self);
/** @internal */
const exitHasInterrupts = (self) => self._tag === "Failure" && hasInterrupts(self.cause);
/** @internal */
const exitVoid = /*#__PURE__*/ exitSucceed(void 0);
/** @internal */
const exitMap = /*#__PURE__*/ dual(2, (self, f) => self._tag === "Success" ? exitSucceed(f(self.value)) : self);
/** @internal */
const exitMapError = /*#__PURE__*/ dual(2, (self, f) => {
	if (self._tag === "Success") return self;
	return exitFailCause(causeMap(self.cause, f));
});
/** @internal */
const exitMapBoth = /*#__PURE__*/ dual(2, (self, options) => {
	if (self._tag === "Success") return exitSucceed(options.onSuccess(self.value));
	return exitFailCause(causeMap(self.cause, options.onFailure));
});
/** @internal */
const exitZipRight = /*#__PURE__*/ dual(2, (self, that) => exitIsSuccess(self) ? that : self);
/** @internal */
const exitAsVoidAll = (exits) => {
	const failures = [];
	for (const exit of exits) if (exit._tag === "Failure") failures.push(...exit.cause.reasons);
	return failures.length === 0 ? exitVoid : exitFailCause(causeFromReasons(failures));
};
/** @internal */
const serviceOption$1 = (service) => withFiber$1((fiber) => succeed$4(getOption(fiber.context, service)));
/** @internal */
const updateContext$1 = /*#__PURE__*/ dual(2, (self, f) => withFiber$1((fiber) => {
	const prevContext = fiber.context;
	const nextContext = f(prevContext);
	if (prevContext === nextContext) return self;
	fiber.setContext(nextContext);
	onExitUnsafe(fiber, () => {
		fiber.setContext(prevContext);
	});
	return self;
}));
/** @internal */
const updateService = /*#__PURE__*/ dual(3, (self, service, f) => updateContext$1(self, (s) => {
	const prev = getUnsafe(s, service);
	const next = f(prev);
	if (prev === next) return s;
	return add(s, service, next);
}));
/** @internal */
const contextWith = (f) => withFiber$1((fiber) => f(fiber.context));
/** @internal */
const provideContext$1 = /*#__PURE__*/ dual(2, (self, context) => {
	if (effectIsExit(self)) return self;
	return updateContext$1(self, merge$2(context));
});
/** @internal */
const provideService = function(first, second, third) {
	switch (arguments.length) {
		case 1: return dual(2, (self, implementation) => provideServiceImpl(self, first, implementation));
		case 2: return (self) => provideServiceImpl(self, first, second);
	}
	return provideServiceImpl(first, second, third);
};
const provideServiceImpl = (self, service, implementation) => updateContext$1(self, add(service, implementation));
/** @internal */
const zipWith$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[1]), (self, that, f, options) => options?.concurrent ? map$5(all$2([self, that], { concurrency: 2 }), ([a, a2]) => f(a, a2)) : flatMap$2(self, (a) => map$5(that, (a2) => f(a, a2))));
/** @internal */
const forever$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, options) => whileLoop$1({
	while: constTrue,
	body: constant(options?.disableYield ? self : flatMap$2(self, (_) => yieldNow$1)),
	step: constVoid
}));
/** @internal */
const catchCause$1 = /*#__PURE__*/ dual(2, (self, f) => catchCauseUnary(self, f.length !== 1 ? (cause) => f(cause) : f));
const catchCauseUnary = (self, f) => new OnFailureImpl(self, f);
const OnFailureProto = /*#__PURE__*/ makePrimitiveProto({
	op: "OnFailure",
	[evaluate$1]: evaluateCont
});
const OnFailureImpl = function(self, f) {
	this[args] = self;
	this[contE] = f;
};
OnFailureImpl.prototype = OnFailureProto;
/** @internal */
const catchCauseFilter = /*#__PURE__*/ dual(3, (self, filter, f) => catchCauseUnary(self, (cause) => {
	const eb = filter(cause);
	return isFailure$1(eb) ? failCause$5(eb.failure) : f(eb.success, cause);
}));
/** @internal */
const catch_$1 = /*#__PURE__*/ dual(2, (self, f) => catchCauseFilter(self, findRecoverableError, (e) => f(e)));
/** @internal */
const tapCause$1 = /*#__PURE__*/ dual(2, (self, f) => catchCauseUnary(self, (cause) => andThen$1(f(cause), failCause$5(cause))));
/** @internal */
const tapCauseFilter = /*#__PURE__*/ dual(3, (self, filter, f) => catchCauseUnary(self, (cause) => {
	const result = filter(cause);
	if (isFailure$1(result)) return failCause$5(cause);
	return andThen$1(f(result.success, cause), failCause$5(cause));
}));
/** @internal */
const tapError$3 = /*#__PURE__*/ dual(2, (self, f) => tapCauseFilter(self, findError, (e) => f(e)));
/** @internal */
const catchIf$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, predicate, f, orElse) => catchCauseUnary(self, (cause) => {
	const error = findRecoverableError(cause);
	if (isFailure$1(error)) return failCause$5(error.failure);
	if (!predicate(error.success)) return orElse ? orElse(error.success) : failCause$5(cause);
	return f(error.success);
}));
/** @internal */
const catchTag$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, k, f, orElse) => {
	const pred = Array.isArray(k) ? (e) => hasProperty$1(e, "_tag") && k.includes(e._tag) : isTagged(k);
	return catchIf$1(self, pred, f, orElse);
});
/** @internal */
const catchReason$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, errorTag, reasonTag, f, orElse) => catchIf$1(self, (e) => isTagged(e, errorTag) && hasProperty$1(e, "reason") && (orElse !== void 0 || isTagged(e.reason, reasonTag)), (e) => {
	const reason = e.reason;
	if (isTagged(reason, reasonTag)) return f(reason, e);
	return orElse ? orElse(reason, e) : fail$7(e);
}));
/** @internal */
const mapError$3 = /*#__PURE__*/ dual(2, (self, f) => catchCauseUnary(self, (cause) => failCause$5(causeMap(cause, f))));
/** @internal */
const mapBoth = /*#__PURE__*/ dual(2, (self, options) => matchCauseEffect$1(self, {
	onFailure: (cause) => failCause$5(causeMap(cause, options.onFailure)),
	onSuccess: (a) => sync$1(() => options.onSuccess(a))
}));
/** @internal */
const orDie$1 = (self) => catch_$1(self, die$4);
/** @internal */
const ignoreCauseLogger = (log) => log === "Unhandled" ? (...message) => withFiber$1((fiber) => {
	const level = fiber.getRef(UnhandledLogLevel);
	return level === void 0 ? void_$2 : logWithLevel(level)(...message);
}) : logWithLevel(log === true ? void 0 : log);
/** @internal */
const ignore$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, options) => {
	if (!options?.log) return matchEffect$2(self, {
		onFailure: (_) => void_$2,
		onSuccess: (_) => void_$2
	});
	const logEffect = ignoreCauseLogger(options.log);
	return matchCauseEffect$1(self, {
		onFailure(cause) {
			const error = findRecoverableError(cause);
			return isFailure$1(error) ? failCause$5(error.failure) : options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause);
		},
		onSuccess: (_) => void_$2
	});
});
/** @internal */
const ignoreCause$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, options) => {
	if (!options?.log) return matchCauseEffect$1(self, {
		onFailure: (_) => void_$2,
		onSuccess: (_) => void_$2
	});
	const logEffect = ignoreCauseLogger(options.log);
	return matchCauseEffect$1(self, {
		onFailure: (cause) => options.message === void 0 ? logEffect(cause) : logEffect(options.message, cause),
		onSuccess: (_) => void_$2
	});
});
/** @internal */
const result = (self) => matchEager(self, {
	onFailure: fail$8,
	onSuccess: succeed$5
});
/** @internal */
const matchCauseEffect$1 = /*#__PURE__*/ dual(2, (self, options) => new OnSuccessAndFailureImpl(self, options.onSuccess.length !== 1 ? (a) => options.onSuccess(a) : options.onSuccess, options.onFailure.length !== 1 ? (cause) => options.onFailure(cause) : options.onFailure));
const OnSuccessAndFailureProto = /*#__PURE__*/ makePrimitiveProto({
	op: "OnSuccessAndFailure",
	[evaluate$1]: evaluateCont
});
const OnSuccessAndFailureImpl = function(self, onSuccess, onFailure) {
	this[args] = self;
	this[contA] = onSuccess;
	this[contE] = onFailure;
};
OnSuccessAndFailureImpl.prototype = OnSuccessAndFailureProto;
const matchSuccess = function(value, fiber) {
	const handlers = this.payload;
	return fiber.succeedWith(continuationMarksStack ? handlers.onSuccess(value) : internalCall(() => handlers.onSuccess(value)));
};
const makeMatch = (op, onFailure) => {
	const Proto = makePrimitiveProto({
		op,
		[evaluate$1]: evaluateCont,
		[contA]: matchSuccess,
		[contE]: onFailure
	});
	const MatchImpl = function(self, handlers) {
		this[args] = self;
		this.payload = handlers;
	};
	MatchImpl.prototype = Proto;
	return MatchImpl;
};
const MatchImpl = /*#__PURE__*/ makeMatch("Match", function(cause, fiber) {
	const error = findRecoverableError(cause);
	if (isFailure$1(error)) return failCause$5(error.failure);
	const handlers = this.payload;
	return fiber.succeedWith(continuationMarksStack ? handlers.onFailure(error.success) : internalCall(() => handlers.onFailure(error.success)));
});
/** @internal */
const matchEffect$2 = /*#__PURE__*/ dual(2, (self, options) => matchCauseEffect$1(self, {
	onFailure: (cause) => {
		const error = findRecoverableError(cause);
		return isFailure$1(error) ? failCause$5(error.failure) : options.onFailure(error.success);
	},
	onSuccess: options.onSuccess
}));
/** @internal */
const match$3 = /*#__PURE__*/ dual(2, (self, options) => new MatchImpl(self, options));
/** @internal */
const matchEager = /*#__PURE__*/ dual(2, (self, options) => {
	if (effectIsExit(self)) {
		if (self._tag === "Success") return exitSucceed(options.onSuccess(self.value));
		const error = findRecoverableError(self.cause);
		if (isFailure$1(error)) return exitFailCause(error.failure);
		return exitSucceed(options.onFailure(error.success));
	}
	return match$3(self, options);
});
/** @internal */
const exit$1 = (self) => effectIsExit(self) ? exitSucceed(self) : exitPrimitive(self);
const exitPrimitive = /*#__PURE__*/ makePrimitive({
	op: "Exit",
	[evaluate$1](fiber) {
		fiber._stack.push(this);
		return this[args];
	},
	[contA](value, fiber, exit) {
		return fiber.succeedWith(exit ?? exitSucceed(value));
	},
	[contE](cause, fiber, exit) {
		return fiber.succeedWith(exit ?? exitFailCause(cause));
	}
});
/** @internal */
const ScopeTypeId = "~effect/Scope";
/** @internal */
const ScopeCloseableTypeId = "~effect/Scope/Closeable";
/** @internal */
const scopeTag = /*#__PURE__*/ Service("effect/Scope");
/** @internal */
const scopeClose = (self, exit_) => withFiber$1((fiber) => {
	fiberEnterUninterruptibleUnsafe(fiber);
	return scopeCloseUnsafe(self, exit_) ?? void_$2;
});
/** @internal */
const scopeCloseUnsafe = (self, exit_) => {
	const state = self.state;
	if (state._tag === "Closed") return;
	self.state = {
		_tag: "Closed",
		exit: exit_
	};
	if (self.parent !== void 0) scopeRemoveFinalizerUnsafe(self.parent, self);
	if (state._tag === "Empty") return;
	if (state.finalizer !== void 0) return runFinalizer(state.finalizer, exit_);
	const finalizers = state.finalizers;
	if (finalizers.size === 1) return runFinalizer(finalizers.values().next().value, exit_);
	return scopeCloseFinalizers(self, finalizers, exit_);
};
const runFinalizer = (finalizer, exit_) => {
	try {
		return finalizer(exit_);
	} catch (defect) {
		return exitDie(defect);
	}
};
const combineFinalizerCause = (exit_, finalizer) => exitIsSuccess(exit_) ? finalizer : catchCauseUnary(finalizer, (cause) => failCause$5(causeElectDefects(causeCombine(exit_.cause, cause))));
const scopeCloseFinalizers = /*#__PURE__*/ fnUntraced$1(function* (self, finalizers, exit_) {
	let exits = [];
	const fibers = [];
	const arr = Array.from(finalizers);
	const parent = getCurrentFiber();
	for (let i = arr.length - 1; i >= 0; i--) {
		const [key, finalizer] = arr[i];
		if (self.strategy === "sequential") exits.push(yield* exit$1(runFinalizer(finalizer, exit_)));
		else if (key !== parent) fibers.push(forkUnsafe$1(parent, runFinalizer(finalizer, exit_), true, true, "inherit"));
	}
	if (fibers.length > 0) exits = yield* fiberAwaitAll(fibers);
	return yield* exitAsVoidAll(exits);
});
/** @internal */
const scopeForkUnsafe = (scope, finalizerStrategy) => {
	const child = makeScope(finalizerStrategy, scope);
	if (scope.state._tag === "Closed") {
		child.state = scope.state;
		return child;
	}
	scopeAddFinalizerUnsafe(scope, child, (exit) => scopeClose(child, exit));
	return child;
};
/** @internal */
const scopeAddFinalizerExit = (scope, finalizer) => {
	return suspend$3(() => {
		if (scope.state._tag === "Closed") return finalizer(scope.state.exit);
		scopeAddFinalizerUnsafe(scope, {}, finalizer);
		return void_$2;
	});
};
/** @internal */
const scopeAddFinalizer = (scope, finalizer) => scopeAddFinalizerExit(scope, constant(finalizer));
/** @internal */
const scopeAddFinalizerUnsafe = (scope, key, finalizer) => {
	if (scope.state._tag === "Empty") scope.state = {
		_tag: "Open",
		finalizerKey: key,
		finalizer,
		finalizers: void 0
	};
	else if (scope.state._tag === "Open") {
		const state = scope.state;
		if (state.finalizer !== void 0) {
			state.finalizers = /* @__PURE__ */ new Map([[state.finalizerKey, state.finalizer]]);
			state.finalizerKey = void 0;
			state.finalizer = void 0;
			state.finalizers.set(key, finalizer);
		} else state.finalizers.set(key, finalizer);
	}
};
/** @internal */
const scopeRemoveFinalizerUnsafe = (scope, key) => {
	if (scope.state._tag !== "Open") return;
	const state = scope.state;
	if (state.finalizerKey === key) scope.state = constScopeEmpty;
	else if (state.finalizers !== void 0) {
		state.finalizers.delete(key);
		if (state.finalizers.size === 0) scope.state = constScopeEmpty;
	}
};
/** @internal */
const scopeMakeUnsafe = (finalizerStrategy) => makeScope(finalizerStrategy, void 0);
const makeScope = (finalizerStrategy = "sequential", parent) => ({
	[ScopeCloseableTypeId]: ScopeCloseableTypeId,
	[ScopeTypeId]: ScopeTypeId,
	strategy: finalizerStrategy,
	parent,
	state: constScopeEmpty
});
const constScopeEmpty = { _tag: "Empty" };
/** @internal */
const scope$1 = scopeTag;
/** @internal */
const provideScope = /*#__PURE__*/ provideService(scopeTag);
/** @internal */
const scoped$1 = (self) => withFiber$1((fiber) => {
	const prev = fiber.context;
	const scope = scopeMakeUnsafe();
	fiber.setContext(add(fiber.context, scopeTag, scope));
	onExitUnsafe(fiber, (exit) => {
		fiber.setContext(prev);
		return scopeCloseUnsafe(scope, exit);
	});
	return self;
});
/** @internal */
const scopedWith$1 = (f) => suspend$3(() => {
	const scope = scopeMakeUnsafe();
	return onExit$1(f(scope), (exit) => suspend$3(() => scopeCloseUnsafe(scope, exit) ?? void_$2));
});
/** @internal */
const acquireRelease$1 = (acquire, release, options) => contextWith((context) => uninterruptibleMask$1((restore) => flatMap$2(scope$1, (scope) => tap$1(options?.interruptible ? restore(acquire) : acquire, (a) => scopeAddFinalizerExit(scope, (exit) => provideContext$1(release(a, exit), context))))));
/** @internal */
const addFinalizer$2 = (finalizer) => flatMap$2(scope$1, (scope) => contextWith((context) => scopeAddFinalizerExit(scope, (exit) => provideContext$1(finalizer(exit), context))));
const OnExitImpl = /*#__PURE__*/ function() {
	const Proto = /*#__PURE__*/ makePrimitiveProto({
		op: "OnExit",
		[evaluate$1](fiber) {
			fiber._stack.push(this);
			return this.effect;
		},
		[contAll](fiber) {
			if (fiber.interruptible && this.interruptible !== true) {
				fiber._stack.push(setInterruptibleTrue);
				fiber.interruptible = false;
			}
		},
		[contA](value, _, exit) {
			exit ??= exitSucceed(value);
			let eff;
			try {
				eff = this.onExit(exit);
			} catch (defect) {
				eff = exitDie(defect);
			}
			return eff ? new ContImpl(eff, returnPayload, exit) : exit;
		},
		[contE](cause, _, exit) {
			exit ??= exitFailCause(cause);
			let eff;
			try {
				eff = this.onExit(exit);
			} catch (defect) {
				eff = exitDie(defect);
			}
			return eff ? new ContImpl(combineFinalizerCause(exit, eff), returnPayload, exit) : exit;
		}
	});
	const OnExitImpl = function(effect, onExit, interruptible) {
		this.effect = effect;
		this.onExit = onExit;
		this.interruptible = interruptible;
	};
	OnExitImpl.prototype = Proto;
	return OnExitImpl;
}();
/** @internal */
const onExitPrimitive$1 = (effect, onExit, interruptible) => new OnExitImpl(effect, onExit, interruptible);
/**
* Pushes an exit finalizer for the current `withFiber` evaluation. Only call inside `withFiber`.
* @internal
*/
const onExitUnsafe = (fiber, f) => {
	fiber._stack.push(new OnExitImpl(void 0, f, void 0));
};
/** @internal */
const onExit$1 = /*#__PURE__*/ dual(2, onExitPrimitive$1);
/** @internal */
const ensuring$1 = /*#__PURE__*/ dual(2, (self, finalizer) => onExit$1(self, (_) => finalizer));
/** @internal */
const onExitFilter = /*#__PURE__*/ dual(3, (self, filter, f) => onExit$1(self, (exit) => {
	const b = filter(exit);
	return isFailure$1(b) ? void_$2 : f(b.success, exit);
}));
/** @internal */
const onError$1 = /*#__PURE__*/ dual(2, (self, f) => onExitFilter(self, exitFilterCause, f));
const infiniteTTL = /*#__PURE__*/ constant(1e400);
const makeCachedUnsafe = (self, ttlMillis) => {
	let expiresAt = 0;
	let exit;
	let current;
	const join = (fiber, run) => {
		run.awaiters++;
		onExitUnsafe(fiber, () => {
			if (--run.awaiters > 0 || run.done) return;
			if (current === run) current = void 0;
			return fiberInterrupt(run.fiber);
		});
		return fiberJoin(run.fiber);
	};
	return [withFiber$1((fiber) => {
		if (current !== void 0) return fiber === current.fiber ? fiberJoin(current.fiber) : join(fiber, current);
		if (exit !== void 0 && (expiresAt === 1e400 || fiber.getRef(ClockRef).currentTimeMillisUnsafe() < expiresAt)) return exit;
		exit = void 0;
		const clock = fiber.getRef(ClockRef);
		const run = {
			fiber: new FiberImpl(fiber.context, true, fiber),
			awaiters: 0,
			done: false
		};
		current = run;
		const joined = join(fiber, run);
		run.fiber.evaluate(onExitPrimitive$1(self, (exit_) => {
			run.done = true;
			if (current !== run) return;
			current = void 0;
			if (exitHasInterrupts(exit_)) return;
			const duration = ttlMillis(exit_);
			expiresAt = duration === 1e400 ? 1e400 : clock.currentTimeMillisUnsafe() + duration;
			exit = exit_;
		}));
		return run.fiber._exit ?? joined;
	}), sync$1(() => {
		current = void 0;
		exit = void 0;
	})];
};
/** @internal */
const cached$1 = (self) => sync$1(() => makeCachedUnsafe(self, infiniteTTL)[0]);
/** @internal */
const interrupt$3 = /*#__PURE__*/ withFiber$1((fiber) => failCause$5(causeInterrupt(fiber.id)));
/** @internal */
const uninterruptible$1 = (self) => withFiber$1((fiber) => {
	if (!fiber.interruptible) return self;
	fiber.interruptible = false;
	fiber._stack.push(setInterruptibleTrue);
	return self;
});
const setInterruptible = /*#__PURE__*/ makePrimitive({
	op: "SetInterruptible",
	[contAll](fiber) {
		fiber.interruptible = this[args];
		if (fiber._interruptedCause && fiber.interruptible) return () => failCause$5(fiber._interruptedCause);
	}
});
const setInterruptibleTrue = /*#__PURE__*/ setInterruptible(true);
const setInterruptibleFalse = /*#__PURE__*/ setInterruptible(false);
const setFiberInterruptible = (fiber) => {
	fiber.interruptible = true;
	fiber._stack.push(setInterruptibleFalse);
	if (fiber._interruptedCause) return failCause$5(fiber._interruptedCause);
};
/**
* Makes the current fiber uninterruptible for the returned effect without an
* extra primitive. Call only within `withFiber`.
*
* @internal
*/
const fiberEnterUninterruptibleUnsafe = (fiber) => {
	const impl = fiber;
	if (!impl.interruptible) return;
	impl.interruptible = false;
	impl._stack.push(setInterruptibleTrue);
};
/** @internal */
const interruptible = (self) => withFiber$1((fiber) => {
	if (fiber.interruptible) return self;
	return setFiberInterruptible(fiber) ?? self;
});
/** @internal */
const uninterruptibleMask$1 = (f) => withFiber$1((fiber) => {
	if (!fiber.interruptible) return f(identity);
	fiber.interruptible = false;
	fiber._stack.push(setInterruptibleTrue);
	return f(interruptible);
});
/** @internal */
const all$2 = (arg, options) => {
	if (isIterable(arg)) return forEach$2(arg, options?.mode === "result" ? result : identity, options);
	const fields = arg;
	if (options?.discard) {
		const effects = ownEnumerableKeys(fields).map((key) => fields[key]);
		return forEach$2(effects, options.mode === "result" ? result : identity, options);
	}
	const f = (effect) => options?.mode === "result" ? result(effect) : effect;
	return suspend$3(() => {
		const keys = ownEnumerableKeys(fields);
		return map$5(forEach$2(keys.map((key) => fields[key]), f, { concurrency: options?.concurrency }), (values) => {
			const out = {};
			for (let i = 0; i < keys.length; i++) {
				const key = keys[i];
				if (key in out) Object.defineProperty(out, key, {
					value: values[i],
					writable: true,
					enumerable: true,
					configurable: true
				});
				else out[key] = values[i];
			}
			return out;
		});
	});
};
/** @internal */
const whileLoop$1 = /*#__PURE__*/ makePrimitive({
	op: "While",
	[contA](value, fiber) {
		this[args].step(value);
		if (this["~effect/Effect/args"].while()) {
			fiber._stack.push(this);
			return this[args].body();
		}
		return exitVoid;
	},
	[evaluate$1](fiber) {
		if (this["~effect/Effect/args"].while()) {
			fiber._stack.push(this);
			return this[args].body();
		}
		return exitVoid;
	}
});
/** @internal */
const forEach$2 = /*#__PURE__*/ dual((args) => typeof args[1] === "function", (iterable, f, options) => suspend$3(() => {
	const concurrency = resolveConcurrency(options?.concurrency);
	if (concurrency === 1) return forEachSequential(iterable, f, options);
	const items = fromIterable$1(iterable);
	let length = items.length;
	if (length === 0) return options?.discard ? void_$2 : succeed$4([]);
	const out = options?.discard ? void 0 : new Array(length);
	const eff = forEachConcurrent({
		f,
		out
	}, items, { concurrency });
	return eff ? as$1(eff, out) : succeed$4(out);
}));
const arrayValues = Array.prototype[Symbol.iterator];
const noArgs = [];
const forEachSequential = (iterable, f, options) => {
	const out = options?.discard ? void 0 : [];
	const iterate = iterable[Symbol.iterator];
	let index = 0;
	let loop;
	if (iterate === arrayValues && Array.isArray(iterable)) {
		const items = iterable;
		let length = Math.trunc(items.length);
		if (!(length > 0)) return out ? succeed$4(out) : void_$2;
		loop = whileLoop$1({
			while: () => index < length,
			body: () => f(items[index], index++),
			step: (b) => {
				if (out) out.push(b);
				length = Math.trunc(items.length);
			}
		});
	} else {
		const iterator = Reflect.apply(iterate, iterable, noArgs);
		let state = iterator.next();
		loop = whileLoop$1({
			while: () => !state.done,
			body: () => f(state.value, index++),
			step: (b) => {
				if (out) out.push(b);
				state = iterator.next();
			}
		});
	}
	return out ? as$1(loop, out) : loop;
};
/** @internal */
const resolveConcurrency = (concurrency) => concurrency === "unbounded" ? Number.POSITIVE_INFINITY : Math.max(1, concurrency ?? 1);
/** @internal */
const iterateEager = () => (options) => {
	const onItem = options.onItem;
	const step = options.step;
	const resumeSequential = (state, items, index, end, effect) => flatMap$2(exit$1(effect), (itemExit) => step(state, items[index], itemExit, index) ?? runSequential(state, items, index + 1, end) ?? void_$2);
	const runSequential = (state, items, index = 0, end = items.length) => {
		for (; index < end; index++) {
			const item = items[index];
			const effect = onItem(state, item, index);
			if (!effectIsExit(effect)) return resumeSequential(state, items, index, end, effect);
			const terminal = step(state, item, effect, index);
			if (terminal) return terminal._tag === "Failure" ? terminal : void 0;
		}
	};
	return runSequential;
};
const iterateConcurrentImpl = (options) => {
	const onItem = options.onItem;
	const step = options.step;
	return (state, items, opts) => {
		let index = 0;
		const end = opts.end ?? items.length;
		const concurrency = opts.concurrency;
		let done = false;
		let parentFiber;
		let fibers;
		let resume;
		let terminal;
		let effect;
		const failDefect = (error) => {
			const defect = exitDie(error);
			terminal = defect;
			done = true;
			return fibers && fibers.size > 0 ? flatMap$2(uninterruptible$1(fiberInterruptAll(Array.from(fibers))), () => terminal ?? defect) : defect;
		};
		const go = () => {
			let paused = false;
			for (; !terminal && index < end; index++) {
				const item = items[index];
				const eff = effect ?? onItem(state, item, index);
				if (effectIsExit(eff)) {
					terminal = step(state, item, eff, index);
					if (terminal) break;
				} else if (!parentFiber) {
					fibers = /* @__PURE__ */ new Set();
					return callbackNoSignal((cb) => {
						parentFiber = getCurrentFiber();
						effect = eff;
						resume = cb;
						let result;
						try {
							result = go();
						} catch (error) {
							return cb(failDefect(error));
						}
						if (result) return cb(result);
						return suspend$3(() => {
							terminal ??= exitVoid;
							return flatMap$2(fibers ? fiberInterruptAll(fibers) : void_$2, () => terminal?._tag === "Failure" ? terminal : void_$2);
						});
					}, fibers);
				} else {
					effect = void 0;
					const fiber = forkUnsafe$1(parentFiber, eff, true, true, "inherit");
					if (fiber._exit) {
						terminal = step(state, item, fiber._exit, index);
						if (terminal) break;
						continue;
					}
					fibers.add(fiber);
					const currentIndex = index;
					fiber.addObserver((exit) => {
						fibers.delete(fiber);
						try {
							if (terminal) {
								if (exit._tag === "Failure") {
									const reasons = exit.cause.reasons.filter((reason) => reason._tag !== "Interrupt");
									if (reasons.length > 0) {
										const cause = causeFromReasons(reasons);
										terminal = exitFailCause(terminal._tag === "Failure" ? causeElectDefects(causeCombine(terminal.cause, cause)) : cause);
									}
								}
							} else {
								const result = step(state, item, exit, currentIndex);
								if (result) {
									terminal = result;
									go();
								}
							}
							if (paused) {
								const eff = go();
								if (eff) resume(eff);
							} else if (done && fibers.size === 0) resume(terminal ?? void_$2);
						} catch (error) {
							resume(failDefect(error));
						}
					});
					if (fibers.size < concurrency) continue;
					paused = true;
					index++;
					return;
				}
			}
			done = true;
			if (terminal) {
				if (fibers && fibers.size > 0) {
					const annotations = fiberStackAnnotations(parentFiber);
					fibers.forEach((f) => f.interruptUnsafe(parentFiber.id, annotations));
					return;
				}
				if (resume || terminal._tag === "Failure") return terminal;
			} else if (resume) {
				if (!fibers) return exitVoid;
				else if (fibers.size === 0) resume(void_$2);
			}
		};
		return go();
	};
};
/** @internal */
const iterateConcurrent = () => (options) => iterateConcurrentImpl(options);
const forEachConcurrent = /*#__PURE__*/ iterateConcurrentImpl({
	onItem(state, item, index) {
		return state.f(item, index);
	},
	step(state, _, exit, index) {
		if (exit._tag === "Failure") return exit;
		else if (state.out) state.out[index] = exit.value;
	}
});
/** @internal */
const forkChild$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, options) => withFiberSucceed((fiber) => {
	interruptChildrenPatch();
	return forkUnsafe$1(fiber, self, options?.startImmediately, false, options?.uninterruptible ?? false);
}));
/** @internal */
const forkUnsafe$1 = (parent, effect, immediate = false, daemon = false, uninterruptible = false) => {
	const parentRuntime = parent;
	const interruptible = uninterruptible === "inherit" ? parentRuntime.interruptible : !uninterruptible;
	const child = new FiberImpl(parentRuntime.context, interruptible, parentRuntime);
	if (!daemon) {
		parentRuntime.children().add(child);
		child._parent = parentRuntime;
	}
	if (immediate) child.evaluate(effect);
	else {
		child._asyncContext = captureAsyncContext();
		child.yieldNow(effect, 0, false, parentRuntime.currentDispatcher);
	}
	return child;
};
const fiberScopeFinalizer = (fiber) => () => withFiber$1((current) => current === fiber ? void_$2 : fiberInterrupt(fiber));
/** @internal */
const forkIn$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, scope, options) => withFiber$1((parent) => {
	const fiber = scope.state._tag === "Closed" ? new FiberImpl(parent.context, true, parent) : forkUnsafe$1(parent, self, options?.startImmediately, true, options?.uninterruptible);
	if (!fiber._exit) {
		if (scope.state._tag !== "Closed") {
			scopeAddFinalizerUnsafe(scope, fiber, fiberScopeFinalizer(fiber));
			fiber.addObserver(() => scopeRemoveFinalizerUnsafe(scope, fiber));
		} else fiber.interruptUnsafe(parent.id, fiberStackAnnotations(parent));
	}
	return succeed$4(fiber);
}));
/** @internal */
const forkScoped$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, options) => flatMap$2(scope$1, (scope) => forkIn$1(self, scope, options)));
const runFiber = (context, effect, options) => {
	const fiber = new FiberImpl(context, options?.uninterruptible !== true);
	fiber.evaluate(effect);
	if (!fiber._exit) {
		const signal = options?.signal;
		if (signal) {
			if (signal.aborted) fiber.interruptUnsafe();
			else {
				const abort = () => fiber.interruptUnsafe();
				signal.addEventListener("abort", abort, { once: true });
				fiber.addObserver(() => signal.removeEventListener("abort", abort));
			}
		}
		options?.onFiberStart?.(fiber);
	}
	return fiber;
};
/** @internal */
const runForkWith$1 = (context) => (effect, options) => runFiber(options?.scheduler ? addUnsafe(context, SchedulerKey, options.scheduler) : context, effect, options);
/** @internal */
const fiberRunIn = /*#__PURE__*/ dual(2, (self, scope) => {
	if (self._exit) return self;
	else if (scope.state._tag === "Closed") {
		self.interruptUnsafe(self.id);
		return self;
	}
	scopeRemoveFinalizerUnsafe(scope, self);
	scopeAddFinalizerUnsafe(scope, self, fiberScopeFinalizer(self));
	self.addObserver(() => scopeRemoveFinalizerUnsafe(scope, self));
	return self;
});
/** @internal */
const runFork$1 = (effect, options) => runFiber(options?.scheduler ? makeUnsafe$7(/* @__PURE__ */ new Map([[SchedulerKey, options.scheduler]])) : empty$5(), effect, options);
/** @internal */
const runSyncExitWith = (context) => {
	const runFork = runForkWith$1(context);
	return (effect) => {
		if (effectIsExit(effect)) return effect;
		const scheduler = new MixedScheduler("sync");
		const fiber = runFork(effect, { scheduler });
		fiber._dispatcher?.flush();
		return fiber._exit ?? exitDie(new AsyncFiberError(fiber));
	};
};
/** @internal */
const runSyncExit$1 = /*#__PURE__*/ runSyncExitWith(/*#__PURE__*/ empty$5());
const succeedTrue = /*#__PURE__*/ succeed$4(true);
const succeedFalse = /*#__PURE__*/ succeed$4(false);
const LatchTypeId = "~effect/Latch";
var Latch = class {
	[LatchTypeId] = LatchTypeId;
	waiters = [];
	scheduled = void 0;
	_isOpen;
	constructor(isOpen) {
		this._isOpen = isOpen;
	}
	scheduleUnsafe(fiber) {
		if (this.waiters.length === 0) return succeedTrue;
		if (this.scheduled === void 0) {
			this.scheduled = this.waiters;
			fiber.currentDispatcher.scheduleTask(this.flushScheduled, 0);
		} else for (let i = 0; i < this.waiters.length; i++) this.scheduled.push(this.waiters[i]);
		this.waiters = [];
		return succeedTrue;
	}
	flushScheduled = () => {
		if (this.scheduled === void 0) return;
		const waiters = this.scheduled;
		this.scheduled = void 0;
		for (let i = 0; i < waiters.length; i++) waiters[i](exitVoid);
	};
	flushWaiters() {
		const waiters = this.waiters;
		this.waiters = [];
		this.flushScheduled();
		for (let i = 0; i < waiters.length; i++) waiters[i](exitVoid);
	}
	open = /*#__PURE__*/ withFiber$1((fiber) => {
		if (this._isOpen) return succeedFalse;
		this._isOpen = true;
		return this.scheduleUnsafe(fiber);
	});
	release = /*#__PURE__*/ withFiber$1((fiber) => this._isOpen ? succeedFalse : this.scheduleUnsafe(fiber));
	openUnsafe() {
		if (this._isOpen) return false;
		this._isOpen = true;
		this.flushWaiters();
		return true;
	}
	await = /*#__PURE__*/ callbackNoSignal((resume) => {
		if (this._isOpen) return resume(void_$2);
		this.waiters.push(resume);
		return sync$1(() => {
			let index = this.waiters.indexOf(resume);
			if (index !== -1) this.waiters.splice(index, 1);
			else if (this.scheduled !== void 0) {
				index = this.scheduled.indexOf(resume);
				if (index !== -1) this.scheduled.splice(index, 1);
			}
		});
	}, this);
	closeUnsafe() {
		if (!this._isOpen) return false;
		this._isOpen = false;
		return true;
	}
	close = /*#__PURE__*/ sync$1(() => this.closeUnsafe());
	whenOpen = (self) => flatMap$2(this.await, () => self);
	isOpen() {
		return this._isOpen;
	}
};
/** @internal */
const makeLatchUnsafe = (open) => new Latch(open ?? false);
/** @internal */
const makeLatch = (open) => sync$1(() => makeLatchUnsafe(open));
const bigint0$2 = /*#__PURE__*/ BigInt(0);
const NoopSpanProto = {
	_tag: "Span",
	spanId: "noop",
	traceId: "noop",
	sampled: false,
	status: {
		_tag: "Ended",
		startTime: bigint0$2,
		endTime: bigint0$2,
		exit: exitVoid
	},
	attributes: /*#__PURE__*/ new Map(),
	links: [],
	kind: "internal",
	attribute() {},
	event() {},
	end() {},
	addLinks() {}
};
/** @internal */
const noopSpan = (options) => Object.assign(Object.create(NoopSpanProto), options);
/** @internal */
const filterDisablePropagation = (span) => {
	if (!span) return none$1();
	return get$2(span.annotations, DisablePropagation) ? span._tag === "Span" ? filterDisablePropagation(getOrUndefined$1(span.parent)) : none$1() : some(span);
};
/** @internal */
const makeSpanUnsafe = (fiber, name, options) => {
	const disablePropagation = !fiber.cache.tracerEnabled || options?.annotations && get$2(options.annotations, DisablePropagation);
	const parent = options?.parent !== void 0 ? some(options.parent) : options?.root ? none$1() : filterDisablePropagation(fiber.cache.span);
	let span;
	if (disablePropagation) span = noopSpan({
		name,
		parent,
		annotations: add(options?.annotations ?? empty$5(), DisablePropagation, true)
	});
	else {
		const tracer = fiber.cache.tracer ?? nativeTracer;
		const clock = fiber.getRef(ClockRef);
		const timingEnabled = fiber.getRef(TracerTimingEnabled);
		const annotationsFromEnv = fiber.getRef(TracerSpanAnnotations);
		const linksFromEnv = fiber.getRef(TracerSpanLinks);
		const level = options?.level ?? fiber.getRef(CurrentTraceLevel);
		const links = options?.links !== void 0 ? [...linksFromEnv, ...options.links] : linksFromEnv.length === 0 ? [] : linksFromEnv.slice();
		span = tracer.span({
			name,
			parent,
			annotations: options?.annotations ?? empty$5(),
			links,
			startTime: timingEnabled ? clock.currentTimeNanosUnsafe() : bigint0$2,
			kind: options?.kind ?? "internal",
			root: options?.root ?? false,
			sampled: options?.sampled ?? (isSome(parent) && parent.value.sampled === false ? false : !isLogLevelGreaterThan(fiber.getRef(MinimumTraceLevel), level))
		});
		for (const key in annotationsFromEnv) span.attribute(key, annotationsFromEnv[key]);
		if (options?.attributes !== void 0) for (const key in options.attributes) span.attribute(key, options.attributes[key]);
	}
	return span;
};
/** @internal */
const endSpanUnsafe = (span, exit, clock, timingEnabled) => {
	if (span.status._tag === "Ended") return;
	span.end(timingEnabled ? clock.currentTimeNanosUnsafe() : bigint0$2, exit);
};
/** @internal */
const endSpan = (span, exit, clock, timingEnabled) => sync$1(() => endSpanUnsafe(span, exit, clock, timingEnabled));
const withSpanAndFrame = (self, name, options, frame) => withFiber$1((fiber) => {
	const span = makeSpanUnsafe(fiber, name, options);
	const clock = fiber.getRef(ClockRef);
	const timingEnabled = fiber.getRef(TracerTimingEnabled);
	const context = fiber.context;
	onExitUnsafe(fiber, (exit) => {
		fiber.setContext(context);
		if (fiber.cache.tracerContext) return endSpan(span, exit, clock, timingEnabled);
		endSpanUnsafe(span, exit, clock, timingEnabled);
	});
	fiber.setContext(add(add(context, ParentSpan, span), CurrentStackFrame, frame(fiber.cache.stackFrame, span)));
	return self;
});
/** @internal */
const ClockRef = /*#__PURE__*/ Reference("effect/Clock", { defaultValue: () => new ClockImpl() });
const MAX_TIMER_MILLIS = 2 ** 31 - 1;
var ClockImpl = class {
	currentTimeMillisUnsafe() {
		return Date.now();
	}
	currentTimeMillis = /*#__PURE__*/ sync$1(() => this.currentTimeMillisUnsafe());
	currentTimeNanosUnsafe() {
		return wallTimeNanos();
	}
	currentTimeNanos = /*#__PURE__*/ sync$1(() => this.currentTimeNanosUnsafe());
	monotonicTimeNanosUnsafe() {
		return monotonicNowNanos();
	}
	monotonicTimeNanos = /*#__PURE__*/ sync$1(() => this.monotonicTimeNanosUnsafe());
	sleep(duration) {
		return this.sleepMillis(toMillis(duration));
	}
	sleepMillis(millis) {
		if (millis <= 0) return yieldNow$1;
		else if (!Number.isFinite(millis)) return never$1;
		return callbackNoSignal((resume) => {
			const continuation = millis > MAX_TIMER_MILLIS ? this.sleepMillis(millis - MAX_TIMER_MILLIS) : void_$2;
			const handle = setTimeout(() => resume(continuation), Math.min(millis, MAX_TIMER_MILLIS));
			return sync$1(() => clearTimeout(handle));
		});
	}
};
const nanosPerMilli = /*#__PURE__*/ BigInt(1e6);
/** @internal */
const monotonicNowNanos = /*#__PURE__*/ function() {
	const processHrtime = globalThis.process?.hrtime;
	if (typeof processHrtime?.bigint === "function") return () => processHrtime.bigint();
	if (typeof performance !== "undefined" && typeof performance.now === "function") return () => BigInt(Math.round(performance.now() * 1e6));
	let previous = /*#__PURE__*/ BigInt(0);
	return () => {
		const current = BigInt(Date.now()) * nanosPerMilli;
		if (current > previous) previous = current;
		return previous;
	};
}();
const wallTimeNanos = /*#__PURE__*/ function() {
	const reanchorThresholdNanos = /*#__PURE__*/ BigInt(1e9);
	let origin;
	return () => {
		const monotonic = monotonicNowNanos();
		const wall = BigInt(Date.now()) * nanosPerMilli;
		if (origin === void 0) origin = wall - monotonic;
		else {
			const projected = origin + monotonic;
			if ((wall > projected ? wall - projected : projected - wall) > reanchorThresholdNanos) origin = wall - monotonic;
		}
		return origin + monotonic;
	};
}();
/** @internal */
const clockWith = (f) => withFiber$1((fiber) => f(fiber.getRef(ClockRef)));
/** @internal */
const sleep$1 = (duration) => clockWith((clock) => clock.sleep(fromInputUnsafe$1(duration)));
/** @internal */
const AsyncFiberErrorTypeId = "~effect/Cause/AsyncFiberError";
/** @internal */
var AsyncFiberError = class extends (/*#__PURE__*/ TaggedError$2("AsyncFiberError")) {
	[AsyncFiberErrorTypeId] = AsyncFiberErrorTypeId;
	constructor(fiber) {
		super({
			message: "An asynchronous Effect was executed with Effect.runSync",
			fiber
		});
	}
};
/** @internal */
const UnknownErrorTypeId = "~effect/Cause/UnknownError";
/** @internal */
var UnknownError$1 = class extends (/*#__PURE__*/ TaggedError$2("UnknownError")) {
	[UnknownErrorTypeId] = UnknownErrorTypeId;
	constructor(cause, message) {
		super({
			message,
			cause
		});
	}
};
/** @internal */
const ConsoleRef = /*#__PURE__*/ Reference("effect/Console", { defaultValue: () => globalThis.console });
/** @internal */
const logLevelToOrder = (level) => {
	switch (level) {
		case "All": return Number.MIN_SAFE_INTEGER;
		case "Fatal": return 5e4;
		case "Error": return 4e4;
		case "Warn": return 3e4;
		case "Info": return 2e4;
		case "Debug": return 1e4;
		case "Trace": return 0;
		case "None": return Number.MAX_SAFE_INTEGER;
	}
};
/** @internal */
const isLogLevelGreaterThan = /*#__PURE__*/ isGreaterThan$2(/* @__PURE__ */ mapInput(Number$4, logLevelToOrder));
/** @internal */
const CurrentLoggers = /*#__PURE__*/ Reference("effect/Logger/CurrentLoggers", { defaultValue: () => /* @__PURE__ */ new Set([defaultLogger, tracerLogger]) });
/** @internal */
const LogToStderr = /*#__PURE__*/ Reference("effect/Logger/LogToStderr", { defaultValue: constFalse });
const LoggerProto = {
	["~effect/Logger"]: {
		_Message: identity,
		_Output: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/** @internal */
const loggerMake = (log) => {
	const self = Object.create(LoggerProto);
	self.log = log;
	return self;
};
/**
* Sanitize a given string by replacing spaces, equal signs, and double quotes
* with underscores.
*
* @internal
*/
const formatLabel = (key) => key.replace(/[\s="]/g, "_");
/**
* Formats a log span into a `<label>=<value>ms` string.
*
* @internal
*/
const formatLogSpan = (self, now) => {
	return `${formatLabel(self[0])}=${now - self[1]}ms`;
};
/** @internal */
const logWithLevel = (level) => (...message) => {
	let cause = void 0;
	for (let i = 0, len = message.length; i < len; i++) {
		const msg = message[i];
		if (isCause$1(msg)) {
			if (cause) message.splice(i, 1);
			else message = message.slice(0, i).concat(message.slice(i + 1));
			cause = cause ? causeFromReasons(cause.reasons.concat(msg.reasons)) : msg;
			i--;
		}
	}
	if (cause === void 0) cause = causeEmpty;
	return withFiber$1((fiber) => {
		const logLevel = level ?? fiber.cache.logLevel;
		if (isLogLevelGreaterThan(fiber.cache.minimumLogLevel, logLevel)) return void_$2;
		const clock = fiber.getRef(ClockRef);
		const loggers = fiber.getRef(CurrentLoggers);
		if (loggers.size > 0) {
			const date = new Date(clock.currentTimeMillisUnsafe());
			for (const logger of loggers) logger.log({
				cause,
				fiber,
				date,
				logLevel,
				message
			});
		}
		return void_$2;
	});
};
const colors = {
	bold: "1",
	red: "31",
	green: "32",
	yellow: "33",
	blue: "34",
	cyan: "36",
	white: "37",
	gray: "90",
	black: "30",
	bgBrightRed: "101"
};
colors.gray, colors.blue, colors.green, colors.yellow, colors.red, colors.bgBrightRed, colors.black;
const defaultDateFormat = (date) => `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}.${date.getMilliseconds().toString().padStart(3, "0")}`;
/** @internal */
const defaultLogger = /*#__PURE__*/ loggerMake(({ cause, date, fiber, logLevel, message }) => {
	const message_ = Array.isArray(message) ? message.slice() : [message];
	if (cause.reasons.length > 0) message_.push(causePretty(cause));
	const now = date.getTime();
	const spans = fiber.getRef(CurrentLogSpans);
	let spanString = "";
	for (const span of spans) spanString += ` ${formatLogSpan(span, now)}`;
	const annotations = fiber.getRef(CurrentLogAnnotations);
	if (Object.keys(annotations).length > 0) message_.push(annotations);
	const console = fiber.getRef(ConsoleRef);
	(fiber.getRef(LogToStderr) ? console.error : console.log)(`[${defaultDateFormat(date)}] ${logLevel.toUpperCase()} (#${fiber.id})${spanString}:`, ...message_);
});
/** @internal */
const tracerLogger = /*#__PURE__*/ loggerMake(({ cause, fiber, logLevel, message }) => {
	const clock = fiber.getRef(ClockRef);
	const annotations = fiber.getRef(CurrentLogAnnotations);
	const span = fiber.cache.span;
	if (span === void 0 || span._tag === "ExternalSpan" || span.status._tag === "Ended") return;
	const attributes = {};
	for (const [key, value] of Object.entries(annotations)) assignProperty(attributes, key, value);
	attributes["effect.fiberId"] = fiber.id;
	attributes["effect.logLevel"] = logLevel.toUpperCase();
	if (cause.reasons.length > 0) attributes["effect.cause"] = causePretty(cause);
	span.event(toStringUnknown(Array.isArray(message) && message.length === 1 ? message[0] : message), clock.currentTimeNanosUnsafe(), attributes);
});
/** @internal */
function interruptChildrenPatch() {
	fiberMiddleware.interruptChildren ??= fiberInterruptChildren;
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Exit.js
/**
* Creates a successful Exit containing the given value.
*
* **When to use**
*
* Use when you need an Exit that contains a known success value.
*
* **Details**
*
* Returns a `Success<A>` with the provided value. Does not perform any
* computation.
*
* **Example** (Creating a successful Exit)
*
* ```ts import.meta.vitest
* import { Exit } from "effect"
*
* Exit.succeed(42) // => Exit.succeed(42)
* ```
*
* @see {@link fail} to create a failed Exit
* @see {@link void_ void} for a pre-allocated success with no value
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const succeed$3 = exitSucceed;
/**
* Creates a failed Exit from a Cause.
*
* **When to use**
*
* Use when you already have a `Cause<E>` and want to wrap it in an Exit
* for advanced error handling where you need full control over the Cause
* structure.
*
* **Details**
*
* Returns a `Failure<never, E>`. If you only have an error value, use
* {@link fail} instead.
*
* **Example** (Creating a failed Exit from a Cause)
*
* ```ts import.meta.vitest
* import { Cause, Exit } from "effect"
*
* Exit.failCause(Cause.fail("Something went wrong")) // => Exit.fail("Something went wrong")
* ```
*
* @see {@link fail} to create a Failure from a plain error value
* @see {@link die} to create a Failure from a defect
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const failCause$4 = exitFailCause;
/**
* Creates a failed Exit from a typed error value.
*
* **When to use**
*
* Use when you need to represent an expected typed failure as an `Exit`.
*
* **Details**
*
* The error is wrapped in a `Cause.Fail` internally.
*
* Returns a `Failure<never, E>`.
*
* **Example** (Creating a failed Exit)
*
* ```ts import.meta.vitest
* import { Exit } from "effect"
*
* Exit.fail("Something went wrong") // => Exit.fail("Something went wrong")
* ```
*
* @see {@link succeed} to create a successful Exit
* @see {@link die} to create a Failure from an unexpected defect
* @see {@link failCause} to create a Failure from a full Cause
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fail$6 = exitFail;
/**
* Creates a failed Exit representing fiber interruption.
*
* **When to use**
*
* Use to signal that a fiber was interrupted.
*
* **Details**
*
* Optionally pass a fiber ID to identify which fiber was interrupted. Returns
* a `Failure<never>` with an `Interrupt` cause.
*
* **Example** (Creating an interruption Exit)
*
* ```ts import.meta.vitest
* import { Exit } from "effect"
*
* Exit.interrupt(123) // => Exit.interrupt(123)
* ```
*
* @see {@link hasInterrupts} to check whether an Exit contains interruptions
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const interrupt$2 = exitInterrupt$1;
const void_$1 = exitVoid;
/**
* Checks whether an Exit is a Success.
*
* **When to use**
*
* Use as a type guard to narrow `Exit<A, E>` to `Success<A, E>` and access the
* `value` property.
*
* **Example** (Narrowing to success)
*
* ```ts import.meta.vitest
* import { Exit } from "effect"
*
* const exit = Exit.succeed(42)
*
* if (Exit.isSuccess(exit)) {
*   exit.value // => 42
* }
* ```
*
* @see {@link isFailure} for the opposite check
* @see {@link match} for exhaustive pattern matching
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isSuccess = exitIsSuccess;
/**
* Checks whether an Exit is a Failure.
*
* **When to use**
*
* Use as a type guard to narrow `Exit<A, E>` to `Failure<A, E>` and access the
* `cause` property.
*
* **Example** (Narrowing to failure)
*
* ```ts import.meta.vitest
* import { Cause, Exit } from "effect"
*
* const exit = Exit.fail("error")
*
* if (Exit.isFailure(exit)) {
*   exit.cause // => Cause.fail("error")
* }
* ```
*
* @see {@link isSuccess} for the opposite check
* @see {@link match} for exhaustive pattern matching
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isFailure = exitIsFailure;
/**
* Combines multiple Exit values into a single `Exit<void, E>`.
*
* **When to use**
*
* Use to validate that all exits in a collection succeeded
*
* **Details**
*
* If all exits are successful, this returns a void success. If any exit is a
* failure, this returns a single failure with all error causes combined.
*
* Iterates over the entire collection. Collects all failure causes, not just
* the first.
*
* **Example** (Combining exits)
*
* ```ts import.meta.vitest
* import { Exit } from "effect"
*
* Exit.asVoidAll([Exit.succeed(1), Exit.succeed(2), Exit.succeed(3)]) // => Exit.succeed(undefined)
* Exit.asVoidAll([Exit.succeed(1), Exit.fail("err"), Exit.succeed(3)]) // => Exit.fail("err")
* ```
*
* @see {@link asVoid} to discard the value of a single Exit
*
* @stability stable
* @category combinators
* @since 4.0.0
*/
const asVoidAll = exitAsVoidAll;
const DeferredProto = {
	["~effect/Deferred"]: {
		_A: identity,
		_E: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const DeferredImpl = function() {
	this.resumes = void 0;
	this.effect = void 0;
};
DeferredImpl.prototype = DeferredProto;
/**
* Creates an empty `Deferred` synchronously outside the `Effect` runtime.
*
* **When to use**
*
* Use to allocate a `Deferred` synchronously when direct allocation outside
* `Effect` is required.
*
* **Example** (Creating a Deferred unsafely)
*
* ```ts import.meta.vitest
* import { Deferred } from "effect"
*
* const deferred = Deferred.makeUnsafe<number>()
* Deferred.isDoneUnsafe(deferred) // => false
* ```
*
* @stability stable
* @category unsafe
* @since 4.0.0
*/
const makeUnsafe$6 = () => new DeferredImpl();
const _await = (self) => callbackNoSignal((resume) => {
	if (self.effect) return resume(self.effect);
	self.resumes ??= [];
	self.resumes.push(resume);
	return sync$1(() => {
		const resumes = self.resumes;
		if (resumes === void 0) return;
		const index = resumes.indexOf(resume);
		if (index >= 0) resumes.splice(index, 1);
	});
}, self);
/**
* Completes the `Deferred` with the specified `Exit` value, which will be
* propagated to all fibers waiting on the value of the `Deferred`.
*
* **When to use**
*
* Use to complete a `Deferred` from an already computed `Exit`.
*
* **Details**
*
* The returned effect succeeds with `true` when this call completed the
* `Deferred`, or `false` if it was already completed.
*
* **Example** (Completing a Deferred with an Exit)
*
* ```ts import.meta.vitest
* import { Deferred, Effect, Exit } from "effect"
*
* const program = Effect.gen(function*() {
*   const deferred = yield* Deferred.make<number>()
*   yield* Deferred.done(deferred, Exit.succeed(42))
*   return yield* Effect.exit(Deferred.await(deferred))
* })
*
* await Effect.runPromise(program) // => Exit.succeed(42)
* ```
*
* @see {@link complete} for completing from an effect and memoizing its result
* @see {@link completeWith} for storing an effect directly
* @see {@link succeed} for completing with a success value
* @see {@link failCause} for completing with a failure cause
*
* @stability stable
* @category completion
* @since 2.0.0
*/
const done$1 = /* @__PURE__ */ dual(2, (self, effect) => sync$1(() => doneUnsafe(self, effect)));
/**
* Attempts to complete the `Deferred` with the specified error.
*
* **When to use**
*
* Use to complete a `Deferred` with a typed failure value.
*
* **Details**
*
* Fibers waiting on the `Deferred` fail with that error only if this call
* completes it. The returned effect succeeds with `true` when this call
* completed the `Deferred`, or `false` if it was already completed.
*
* **Example** (Failing a Deferred with an error)
*
* ```ts import.meta.vitest
* import { Deferred, Effect, Exit } from "effect"
*
* const program = Effect.gen(function*() {
*   const deferred = yield* Deferred.make<number, string>()
*   const success = yield* Deferred.fail(deferred, "Operation failed")
*   const exit = yield* Effect.exit(Deferred.await(deferred))
*   return [success, exit]
* })
*
* await Effect.runPromise(program) // => [true, Exit.fail("Operation failed")]
* ```
*
* @stability stable
* @category completion
* @since 2.0.0
*/
const fail$5 = /*#__PURE__*/ dual(2, (self, error) => done$1(self, exitFail(error)));
/**
* Attempts to complete the `Deferred` with the specified `Cause`.
*
* **When to use**
*
* Use to complete a `Deferred` with a full failure cause.
*
* **Details**
*
* Fibers waiting on the `Deferred` observe that cause only if this call
* completes it. The returned effect succeeds with `true` when this call
* completed the `Deferred`, or `false` if it was already completed.
*
* **Example** (Failing a Deferred with a Cause)
*
* ```ts import.meta.vitest
* import { Cause, Deferred, Effect, Exit } from "effect"
*
* const program = Effect.gen(function*() {
*   const deferred = yield* Deferred.make<number, string>()
*   const success = yield* Deferred.failCause(deferred, Cause.fail("Operation failed"))
*   const exit = yield* Effect.exit(Deferred.await(deferred))
*   return [success, exit]
* })
*
* await Effect.runPromise(program) // => [true, Exit.failCause(Cause.fail("Operation failed"))]
* ```
*
* @stability stable
* @category completion
* @since 2.0.0
*/
const failCause$3 = /*#__PURE__*/ dual(2, (self, cause) => done$1(self, exitFailCause(cause)));
/**
* Returns whether this `Deferred` has already been completed synchronously.
*
* **When to use**
*
* Use to check `Deferred` completion synchronously in code that cannot return
* an `Effect`, such as low-level integration code.
*
* @see {@link isDone} for checking completion inside `Effect`
* @see {@link poll} for reading the completed effect when available
*
* @stability stable
* @category predicates
* @since 4.0.0
*/
const isDoneUnsafe = (self) => self.effect !== void 0;
/**
* Attempts to complete the `Deferred` synchronously with the specified
* completion effect.
*
* **When to use**
*
* Use to complete a `Deferred` synchronously in low-level code that already has
* the completion effect.
*
* **Details**
*
* This mutates the `Deferred` directly and should be reserved for low-level
* code; prefer the effectful completion APIs when possible. Returns `true` if
* this call completed the `Deferred`, or `false` if it was already completed.
*
* **Example** (Completing a Deferred unsafely)
*
* ```ts import.meta.vitest
* import { Deferred, Effect } from "effect"
*
* const deferred = Deferred.makeUnsafe<number>()
* Deferred.doneUnsafe(deferred, Effect.succeed(42)) // => true
* ```
*
* @stability stable
* @category unsafe
* @since 4.0.0
*/
const doneUnsafe = (self, effect) => {
	if (self.effect) return false;
	self.effect = effect;
	if (self.resumes) {
		const resumes = self.resumes;
		self.resumes = void 0;
		for (let i = 0; i < resumes.length; i++) resumes[i](effect);
	}
	return true;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Scope.js
/**
* Controls how long resources stay open.
*
* A scope is a lifetime boundary. Code can register cleanup effects on it, and
* closing the scope runs those cleanups with the `Exit` value that ended the
* work. Most application code uses higher-level APIs such as `Effect.scoped`
* and `Layer`, while this module is useful when code needs to create, provide,
* fork, close, or inspect scopes directly.
*
* By default, closing a scope runs finalizers one at a time, most recently
* registered first. A scope with the parallel strategy runs them concurrently.
*
* @stability stable
* @since 2.0.0
*/
/**
* Service tag for the active resource lifetime.
*
* **When to use**
*
* Use to access the active lifetime when registering finalizers or sharing
* resources with the surrounding scope.
*
* **Example** (Accessing the scope service)
*
* ```ts import.meta.vitest
* import { Effect, Scope } from "effect"
*
* const cleanups: Array<string> = []
* const program = Effect.gen(function*() {
*   const scope = yield* Scope.Scope
*   yield* Scope.addFinalizer(scope, Effect.sync(() => cleanups.push("Cleanup")))
* })
*
* Effect.runSync(Effect.scoped(program))
* cleanups // => ["Cleanup"]
* ```
*
* @stability stable
* @category services
* @since 2.0.0
*/
const Scope = scopeTag;
/**
* Creates a new `Scope` synchronously without wrapping it in an `Effect`.
* The finalizer strategy defaults to `"sequential"`.
*
* **When to use**
*
* Use when a scope must be allocated synchronously and the caller will close it
* manually.
*
* **Example** (Creating a scope synchronously)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Scope } from "effect"
*
* const scope = Scope.makeUnsafe("sequential")
* const cleanups: Array<string> = []
* const program = Effect.gen(function*() {
*   yield* Scope.addFinalizer(scope, Effect.sync(() => cleanups.push("Cleanup")))
*   yield* Scope.close(scope, Exit.void)
* })
*
* Effect.runSync(program)
* cleanups // => ["Cleanup"]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeUnsafe$5 = scopeMakeUnsafe;
/**
* Provides a concrete `Scope` to an effect.
*
* **When to use**
*
* Use to run an effect that requires `Scope` with a scope managed by the
* caller.
*
* **Details**
*
* Providing the scope removes the `Scope` requirement from the effect context.
*
* **Example** (Providing a scope)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Scope } from "effect"
*
* const events: Array<string> = []
* const program = Effect.gen(function*() {
*   const scope = yield* Scope.Scope
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("cleanup")))
*   events.push("working")
* })
*
* const withScope = Effect.gen(function*() {
*   const scope = yield* Scope.make()
*   yield* Scope.provide(scope)(program)
*   yield* Scope.close(scope, Exit.void)
* })
*
* Effect.runSync(withScope)
* events // => ["working", "cleanup"]
* ```
*
* @stability stable
* @category combinators
* @since 4.0.0
*/
const provide$2 = provideScope;
/**
* Registers an exit-aware finalizer on a scope.
*
* **When to use**
*
* Use when cleanup needs to know whether the scope closed with success,
* failure, or interruption.
*
* **Details**
*
* If the scope is open, the finalizer runs when the scope closes and receives
* the scope's exit value. If the scope is already closed, the finalizer runs
* immediately with the stored exit value.
*
* **Example** (Adding an exit-aware finalizer)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Scope } from "effect"
*
* const exits: Array<Exit.Exit<unknown, unknown>> = []
* const withResource = Effect.gen(function*() {
*   const scope = yield* Scope.make()
*   yield* Scope.addFinalizerExit(scope, (exit) => Effect.sync(() => exits.push(exit)))
*   yield* Scope.close(scope, Exit.void)
* })
*
* Effect.runSync(withResource)
* exits // => [Exit.void]
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const addFinalizerExit = scopeAddFinalizerExit;
/**
* Registers a finalizer effect on a scope.
*
* **Details**
*
* If the scope is open, the finalizer runs when the scope closes, regardless of
* whether the scope closes successfully or with an error. If the scope is
* already closed, the finalizer runs immediately.
*
* **Example** (Adding finalizers)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Scope } from "effect"
*
* const events: Array<string> = []
* const program = Effect.gen(function*() {
*   const scope = yield* Scope.make()
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("cleanup 1")))
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("cleanup 2")))
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("cleanup 3")))
*   events.push("work")
*   yield* Scope.close(scope, Exit.void)
* })
*
* Effect.runSync(program)
* events // => ["work", "cleanup 3", "cleanup 2", "cleanup 1"]
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const addFinalizer$1 = scopeAddFinalizer;
/**
* Creates a closeable child scope synchronously and registers it with a parent scope.
*
* **When to use**
*
* Use when a child scope must be created synchronously and the caller controls
* both parent and child scope lifetimes.
*
* **Details**
*
* Closing the parent closes the child with the same exit value, and closing the
* child detaches it from the parent. The optional finalizer strategy configures
* the child scope and defaults to `"sequential"` when omitted.
*
* **Example** (Creating a child scope synchronously)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Scope } from "effect"
*
* const cleanups: Array<string> = []
* const program = Effect.gen(function*() {
*   const parentScope = Scope.makeUnsafe("sequential")
*   const childScope = Scope.forkUnsafe(parentScope, "parallel")
*   yield* Scope.addFinalizer(parentScope, Effect.sync(() => cleanups.push("parent")))
*   yield* Scope.addFinalizer(childScope, Effect.sync(() => cleanups.push("child")))
*   yield* Scope.close(childScope, Exit.void)
*   yield* Scope.close(parentScope, Exit.void)
* })
*
* Effect.runSync(program)
* cleanups // => ["child", "parent"]
* ```
*
* @stability stable
* @category combinators
* @since 4.0.0
*/
const forkUnsafe = scopeForkUnsafe;
/**
* Closes a scope and runs its registered finalizers.
*
* **When to use**
*
* Use to close a scope manually with a specific exit value.
*
* **Details**
*
* Each finalizer receives the supplied `Exit`. A sequential scope runs them
* one at a time in reverse registration order; a parallel scope runs them
* concurrently.
*
* By default, finalizers run uninterruptibly, so interrupting the closing fiber
* waits for them to finish. A finalizer can use `Effect.interruptible` to
* allow interruption within part of its cleanup.
*
* **Gotchas**
*
* Closing a scope that is already closed returns immediately, even when the
* finalizers of an earlier close are still running.
*
* **Example** (Running scope finalizers)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Scope } from "effect"
*
* const events: Array<string> = []
* const resourceManagement = Effect.gen(function*() {
*   const scope = yield* Scope.make("sequential")
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("database")))
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("file")))
*   yield* Scope.addFinalizer(scope, Effect.sync(() => events.push("memory")))
*   events.push("work")
*   yield* Scope.close(scope, Exit.succeed("Success!"))
* })
*
* Effect.runSync(resourceManagement)
* events // => ["work", "memory", "file", "database"]
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const close = scopeClose;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Layer.js
const TypeId$32 = "~effect/Layer";
const MemoMapTypeId = "~effect/Layer/MemoMap";
const makeMemoMapEntry = (memoMap, layer) => {
	const entry = {
		observers: 0,
		deferred: makeUnsafe$6(),
		scope: makeUnsafe$5(),
		finalizer: (exit) => suspend$3(() => {
			if (--entry.observers > 0) return void_$2;
			memoMap.map.delete(layer);
			return close(entry.scope, exit);
		})
	};
	return entry;
};
const memoMapObserve = (entry, scope) => {
	if (scope.state._tag === "Closed") return false;
	entry.observers++;
	scopeAddFinalizerUnsafe(scope, {}, entry.finalizer);
	return true;
};
const LayerProto = {
	[TypeId$32]: {
		_ROut: identity,
		_E: identity,
		_RIn: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const fromBuildUnsafe = (build) => {
	const self = Object.create(LayerProto);
	self.build = build;
	return self;
};
/**
* Constructs a `Layer` from a function that uses a `MemoMap` and `Scope` to
* build the layer.
*
* **Details**
*
* The function receives a `MemoMap` for memoization and a `Scope` for resource management.
* A child scope is created, and if the build fails, the child scope is closed.
*
* **Example** (Constructing a layer from a build function)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* const databaseLayer = Layer.fromBuild(() =>
*   Effect.sync(() =>
*     Context.make(Database, {
*       query: (sql: string) => Effect.succeed("result")
*     })
*   )
* )
*
* const program = Database.use((database) => database.query("SELECT 1"))
* Effect.runSync(Effect.provide(program, databaseLayer)) // => "result"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromBuild = (build) => fromBuildUnsafe((memoMap, scope) => {
	const layerScope = forkUnsafe(scope);
	return onExit$1(build(memoMap, layerScope), (exit) => exit._tag === "Failure" ? close(layerScope, exit) : void_$2);
});
/**
* Constructs a `Layer` from a function that uses a `MemoMap` and `Scope` to
* build the layer, with automatic memoization.
*
* **Details**
*
* This is similar to `fromBuild` but provides automatic memoization of the layer construction.
* The layer will be memoized based on the provided `MemoMap`.
*
* **Example** (Memoizing layer construction)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* const databaseLayer = Layer.fromBuildMemo(() =>
*   Effect.sync(() =>
*     Context.make(Database, {
*       query: (sql: string) => Effect.succeed("result")
*     })
*   )
* )
*
* const program = Database.use((database) => database.query("SELECT 1"))
* Effect.runSync(Effect.provide(program, databaseLayer)) // => "result"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromBuildMemo = (build) => {
	const self = fromBuild((memoMap, scope) => memoMap.getOrElseMemoize(self, scope, build));
	return self;
};
var MemoMapImpl = class {
	get [MemoMapTypeId]() {
		return MemoMapTypeId;
	}
	parent;
	fresh;
	constructor(parent, fresh) {
		this.parent = parent;
		this.fresh = fresh;
	}
	map = /*#__PURE__*/ new Map();
	get(layer, scope) {
		const local = this.map.get(layer);
		if (local) {
			memoMapObserve(local, scope);
			return local.deferred.effect ?? _await(local.deferred);
		}
		if (this.fresh?.has(layer)) return void 0;
		return this.parent?.get(layer, scope);
	}
	getOrElseMemoize(layer, scope, build) {
		return suspend$3(() => {
			let deferred;
			return onExitPrimitive$1(suspend$3(() => {
				const existing = this.get(layer, scope);
				if (existing) return existing;
				const entry = makeMemoMapEntry(this, layer);
				if (!memoMapObserve(entry, scope)) return build(this, scope);
				deferred = entry.deferred;
				this.map.set(layer, entry);
				return build(this, entry.scope);
			}), (exit) => {
				if (deferred) doneUnsafe(deferred, exit);
			});
		});
	}
};
/**
* Constructs a `MemoMap` synchronously so it can be used to build additional layers.
*
* **Example** (Creating a memo map unsafely)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* // Create a memo map for manual layer building
* const program = Effect.gen(function*() {
*   const memoMap = Layer.makeMemoMapUnsafe()
*   const scope = yield* Effect.scope
*
*   const dbLayer = Layer.succeed(Database, {
*     query: Effect.fn("Database.query")((sql: string) => Effect.succeed("result"))
*   })
*   const context = yield* Layer.buildWithMemoMap(dbLayer, memoMap, scope)
*
*   return Context.get(context, Database)
* })
*
* const database = Effect.runSync(Effect.scoped(program))
* Effect.runSync(database.query("SELECT 1")) // => "result"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeMemoMapUnsafe = () => new MemoMapImpl();
/**
* Constructs a child `MemoMap` synchronously, allowing it to reuse layers
* already memoized in the parent while isolating any new layer allocations to
* the child map.
*
* **When to use**
*
* Use to synchronously fork a memo map for manual layer building when child
* builds should see parent memoized layers without writing newly built layers
* back to the parent.
*
* **Details**
*
* Layers listed in the `fresh` option (since 4.2.0) are never looked up in the
* parent. Each is built again the first time the child uses it, then memoized
* in the child.
*
* @see {@link forkMemoMap} for allocating the child memo map inside `Effect`
* @see {@link makeMemoMapUnsafe} for creating a root memo map without a parent
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const forkMemoMapUnsafe = (parent, options) => new MemoMapImpl(parent, options?.fresh ? new Set(options.fresh) : void 0);
/**
* Context service for the current `MemoMap` used in layer construction.
*
* **When to use**
*
* Use when building custom layer operations that need to access the current
* memoization map from the fiber context.
*
* **Details**
*
* This service wraps a `MemoMap` as a `Context.Service`, making it available
* for dependency injection during layer construction.
*
* @see {@link MemoMap} the memoization map type wrapped by this service
*
* @stability stable
* @category services
* @since 3.13.0
*/
var CurrentMemoMap = class CurrentMemoMap extends (/*#__PURE__*/ Service()("effect/Layer/CurrentMemoMap")) {
	static forkOrCreate(self, options) {
		const current = getOrUndefined(self, CurrentMemoMap);
		return current ? forkMemoMapUnsafe(current, options) : makeMemoMapUnsafe();
	}
};
/**
* Builds a layer into an `Effect` value, using the specified `MemoMap` to memoize
* the layer construction.
*
* **Example** (Building layers with an explicit memo map)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* class Logger extends Context.Service<Logger, {
*   readonly log: (msg: string) => Effect.Effect<void>
* }>()("Logger") {}
*
* const logs: Array<string> = []
*
* // Build layers with explicit memoization control
* const program = Effect.gen(function*() {
*   const memoMap = yield* Layer.makeMemoMap
*   const scope = yield* Effect.scope
*
*   // Build database layer with memoization
*   const dbLayer = Layer.succeed(Database, {
*     query: Effect.fn("Database.query")((sql: string) => Effect.succeed("result"))
*   })
*   const dbContext = yield* Layer.buildWithMemoMap(dbLayer, memoMap, scope)
*
*   // Build logger layer with same memoization (reuses memo if same layer)
*   const loggerLayer = Layer.succeed(Logger, {
*     log: Effect.fn("Logger.log")((msg: string) => Effect.sync(() => logs.push(msg)))
*   })
*   const loggerContext = yield* Layer.buildWithMemoMap(
*     loggerLayer,
*     memoMap,
*     scope
*   )
*
*   return {
*     database: Context.get(dbContext, Database),
*     logger: Context.get(loggerContext, Logger)
*   }
* })
*
* const services = Effect.runSync(Effect.scoped(program))
* Effect.runSync(services.logger.log("ready"))
* logs // => ["ready"]
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const buildWithMemoMap = /*#__PURE__*/ dual(3, (self, memoMap, scope) => provideService(map$5(suspend$3(() => self.build(memoMap, scope)), add(CurrentMemoMap, memoMap)), CurrentMemoMap, memoMap));
/**
* Builds a layer using an explicit scope.
*
* **When to use**
*
* Use to control the lifetime of layer resources with a scope supplied by the
* caller.
*
* **Details**
*
* Resources created by the layer are released when the supplied scope is
* closed, unless a resource extends its own scope.
*
* **Example** (Building a layer with an explicit scope)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer, Scope } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* const logs: Array<string> = []
*
* // Build a layer with explicit scope control
* const program = Effect.gen(function*() {
*   const scope = yield* Effect.scope
*
*   const dbLayer = Layer.effect(Database, Effect.gen(function*() {
*     logs.push("Initializing database...")
*     yield* Scope.addFinalizer(
*       scope,
*       Effect.sync(() => logs.push("Database closed"))
*     )
*     return { query: Effect.fn("Database.query")((sql: string) => Effect.succeed(`Result: ${sql}`)) }
*   }))
*
*   // Build with specific scope - resources tied to this scope
*   const context = yield* Layer.buildWithScope(dbLayer, scope)
*   const database = Context.get(context, Database)
*
*   return yield* database.query("SELECT * FROM users")
*   // Database will be closed when scope is closed
* })
*
* Effect.runSync(Effect.scoped(program)) // => "Result: SELECT * FROM users"
* logs // => ["Initializing database...", "Database closed"]
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const buildWithScope = /*#__PURE__*/ dual(2, (self, scope) => withFiber$1((fiber) => buildWithMemoMap(self, CurrentMemoMap.forkOrCreate(fiber.context), scope)));
/**
* Constructs a layer that provides a single service from an already available
* value.
*
* **When to use**
*
* Use when you need a `Layer` that provides a service from an already
* constructed implementation without effectful acquisition.
*
* **Example** (Creating a layer from a service implementation)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* const DatabaseLayer = Layer.succeed(Database, {
*   query: Effect.fn("Database.query")((sql: string) => Effect.succeed(`Query result: ${sql}`))
* })
* const program = Database.use((database) => database.query("SELECT 1"))
* Effect.runSync(Effect.provide(program, DatabaseLayer)) // => "Query result: SELECT 1"
* ```
*
* @see {@link sync} for constructing layers from lazy values
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const succeed$2 = function() {
	if (arguments.length === 1) return (resource) => succeedContext(make$33(arguments[0], resource));
	return succeedContext(make$33(arguments[0], arguments[1]));
};
/**
* Constructs a layer that provides all services in an already available
* `Context`.
*
* **When to use**
*
* Use when you need a `Layer` built from an existing `Context`, including when
* you need to provide multiple services at once.
*
* **Details**
*
* This is a more general version of `succeed` that allows you to provide
* multiple services at once through a `Context`.
*
* **Example** (Providing multiple services from a context)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* class Logger extends Context.Service<Logger, {
*   readonly log: (msg: string) => Effect.Effect<void>
* }>()("Logger") {}
*
* const logs: Array<string> = []
* const context = Context.make(Database, {
*   query: Effect.fn("Database.query")((sql: string) => Effect.succeed("result"))
* }).pipe(
*   Context.add(Logger, {
*     log: (msg: string) => Effect.sync(() => logs.push(msg))
*   })
* )
*
* const layer = Layer.succeedContext(context)
* const program = Logger.use((logger) => logger.log("ready"))
* Effect.runSync(Effect.provide(program, layer))
* logs // => ["ready"]
* ```
*
* @see {@link succeed} for providing a single service from a value
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const succeedContext = (context) => fromBuildUnsafe(constant(succeed$4(context)));
/**
* Constructs a layer from an effect that produces a single service.
*
* **When to use**
*
* Use when you need to construct a `Layer`-provided service with an `Effect`,
* dependencies, or scoped resource acquisition.
*
* **Details**
*
* This allows you to create a `Layer` from an `Effect` that produces a service.
* The `Effect` is executed in the scope of the layer, allowing for proper
* resource management.
*
* **Example** (Creating a layer from an effect)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* const layer = Layer.effect(Database,
*   Effect.sync(() => ({
*     query: (sql: string) => Effect.succeed(`Query: ${sql}`)
*   }))
* )
* const program = Database.use((database) => database.query("SELECT 1"))
* Effect.runSync(Effect.provide(program, layer)) // => "Query: SELECT 1"
* ```
*
* @see {@link effectContext} for effectfully providing multiple services
* @see {@link effectDiscard} for running construction work without providing services
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const effect = function() {
	if (arguments.length === 1) return (effect) => effectImpl(arguments[0], effect);
	return effectImpl(arguments[0], arguments[1]);
};
const effectImpl = (service, effect) => effectContext(map$5(effect, (value) => make$33(service, value)));
/**
* Constructs a layer from an effect that produces all services in a `Context`.
*
* **When to use**
*
* Use when you need a `Layer` that effectfully constructs a `Context` with
* multiple services.
*
* **Details**
*
* This allows you to create a `Layer` from an effectful computation that
* returns multiple services. The `Effect` is executed in the scope of the
* layer.
*
* **Example** (Creating a layer from an effectful context)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<
*   Database,
*   { readonly query: (sql: string) => Effect.Effect<string> }
* >()("Database") {}
*
* const layer = Layer.effectContext(
*   Effect.succeed(Context.make(Database, {
*     query: (sql: string) => Effect.succeed(`Query: ${sql}`)
*   }))
* )
* const program = Database.use((database) => database.query("SELECT 1"))
* Effect.runSync(Effect.provide(program, layer)) // => "Query: SELECT 1"
* ```
*
* @see {@link effect} for effectfully providing a single service
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const effectContext = (effect) => fromBuildMemo((_, scope) => provide$2(effect, scope));
const mergeAllEffect = (layers, memoMap, scope) => {
	const parentScope = forkUnsafe(scope, "parallel");
	return forEach$2(layers, (layer) => layer.build(memoMap, forkUnsafe(parentScope, "sequential")), { concurrency: layers.length }).pipe(map$5((context) => mergeAll$2(...context)));
};
/**
* Combines all the provided layers concurrently, creating a new layer with
* merged input, error, and output types.
*
* **When to use**
*
* Use when you need to combine multiple independent layers.
*
* **Details**
*
* All layers are built concurrently, and their outputs are merged into a single layer.
*
* If multiple merged layers depend on the same layer value, that dependency is
* shared by default. Reuse a named layer value when you want services to share
* the same resource, such as one database pool.
*
* **Example** (Merging independent layers)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* class Logger extends Context.Service<Logger, {
*   readonly log: (msg: string) => Effect.Effect<void>
* }>()("Logger") {}
*
* const dbLayer = Layer.succeed(Database, {
*   query: Effect.fn("Database.query")((sql: string) => Effect.succeed("result"))
* })
* const logs: Array<string> = []
* const loggerLayer = Layer.succeed(Logger, {
*   log: Effect.fn("Logger.log")((msg: string) => Effect.sync(() => logs.push(msg)))
* })
*
* const mergedLayer = Layer.mergeAll(dbLayer, loggerLayer)
* const program = Logger.use((logger) => logger.log("ready"))
* Effect.runSync(Effect.provide(program, mergedLayer))
* logs // => ["ready"]
* ```
*
* @see {@link merge} for merging one layer with another layer or array
*
* @stability stable
* @category zipping
* @since 2.0.0
*/
const mergeAll$1 = (...layers) => fromBuildMemo((memoMap, scope) => mergeAllEffect(layers, memoMap, scope));
const provideWith = (self, that, f) => fromBuildMemo((memoMap, scope) => flatMap$2(Array.isArray(that) ? mergeAllEffect(that, memoMap, scope) : that.build(memoMap, scope), (context) => self.build(memoMap, scope).pipe(provideContext$1(context), map$5((merged) => f(merged, context)))));
/**
* Feeds the output services of the dependency layer into the requirements of
* this layer, returning a layer that provides both sets of services.
*
* **When to use**
*
* Use when you need to compose `Layer`s while keeping both the constructed
* service and the dependency used to build it available.
*
* **Details**
*
* Prefer {@link provide} when the dependency should stay private.
*
* **Example** (Providing dependencies while retaining services)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* class Database extends Context.Service<Database, {
*   readonly query: (sql: string) => Effect.Effect<string>
* }>()("Database") {}
*
* class Logger extends Context.Service<Logger, {
*   readonly log: (msg: string) => Effect.Effect<void>
* }>()("Logger") {}
*
* class UserService extends Context.Service<UserService, {
*   readonly getUser: (id: string) => Effect.Effect<{
*     id: string
*     name: string
*   }>
* }>()("UserService") {}
*
* // Create dependency layers
* const databaseLayer = Layer.succeed(Database, {
*   query: Effect.fn("Database.query")((sql: string) => Effect.succeed(`DB: ${sql}`))
* })
*
* const logs: Array<string> = []
* const loggerLayer = Layer.succeed(Logger, {
*   log: Effect.fn("Logger.log")((msg: string) => Effect.sync(() => logs.push(`[LOG] ${msg}`)))
* })
*
* // UserService depends on Database and Logger
* const userServiceLayer = Layer.effect(UserService, Effect.gen(function*() {
*   const database = yield* Database
*   const logger = yield* Logger
*
*   return {
*     getUser: Effect.fn("UserService.getUser")(function*(id: string) {
*         yield* logger.log(`Looking up user ${id}`)
*         const result = yield* database.query(
*           `SELECT * FROM users WHERE id = ${id}`
*         )
*         return { id, name: result }
*       })
*   }
* }))
*
* // Provide dependencies and merge all services together
* const allServicesLayer = userServiceLayer.pipe(
*   Layer.provideMerge(Layer.mergeAll(databaseLayer, loggerLayer))
* )
*
* // Now the resulting layer provides UserService, Database, AND Logger
* const program = Effect.gen(function*() {
*   const userService = yield* UserService
*   const logger = yield* Logger // Still available!
*   const database = yield* Database // Still available!
*
*   const user = yield* userService.getUser("123")
*   yield* logger.log(`Found user: ${user.name}`)
*
*   return user
* }).pipe(
*   Effect.provide(allServicesLayer)
* )
* Effect.runSync(program) // => { id: "123", name: "DB: SELECT * FROM users WHERE id = 123" }
* logs // => ["[LOG] Looking up user 123", "[LOG] Found user: DB: SELECT * FROM users WHERE id = 123"]
* ```
*
* @see {@link provide} for keeping dependency services private
*
* @stability stable
* @category providing services
* @since 2.0.0
*/
const provideMerge = /*#__PURE__*/ dual(2, (self, that) => provideWith(self, that, (self, that) => merge$2(that, self)));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Cause.js
/**
* Checks whether an arbitrary value is a `Cause`.
*
* **Example** (Checking the runtime type)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.isCause(Cause.fail("error")) // => true
* Cause.isCause("not a cause") // => false
* ```
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isCause = isCause$1;
/**
* Narrows a `Reason` to `Fail`.
*
* **When to use**
*
* Use as a predicate for `Array.filter` to pick out typed `Fail` reasons when
* iterating over `cause.reasons`.
*
* **Example** (Filtering fail reasons)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* const cause = Cause.fail("error")
* const fails = cause.reasons.filter(Cause.isFailReason)
* fails[0].error // => "error"
* ```
*
* @see {@link isDieReason} — narrow to `Die`
* @see {@link isInterruptReason} — narrow to `Interrupt`
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isFailReason = isFailReason$1;
/**
* Narrows a `Reason` to `Die`.
*
* **When to use**
*
* Use as a predicate for `Array.filter` to pick out `Die` (defect) reasons when
* iterating over `cause.reasons`.
*
* **Example** (Filtering die reasons)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* const cause = Cause.die("defect")
* const dies = cause.reasons.filter(Cause.isDieReason)
* dies[0].defect // => "defect"
* ```
*
* @see {@link isFailReason} — narrow to `Fail`
* @see {@link isInterruptReason} — narrow to `Interrupt`
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isDieReason = isDieReason$1;
/**
* Creates a `Cause` from an array of `Reason` values.
*
* **When to use**
*
* Use when you already have individual reasons (e.g. from filtering or
* transforming another cause's `reasons` array) and need to wrap them back
* into a `Cause`.
*
* **Details**
*
* - Returns a new `Cause`.
* - An empty array produces a cause equivalent to `empty`.
*
* **Gotchas**
*
* The `reasons` array is stored as provided. Treat the array as immutable
* after passing it to this function.
*
* **Example** (Building a cause from reasons)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* const reasons = [
*   Cause.makeFailReason("err1"),
*   Cause.makeFailReason("err2")
* ]
* Cause.fromReasons(reasons) // => Cause.combine(Cause.fail("err1"), Cause.fail("err2"))
* ```
*
* @see {@link combine} — merge two existing causes
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromReasons = causeFromReasons;
/**
* Creates a `Cause` containing a single `Fail` reason with the
* given typed error.
*
* **When to use**
*
* Use to construct a cause from an expected typed error.
*
* **Example** (Creating a fail cause)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.fail("Something went wrong") // => Cause.fromReasons([Cause.makeFailReason("Something went wrong")])
* ```
*
* @see {@link die} — for untyped defects
* @see {@link interrupt} — for fiber interruptions
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fail$4 = causeFail;
/**
* Creates a `Cause` containing a single `Die` reason with the
* given defect.
*
* **When to use**
*
* Use to construct a cause from an untyped defect or unexpected thrown value.
*
* **Example** (Creating a die cause)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.die("Unexpected") // => Cause.fromReasons([Cause.makeDieReason("Unexpected")])
* ```
*
* @see {@link fail} — for typed errors
* @see {@link interrupt} — for fiber interruptions
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const die$3 = causeDie;
/**
* Creates a standalone `Fail` reason (not wrapped in a `Cause`).
*
* **When to use**
*
* Use when constructing a standalone typed failure reason for
* {@link fromReasons} or direct comparison.
*
* **Example** (Creating a Fail reason)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.makeFailReason("error") // => Cause.fail("error").reasons[0]
* ```
*
* @see {@link makeDieReason} — create a `Die` reason
* @see {@link makeInterruptReason} — create an `Interrupt` reason
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeFailReason = (error) => new Fail(error);
/**
* Creates a standalone `Die` reason (not wrapped in a `Cause`).
*
* **When to use**
*
* Use when constructing a standalone defect reason for {@link fromReasons} or
* direct comparison.
*
* **Example** (Creating a Die reason)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.makeDieReason("bug") // => Cause.die("bug").reasons[0]
* ```
*
* @see {@link makeFailReason} — create a `Fail` reason
* @see {@link makeInterruptReason} — create an `Interrupt` reason
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeDieReason = (defect) => new Die(defect);
/**
* Returns `true` if every reason in the cause is an `Interrupt` (and
* there is at least one reason).
*
* **When to use**
*
* Use when you need to detect failures caused only by interruption.
*
* **Example** (Checking interrupt-only causes)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.hasInterruptsOnly(Cause.interrupt(123)) // => true
* Cause.hasInterruptsOnly(Cause.fail("error")) // => false
* Cause.hasInterruptsOnly(Cause.empty) // => false
* ```
*
* @see {@link hasInterrupts} — `true` if the cause contains *any* interrupts
*
* @stability stable
* @category predicates
* @since 4.0.0
*/
const hasInterruptsOnly = hasInterruptsOnly$1;
/**
* Transforms the typed error values inside a `Cause` using the
* provided function. Only `Fail` reasons are affected; `Die` and `Interrupt`
* reasons pass through unchanged.
*
* **When to use**
*
* Use to transform expected typed failures while preserving defects and
* interruptions unchanged.
*
* **Details**
*
* If at least one `Fail` reason exists, this returns a new `Cause`
* containing the mapped failures. If the cause has no `Fail` reasons, the
* original cause is returned unchanged.
*
* **Example** (Mapping errors to uppercase)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* const cause = Cause.fail("error")
* const mapped = Cause.map(cause, (e) => e.toUpperCase())
* const reason = mapped.reasons[0]
* if (Cause.isFailReason(reason)) {
*   reason.error // => "ERROR"
* }
* ```
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map$4 = causeMap;
/**
* Collapses a `Cause` into a single `unknown` value, picking the "most
* important" failure in this order:
*
* **When to use**
*
* Use to collapse a structured cause to the single value that synchronous and
* promise runners would throw.
*
* **Details**
*
* 1. First `Fail` error (the `E` value)
* 2. First `Die` defect
* 3. A generic `Error("All fibers interrupted without error")` for interrupt-only causes
* 4. A generic `Error("Empty cause")` for `empty`
*
* This is the function used by `Effect.runPromise` and `Effect.runSync` to
* decide what to throw.
*
* **Gotchas**
*
* This function is lossy. Use {@link prettyErrors} or iterate `cause.reasons`
* when you need all failures.
*
* **Example** (Squashing a cause)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.squash(Cause.fail("error")) // => "error"
* Cause.squash(Cause.die("defect")) // => "defect"
* ```
*
* @see {@link prettyErrors} — non-lossy conversion to `Array<Error>`
* @see {@link pretty} — human-readable string rendering
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const squash = causeSquash;
/**
* Returns the first typed error value `E` from a cause wrapped in
* `Option.some`, or `Option.none` if no `Fail` reason exists.
*
* **When to use**
*
* Use when you need the first typed error value from a `Cause` as an `Option`,
* discarding the original cause.
*
* **Example** (Extracting an error as Option)
*
* ```ts import.meta.vitest
* import { Cause, Option } from "effect"
*
* Cause.findErrorOption(Cause.fail("error")) // => Option.some("error")
* Cause.findErrorOption(Cause.die("defect")) // => Option.none()
* ```
*
* @see {@link findError} — `Result`-based variant
*
* @stability stable
* @category filtering
* @since 4.0.0
*/
const findErrorOption = findErrorOption$1;
/**
* Formats a `Cause` as a human-readable string for logging or debugging.
*
* **When to use**
*
* Use to render a whole cause as one human-readable string for logs or
* diagnostics.
*
* **Details**
*
* Delegates to {@link prettyErrors} to convert each reason to an `Error`,
* then joins their stack traces with newlines. Nested `Error.cause` chains
* are rendered inline with indentation:
*
* ```text
* ErrorName: message
*     at ...
*     at ... {
*   [cause]: NestedError: message
*       at ...
* }
* ```
*
* Span annotations are appended to the relevant stack frames when available.
*
* **Gotchas**
*
* Rendering an empty cause produces an empty string because there are no
* errors to render.
*
* **Example** (Rendering a cause)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.pretty(Cause.fail("something went wrong")).includes("something went wrong") // => true
* ```
*
* @see {@link prettyErrors} — get the individual `Error` instances
*
* @stability stable
* @category formatting
* @since 2.0.0
*/
const pretty = causePretty;
/**
* Checks whether an arbitrary value is a `Done` signal.
*
* **Example** (Checking the runtime type)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* Cause.isDone(Cause.Done()) // => true
* Cause.isDone("not done") // => false
* ```
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isDone = isDone$1;
/**
* Creates a `Done` signal with an optional value.
*
* **When to use**
*
* Use when you need to construct a low-level pull completion signal directly.
*
* @see {@link done} — create a failing `Effect` with `Done`
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Done = Done$1;
/**
* Creates an Effect that fails with a `Done` error. Shorthand for
* `Effect.fail(Cause.Done(value))`.
*
* **When to use**
*
* Use when you model stream or queue completion through the error channel.
*
* **Example** (Failing with Done)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit } from "effect"
*
* const program = Cause.done("finished")
*
* await Effect.runPromiseExit(program) // => Exit.fail(Cause.Done("finished"))
* ```
*
* @see {@link Done} — create the signal value without an Effect
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const done = done$2;
/**
* Constructs an `UnknownError`. The first argument is the original
* cause (stored in `Error.cause`); the second is an optional human-readable
* message.
*
* **Example** (Creating an UnknownError)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
*
* new Cause.UnknownError({ raw: true }, "Unexpected value").message // => "Unexpected value"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const UnknownError = UnknownError$1;
/**
* Reads the annotations from a single `Reason` as a `Context`.
*
* **When to use**
*
* Use when you need tracing metadata (e.g. `StackTrace`) from
* a specific reason rather than the whole cause.
*
* **Example** (Reading reason annotations)
*
* ```ts import.meta.vitest
* import { Cause, Context } from "effect"
*
* class RequestId extends Context.Service<RequestId, string>()("RequestId") {}
*
* const reason = Cause.makeFailReason("error")
* const annotated = reason.annotate(Context.make(RequestId, "req-1"))
*
* Context.getOrUndefined(Cause.reasonAnnotations(annotated), RequestId) // => "req-1"
* ```
*
* @see {@link annotations} — merged annotations from all reasons in a cause
*
* @stability stable
* @category annotations
* @since 4.0.0
*/
const reasonAnnotations = reasonAnnotations$1;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/dateTime.js
/** @internal */
const TypeId$31 = "~effect/DateTime";
/** @internal */
const TimeZoneTypeId = "~effect/DateTime/TimeZone";
const Proto$7 = {
	[TypeId$31]: TypeId$31,
	pipe() {
		return pipeArguments(this, arguments);
	},
	[NodeInspectSymbol]() {
		return this.toString();
	},
	toJSON() {
		return toDateUtc$1(this).toJSON();
	}
};
const ProtoUtc = {
	...Proto$7,
	_tag: "Utc",
	[symbol$1]() {
		return number$1(this.epochMilliseconds);
	},
	[symbol](that) {
		return isDateTime$1(that) && that._tag === "Utc" && this.epochMilliseconds === that.epochMilliseconds;
	},
	toString() {
		return `DateTime.Utc(${toDateUtc$1(this).toJSON()})`;
	}
};
const ProtoZoned = {
	...Proto$7,
	_tag: "Zoned",
	[symbol$1]() {
		return combine(number$1(this.epochMilliseconds))(hash(this.zone));
	},
	[symbol](that) {
		return isDateTime$1(that) && that._tag === "Zoned" && this.epochMilliseconds === that.epochMilliseconds && equals$1(this.zone, that.zone);
	},
	toString() {
		return `DateTime.Zoned(${formatIsoZoned(this)})`;
	}
};
const ProtoTimeZone = {
	[TimeZoneTypeId]: TimeZoneTypeId,
	[NodeInspectSymbol]() {
		return this.toString();
	}
};
({ ...ProtoTimeZone });
({ ...ProtoTimeZone });
const cacheSlot = {
	value: void 0,
	enumerable: false,
	writable: true
};
const sealedCaches = /*#__PURE__*/ new WeakMap();
const cacheAccessor = (key, slots) => ({
	get() {
		return Object.isExtensible(this) ? void 0 : sealedCaches.get(this)?.[key];
	},
	set(value) {
		if (Object.isExtensible(this)) {
			for (const slot of slots) Object.defineProperty(this, slot, cacheSlot);
			this[key] = value;
		} else {
			let caches = sealedCaches.get(this);
			if (caches === void 0) {
				caches = {};
				sealedCaches.set(this, caches);
			}
			caches[key] = value;
		}
	}
});
const zonedSlots = [
	"partsUtc",
	"adjustedEpochMilliseconds",
	"partsAdjusted"
];
Object.defineProperty(ProtoUtc, "partsUtc", cacheAccessor("partsUtc", ["partsUtc"]));
Object.defineProperties(ProtoZoned, {
	partsUtc: cacheAccessor("partsUtc", zonedSlots),
	adjustedEpochMilliseconds: cacheAccessor("adjustedEpochMilliseconds", zonedSlots),
	partsAdjusted: cacheAccessor("partsAdjusted", zonedSlots)
});
/** @internal */
const isDateTime$1 = (u) => hasProperty(u, TypeId$31);
/** @internal */
const toDateUtc$1 = (self) => new Date(self.epochMilliseconds);
/** @internal */
const toDate = (self) => {
	if (self._tag === "Utc") return new Date(self.epochMilliseconds);
	else if (self.zone._tag === "Offset") return new Date(self.epochMilliseconds + self.zone.offset);
	else if (self.adjustedEpochMilliseconds !== void 0) return new Date(self.adjustedEpochMilliseconds);
	let bc = false;
	const parts = self.zone.format.formatToParts(self.epochMilliseconds).filter((_) => {
		if (_.type === "era") {
			bc = _.value === "BC";
			return false;
		}
		return _.type !== "literal";
	});
	const year = Number(parts[2].value);
	const date = /* @__PURE__ */ new Date(0);
	date.setUTCFullYear(bc ? 1 - year : year, Number(parts[0].value) - 1, Number(parts[1].value));
	date.setUTCHours(Number(parts[3].value), Number(parts[4].value), Number(parts[5].value), parts[6]?.type === "fractionalSecond" ? Number(parts[6].value) : (self.epochMilliseconds % 1e3 + 1e3) % 1e3);
	self.adjustedEpochMilliseconds = date.getTime();
	return date;
};
/** @internal */
const zonedOffset = (self) => {
	return toDate(self).getTime() - toEpochMillis$1(self);
};
const offsetToString = (offset) => {
	const abs = Math.abs(offset);
	let hours = Math.floor(abs / 36e5);
	let minutes = Math.round(abs % 36e5 / 6e4);
	if (minutes === 60) {
		hours += 1;
		minutes = 0;
	}
	return `${offset < 0 ? "-" : "+"}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};
/** @internal */
const zonedOffsetIso = (self) => offsetToString(zonedOffset(self));
/** @internal */
const toEpochMillis$1 = (self) => self.epochMilliseconds;
/** @internal */
const formatIsoOffset = (self) => {
	const date = toDate(self);
	return self._tag === "Utc" ? date.toISOString() : `${date.toISOString().slice(0, -1)}${zonedOffsetIso(self)}`;
};
/** @internal */
const formatIsoZoned = (self) => self.zone._tag === "Offset" ? formatIsoOffset(self) : `${formatIsoOffset(self)}[${self.zone.id}]`;
globalThis.String;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/random.js
/** @internal */
const Random$1 = /*#__PURE__*/ Reference("effect/Random", { defaultValue: () => ({
	nextIntUnsafe() {
		return Math.floor(Math.random() * (Number.MAX_SAFE_INTEGER - Number.MIN_SAFE_INTEGER + 1)) + Number.MIN_SAFE_INTEGER;
	},
	nextDoubleUnsafe() {
		return Math.random();
	}
}) });
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Pull.js
/**
* Models one low-level pull step for stream-like consumers.
*
* A `Pull<A, E, Done, R>` is an `Effect` that can produce one `A`, fail with an
* ordinary error `E`, or signal end-of-input with `Cause.Done<Done>`. The
* separate done signal lets low-level consumers distinguish normal completion
* from failure. This module includes type extractors and helpers for detecting,
* filtering, catching, converting, and matching done signals separately from
* ordinary failures.
*
* @stability stable
* @since 4.0.0
*/
/**
* Handles `Cause.Done` failures in an effect while leaving ordinary failures
* in the error channel.
*
* **When to use**
*
* Use to recover from a `Cause.Done` completion signal in an effect, such as
* turning a pull leftover value into a successful recovery effect while
* preserving ordinary failures.
*
* **Details**
*
* The handler receives the done leftover value and may recover with a new
* effect. Non-done errors are preserved.
*
* @see {@link matchEffect} for handling success, ordinary failure, and done outcomes explicitly
* @see {@link filterDoneLeftover} for extracting a done leftover from an existing `Cause`
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const catchDone = /*#__PURE__*/ dual(2, (effect, f) => catchCauseFilter(effect, filterDoneLeftover, (l) => f(l)));
/**
* Checks whether a Cause contains any done errors.
*
* **When to use**
*
* Use when you need to test whether a pull failure cause represents normal
* completion and only need a boolean result.
*
* @see {@link isDoneFailure} for checking a single `Cause.Reason`
* @see {@link filterDone} for extracting the `Cause.Done` value from a `Cause`
* @see {@link filterNoDone} for selecting causes with no done failures
*
* @stability stable
* @category predicates
* @since 4.0.0
*/
const isDoneCause = (cause) => cause.reasons.some(isDoneFailure);
/**
* Checks whether a `Cause.Reason` is a `Fail` reason whose error is a
* `Cause.Done` signal.
*
* **When to use**
*
* Use when you need to identify done completion reasons while traversing
* `cause.reasons`, before handling ordinary failures.
*
* @see {@link isDoneCause} for checking an entire `Cause` for any done reason
* @see {@link filterDone} for extracting the `Cause.Done` value from a `Cause`
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isDoneFailure = (failure) => failure._tag === "Fail" && isDone(failure.error);
/**
* Finds a `Cause.Done` failure in a `Cause`.
*
* **When to use**
*
* Use to separate `Cause.Done` completion from ordinary causes while preserving
* the typed done value.
*
* **Details**
*
* Returns a successful `Result` with the `Cause.Done` value when the cause
* contains a done signal and no other failures besides interruptions. When the
* done signal was merged with a real failure (for example a failing
* finalizer), the `Result` fails with the remaining cause, stripped of the
* done signal. Without a done signal the `Result` fails with the original
* cause.
*
* @stability stable
* @category filtering
* @since 4.0.0
*/
const filterDone = (cause) => {
	let done;
	let hasFailure = false;
	for (const reason of cause.reasons) if (isDoneFailure(reason)) done ??= reason.error;
	else if (reason._tag !== "Interrupt") hasFailure = true;
	if (done === void 0) return fail$8(cause);
	return hasFailure ? fail$8(fromReasons(cause.reasons.filter((reason) => !isDoneFailure(reason)))) : succeed$5(done);
};
/**
* Filters a Cause to extract the leftover value from done errors.
*
* **When to use**
*
* Use to extract only the leftover value carried by a `Cause.Done` completion
* signal.
*
* @stability stable
* @category filtering
* @since 4.0.0
*/
const filterDoneLeftover = (cause) => {
	const done = filterDone(cause);
	return isFailure$1(done) ? done : succeed$5(done.success.value);
};
/**
* Converts a `Cause` into an `Exit`, treating `Cause.Done` as successful
* completion.
*
* **When to use**
*
* Use to produce an `Exit` for finalizing a low-level pull workflow when a
* `Cause.Done` signal should be treated as success and any remaining cause
* should fail.
*
* **Details**
*
* If the done signal is the only failure in the cause, its leftover becomes
* the successful value. Otherwise the non-done cause becomes the failure
* cause.
*
* @see {@link filterDone} for extracting the done signal without converting the cause to an `Exit`
* @see {@link matchEffect} for handling `Pull` success, failure, and done outcomes directly
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const doneExitFromCause = (cause) => {
	const halt = filterDone(cause);
	return !isFailure$1(halt) ? succeed$3(halt.success.value) : failCause$4(halt.failure);
};
/**
* Pattern matches on a Pull, handling success, failure, and done cases.
*
* **When to use**
*
* Use to handle all three `Pull` outcomes with effectful handlers.
*
* **Example** (Matching Pull outcomes)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Pull } from "effect"
*
* const pull = Cause.done("stream ended")
*
* const result = Pull.matchEffect(pull, {
*   onSuccess: (value) => Effect.succeed(`Got value: ${value}`),
*   onFailure: (cause) => Effect.succeed(`Got error: ${cause}`),
*   onDone: (leftover) => Effect.succeed(`Stream halted with: ${leftover}`)
* })
*
* await Effect.runPromise(result) // => "Stream halted with: stream ended"
* ```
*
* @stability stable
* @category pattern matching
* @since 4.0.0
*/
const matchEffect$1 = /*#__PURE__*/ dual(2, (self, options) => matchCauseEffect$1(self, {
	onSuccess: options.onSuccess,
	onFailure: (cause) => {
		const halt = filterDone(cause);
		return !isFailure$1(halt) ? options.onDone(halt.success.value) : options.onFailure(halt.failure);
	}
}));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/layer.js
const provideLayer = (self, layer, options) => scopedWith$1((scope) => flatMap$2(options?.local ? buildWithMemoMap(layer, makeMemoMapUnsafe(), scope) : buildWithScope(layer, scope), (context) => provideContext$1(self, context)));
/** @internal */
const provide$1 = /*#__PURE__*/ dual((args) => isEffect$1(args[0]), (self, source, options) => isContext(source) ? provideContext$1(self, source) : provideLayer(self, Array.isArray(source) ? mergeAll$1(...source) : source, options));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Effect.js
/**
* Checks whether a value is an `Effect`.
*
* **Example** (Checking whether a value is an Effect)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* Effect.isEffect(Effect.succeed(1)) // => true
* Effect.isEffect("hello") // => false
* ```
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isEffect = isEffect$1;
/**
* Combines an iterable or record of effects into one effect whose success shape
* follows the input.
*
* **When to use**
*
* Use to run a known collection of effects and collect results in the same
* tuple, iterable, or record shape.
*
* **Details**
*
* Tuple and iterable inputs collect results in order. Record inputs collect
* results under the same keys. By default, the combined effect fails on the
* first failure; with concurrent execution, effects that have already started
* may be interrupted, while effects not yet started are skipped.
* Record inputs use own enumerable string and symbol properties.
* Non-enumerable and inherited properties are ignored.
*
* Options:
*
* Use `concurrency` to control sequential or concurrent execution. Use
* `mode: "result"` to run every effect and collect each success or failure as a
* `Result` in the same output shape. Use `discard: true` to ignore successful
* values and return `void`.
*
* With concurrent execution, a failure requests interruption of other effects
* that have already started. The returned effect waits for those fibers to finish,
* including their finalizers. Uninterruptible regions can delay completion.
* This fail-fast behavior does not apply to `mode: "result"`. Concurrent
* effects inherit the surrounding region's interruptibility.
*
* **Gotchas**
*
* Waiting for fiber cleanup does not ensure external work stops: a Promise
* can keep running unless the operation honors cancellation. Fibers started
* with `forkDetach` are not awaited.
*
* **Example** (Collecting tuple results in order)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const tupleOfEffects = [
*   Effect.succeed(42),
*   Effect.succeed("Hello")
* ] as const
*
* //      ┌─── Effect<[number, string], never, never>
* //      ▼
* const resultsAsTuple = Effect.all(tupleOfEffects)
*
* await Effect.runPromise(resultsAsTuple) // => [42, "Hello"]
* ```
*
* **Example** (Collecting iterable results in order)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const iterableOfEffects: Iterable<Effect.Effect<number>> = [1, 2, 3].map(
*   Effect.succeed
* )
*
* //      ┌─── Effect<number[], never, never>
* //      ▼
* const resultsAsArray = Effect.all(iterableOfEffects)
*
* await Effect.runPromise(resultsAsArray) // => [1, 2, 3]
* ```
*
* **Example** (Collecting struct results by key)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const structOfEffects = {
*   a: Effect.succeed(42),
*   b: Effect.succeed("Hello")
* }
*
* //      ┌─── Effect<{ a: number; b: string; }, never, never>
* //      ▼
* const resultsAsStruct = Effect.all(structOfEffects)
*
* await Effect.runPromise(resultsAsStruct) // => { a: 42, b: "Hello" }
* ```
*
* **Example** (Collecting record results by key)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const recordOfEffects: Record<string, Effect.Effect<number>> = {
*   key1: Effect.succeed(1),
*   key2: Effect.succeed(2)
* }
*
* //      ┌─── Effect<{ [x: string]: number; }, never, never>
* //      ▼
* const resultsAsRecord = Effect.all(recordOfEffects)
*
* await Effect.runPromise(resultsAsRecord) // => { key1: 1, key2: 2 }
* ```
*
* **Example** (Stopping on the first failure)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
* const output: Array<unknown> = []
* const record = (value: unknown) => Effect.sync(() => { output.push(value) })
*
* const program = Effect.all([
*   Effect.succeed("Task1").pipe(Effect.tap(record)),
*   Effect.fail("Task2: Oh no!").pipe(Effect.tap(record)),
*   // Won't execute due to earlier failure
*   Effect.succeed("Task3").pipe(Effect.tap(record))
* ])
*
* const outcome = await Effect.runPromiseExit(program)
* const observation = [output, outcome] // => [["Task1"], Exit.fail("Task2: Oh no!")]
* ```
*
* @see {@link forEach} for iterating over elements and applying an effect.
* @stability stable
* @category collecting
* @since 2.0.0
*/
const all$1 = all$2;
/**
* Executes an effectful operation for each element in an `Iterable`.
*
* **When to use**
*
* Use to traverse an iterable with an effectful function while preserving
* element order in the collected results.
*
* **Details**
*
* The `forEach` function applies a provided operation to each element in the
* iterable, producing a new effect that returns an array of results.
*
* If any effect fails, the iteration short-circuits and propagates the error
* after cleanup.
*
* Concurrency:
*
* The `concurrency` option controls how many operations are performed
* concurrently. By default, the operations are performed sequentially.
*
* Discarding Results:
*
* If the `discard` option is set to `true`, the intermediate results are not
* collected, and the final result of the operation is `void`.
*
* With concurrent execution, a failure requests interruption of other effects
* that have already started. The returned effect waits for those fibers to finish,
* including their finalizers. Uninterruptible regions can delay completion.
* Concurrent effects inherit the surrounding region's interruptibility.
*
* **Gotchas**
*
* Waiting for fiber cleanup does not ensure external work stops: a Promise
* can keep running unless the operation honors cancellation. Fibers started
* with `forkDetach` are not awaited.
*
* **Example** (Mapping over an iterable with effects)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const result = Effect.forEach(
*   [1, 2, 3, 4, 5],
*   (n, index) =>
*     Effect.sync(() => { output.push(`Currently at index ${index}`) }).pipe(Effect.as(n * 2))
* )
*
* void output.push(await Effect.runPromise(result))
* output // => ["Currently at index 0", "Currently at index 1", "Currently at index 2", "Currently at index 3", "Currently at index 4", [2, 4, 6, 8, 10]]
* ```
*
* **Example** (Running effects without collecting results)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* // Apply effects but discard the results
* const result = Effect.forEach(
*   [1, 2, 3, 4, 5],
*   (n, index) =>
*     Effect.sync(() => { output.push(`Currently at index ${index}`) }).pipe(Effect.as(n * 2)),
*   { discard: true }
* )
*
* void output.push(await Effect.runPromise(result))
* output // => ["Currently at index 0", "Currently at index 1", "Currently at index 2", "Currently at index 3", "Currently at index 4", undefined]
* ```
*
* @see {@link all} for combining multiple effects into one.
* @stability stable
* @category collecting
* @since 2.0.0
*/
const forEach$1 = forEach$2;
/**
* Executes a body effect repeatedly while a condition holds true.
*
* **Example** (Repeating an effectful loop)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* let counter = 0
*
* const program = Effect.whileLoop({
*   while: () => counter < 5,
*   body: () => Effect.sync(() => ++counter),
*   step: (n) => void output.push(`Current count: ${n}`)
* })
*
* await Effect.runPromise(program)
* output // => ["Current count: 1", "Current count: 2", "Current count: 3", "Current count: 4", "Current count: 5"]
* ```
*
* @stability stable
* @category repetition
* @since 2.0.0
*/
const whileLoop = whileLoop$1;
/**
* Creates an `Effect` from an asynchronous computation that may throw or
* reject, mapping failures into the error channel.
*
* **When to use**
*
* Use when you need to perform asynchronous operations that might fail, such
* as fetching data from an API, and want thrown exceptions or rejected promises
* captured as Effect errors.
*
* **Details**
*
* The promise thunk is evaluated when the effect runs. If it returns a promise
* that resolves, the resolved value becomes the success value. If the thunk
* throws before returning a promise, or if the returned promise rejects, the
* thrown or rejected value is mapped into the error channel.
*
* Passing the thunk directly maps failures to {@link Cause.UnknownError}.
* Passing `{ try, catch }` uses `catch` to map failures to an error of type
* `E`.
*
* If the thunk declares a parameter, it receives an `AbortSignal` that is
* aborted if the effect is interrupted. The underlying asynchronous operation
* only stops if it observes that signal. Zero-argument thunks do not allocate
* an `AbortController`.
*
* **Gotchas**
*
* If `catch` throws while mapping the error, that thrown value is treated as a
* defect. Return the error value you want in the error channel instead of
* throwing it.
*
* The parameter check reads the thunk's `length` property, which does not
* count a rest parameter or any parameter from the first default value
* onward. `(...args) => ...` and `(signal = fallback) => ...` therefore
* receive `undefined` instead of a signal, as do wrappers that forward
* arguments through rest parameters. Declare the signal as an ordinary
* parameter: `(signal) => ...`.
*
* **Example** (Wrapping a fetch request that may fail)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const getTodo = (id: number) =>
*   Effect.tryPromise(() => Promise.resolve({ id, completed: false }))
*
* //      ┌─── Effect<{ id: number; completed: boolean }, UnknownError, never>
* //      ▼
* const program = getTodo(1)
* await Effect.runPromise(program) // => { id: 1, completed: false }
* ```
*
* **Example** (Mapping Promise rejections to a tagged error)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class TodoFetchError extends Data.TaggedError("TodoFetchError")<{ readonly cause: unknown }> {}
*
* const getTodo = (id: number) =>
*   Effect.tryPromise({
*     try: () => Promise.reject(`Todo ${id} is unavailable`),
*     // remap the error
*     catch: (cause) => new TodoFetchError({ cause })
*   })
*
* //      ┌─── Effect<never, TodoFetchError, never>
* //      ▼
* const program = Effect.flip(getTodo(1))
* const error = await Effect.runPromise(program)
* error._tag // => "TodoFetchError"
* ```
*
* @see {@link promise} if the effectful computation is asynchronous and does not throw errors.
* @stability stable
* @category constructors
* @since 2.0.0
*/
const tryPromise = tryPromise$1;
/**
* Creates an `Effect` that always succeeds with a given value.
*
* **When to use**
*
* Use when an effect should complete successfully with a specific value without any errors
* or external dependencies.
*
* **Example** (Creating a successful effect)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* // Creating an effect that represents a successful scenario
* //
* //      ┌─── Effect<number, never, never>
* //      ▼
* const success = Effect.succeed(42)
* Effect.runSync(success) // => 42
* ```
*
* @see {@link fail} to create an effect that represents a failure.
* @stability stable
* @category constructors
* @since 2.0.0
*/
const succeed$1 = succeed$4;
/**
* Returns an effect which succeeds with `None`.
*
* **Example** (Succeeding with Option.none)
*
* ```ts import.meta.vitest
* import { Effect, Option } from "effect"
*
* const program = Effect.succeedNone
*
* Effect.runSync(program) // => Option.none()
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const succeedNone = succeedNone$1;
/**
* Creates an `Effect` lazily, delaying construction until it is needed.
*
* **When to use**
*
* Use when you need to defer the evaluation of an effect until it is required.
*
* **Details**
*
* `suspend` takes a thunk that represents an effect and delays creating it
* until the suspended effect is evaluated. This is useful for optimizing
* expensive computations, managing circular dependencies such as recursive
* functions, and helping TypeScript unify return types when branches construct
* different effects. Any side effects or scoped captures inside the thunk are
* re-executed on each invocation.
*
* **Gotchas**
*
* If the thunk throws, the thrown value is treated as a defect, not as a typed
* failure. Use `Effect.try` when a throw should become a typed failure.
*
* **Example** (Lazily evaluating side effects)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* let i = 0
*
* const bad = Effect.succeed(i++)
*
* const good = Effect.suspend(() => Effect.succeed(i++))
*
* Effect.runSync(bad) // => 0
* Effect.runSync(bad) // => 0
*
* Effect.runSync(good) // => 1
* Effect.runSync(good) // => 2
* ```
*
* **Example** (Suspending recursive Fibonacci evaluation)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const blowsUp = (n: number): Effect.Effect<number> =>
*   n < 2
*     ? Effect.succeed(1)
*     : Effect.zipWith(blowsUp(n - 1), blowsUp(n - 2), (a, b) => a + b)
*
* // console.log(Effect.runSync(blowsUp(32)))
* // crash: JavaScript heap out of memory
*
* const allGood = (n: number): Effect.Effect<number> =>
*   n < 2
*     ? Effect.succeed(1)
*     : Effect.zipWith(
*         Effect.suspend(() => allGood(n - 1)),
*         Effect.suspend(() => allGood(n - 2)),
*         (a, b) => a + b
*       )
*
* Effect.runSync(allGood(16)) // => 1597
* ```
*
* **Example** (Helping TypeScript infer recursive effect types)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* //   Without suspend, TypeScript may struggle with type inference.
* //   Inferred type:
* //     (a: number, b: number) =>
* //       Effect<never, Error, never> | Effect<number, never, never>
* const withoutSuspend = (a: number, b: number) =>
*   b === 0
*     ? Effect.fail(new Error("Cannot divide by zero"))
*     : Effect.succeed(a / b)
*
* //   Using suspend to unify return types.
* //   Inferred type:
* //     (a: number, b: number) => Effect<number, Error, never>
* const withSuspend = (a: number, b: number) =>
*   Effect.suspend(() =>
*     b === 0
*       ? Effect.fail(new Error("Cannot divide by zero"))
*       : Effect.succeed(a / b)
*   )
*
* Effect.runSync(withSuspend(6, 2)) // => 3
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const suspend$2 = suspend$3;
/**
* Creates an `Effect` that represents a synchronous side-effectful computation.
*
* **When to use**
*
* Use when you need to wrap a synchronous side-effectful operation that is not
* expected to throw.
*
* **Details**
*
* The provided function is evaluated lazily when the effect runs.
*
* **Gotchas**
*
* The function must not throw. If it throws, the thrown value is treated as a
* defect, not as a typed failure. Use `try` when throwing is expected.
*
* **Example** (Capturing synchronous logging in an Effect)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const log = (message: string) =>
*   Effect.sync(() => {
*     void output.push(message) // side effect
*   })
*
* //      ┌─── Effect<void, never, never>
* //      ▼
* const program = log("Hello, World!")
* Effect.runSync(program)
* output // => ["Hello, World!"]
* ```
*
* @see {@link try_ | try} for a version that can handle failures.
* @stability stable
* @category constructors
* @since 2.0.0
*/
const sync = sync$1;
const void_ = void_$2;
/**
* Creates an `Effect` from a callback-based asynchronous API.
*
* **When to use**
*
* Use when you need to integrate APIs that complete through callbacks instead
* of returning a `Promise`.
*
* **Details**
*
* The registration function receives a `resume` callback and, if it declares
* a second parameter, an `AbortSignal` that is aborted if the fiber is
* interrupted. Call `resume` at most once with the effect that should complete
* the fiber; later calls are ignored. Return an optional cleanup effect from
* the registration function to run if the fiber is interrupted.
*
* Pass `blockedOn` when only the program itself can complete the wait, as in
* a custom synchronization primitive. A `Supervisor` receives it in
* `onBlock` while the fiber waits; without it, `onBlock` receives
* `undefined`.
*
* **Gotchas**
*
* The parameter check reads the registration function's `length` property,
* which must be at least `2` and does not count a rest parameter or any
* parameter from the first default value onward. `(...args) => ...` and
* `(resume, signal = fallback) => ...` therefore receive `undefined` instead
* of a signal, as do wrappers that forward arguments through rest parameters.
* Declare both as ordinary parameters: `(resume, signal) => ...`.
*
* **Example** (Integrating callback APIs)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const fromCallback = (message: string) =>
*   Effect.callback<void>((resume) => {
*     queueMicrotask(() => {
*       void output.push(message)
*       resume(Effect.void)
*     })
*   })
*
* await Effect.runPromise(fromCallback("callback completed"))
* output // => ["callback completed"]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const callback$1 = callback$2;
/**
* Returns an effect that will never produce anything. The moral equivalent of
* `while(true) {}`, only without the wasted CPU cycles.
*
* **Example** (Creating a never-ending effect)
*
* ```ts import.meta.vitest
* import { Effect, Option } from "effect"
*
* const program = Effect.timeoutOption(Effect.never, 0)
* await Effect.runPromise(program) // => Option.none()
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const never = never$1;
/**
* Provides a way to write effectful code using generator functions, simplifying
* control flow and error handling.
*
* **When to use**
*
* Use when you want to write effectful code that looks and behaves like
* synchronous code, while still handling asynchronous tasks, errors, and complex
* control flow such as loops and conditions.
*
* Generator functions work similarly to `async/await` but keep errors,
* requirements, and interruption in the Effect type. You can `yield*` values
* from effects and return the final result at the end.
*
* **Example** (Sequencing effects with generators)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class DiscountRateError extends Data.TaggedError("DiscountRateError")<{}> {}
*
* const addServiceCharge = (amount: number) => amount + 1
*
* const applyDiscount = (
*   total: number,
*   discountRate: number
* ): Effect.Effect<number, DiscountRateError> =>
*   discountRate === 0
*     ? Effect.fail(new DiscountRateError())
*     : Effect.succeed(total - (total * discountRate) / 100)
*
* const fetchTransactionAmount = Effect.promise(() => Promise.resolve(100))
*
* const fetchDiscountRate = Effect.promise(() => Promise.resolve(5))
*
* export const program = Effect.gen(function*() {
*   const transactionAmount = yield* fetchTransactionAmount
*   const discountRate = yield* fetchDiscountRate
*   const discountedAmount = yield* applyDiscount(
*     transactionAmount,
*     discountRate
*   )
*   const finalAmount = addServiceCharge(discountedAmount)
*   return `Final amount to charge: ${finalAmount}`
* })
*
* await Effect.runPromise(program) // => "Final amount to charge: 96"
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const gen = gen$1;
/**
* Creates an `Effect` that represents a recoverable error.
*
* **When to use**
*
* Use to explicitly signal a recoverable error in an `Effect`.
*
* **Details**
*
* The error keeps propagating unless it is handled. You can handle tagged
* errors with functions like {@link catchTag} or {@link catchTags}.
*
* **Example** (Creating a failed effect)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class OperationFailedError extends Data.TaggedError("OperationFailedError")<{}> {}
*
* //      ┌─── Effect<never, OperationFailedError, never>
* //      ▼
* const failure = Effect.fail(
*   new OperationFailedError()
* )
* Effect.runSync(Effect.flip(failure))._tag // => "OperationFailedError"
* ```
*
* @see {@link succeed} to create an effect that represents a successful value.
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fail$3 = fail$7;
/**
* Creates an `Effect` that represents a recoverable error using a lazy evaluation.
*
* **When to use**
*
* Use to defer computing a recoverable error value until the effect is run.
*
* **Details**
*
* The error-producing function is evaluated each time the effect is executed.
*
* **Example** (Lazily creating failures)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class ProgramError extends Data.TaggedError("ProgramError")<{ readonly operation: string }> {}
*
* const program = Effect.failSync(() => new ProgramError({ operation: "sync" }))
*
* Effect.runSync(Effect.flip(program)).operation // => "sync"
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const failSync = failSync$1;
/**
* Creates an `Effect` that represents a failure with a specific `Cause`.
*
* **When to use**
*
* Use when you already have a full `Cause` and need to preserve defects,
* interruptions, annotations, or combined failures in the effect's failure
* channel.
*
* **Details**
*
* This function allows you to create effects that fail with complex error
* structures, including multiple errors, defects, interruptions, and more.
*
* **Example** (Failing with a full Cause)
*
* ```ts import.meta.vitest
* import { Cause, Effect } from "effect"
*
* const program = Effect.failCause(
*   Cause.fail("Network error")
* )
*
* Effect.runSync(Effect.flip(program)) // => "Network error"
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const failCause$2 = failCause$5;
/**
* Creates an `Effect` that represents a failure with a `Cause` computed lazily.
*
* **When to use**
*
* Use to defer computing a full `Cause` until the effect is run.
*
* **Details**
*
* The cause-producing function is evaluated each time the effect is executed.
*
* **Example** (Lazily creating a Cause)
*
* ```ts import.meta.vitest
* import { Cause, Effect } from "effect"
*
* const program = Effect.failCauseSync(() =>
*   Cause.fail("Error computed at runtime")
* )
*
* Effect.runSync(Effect.flip(program)) // => "Error computed at runtime"
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const failCauseSync = failCauseSync$1;
/**
* Creates an effect that terminates a fiber with a specified error.
*
* **When to use**
*
* Use when you need an `Effect` to report an unrecoverable defect instead of a
* typed error.
*
* **Details**
*
* The `die` function is used to signal a defect, which represents a critical
* and unexpected error in the code. When invoked, it produces an effect that
* does not handle the error and instead terminates the fiber.
*
* The error channel of the resulting effect is of type `never`, indicating that
* it cannot recover from this failure.
*
* **Example** (Failing on division by zero)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
*
* const defect = new Error("Cannot divide by zero")
* const divide = (a: number, b: number) =>
*   b === 0
*     ? Effect.die(defect)
*     : Effect.succeed(a / b)
*
* //      ┌─── Effect<number, never, never>
* //      ▼
* const program = divide(1, 0)
*
* Effect.runSyncExit(program) // => Exit.die(defect)
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const die$2 = die$4;
const try_ = try_$1;
/**
* Yields control back to the Effect runtime, allowing other fibers to execute.
*
* **Example** (Yielding to other fibers)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.gen(function*() {
*   void output.push("Before yield")
*   yield* Effect.yieldNow
*   void output.push("After yield")
* })
*
* await Effect.runPromise(program)
* output // => ["Before yield", "After yield"]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const yieldNow = yieldNow$1;
/**
* Provides access to the current fiber within an effect computation.
*
* **Example** (Reading the current fiber)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const program = Effect.withFiber((fiber) => Effect.succeed(typeof fiber.id))
*
* Effect.runSync(program) // => "number"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const withFiber = withFiber$1;
/**
* Converts a `Result` to an `Effect`.
*
* **Example** (Converting a Result into an Effect)
*
* ```ts import.meta.vitest
* import { Effect, Result } from "effect"
* const output: Array<unknown> = []
*
* const success = Result.succeed(42)
* const failure = Result.fail("Something went wrong")
*
* const effect1 = Effect.fromResult(success)
* const effect2 = Effect.fromResult(failure)
*
* void output.push(Effect.runSync(effect1))
* void output.push(Effect.runSync(Effect.flip(effect2)))
* output // => [42, "Something went wrong"]
* ```
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const fromResult = fromResult$1;
/**
* Chains effects to produce new `Effect` instances, useful for combining
* operations that depend on previous results.
*
* **When to use**
*
* Use when you need to chain multiple effects, ensuring that each
* step produces a new `Effect` while flattening any nested effects that may
* occur.
*
* **Details**
*
* `flatMap` lets you sequence effects so that the result of one effect can be
* used in the next step. It is similar to `flatMap` used with arrays but works
* specifically with `Effect` instances, allowing you to avoid deeply nested
* effect structures.
*
* Since effects are immutable, `flatMap` always returns a new effect instead of
* changing the original one.
*
* **Example** (Choosing flatMap syntax variants)
*
* ```ts import.meta.vitest
* import { Effect, pipe } from "effect"
* const output: Array<unknown> = []
*
* const myEffect = Effect.succeed(1)
* const transformation = (n: number) => Effect.succeed(n + 1)
*
* const flatMappedWithPipe = pipe(myEffect, Effect.flatMap(transformation))
* const flatMappedWithDataFirst = Effect.flatMap(myEffect, transformation)
* const flatMappedWithMethod = myEffect.pipe(Effect.flatMap(transformation))
*
* void output.push(Effect.runSync(Effect.all([
*   flatMappedWithPipe,
*   flatMappedWithDataFirst,
*   flatMappedWithMethod
* ])))
* output // => [[2, 2, 2]]
* ```
*
* **Example** (Sequencing dependent effects)
*
* ```ts import.meta.vitest
* import { Data, Effect, pipe } from "effect"
*
* class DiscountRateError extends Data.TaggedError("DiscountRateError")<{}> {}
*
* // Function to apply a discount safely to a transaction amount
* const applyDiscount = (
*   total: number,
*   discountRate: number
* ): Effect.Effect<number, DiscountRateError> =>
*   discountRate === 0
*     ? Effect.fail(new DiscountRateError())
*     : Effect.succeed(total - (total * discountRate) / 100)
*
* // Simulated asynchronous task to fetch a transaction amount from database
* const fetchTransactionAmount = Effect.promise(() => Promise.resolve(100))
*
* // Chaining the fetch and discount application using `flatMap`
* const finalAmount = pipe(
*   fetchTransactionAmount,
*   Effect.flatMap((amount) => applyDiscount(amount, 5))
* )
*
* await Effect.runPromise(finalAmount) // => 95
* ```
*
* @see {@link tap} for a version that ignores the result of the effect.
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const flatMap$1 = flatMap$2;
/**
* Runs this effect and then runs another effect, optionally using the first
* effect's success value to choose the next effect.
*
* **When to use**
*
* Use when you need one effect to run after another and the second effect may
* depend on the first effect's success value.
*
* **Details**
*
* When the second argument is an `Effect`, the first success value is discarded
* and the returned effect produces the second effect's value. When the second
* argument is a function, it receives the first success value and must return
* the next `Effect`.
*
* Failures or requirements from either effect are preserved in the returned
* effect.
*
* **Example** (Choosing andThen syntax variants)
*
* ```ts import.meta.vitest
* import { Effect, pipe } from "effect"
* const output: Array<unknown> = []
*
* const myEffect = Effect.succeed(1)
* const anotherEffect = Effect.succeed("done")
*
* const transformedWithPipe = pipe(myEffect, Effect.andThen(anotherEffect))
* const transformedWithDataFirst = Effect.andThen(myEffect, anotherEffect)
* const transformedWithMethod = myEffect.pipe(Effect.andThen(anotherEffect))
*
* void output.push(Effect.runSync(Effect.all([
*   transformedWithPipe,
*   transformedWithDataFirst,
*   transformedWithMethod
* ])))
* output // => [['done', 'done', 'done']]
* ```
*
* **Example** (Sequencing a discount calculation after fetching a total)
*
* ```ts import.meta.vitest
* import { Data, Effect, pipe } from "effect"
*
* class DiscountRateError extends Data.TaggedError("DiscountRateError")<{}> {}
*
* // Function to apply a discount safely to a transaction amount
* const applyDiscount = (
*   total: number,
*   discountRate: number
* ): Effect.Effect<number, DiscountRateError> =>
*   discountRate === 0
*     ? Effect.fail(new DiscountRateError())
*     : Effect.succeed(total - (total * discountRate) / 100)
*
* // Simulated asynchronous task to fetch a transaction amount from database
* const fetchTransactionAmount = Effect.promise(() => Promise.resolve(100))
*
* // Using Effect.map and Effect.flatMap
* const result1 = pipe(
*   fetchTransactionAmount,
*   Effect.map((amount) => amount * 2),
*   Effect.flatMap((amount) => applyDiscount(amount, 5))
* )
*
* await Effect.runPromise(result1) // => 190
*
* // Using Effect.andThen
* const result2 = pipe(
*   fetchTransactionAmount,
*   Effect.andThen((amount) => Effect.succeed(amount * 2)),
*   Effect.andThen((amount) => applyDiscount(amount, 5))
* )
*
* await Effect.runPromise(result2) // => 190
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const andThen = andThen$1;
/**
* Runs a side effect with the result of an effect without changing the original
* value.
*
* **When to use**
*
* Use when you need to run an effectful observation, such as logging or
* tracking, while passing the original success value to the next step.
*
* **Details**
*
* `tap` works similarly to `flatMap`, but it ignores the result of the function
* passed to it. The value from the previous effect remains available for the
* next part of the chain. Note that if the side effect fails, the entire chain
* will fail too.
*
* **Example** (Logging a step in a pipeline)
*
* ```ts import.meta.vitest
* import { Data, Effect, pipe } from "effect"
* const output: Array<unknown> = []
*
* class DiscountRateError extends Data.TaggedError("DiscountRateError")<{}> {}
*
* // Function to apply a discount safely to a transaction amount
* const applyDiscount = (
*   total: number,
*   discountRate: number
* ): Effect.Effect<number, DiscountRateError> =>
*   discountRate === 0
*     ? Effect.fail(new DiscountRateError())
*     : Effect.succeed(total - (total * discountRate) / 100)
*
* // Simulated asynchronous task to fetch a transaction amount from database
* const fetchTransactionAmount = Effect.promise(() => Promise.resolve(100))
*
* const finalAmount = pipe(
*   fetchTransactionAmount,
*   // Log the fetched transaction amount
*   Effect.tap((amount) => Effect.sync(() => { output.push(`Apply a discount to: ${amount}`) })),
*   // `amount` is still available!
*   Effect.flatMap((amount) => applyDiscount(amount, 5))
* )
*
* void output.push(await Effect.runPromise(finalAmount))
* output // => ["Apply a discount to: 100", 95]
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const tap = tap$1;
/**
* Transforms an effect to encapsulate both failure and success using the `Exit`
* data type.
*
* **When to use**
*
* Use when you need to inspect the full outcome, including typed failures, defects,
* and interruptions.
*
* **Details**
*
* `exit` wraps an effect's success or failure inside an `Exit` type, allowing
* you to handle both cases explicitly.
*
* If the running fiber is interrupted in an interruptible region, `exit`
* does not turn that interruption into an `Exit` value.
*
* **Example** (Capturing completion as Exit)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
*
* const success = Effect.succeed(42)
* const failure = Effect.fail("Something went wrong")
*
* const program1 = Effect.exit(success)
* const program2 = Effect.exit(failure)
*
* Effect.runSync(program1) // => Exit.succeed(42)
*
* Effect.runSync(program2) // => Exit.fail("Something went wrong")
* ```
*
* @see {@link catchCause} for fiber interruption versus interruption in a cause
* @see {@link option} for a version that uses `Option` instead.
* @see {@link result} for a version that uses `Result` instead.
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const exit = exit$1;
/**
* Transforms the value inside an effect by applying a function to it.
*
* **When to use**
*
* Use to transform an effect's success value with a function that returns a
* plain value, producing a new effect without changing the original effect's
* typed error or context requirements.
*
* **Details**
*
* `map` takes a function and applies it to the value contained within an
* effect, creating a new effect with the transformed value.
*
* It's important to note that effects are immutable, meaning that the original
* effect is not modified. Instead, a new effect is returned with the updated
* value.
*
* **Example** (Choosing map syntax variants)
*
* ```ts import.meta.vitest
* import { Effect, pipe } from "effect"
* const output: Array<unknown> = []
*
* const myEffect = Effect.succeed(1)
* const transformation = (n: number) => n + 1
*
* const mappedWithPipe = pipe(myEffect, Effect.map(transformation))
* const mappedWithDataFirst = Effect.map(myEffect, transformation)
* const mappedWithMethod = myEffect.pipe(Effect.map(transformation))
*
* void output.push(Effect.runSync(Effect.all([
*   mappedWithPipe,
*   mappedWithDataFirst,
*   mappedWithMethod
* ])))
* output // => [[2, 2, 2]]
* ```
*
* **Example** (Adding a service charge)
*
* ```ts import.meta.vitest
* import { Effect, pipe } from "effect"
*
* const addServiceCharge = (amount: number) => amount + 1
*
* const fetchTransactionAmount = Effect.promise(() => Promise.resolve(100))
*
* const finalAmount = pipe(
*   fetchTransactionAmount,
*   Effect.map(addServiceCharge)
* )
*
* await Effect.runPromise(finalAmount) // => 101
* ```
*
* @see {@link mapError} for a version that operates on the error channel.
* @see {@link mapBoth} for a version that operates on both channels.
* @see {@link flatMap} or {@link andThen} for a version that can return a new effect.
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map$3 = map$5;
/**
* Replaces the value inside an effect with a constant value.
*
* **When to use**
*
* Use to replace a successful value with a constant while preserving failures
* and requirements.
*
* **Details**
*
* `as` allows you to ignore the original value inside an effect and
* replace it with a new constant value.
*
* **Example** (Replacing a success value)
*
* ```ts import.meta.vitest
* import { Effect, pipe } from "effect"
*
* // Replaces the value 5 with the constant "new value"
* const program = pipe(Effect.succeed(5), Effect.as("new value"))
*
* Effect.runSync(program) // => "new value"
* ```
*
* @see {@link map} for deriving the replacement value from the success value
* @see {@link asVoid} for replacing the success value with `void`
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const as = as$1;
/**
* Maps the success value of an `Effect` to `void`, preserving failures.
*
* **Example** (Discarding success values)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const program = Effect.asVoid(Effect.succeed(42))
*
* Effect.runSync(program) // => undefined
* ```
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const asVoid = asVoid$1;
/**
* Combines two effects sequentially and applies a function to their results to
* produce a single value.
*
* **When to use**
*
* Use when you need to run two effects sequentially and combine their results
* with a function instead of keeping the results as a tuple.
*
* **Details**
*
* Concurrency:
*
* By default, the effects are run sequentially. To execute them concurrently,
* use the `{ concurrent: true }` option.
*
* **Example** (Combining two success values with a function)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const task1 = Effect.succeed(1)
* const task2 = Effect.succeed("hello")
*
* const task3 = Effect.zipWith(
*   task1,
*   task2,
*   // Combines results into a single value
*   (number, string) => number + string.length
* )
*
* Effect.runSync(task3) // => 6
* ```
*
* @stability stable
* @category zipping
* @since 2.0.0
*/
const zipWith = zipWith$1;
const catch_ = catch_$1;
/**
* Catches and handles specific errors by their `_tag` field, which is used as a
* discriminator.
*
* **When to use**
*
* Use when you need to recover from one specific tagged error in an effect
* error channel.
*
* **Details**
*
* The error type must have a readonly `_tag` field. `catchTag` matches that
* field and only handles errors with the requested tag.
*
* **Gotchas**
*
* If the cause contains a defect, the handler is skipped and every typed error
* is converted to a defect, preserving reason order and interrupts. An
* interruption alongside a typed error does not prevent recovery.
*
* **Example** (Handling a tagged error)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* class NetworkError {
*   readonly _tag = "NetworkError"
*   constructor(readonly message: string) {}
* }
*
* class ValidationError {
*   readonly _tag = "ValidationError"
*   constructor(readonly message: string) {}
* }
*
* const task: Effect.Effect<string, NetworkError | ValidationError> =
*   Effect.fail(new NetworkError("offline"))
*
* const program = Effect.catchTag(
*   task,
*   "NetworkError",
*   (error) => Effect.succeed(`Recovered from network error: ${error.message}`)
* )
*
* Effect.runSync(program) // => "Recovered from network error: offline"
* ```
*
* @see {@link catchTags} for handling multiple tagged errors in one call
* @see {@link catchIf} for recovering from errors that match a predicate
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const catchTag = catchTag$1;
/**
* Catches a specific reason within a tagged error.
*
* **When to use**
*
* Use to handle one nested reason inside an `Effect`'s tagged error while
* preserving the parent error shape for unmatched reasons.
*
* **Details**
*
* Use this to handle nested error causes without removing the parent error
* from the error channel. The handler receives the unwrapped reason.
*
* **Gotchas**
*
* If the cause contains a defect, the handler is skipped and every typed error
* is converted to a defect, preserving reason order and interrupts. An
* interruption alongside a typed error does not prevent recovery.
*
* **Example** (Handling an error reason)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class RateLimitError extends Data.TaggedError("RateLimitError")<{
*   retryAfter: number
* }> {}
*
* class QuotaExceededError extends Data.TaggedError("QuotaExceededError")<{
*   limit: number
* }> {}
*
* class AiError extends Data.TaggedError("AiError")<{
*   reason: RateLimitError | QuotaExceededError
* }> {}
*
* const program: Effect.Effect<string, AiError> = Effect.fail(
*   new AiError({ reason: new RateLimitError({ retryAfter: 30 }) })
* )
*
* // Handle rate limits specifically
* const handled = program.pipe(
*   Effect.catchReason("AiError", "RateLimitError", (reason) =>
*     Effect.succeed(`Retry after ${reason.retryAfter}s`)
*   )
* )
*
* Effect.runSync(handled) // => "Retry after 30s"
* ```
*
* @see {@link catchReasons} for handling several nested reason tags
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const catchReason = catchReason$1;
/**
* Runs a recovery effect with the full cause of failure.
*
* **When to use**
*
* Use when you need to recover from an `Effect` by inspecting the full `Cause`,
* including recoverable failures, defects, and interruptions, instead of only
* the typed error value.
*
* **Details**
*
* The handler can recover from an interruption in the cause, such as one from
* `Effect.interrupt` or from joining an interrupted fiber.
*
* Interruption of the fiber running `catchCause` is different. In an
* interruptible region, the handler is skipped and the fiber runs its cleanup
* before exiting. A handler in an uninterruptible region can handle an
* interruption delivered in an inner interruptible region. A pending request
* alone neither invokes that handler nor adds an interruption to an unrelated
* failure while the fiber remains uninterruptible.
*
* Defects are unexpected errors that typically shouldn't be recovered from, as
* they often indicate serious issues. However, in some cases, such as
* dynamically loaded plugins, controlled recovery might be needed.
*
* **Example** (Recovering from full failure causes)
*
* ```ts import.meta.vitest
* import { Cause, Effect } from "effect"
* const output: Array<unknown> = []
*
* // An effect that might fail in different ways
* const program = Effect.die("Something went wrong")
*
* // Recover from any cause (including defects)
* const recovered = Effect.catchCause(program, (cause) => {
*   if (Cause.hasDies(cause)) {
*     return Effect.sync(() => { output.push("Caught defect") }).pipe(
*       Effect.as("Recovered from defect")
*     )
*   }
*   return Effect.succeed("Unknown error")
* })
*
* void output.push(Effect.runSync(recovered))
* output // => ["Caught defect", "Recovered from defect"]
* ```
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const catchCause = catchCause$1;
/**
* Recovers from specific errors using a `Predicate` or `Refinement`.
*
* **When to use**
*
* Use when you need to recover from errors that match a condition.
*
* **Details**
*
* Use a `Refinement` for type narrowing or a `Predicate` for simple boolean
* matching. Non-matching errors re-fail with the original cause. Defects and
* interrupts are not caught.
*
* **Gotchas**
*
* If the cause contains a defect, the handler is skipped and every typed error
* is converted to a defect, preserving reason order and interrupts. An
* interruption alongside a typed error does not prevent recovery.
*
* **Example** (Recovering when a predicate matches)
*
* ```ts import.meta.vitest
* import { Data, Effect, Filter } from "effect"
*
* class NotFound extends Data.TaggedError("NotFound")<{ id: string }> {}
*
* const program = Effect.fail(new NotFound({ id: "user-1" }))
*
* // With a refinement
* const recovered = program.pipe(
*   Effect.catchIf(
*     (error): error is NotFound => error._tag === "NotFound",
*     (error) => Effect.succeed(`missing:${error.id}`)
*   )
* )
*
* // With a Filter
* const recovered2 = program.pipe(
*   Effect.catchFilter(
*     Filter.tagged("NotFound"),
*     (error) => Effect.succeed(`missing:${error.id}`)
*   )
* )
*
* Effect.runSync(Effect.all([recovered, recovered2])) // => ['missing:user-1', 'missing:user-1']
* ```
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const catchIf = catchIf$1;
/**
* Transforms the failure value of an effect without changing its success value.
*
* **When to use**
*
* Use to translate an `Effect`'s typed failures while leaving successful values
* unchanged.
*
* **Details**
*
* Only the failure channel is transformed. The success channel and requirements
* are preserved.
*
* Maps every typed error in the cause, preserving defects, interrupts and
* reason order. Unlike typed recovery, mapping does not convert errors to defects.
*
* **Example** (Transforming the error channel)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class TaskError extends Data.TaggedError("TaskError")<{ readonly message: string }> {}
*
* //      ┌─── Effect<number, string, never>
* //      ▼
* const simulatedTask = Effect.fail("Oh no!").pipe(Effect.as(1))
*
* //      ┌─── Effect<number, TaskError, never>
* //      ▼
* const mapped = Effect.mapError(
*   simulatedTask,
*   (message) => new TaskError({ message })
* )
* Effect.runSync(Effect.flip(mapped)).message // => "Oh no!"
* ```
*
* @see {@link map} for a version that operates on the success channel.
* @see {@link mapBoth} for a version that operates on both channels.
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const mapError$2 = mapError$3;
/**
* Converts typed failures from the error channel into defects, removing the
* error type from the returned effect.
*
* **When to use**
*
* Use when you need to turn an `Effect` typed failure that represents an
* unrecoverable bug or invalid state into a defect.
*
* **Example** (Converting typed failures into defects)
*
* ```ts import.meta.vitest
* import { Data, Effect, Exit } from "effect"
*
* class DivideByZeroError extends Data.TaggedError("DivideByZeroError")<{}> {}
*
* const divide = (a: number, b: number) =>
*   b === 0
*     ? Effect.fail(new DivideByZeroError())
*     : Effect.succeed(a / b)
*
* //      ┌─── Effect<number, never, never>
* //      ▼
* const program = Effect.orDie(divide(1, 0))
*
* Effect.runSyncExit(program) // => Exit.die(new DivideByZeroError())
* ```
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const orDie = orDie$1;
/**
* Runs an effectful operation when the source effect fails, while preserving
* the original failure when the operation succeeds.
*
* **Details**
*
* Use this for logging, metrics, or other failure-side observations. If the
* operation passed to `tapError` fails, that error is also represented in the
* returned effect's error channel.
*
* **Example** (Running effects on failure)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
* const output: Array<unknown> = []
*
* // Simulate a task that fails with an error
* const task: Effect.Effect<number, string> = Effect.fail("NetworkError")
*
* // Use tapError to log the error message when the task fails
* const tapping = Effect.tapError(
*   task,
*   (error) => Effect.sync(() => { output.push(`expected error: ${error}`) })
* )
*
* void output.push(Effect.runSyncExit(tapping))
* output // => ["expected error: NetworkError", Exit.fail("NetworkError")]
* ```
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const tapError$2 = tapError$3;
/**
* Runs an effectful operation with the full `Cause` when the source effect
* fails.
*
* **When to use**
*
* Use when failure observation needs typed failures, defects, and interruptions
* rather than only the typed error value.
*
* **Details**
*
* Use this to log or inspect typed failures, defects, and interruptions. When
* the operation succeeds, the original cause is preserved. If the operation
* fails, its error is also represented in the returned effect.
*
* The observer is skipped if the running fiber is interrupted in an
* interruptible region.
*
* **Example** (Observing full failure causes)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit } from "effect"
* const output: Array<unknown> = []
*
* const task = Effect.fail("Something went wrong")
*
* const program = Effect.tapCause(
*   task,
*   (cause) => Effect.sync(() => { output.push(`Logging cause: ${Cause.squash(cause)}`) })
* )
*
* void output.push(Effect.runSyncExit(program))
* output // => ["Logging cause: Something went wrong", Exit.fail("Something went wrong")]
* ```
*
* @see {@link catchCause} for fiber interruption versus interruption in a cause
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const tapCause = tapCause$1;
/**
* Discards both the success and failure values of an effect.
*
* **When to use**
*
* Use when an effect should run for its side effects while both success and
* failure values are discarded.
*
* **Details**
*
* Use the `log` option to emit the full {@link Cause} when the effect fails,
* and `message` to prepend a custom log message.
* Set `log: "Unhandled"` to read `References.UnhandledLogLevel` when the
* failure occurs; `undefined` disables logging. Minimum log level filtering
* still applies.
*
* **Gotchas**
*
* Defects take precedence over typed errors. If the cause also contains a
* defect, the failure is not ignored and is propagated with every typed error
* converted to a defect. An interruption alongside a typed error does not
* prevent the error from being ignored.
*
* **Example** (Discarding success and failure values)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* //      ┌─── Effect<number, string, never>
* //      ▼
* const task = Effect.fail("Uh oh!").pipe(Effect.as(5))
*
* //      ┌─── Effect<void, never, never>
* //      ▼
* const program = task.pipe(Effect.ignore)
* Effect.runSync(program) // => undefined
* ```
*
* **Example** (Logging failures while ignoring results)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const task = Effect.fail("Uh oh!")
*
* const program = task.pipe(Effect.ignore)
* Effect.runSync(program) // => undefined
* ```
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const ignore = ignore$1;
/**
* Ignores the effect's failure cause, including defects and interruptions.
*
* **When to use**
*
* Use when a best-effort effect should never fail, even from defects or
* interruption, and optional cause logging is enough.
*
* **Details**
*
* Use the `log` option to emit the full {@link Cause} when the effect fails,
* and `message` to prepend a custom log message.
* Set `log: "Unhandled"` to read `References.UnhandledLogLevel` when the
* failure occurs; `undefined` disables logging. Minimum log level filtering
* still applies.
*
* **Example** (Ignoring failures and logging causes)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const task = Effect.fail("boom")
*
* const program = task.pipe(Effect.ignoreCause)
* Effect.runSync(program) // => undefined
* ```
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const ignoreCause = ignoreCause$1;
/**
* Returns an effect that suspends the current fiber for the specified duration
* using the context's `Clock`, without blocking a JavaScript thread.
*
* **Example** (Pausing without blocking)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.gen(function*() {
*   yield* Effect.sync(() => { output.push("Start") })
*   yield* Effect.sleep(0)
*   yield* Effect.sync(() => { output.push("End") })
* })
*
* await Effect.runPromise(program)
* output // => ["Start", "End"]
* ```
*
* @stability stable
* @category delays & timeouts
* @since 2.0.0
*/
const sleep = sleep$1;
/**
* Races two effects and returns the result of the first one to complete, whether
* it succeeds or fails.
*
* **When to use**
*
* Use when any completion, including failure, should decide the race.
*
* **Details**
*
* The losing effect is interrupted if it is still running. `onWinner` can
* observe the winning fiber.
*
* Any contender the race starts is initially interruptible, even when the race
* runs in an uninterruptible region.
*
* The returned effect completes only after the interrupted participants have
* finished, including their finalizers.
*
* **Gotchas**
*
* If a losing effect enters its own uninterruptible region, the race waits
* for that region to finish. The losing result is discarded.
*
* Waiting for fiber cleanup does not ensure external work stops: a Promise
* can keep running unless the operation honors cancellation. Fibers started
* with `forkDetach` are not awaited.
*
* **Example** (Observing the winning fiber)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const fastFail = Effect.fail("fast-fail")
* const slowSuccess = Effect.never
*
* const program = Effect.gen(function*() {
*   const message = yield* Effect.match(Effect.raceFirst(fastFail, slowSuccess), {
*     onFailure: (error) => `failed: ${error}`,
*     onSuccess: (value) => `succeeded: ${value}`
*   })
*   yield* Effect.sync(() => { output.push(message) })
* })
*
* await Effect.runPromise(program)
* output // => ["failed: fast-fail"]
* ```
*
* @stability stable
* @category racing
* @since 2.0.0
*/
const raceFirst = raceFirst$1;
/**
* Handles failures with access to the cause and allows performing side effects.
*
* **When to use**
*
* Use when you need to fold an `Effect` with effectful success handlers and
* `Cause`-aware failure handlers.
*
* **Details**
*
* The `matchCauseEffect` function works similarly to {@link matchCause}, but it
* also allows you to perform additional side effects based on the failure
* cause. This function provides access to the complete cause of the failure,
* making it possible to differentiate between various failure types, and allows
* you to respond accordingly while performing side effects (like logging or
* other operations).
*
* The failure handler is skipped if the running fiber is interrupted in an
* interruptible region.
*
* **Example** (Effectfully matching on causes)
*
* ```ts import.meta.vitest
* import { Cause, Data, Effect, Result } from "effect"
* const output: Array<unknown> = []
*
* class TaskError extends Data.TaggedError("TaskError")<{ readonly message: string }> {}
*
* const task = Effect.fail(new TaskError({ message: "Task failed" }))
*
* const program = Effect.matchCauseEffect(task, {
*   onFailure: (cause) =>
*     Effect.gen(function*() {
*       if (Cause.hasFails(cause)) {
*         const error = Cause.findError(cause)
*         if (Result.isSuccess(error)) {
*           yield* Effect.sync(() => { output.push(`Handling error: ${error.success.message}`) })
*         }
*         return "recovered from error"
*       } else {
*         yield* Effect.sync(() => { output.push("Handling interruption or defect") })
*         return "recovered from interruption/defect"
*       }
*     }),
*   onSuccess: (value) =>
*     Effect.gen(function*() {
*       yield* Effect.sync(() => { output.push(`Success: ${value}`) })
*       return `processed ${value}`
*     })
* })
*
* void output.push(Effect.runSync(program))
* output // => ["Handling error: Task failed", "recovered from error"]
* ```
*
* @see {@link catchCause} for fiber interruption versus interruption in a cause
* @see {@link matchCause} if you don't need side effects and only want to handle the result or failure.
* @see {@link matchEffect} if you don't need to handle the cause of the failure.
*
* @stability stable
* @category pattern matching
* @since 2.0.0
*/
const matchCauseEffect = matchCauseEffect$1;
/**
* Handles both success and failure by running effectful handlers.
*
* **When to use**
*
* Use when you need to handle an `Effect`'s failure or success with handlers
* that return effects.
*
* **Details**
*
* Use `matchEffect` when either branch needs to return an `Effect`, such as
* performing logging, recovery, notification, or other effectful work. The
* returned effect succeeds or fails according to the handler that is run.
*
* **Gotchas**
*
* If the cause contains a defect, the handler is skipped and every typed error
* is converted to a defect, preserving reason order and interrupts. An
* interruption alongside a typed error does not prevent recovery.
*
* **Example** (Matching success and failure with effectful handlers)
*
* ```ts import.meta.vitest
* import { Data, Effect } from "effect"
*
* class ExampleError extends Data.TaggedError("ExampleError")<{ readonly message: string }> {}
*
* const success: Effect.Effect<number, ExampleError> = Effect.succeed(42)
* const failure: Effect.Effect<number, ExampleError> = Effect.fail(
*   new ExampleError({ message: "Uh oh!" })
* )
*
* const program1 = Effect.matchEffect(success, {
*   onFailure: (error) =>
*     Effect.succeed(`failure: ${error.message}`),
*   onSuccess: (value) =>
*     Effect.succeed(`success: ${value}`)
* })
*
* Effect.runSync(program1) // => "success: 42"
*
* const program2 = Effect.matchEffect(failure, {
*   onFailure: (error) =>
*     Effect.succeed(`failure: ${error.message}`),
*   onSuccess: (value) =>
*     Effect.succeed(`success: ${value}`)
* })
*
* Effect.runSync(program2) // => "failure: Uh oh!"
* ```
*
* @see {@link match} if you don't need side effects and only want to handle the
* result or failure.
* @stability stable
* @category pattern matching
* @since 2.0.0
*/
const matchEffect = matchEffect$2;
/**
* Provides dependencies to an effect using layers or a context. A layer already
* built by an enclosing `provide` or runtime is reused. Sibling `provide` calls
* build their own copies. Use `options.local` to build a fresh layer subtree.
*
* **Example** (Providing dependencies with a layer)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer } from "effect"
*
* interface Database {
*   readonly query: (sql: string) => Effect.Effect<string>
* }
*
* const Database = Context.Service<Database>("Database")
*
* const DatabaseLayer = Layer.succeed(Database)({
*   query: Effect.fn("Database.query")((sql: string) => Effect.succeed(`Result for: ${sql}`))
* })
*
* const program = Effect.gen(function*() {
*   const db = yield* Database
*   return yield* db.query("SELECT * FROM users")
* })
*
* const provided = Effect.provide(program, DatabaseLayer)
*
* await Effect.runPromise(provided) // => "Result for: SELECT * FROM users"
* ```
*
* @stability stable
* @category providing services
* @since 2.0.0
*/
const provide = provide$1;
/**
* Provides a context to an effect, fulfilling its service requirements.
*
* **Details**
*
* This function provides multiple services at once by supplying a context
* that contains all the required services. It removes the provided services
* from the effect's requirements, making them available to the effect.
*
* **Example** (Providing a complete context)
*
* ```ts import.meta.vitest
* import { Context, Effect } from "effect"
* const output: Array<unknown> = []
*
* // Define service keys
* const Logger = Context.Service<{
*   log: (msg: string) => void
* }>("Logger")
* const Database = Context.Service<{
*   query: (sql: string) => string
* }>("Database")
*
* // Create a context with multiple services
* const context = Context.make(Logger, { log: (message) => { output.push(message) } })
*   .pipe(Context.add(Database, { query: () => "result" }))
*
* // An effect that requires both services
* const program = Effect.gen(function*() {
*   const logger = yield* Effect.service(Logger)
*   const db = yield* Effect.service(Database)
*   logger.log("Querying database")
*   return db.query("SELECT * FROM users")
* })
*
* const provided = Effect.provideContext(program, context)
* void output.push(Effect.runSync(provided))
* output // => ["Querying database", "result"]
* ```
*
* @stability stable
* @category providing services
* @since 4.0.0
*/
const provideContext = provideContext$1;
/**
* Optionally accesses a service from the environment.
*
* **When to use**
*
* Use to read an optional dependency from the current context without making
* that dependency part of the effect's required environment.
*
* **Details**
*
* This function attempts to access a service from the environment. If the
* service is available, it returns `Some(service)`. If the service is not
* available, it returns `None`. Unlike `service`, this function does not
* require the service to be present in the environment.
*
* **Example** (Accessing an optional service)
*
* ```ts import.meta.vitest
* import { Context, Effect, Option } from "effect"
* const output: Array<unknown> = []
*
* // Define a service key
* const Logger = Context.Service<{
*   log: (msg: string) => void
* }>("Logger")
*
* // Use serviceOption to optionally access the logger
* const program = Effect.gen(function*() {
*   const maybeLogger = yield* Effect.serviceOption(Logger)
*
*   if (Option.isSome(maybeLogger)) {
*     maybeLogger.value.log("Service is available")
*   } else {
*     void output.push("Service not available")
*   }
* })
*
* Effect.runSync(program)
* output // => ["Service not available"]
* ```
*
* @stability stable
* @category accessors
* @since 2.0.0
*/
const serviceOption = serviceOption$1;
/**
* Returns the current scope for resource management.
*
* **Example** (Accessing the current scope)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.gen(function*() {
*   const currentScope = yield* Effect.scope
*   yield* Effect.sync(() => { output.push("Got scope for resource management") })
*
*   // Use the scope to manually manage resources if needed
*   const resource = yield* Effect.acquireRelease(
*     Effect.sync(() => { output.push("Acquiring resource") }).pipe(Effect.as("resource")),
*     () => Effect.sync(() => { output.push("Releasing resource") })
*   )
*
*   return resource
* })
*
* void output.push(Effect.runSync(Effect.scoped(program)))
* output // => ["Got scope for resource management", "Acquiring resource", "Releasing resource", "resource"]
* ```
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const scope = scope$1;
/**
* Runs an effect with a scope that closes when the effect completes.
*
* **When to use**
*
* Use to acquire scoped resources for the duration of a single workflow.
*
* **Details**
*
* Finalizers for resources acquired inside the workflow run as soon as the
* workflow completes, whether by success, failure, or interruption.
*
* **Example** (Running a scoped acquisition)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const resource = Effect.acquireRelease(
*   Effect.sync(() => { output.push("Acquiring resource") }).pipe(Effect.as("resource")),
*   () => Effect.sync(() => { output.push("Releasing resource") })
* )
*
* const program = Effect.scoped(
*   Effect.gen(function*() {
*     const res = yield* resource
*     yield* Effect.sync(() => { output.push(`Using ${res}`) })
*     return res
*   })
* )
*
* Effect.runSync(program)
* output // => ["Acquiring resource", "Using resource", "Releasing resource"]
* ```
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const scoped = scoped$1;
/**
* Creates a scoped effect by providing access to the scope.
*
* **When to use**
*
* Use when resource acquisition needs direct access to the scope being created,
* for example to register finalizers manually.
*
* **Example** (Working with an explicit scope)
*
* ```ts import.meta.vitest
* import { Effect, Scope } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.scopedWith((scope) =>
*   Effect.gen(function*() {
*     yield* Effect.sync(() => { output.push("Inside scoped context") })
*
*     // Manually add a finalizer to the scope
*     yield* Scope.addFinalizer(scope, Effect.sync(() => { output.push("Manual finalizer") }))
*
*     // Create a scoped resource
*     const resource = yield* Effect.scoped(
*       Effect.acquireRelease(
*         Effect.sync(() => { output.push("Acquiring resource") }).pipe(Effect.as("resource")),
*         () => Effect.sync(() => { output.push("Releasing resource") })
*       )
*     )
*
*     return resource
*   })
* )
*
* void output.push(Effect.runSync(program))
* output // => ["Inside scoped context", "Acquiring resource", "Releasing resource", "Manual finalizer", "resource"]
* ```
*
* @stability stable
* @category resource management
* @since 3.11.0
*/
const scopedWith = scopedWith$1;
/**
* Constructs a scoped resource from an acquisition effect and a release
* finalizer.
*
* **When to use**
*
* Use to acquire a scoped resource with an explicit release finalizer.
*
* **Details**
*
* After successful acquisition, release is registered on the scope. If the
* scope is open, `Scope.close` runs it according to the scope's finalizer
* strategy and passes it the closing `Exit`. If the scope is already closed,
* release runs immediately with that `Exit`.
*
* By default, acquisition is protected by an uninterruptible region. Pass
* `{ interruptible: true }` to allow the acquisition effect to be interrupted.
*
* **Example** (Acquiring and releasing a resource)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
* const output: Array<unknown> = []
*
* // Simulate a resource that needs cleanup
* interface FileHandle {
*   readonly path: string
*   readonly content: string
* }
*
* // Acquire a file handle
* const acquire = Effect.gen(function*() {
*   yield* Effect.sync(() => { output.push("Opening file") })
*   return { path: "/tmp/file.txt", content: "file content" }
* })
*
* // Release the file handle
* const release = (handle: FileHandle, exit: Exit.Exit<unknown, unknown>) =>
*   Effect.sync(() => { output.push(
*     `Closing file ${handle.path} with exit: ${
*       Exit.isSuccess(exit) ? "success" : "failure"
*     }`
*   ) })
*
* // Create a scoped resource
* const resource = Effect.acquireRelease(acquire, release)
*
* // Use the resource within a scope
* const program = Effect.scoped(
*   Effect.gen(function*() {
*     const handle = yield* resource
*     yield* Effect.sync(() => { output.push(`Using file: ${handle.path}`) })
*     return handle.content
*   })
* )
*
* void output.push(Effect.runSync(program))
* output // => ["Opening file", "Using file: /tmp/file.txt", "Closing file /tmp/file.txt with exit: success", "file content"]
* ```
*
* @see {@link acquireDisposable} for resources that implement JavaScript disposal protocols
* @see {@link acquireUseRelease} for bracketing acquire, use, and release in one effect
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const acquireRelease = acquireRelease$1;
/**
* Adds a finalizer to the current scope.
*
* **When to use**
*
* Use to register low-level cleanup in the current scope.
*
* **Details**
*
* If the scope is open, `Scope.close` runs the finalizer according to the
* scope's finalizer strategy and passes it the closing `Exit`. If the scope is
* already closed, the finalizer runs immediately with that `Exit`.
*
* **Example** (Registering scope finalizers)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.scoped(
*   Effect.gen(function*() {
*     // Add a finalizer that runs when the scope closes
*     yield* Effect.addFinalizer((exit) =>
*       Effect.sync(() => { output.push(
*         Exit.isSuccess(exit)
*           ? "Cleanup: Operation completed successfully"
*           : "Cleanup: Operation failed, cleaning up resources"
*       ) })
*     )
*
*     yield* Effect.sync(() => { output.push("Performing main operation...") })
*
*     // This could succeed or fail
*     return "operation result"
*   })
* )
*
* void output.push(Effect.runSync(program))
* output // => ["Performing main operation...", "Cleanup: Operation completed successfully", "operation result"]
* ```
*
* @see {@link acquireRelease} for resource acquisition with a release finalizer
* @see {@link ensuring} for attaching a finalizer to one effect
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const addFinalizer = addFinalizer$2;
/**
* Returns an effect that, if this effect _starts_ execution, then the
* specified `finalizer` is guaranteed to be executed, whether this effect
* succeeds, fails, or is interrupted.
*
* **Details**
*
* Finalizers offer very powerful guarantees, but they are low-level, and
* should generally not be used for releasing resources. For higher-level
* logic built on `ensuring`, see the `acquireRelease` family of methods.
*
* Like {@link onExit} cleanup, the finalizer runs in an uninterruptible region.
*
* **Example** (Always running cleanup)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const task = Effect.gen(function*() {
*   yield* Effect.sync(() => { output.push("Task started") })
*   yield* Effect.sync(() => { output.push("Task completed") })
*   return 42
* })
*
* // Ensure cleanup always runs, regardless of success or failure
* const program = Effect.ensuring(
*   task,
*   Effect.sync(() => { output.push("Cleanup: This always runs!") })
* )
*
* void output.push(Effect.runSync(program))
* output // => ["Task started", "Task completed", "Cleanup: This always runs!", 42]
* ```
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const ensuring = ensuring$1;
/**
* Runs the specified effect if this effect fails, providing the error to the
* effect if it exists. The provided effect will not be interrupted.
*
* **Example** (Running cleanup on failure)
*
* ```ts import.meta.vitest
* import { Cause, Data, Effect, Exit } from "effect"
* const output: Array<unknown> = []
*
* class TaskError extends Data.TaggedError("TaskError")<{ readonly message: string }> {}
*
* const error = new TaskError({ message: "Something went wrong" })
* const task = Effect.fail(error)
*
* const program = Effect.onError(
*   task,
*   (cause) => Effect.sync(() => { output.push(`Cleanup on error: ${Cause.squash(cause)}`) })
* )
*
* void output.push(Effect.runSyncExit(program))
* output // => ["Cleanup on error: TaskError: Something went wrong", Exit.fail(error)]
* ```
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const onError = onError$1;
/**
* Runs an optional finalizer with the effect's `Exit` value when the effect
* completes.
*
* **When to use**
*
* Use when you are building a low-level `Effect` operator that must inspect the
* source effect's `Exit`, may skip finalization by returning `undefined`, or
* must choose whether finalization is forced into an uninterruptible region.
*
* **Details**
*
* This low-level operator preserves the source effect's result unless the
* finalizer fails. If both the source effect and the finalizer fail, the two
* causes are merged. Prefer `onExit` for normal cleanup logic.
*
* @see {@link onExit} for ordinary exit-aware cleanup whose finalizer always returns an effect
*
* @stability stable
* @category resource management
* @since 4.0.0
*/
const onExitPrimitive = onExitPrimitive$1;
/**
* Ensures that a cleanup function runs whether this effect succeeds, fails, or
* is interrupted.
*
* **Details**
*
* If both the effect and the cleanup function fail, the two causes are merged.
*
* Cleanup runs in an uninterruptible region. `Fiber.interrupt` waits for it
* to finish. Wrap a part of cleanup in `Effect.interruptible` to allow that
* part to be interrupted.
*
* **Gotchas**
*
* If interruption is already pending, a part of cleanup wrapped in
* `Effect.interruptible` is interrupted before it starts.
*
* **Example** (Observing every exit)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
* const output: Array<unknown> = []
*
* const task = Effect.succeed(42)
*
* const program = Effect.onExit(task, (exit) =>
*   Effect.sync(() => { output.push(
*     Exit.isSuccess(exit)
*       ? `Task succeeded with: ${exit.value}`
*       : `Task failed: ${Exit.isFailure(exit) ? exit.cause : "interrupted"}`
*   ) }))
*
* void output.push(Effect.runSync(program))
* output // => ["Task succeeded with: 42", 42]
* ```
*
* @stability stable
* @category resource management
* @since 2.0.0
*/
const onExit = onExit$1;
/**
* Returns an effect that lazily computes a result and caches it for subsequent
* evaluations.
*
* **When to use**
*
* Use when you need an expensive or time-consuming operation to be evaluated
* once and reused by later callers.
*
* **Details**
*
* This function wraps an effect and ensures that its result is computed only
* once. Once the result is computed, it is cached, meaning that subsequent
* evaluations of the same effect will return the cached result without
* re-executing the logic.
*
* Concurrent callers share the pending computation, which is interrupted only
* once every caller waiting on it has been interrupted. Interrupted
* computations are never cached, so the next evaluation starts a fresh
* computation.
*
* **Example** (Memoizing an effect until invalidated)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
* const record = (value: unknown) => Effect.sync(() => { output.push(value) })
*
* let i = 1
* const expensiveTask = Effect.sync(() => {
*   void output.push("expensive task...")
*   return `result ${i++}`
* })
*
* const program = Effect.gen(function*() {
*   void output.push("non-cached version:")
*   yield* expensiveTask.pipe(Effect.andThen(record))
*   yield* expensiveTask.pipe(Effect.andThen(record))
*   void output.push("cached version:")
*   const cached = yield* Effect.cached(expensiveTask)
*   yield* cached.pipe(Effect.andThen(record))
*   yield* cached.pipe(Effect.andThen(record))
* })
*
* await Effect.runPromise(program)
* output // => ["non-cached version:", "expensive task...", "result 1", "expensive task...", "result 2", "cached version:", "expensive task...", "result 3", "result 3"]
* ```
*
* @see {@link cachedWithTTL} for a similar function that includes a
* time-to-live duration for the cached value.
* @see {@link cachedInvalidateWithTTL} for a similar function that includes an
* additional effect for manually invalidating the cached value.
* @stability stable
* @category caching
* @since 2.0.0
*/
const cached = cached$1;
/**
* Fails with an `Interrupt` reason that names the current fiber. This does not
* request interruption of the fiber itself, so a cause handler can recover.
*
* **Example** (Creating an interrupted effect)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const program = Effect.gen(function*() {
*   return yield* Effect.interrupt
*   yield* Effect.succeed("This won't execute and is unreachable")
* })
*
* Effect.runSyncExit(program)._tag // => "Failure"
* ```
*
* @see {@link catchCause} for recovering from an interruption in the cause
*
* @stability stable
* @category interruption
* @since 2.0.0
*/
const interrupt$1 = interrupt$3;
/**
* Runs an effect in an uninterruptible region.
*
* **Details**
*
* An interruption request remains pending while the fiber is uninterruptible.
* It takes effect when the fiber returns to an interruptible region or enters
* one explicitly with `interruptible`.
*
* **Example** (Preventing interruption)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const criticalTask = Effect.gen(function*() {
*   yield* Effect.sync(() => { output.push("Starting critical section...") })
*   yield* Effect.sync(() => { output.push("Critical section completed") })
* })
*
* const program = Effect.uninterruptible(criticalTask)
*
* Effect.runSync(program)
* output // => ["Starting critical section...", "Critical section completed"]
* ```
*
* @stability stable
* @category interruption
* @since 2.0.0
*/
const uninterruptible = uninterruptible$1;
/**
* Disables interruption and provides a restore function to restore the
* interruptible state within the effect.
*
* **Details**
*
* `restore(effect)` runs `effect` in the surrounding region. If that region
* was interruptible, a pending interruption takes effect before `effect`
* starts; if it was uninterruptible, the request remains pending.
*
* **Example** (Restoring interruption in protected regions)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.uninterruptibleMask((restore) =>
*   Effect.gen(function*() {
*     yield* Effect.sync(() => { output.push("Uninterruptible phase...") })
*     // Restore interruptibility for this part
*     yield* restore(
*       Effect.gen(function*() {
*         yield* Effect.sync(() => { output.push("Interruptible phase...") })
*       })
*     )
*
*     yield* Effect.sync(() => { output.push("Back to uninterruptible") })
*   })
* )
*
* Effect.runSync(program)
* output // => ["Uninterruptible phase...", "Interruptible phase...", "Back to uninterruptible"]
* ```
*
* @see {@link uninterruptible} for how regions defer interruption
*
* @stability stable
* @category interruption
* @since 2.0.0
*/
const uninterruptibleMask = uninterruptibleMask$1;
/**
* Repeats this effect forever (until the first error).
*
* **Example** (Repeating forever)
*
* ```ts import.meta.vitest
* import { Effect, Option } from "effect"
*
* const program = Effect.forever(Effect.never).pipe(Effect.timeoutOption(0))
* await Effect.runPromise(program) // => Option.none()
* ```
*
* @stability stable
* @category repetition
* @since 2.0.0
*/
const forever = forever$1;
/**
* Forks this effect into a child fiber and returns its handle.
*
* **Details**
*
* You can use the `forkChild` method whenever you want to execute an effect in a
* new fiber, concurrently and without "blocking" the fiber executing other
* effects. Using fibers can be tricky, so instead of using this method
* directly, consider higher-level methods such as `Effect.race`,
* `Effect.raceFirst`, or `Effect.all` with a concurrency option.
*
* The fiber returned by this method has methods to interrupt the fiber and to
* wait for it to finish executing the effect. See `Fiber` for more
* information.
*
* Whenever you use this method to launch a new fiber, the new fiber is
* attached to the parent fiber's scope. This means when the parent fiber
* terminates, the child fiber will be terminated as well, ensuring that no
* fibers leak. This behavior is called "auto supervision", and if this
* behavior is not desired, you may use the `forkDetach` or `forkIn` methods.
*
* Fork options:
*
* - `startImmediately` defaults to `false`: the fork returns before the new
*   fiber runs, without promising a scheduler turn. With `true`, the fiber
*   runs synchronously until it suspends, yields, or completes before the fork
*   returns.
* - `uninterruptible` defaults to `false`, even in an uninterruptible caller.
*   With `true`, the fiber starts uninterruptible: `Fiber.interrupt` waits for
*   completion without replacing its result. Explicit `Effect.interruptible`
*   regions can still be interrupted. `"inherit"` copies the caller's
*   interruptibility at the fork.
*
* **Example** (Forking a child fiber)
*
* ```ts import.meta.vitest
* import { Effect, Fiber } from "effect"
*
* const task = Effect.succeed("result")
*
* const program = Effect.gen(function*() {
*   const fiber = yield* task.pipe(Effect.forkChild)
*   const result = yield* Fiber.join(fiber)
*   return result
* })
*
* await Effect.runPromise(program) // => "result"
* ```
*
* @stability stable
* @category forking
* @since 4.0.0
*/
const forkChild = forkChild$1;
/**
* Forks the effect in the specified scope. The fiber will be interrupted
* when the scope is closed.
*
* **Details**
*
* The scope owns the fiber, not the forker: it can outlive the forker's
* completion or interruption. Closing the scope from another fiber interrupts
* it and waits for completion, including finalizers.
*
* Forking and registration are interruption-safe: interrupting the forker
* cannot leave the new fiber outside the scope. If the scope is already
* closed, the effect is not started and the returned fiber is interrupted.
*
* Fork options:
*
* - `startImmediately` defaults to `false`: the fork returns before the new
*   fiber runs, without promising a scheduler turn. With `true`, the fiber
*   runs synchronously until it suspends, yields, or completes before the fork
*   returns.
* - `uninterruptible` defaults to `false`, even in an uninterruptible caller.
*   With `true`, the fiber starts uninterruptible: `Fiber.interrupt` waits for
*   completion without replacing its result. Explicit `Effect.interruptible`
*   regions can still be interrupted. `"inherit"` copies the caller's
*   interruptibility at the fork.
*
* **Gotchas**
*
* A fiber that closes its own scope is not interrupted or awaited by that
* close. An uninterruptible fiber can delay scope closure.
*
* **Example** (Forking into a supplied scope)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const task = Effect.never
*
* const program = Effect.scoped(
*   Effect.gen(function*() {
*     const scope = yield* Effect.scope
*     const fiber = yield* Effect.forkIn(task, scope)
*     // Fiber will be interrupted when scope closes
*     return "done"
*   })
* )
*
* await Effect.runPromise(program) // => "done"
* ```
*
* @stability stable
* @category forking
* @since 2.0.0
*/
const forkIn = forkIn$1;
/**
* Forks the fiber in a `Scope`, interrupting it when the scope is closed.
*
* **Details**
*
* The scope owns the fiber, not the forker: it can outlive the forker's
* completion or interruption. Closing the scope from another fiber interrupts
* it and waits for completion, including finalizers.
*
* Forking and registration are interruption-safe: interrupting the forker
* cannot leave the new fiber outside the scope. If the scope is already
* closed, the effect is not started and the returned fiber is interrupted.
*
* Fork options:
*
* - `startImmediately` defaults to `false`: the fork returns before the new
*   fiber runs, without promising a scheduler turn. With `true`, the fiber
*   runs synchronously until it suspends, yields, or completes before the fork
*   returns.
* - `uninterruptible` defaults to `false`, even in an uninterruptible caller.
*   With `true`, the fiber starts uninterruptible: `Fiber.interrupt` waits for
*   completion without replacing its result. Explicit `Effect.interruptible`
*   regions can still be interrupted. `"inherit"` copies the caller's
*   interruptibility at the fork.
*
* **Gotchas**
*
* A fiber that closes its own scope is not interrupted or awaited by that
* close. An uninterruptible fiber can delay scope closure.
*
* **Example** (Forking into the current scope)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const backgroundTask = Effect.never
*
* const program = Effect.scoped(
*   Effect.gen(function*() {
*     yield* backgroundTask.pipe(Effect.forkScoped)
*
*     // Fiber will be interrupted when scope closes
*     return "scope completed"
*   })
* )
*
* await Effect.runPromise(program) // => "scope completed"
* ```
*
* @stability stable
* @category forking
* @since 2.0.0
*/
const forkScoped = forkScoped$1;
/**
* Runs an effect in the background, returning a fiber that can
* be observed or interrupted.
*
* **When to use**
*
* Use when you need to start an effect in the background and receive a fiber.
*
* **Details**
*
* The fiber starts immediately and runs synchronously until it suspends,
* yields, or completes. It starts interruptible unless `uninterruptible: true`
* is set.
*
* **Example** (Running an effect in the background)
*
* ```ts import.meta.vitest
* import { Effect, Fiber } from "effect"
* const output: Array<unknown> = []
*
* //      ┌─── Effect<string, never, never>
* //      ▼
* const program = Effect.sync(() => { output.push("running...") }).pipe(Effect.as("done"))
*
* //      ┌─── Fiber<string, never>
* //      ▼
* const fiber = Effect.runFork(program)
*
* void output.push(await Effect.runPromise(Fiber.join(fiber)))
* output // => ["running...", "done"]
* ```
*
* @see {@link RunOptions} for configuring the fiber
* @see {@link forkChild} for starting a child of the current fiber
* @stability stable
* @category running
* @since 2.0.0
*/
const runFork = runFork$1;
/**
* Runs an effect in the background with the provided services.
*
* **When to use**
*
* Use when an effect still requires services, you already have a `Context`, and
* you want a background fiber.
*
* **Details**
*
* The fiber starts immediately and runs synchronously until it suspends,
* yields, or completes. It starts interruptible unless `uninterruptible: true`
* is set.
*
* **Example** (Running with services in the background)
*
* ```ts import.meta.vitest
* import { Context, Effect, Fiber } from "effect"
* const output: Array<unknown> = []
*
* interface Logger {
*   log: (message: string) => void
* }
*
* const Logger = Context.Service<Logger>("Logger")
*
* const services = Context.make(Logger, {
*   log: (message) => void output.push(message)
* })
*
* const program = Effect.gen(function*() {
*   const logger = yield* Logger
*   logger.log("Hello from service!")
*   return "done"
* })
*
* const fiber = Effect.runForkWith(services)(program)
* void output.push(await Effect.runPromise(Fiber.join(fiber)))
* output // => ["Hello from service!", "done"]
* ```
*
* @see {@link RunOptions} for configuring the fiber
* @see {@link forkChild} for starting a child of the current fiber
* @stability stable
* @category running
* @since 4.0.0
*/
const runForkWith = runForkWith$1;
/**
* Runs an effect synchronously and captures the outcome safely as an `Exit` type, which
* represents the outcome (success or failure) of the effect.
*
* **When to use**
*
* Use to find out whether an effect succeeded or failed,
* including any defects, without dealing with asynchronous operations.
*
* **Details**
*
* The `Exit` type represents the result of the effect. Successful effects are
* wrapped in `Success`, and failed effects are wrapped in `Failure` with a
* `Cause`.
*
* If the effect contains asynchronous operations, `runSyncExit` will
* return an `Failure` with a `Die` cause, indicating that the effect cannot be
* resolved synchronously.
*
* **Example** (Observing synchronous results as Exit)
*
* ```ts import.meta.vitest
* import { Effect, Exit } from "effect"
*
* Effect.runSyncExit(Effect.succeed(1)) // => Exit.succeed(1)
*
* Effect.runSyncExit(Effect.fail("my error")) // => Exit.fail("my error")
* ```
*
* **Example** (Capturing async work as a Die cause)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit } from "effect"
*
* const exit = Effect.runSyncExit(Effect.promise(() => Promise.resolve(1)))
* const isAsyncDie = Exit.isFailure(exit) && Exit.hasDies(exit) && exit.cause.reasons.some(
*   (reason) => Cause.isDieReason(reason) && Cause.isAsyncFiberError(reason.defect)
* )
*
* isAsyncDie // => true
* ```
*
* @see {@link runSync} for a version that throws on failure.
*
* @stability stable
* @category running
* @since 2.0.0
*/
const runSyncExit = runSyncExit$1;
/**
* Creates an Effect-returning function without tracing.
*
* **When to use**
*
* Use when you are defining a reusable Effect function whose implementation
* would otherwise be a normal function returning {@link gen}, especially when
* tracing spans or stack-frame capture are not needed.
*
* **Details**
*
* Compared to a plain function that returns {@link gen}, `Effect.fnUntraced`
* reuses the generator body instead of allocating a fresh generator closure
* around the arguments on every call. It does not record an Effect stack-frame
* boundary and does not create tracing spans. Use {@link fn} when you need
* those stack frames or spans. Additional arguments after the generator body
* act like `pipe` transforms: each transform receives the previous result and
* the original function arguments. Generator bodies may declare a `this`
* parameter; pass `{ self }` before the body to bind `this` when the function
* is created. Annotate the generator return type with
* `Effect.fn.Return<A, E, R>` when the produced `Effect` type needs to be
* stated explicitly.
*
* **Example** (Defining untraced effect functions)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fnUntraced(function*(
*   value: string
* ) {
*   return yield* Effect.succeed(value.length)
* })
*
* //      ┌─── Effect.Effect<number>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => 5
* ```
*
* **Example** (Transforming the returned Effect)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fnUntraced(
*   function*(value: string) {
*     return yield* Effect.succeed(value.length)
*   },
*   (effect, value) =>
*     effect.pipe(Effect.map((length) => `${value}: ${length}`))
* )
*
* //      ┌─── Effect.Effect<string>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => "hello: 5"
* ```
*
* **Example** (Annotating an untraced non-parametric function)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fnUntraced(function*(
*   value: string
* ): Effect.fn.Return<number> {
*   return yield* Effect.succeed(value.length)
* })
*
* //      ┌─── Effect.Effect<number>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => 5
* ```
*
* **Example** (Annotating an untraced parametric function)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fnUntraced(function*<A>(
*   value: A
* ): Effect.fn.Return<A> {
*   return yield* Effect.succeed(value)
* })
*
* //      ┌─── Effect.Effect<string>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => "hello"
* ```
*
* @stability stable
* @category constructors
* @since 3.12.0
*/
const fnUntraced = fnUntraced$1;
/**
* Creates a reusable traced function from an Effect body.
*
* **When to use**
*
* Use when you are defining a reusable Effect function whose implementation
* would otherwise be a normal function returning {@link gen}, and you want
* tracing spans or stack-frame capture.
*
* **Details**
*
* Compared to a plain function that returns {@link gen}, `Effect.fn` reuses the
* generator body instead of allocating a fresh generator closure around the
* arguments on every call. Call `Effect.fn(body, ...)` for a generic
* stack-frame boundary without creating a span. Call
* `Effect.fn("operationName", options?)(body, ...)` when that boundary should
* have a readable operation name and the returned `Effect` should create a
* tracing span when run. {@link SpanOptionsNoTrace} configures span metadata
* such as attributes, links, parent or root selection, kind, sampling, and log
* level. Each call captures its call-site stack, which is costly on hot paths.
* Pass `captureStackTrace: false` in the named form's options, or call
* `Effect.fn({ captureStackTrace: false })(body, ...)`, to skip it while
* keeping the definition location and, for the named form, the tracing span.
* Additional arguments after the generator body act like `pipe` transforms:
* each transform receives the previous result and the original
* function arguments. When those transforms return an `Effect`, the returned
* effect includes stack-frame metadata and, for the named form, a tracing span.
* Generator bodies may declare a `this` parameter; pass `{ self }` before the
* body to bind `this` when the function is created.
*
* **Example** (Defining traced effect functions)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fn("calculateLength")(function*(value: string) {
*   return yield* Effect.succeed(value.length)
* })
*
* //      ┌─── Effect.Effect<number>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => 5
* ```
*
* **Example** (Transforming the returned Effect)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fn("formatLength")(
*   function*(value: string) {
*     return yield* Effect.succeed(value.length)
*   },
*   (effect, value) =>
*     effect.pipe(Effect.map((length) => `${value}: ${length}`))
* )
*
* //      ┌─── Effect.Effect<string>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => "hello: 5"
* ```
*
* **Example** (Binding this)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* class Counter {
*   count = 0
*
*   increment = Effect.fn("Counter.increment")(
*     { self: this },
*     function*(this: Counter, by: number) {
*       this.count += by
*       return yield* Effect.succeed(this.count)
*     }
*   )
* }
*
* const counter = new Counter()
*
* //      ┌─── Effect.Effect<number>
* //      ▼
* const program = counter.increment(1)
* Effect.runSync(program) // => 1
* ```
*
* **Example** (Annotating a traced non-parametric function)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fn("calculateLength")(function*(
*   value: string
* ): Effect.fn.Return<number> {
*   return yield* Effect.succeed(value.length)
* })
*
* //      ┌─── Effect.Effect<number>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => 5
* ```
*
* **Example** (Annotating a traced parametric function)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const f = Effect.fn("succeed")(function*<A>(
*   value: A
* ): Effect.fn.Return<A> {
*   return yield* Effect.succeed(value)
* })
*
* //      ┌─── Effect.Effect<string>
* //      ▼
* const program = f("hello")
* Effect.runSync(program) // => "hello"
* ```
*
* @stability stable
* @category constructors
* @since 3.11.0
*/
const fn = fn$1;
/**
* Logs one or more messages at the ERROR level.
*
* **Example** (Logging errors)
*
* ```ts import.meta.vitest
* import { Effect, Logger } from "effect"
* const output: Array<unknown> = []
*
* const program = Effect.gen(function*() {
*   yield* Effect.logError("Database connection failed")
* })
*
* const logger = Logger.make<unknown, void>(({ logLevel, message }) => {
*   void output.push(`${logLevel}: ${Array.isArray(message) ? message.map(String).join(" ") : String(message)}`)
* })
* Effect.runSync(Effect.provide(program, Logger.layer([logger])))
* output // => ["Error: Database connection failed"]
* ```
*
* @stability stable
* @category logging
* @since 2.0.0
*/
const logError = /*#__PURE__*/ logWithLevel("Error");
/**
* Converts an error-first callback API into a function that returns an
* `Effect`.
*
* **Details**
*
* The original function is called with the supplied arguments plus a final
* callback. A truthy callback error fails the returned effect, while a
* successful callback value becomes the effect success. Use `onError` to map
* callback errors and `onSyncError` to turn synchronous throws into typed
* failures; otherwise synchronous throws become defects.
*
* **Example** (Converting callbacks to effects)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const uppercase = (
*   input: string,
*   callback: (error: Error | null, value?: string) => void
* ) => queueMicrotask(() => callback(null, input.toUpperCase()))
*
* const effectfulUppercase = Effect.effectify(uppercase)
* const program = effectfulUppercase("hello")
*
* await Effect.runPromise(program) // => "HELLO"
* ```
*
* **Example** (Mapping callback errors to typed failures)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const fail = (
*   input: string,
*   callback: (error: Error | null, value?: string) => void
* ) => queueMicrotask(() => callback(new Error("unavailable")))
*
* const effectfulFail = Effect.effectify(
*   fail,
*   (error, args) => new Error(`Failed to process ${args[0]}: ${error.message}`)
* )
*
* const program = Effect.flip(effectfulFail("hello"))
*
* const error = await Effect.runPromise(program)
* error.message // => "Failed to process hello: unavailable"
* ```
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const effectify = (fn, onError, onSyncError) => (...args) => callback$1((resume) => {
	let synchronous = true;
	let pending;
	try {
		fn(...args, (err, result) => {
			const effect = err ? onError ? suspend$2(() => fail$3(onError(err, args))) : fail$3(err) : succeed$1(result);
			if (synchronous) pending ??= effect;
			else resume(effect);
		});
	} catch (err) {
		pending = onSyncError ? fail$3(onSyncError(err, args)) : die$2(err);
	}
	synchronous = false;
	if (pending) resume(pending);
});
/**
* Applies `map` eagerly when an effect is already resolved.
*
* **When to use**
*
* Use when an already-resolved effect should apply a success transformation
* immediately while pending effects still use regular mapping.
*
* **Details**
*
* Success effects apply the mapping function immediately. Failure effects pass
* through unchanged, and pending effects fall back to regular `map` behavior.
*
* **Example** (Mapping already completed effects)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* // For resolved effects, the mapping is applied immediately
* const resolved = Effect.succeed(5)
* const mapped = Effect.mapEager(resolved, (n) => n * 2) // Applied eagerly
*
* // For pending effects, behaves like regular map
* const pending = Effect.delay(Effect.succeed(5), 0)
* const mappedPending = Effect.mapEager(pending, (n) => n * 2) // Uses regular map
*
* await Effect.runPromise(Effect.all([mapped, mappedPending])) // => [10, 10]
* ```
*
* @stability stable
* @category mapping
* @since 4.0.0
*/
const mapEager = mapEager$1;
/**
* Applies `mapError` eagerly when an effect is already resolved.
*
* **When to use**
*
* Use when an already-resolved failed effect should apply an error
* transformation immediately while pending effects still use regular error
* mapping.
*
* **Details**
*
* Success effects pass through unchanged because there is no error to
* transform. Failure effects apply the mapping function immediately, and
* pending effects fall back to regular `mapError` behavior.
*
* Maps every typed error in the cause, preserving defects, interrupts and
* reason order. Unlike typed recovery, mapping does not convert errors to defects.
*
* **Example** (Mapping errors eagerly when possible)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* // For resolved failure effects, the error mapping is applied immediately
* const failed = Effect.fail("original error")
* const mapped = Effect.mapErrorEager(failed, (err: string) => `mapped: ${err}`) // Applied eagerly
*
* // For pending effects, behaves like regular mapError
* const pending = Effect.delay(Effect.fail("error"), 0)
* const mappedPending = Effect.mapErrorEager(
*   pending,
*   (err: string) => `mapped: ${err}`
* ) // Uses regular mapError
*
* void output.push(await Effect.runPromise(Effect.all([
*   Effect.flip(mapped),
*   Effect.flip(mappedPending)
* ])))
* output // => [['mapped: original error', 'mapped: error']]
* ```
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const mapErrorEager = mapErrorEager$1;
/**
* Applies `mapBoth` eagerly when an effect is already resolved.
*
* **When to use**
*
* Use when an already-resolved effect should transform either success or
* failure immediately while pending effects still use regular channel mapping.
*
* **Details**
*
* Success effects apply `onSuccess` immediately, and failure effects apply
* `onFailure` immediately. Pending effects fall back to regular `mapBoth`
* behavior.
*
* Maps every typed error in the cause, preserving defects, interrupts and
* reason order. Unlike typed recovery, mapping does not convert errors to defects.
*
* **Example** (Mapping both channels eagerly when possible)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* // For resolved effects, the appropriate mapping is applied immediately
* const success = Effect.succeed(5)
* const mapped = Effect.mapBothEager(success, {
*   onFailure: (err: string) => `Failed: ${err}`,
*   onSuccess: (n: number) => n * 2
* }) // onSuccess applied eagerly
*
* const failure = Effect.fail("error")
* const mappedError = Effect.mapBothEager(failure, {
*   onFailure: (err: string) => `Failed: ${err}`,
*   onSuccess: (n: number) => n * 2
* }) // onFailure applied eagerly
*
* void output.push(Effect.runSync(mapped))
* void output.push(Effect.runSync(Effect.flip(mappedError)))
* output // => [10, "Failed: error"]
* ```
*
* @stability stable
* @category mapping
* @since 4.0.0
*/
const mapBothEager = mapBothEager$1;
/**
* Applies `flatMap` eagerly when an effect is already resolved.
*
* **When to use**
*
* Use when an already-resolved successful effect should bind immediately to the
* next effect while pending effects still use regular flat mapping.
*
* **Details**
*
* Success effects apply the flatMap function immediately. Failure effects pass
* through unchanged, and pending effects fall back to regular `flatMap`
* behavior.
*
* **Example** (Flat mapping eagerly when possible)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* // For resolved effects, the flatMap is applied immediately
* const resolved = Effect.succeed(5)
* const flatMapped = Effect.flatMapEager(resolved, (n) => Effect.succeed(n * 2)) // Applied eagerly
*
* // For pending effects, behaves like regular flatMap
* const pending = Effect.delay(Effect.succeed(5), 0)
* const flatMappedPending = Effect.flatMapEager(
*   pending,
*   (n) => Effect.succeed(n * 2)
* ) // Uses regular flatMap
*
* await Effect.runPromise(Effect.all([flatMapped, flatMappedPending])) // => [10, 10]
* ```
*
* @stability stable
* @category sequencing
* @since 4.0.0
*/
const flatMapEager = flatMapEager$1;
/**
* Applies `catch` eagerly when an effect is already resolved.
*
* **When to use**
*
* Use when an already-resolved failed effect should recover immediately while
* pending effects still use regular error recovery.
*
* **Details**
*
* Success effects pass through unchanged because there is no error to catch.
* Failure effects apply the catch function immediately, and pending effects
* fall back to regular `catch` behavior.
*
* **Gotchas**
*
* If the cause contains a defect, the handler is skipped and every typed error
* is converted to a defect, preserving reason order and interrupts. An
* interruption alongside a typed error does not prevent recovery.
*
* **Example** (Catching failures eagerly when possible)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* const output: Array<unknown> = []
*
* // For resolved failure effects, the catch function is applied immediately
* const failed = Effect.fail("original error")
* const recovered = Effect.catchEager(
*   failed,
*   (err: string) => Effect.succeed(`recovered from: ${err}`)
* ) // Applied eagerly
*
* // For success effects, returns success as-is
* const success = Effect.succeed(42)
* const unchanged = Effect.catchEager(
*   success,
*   (err: string) => Effect.succeed(`recovered from: ${err}`)
* ) // Returns success as-is
*
* // For pending effects, behaves like regular catch
* const pending = Effect.delay(Effect.fail("error"), 0)
* const recoveredPending = Effect.catchEager(
*   pending,
*   (err: string) => Effect.succeed(`recovered from: ${err}`)
* ) // Uses regular catch
*
* void output.push(await Effect.runPromise(Effect.all([
*   recovered,
*   unchanged,
*   recoveredPending
* ])))
* output // => [['recovered from: original error', 42, 'recovered from: error']]
* ```
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const catchEager = catchEager$1;
/**
* Creates untraced function effects with eager evaluation optimization.
*
* **Details**
*
* Executes generator functions eagerly when all yielded effects are synchronous,
* stopping at the first async effect and deferring to normal execution.
* Additional arguments after the generator body act like `pipe` transforms, and
* `{ self }` before the body binds `this`, as with {@link fnUntraced}.
*
* **Example** (Defining eager untraced effect functions)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
*
* const computation = Effect.fnUntracedEager(function*() {
*   yield* Effect.succeed(1)
*   yield* Effect.succeed(2)
*   return "computed eagerly"
* })
*
* const effect = computation() // Executed immediately if all effects are sync
* Effect.runSync(effect) // => "computed eagerly"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fnUntracedEager = fnUntracedEager$1;
({ ...BaseProto });
({ ...BaseProto });
({ ...BaseProto });
({ ...BaseProto });
({ ...BaseProto });
({ ...BaseProto });
({ ...BaseProto });
({ ...BaseProto });
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Fiber.js
/**
* Waits for all fibers in the provided iterable to complete and returns
* an array of their exit values.
*
* **When to use**
*
* Use when you need every fiber outcome as data, including failures and
* interruptions.
*
* **Details**
*
* Interrupting the waiting fiber only stops the wait; it does not itself
* interrupt the awaited fibers. Existing parent-child lifetime rules still
* apply.
*
* The returned array is ordered like the input iterable.
*
* **Gotchas**
*
* Failures are captured as `Exit.Failure` values. Use {@link joinAll} when you
* want the first failed fiber to fail the returned Effect.
*
* **Example** (Awaiting multiple fiber exits)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Fiber } from "effect"
*
* const program = Effect.gen(function*() {
*   const fiber1 = yield* Effect.forkChild(Effect.succeed(1))
*   const fiber2 = yield* Effect.forkChild(Effect.succeed(2))
*   return yield* Fiber.awaitAll([fiber1, fiber2])
* })
*
* const actual = await Effect.runPromise(program)
* actual // => [Exit.succeed(1), Exit.succeed(2)]
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const awaitAll = fiberAwaitAll;
/**
* Joins a fiber, blocking until it completes. If the fiber succeeds,
* returns its value. If it fails, the error is propagated.
*
* **When to use**
*
* Use when you need a forked fiber's failure to fail the current Effect because
* that fiber is part of the current workflow.
*
* **Details**
*
* Interrupting the waiting fiber only stops the wait; it does not itself
* interrupt the awaited fiber. Existing parent-child lifetime rules still
* apply.
*
* **Gotchas**
*
* Joining a failed fiber propagates the fiber's Cause. Use {@link await_ await} when
* you need to inspect the `Exit` instead of failing.
*
* **Example** (Joining a fiber)
*
* ```ts import.meta.vitest
* import { Effect, Fiber } from "effect"
*
* const program = Effect.gen(function*() {
*   const fiber = yield* Effect.forkChild(Effect.succeed(42))
*   return yield* Fiber.join(fiber)
* })
*
* const actual = await Effect.runPromise(program)
* actual // => 42
* ```
*
* @see {@link await_ await} for inspecting the fiber outcome as an Exit
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const join$1 = fiberJoin;
/**
* Interrupts a fiber, causing it to stop executing and clean up any
* acquired resources.
*
* **When to use**
*
* Use when you need to cancel a forked fiber and wait for its cleanup to
* complete.
*
* **Details**
*
* The returned Effect completes only after the interrupted fiber has completed.
*
* **Gotchas**
*
* Interruption is cooperative. A fiber can continue running while it is inside
* uninterruptible work or finalizers.
*
* **Example** (Interrupting a fiber)
*
* ```ts import.meta.vitest
* import { Effect, Fiber } from "effect"
*
* const program = Effect.gen(function*() {
*   const fiber = yield* Effect.forkChild(
*     Effect.delay("1 second")(Effect.succeed(42))
*   )
*   yield* Fiber.interrupt(fiber)
* })
*
* await Effect.runPromise(program)
* ```
*
* @see {@link interruptAs} for specifying the interrupting fiber ID
* @see {@link await_ await} for observing the interrupted fiber's Exit
*
* @stability stable
* @category interruption
* @since 2.0.0
*/
const interrupt = fiberInterrupt;
/**
* Returns the current fiber if called from within a fiber context,
* otherwise returns `undefined`.
*
* **When to use**
*
* Use when you need low-level runtime integrations that need access to the currently
* executing fiber.
*
* **Gotchas**
*
* This is a synchronous accessor, not an Effect. It returns `undefined` outside
* an active fiber runtime context.
*
* **Example** (Getting the current fiber)
*
* ```ts import.meta.vitest
* import { Effect, Fiber } from "effect"
*
* const program = Effect.gen(function*() {
*   const current = Fiber.getCurrent()
*   return current !== undefined
* })
*
* const actual = await Effect.runPromise(program)
* actual // => true
* ```
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const getCurrent = getCurrentFiber;
/**
* Adds a fiber to a `Scope` and returns the same fiber.
*
* **When to use**
*
* Use when a manually managed fiber should be interrupted when a Scope closes.
*
* **Details**
*
* When the scope is closed, the fiber is interrupted. If the scope is already
* closed, the fiber is interrupted immediately.
*
* **Gotchas**
*
* This does not wait for the fiber to complete. It only registers the
* interruption finalizer and returns the same fiber.
*
* @see {@link interrupt} for interrupting and waiting for completion
*
* @stability stable
* @category resource management
* @since 4.0.0
*/
const runIn = fiberRunIn;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/BigInt.js
/**
* Exposes the global bigint constructor for JavaScript bigint coercion.
*
* **When to use**
*
* Use to access native JavaScript bigint constructor coercion from the Effect
* module namespace.
*
* **Gotchas**
*
* This follows native `BigInt` coercion rules. It throws for invalid strings or
* non-integral numbers, and whitespace-only strings coerce to `0n`.
*
* @see {@link fromString} for parsing strings into an `Option`
* @see {@link fromNumber} for converting safe integers into an `Option`
*
* **Example** (Constructing bigints)
*
* ```ts import.meta.vitest
* import { BigInt } from "effect"
*
* BigInt.BigInt(123) // => 123n
* BigInt.BigInt("456") // => 456n
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const BigInt$4 = globalThis.BigInt;
/**
* Converts a `bigint` to a `number` safely.
*
* **When to use**
*
* Use to convert a `bigint` to a JavaScript number only when it is a safe
* integer.
*
* **Details**
*
* If the `bigint` is outside the safe integer range for JavaScript (`Number.MAX_SAFE_INTEGER`
* and `Number.MIN_SAFE_INTEGER`), it returns `Option.none()`.
*
* **Example** (Converting bigints to numbers)
*
* ```ts import.meta.vitest
* import { BigInt as BI, Option } from "effect"
*
* BI.toNumber(42n) // => Option.some(42)
* BI.toNumber(9007199254740992n) // => Option.none()
* BI.toNumber(-9007199254740992n) // => Option.none()
* ```
*
* @see {@link fromNumber} for converting a safe integer number to `bigint`
*
* @stability stable
* @category converting
* @since 2.0.0
*/
const toNumber = (b) => {
	if (b > BigInt$4(Number.MAX_SAFE_INTEGER) || b < BigInt$4(Number.MIN_SAFE_INTEGER)) return none$1();
	return some(Number(b));
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/ByteSize.js
const bigint0$1 = /*#__PURE__*/ BigInt(0);
const bigint1$1 = /*#__PURE__*/ BigInt(1);
const decimalBase = /*#__PURE__*/ BigInt(1e3);
const binaryBase = /*#__PURE__*/ BigInt(1024);
const decimalUnits = [
	{
		symbol: "B",
		factor: bigint1$1,
		names: [
			"B",
			"byte",
			"bytes"
		]
	},
	{
		symbol: "kB",
		factor: decimalBase,
		names: [
			"kB",
			"kilobyte",
			"kilobytes"
		]
	},
	{
		symbol: "MB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(2),
		names: [
			"MB",
			"megabyte",
			"megabytes"
		]
	},
	{
		symbol: "GB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(3),
		names: [
			"GB",
			"gigabyte",
			"gigabytes"
		]
	},
	{
		symbol: "TB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(4),
		names: [
			"TB",
			"terabyte",
			"terabytes"
		]
	},
	{
		symbol: "PB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(5),
		names: [
			"PB",
			"petabyte",
			"petabytes"
		]
	},
	{
		symbol: "EB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(6),
		names: [
			"EB",
			"exabyte",
			"exabytes"
		]
	},
	{
		symbol: "ZB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(7),
		names: [
			"ZB",
			"zettabyte",
			"zettabytes"
		]
	},
	{
		symbol: "YB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(8),
		names: [
			"YB",
			"yottabyte",
			"yottabytes"
		]
	},
	{
		symbol: "RB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(9),
		names: [
			"RB",
			"ronnabyte",
			"ronnabytes"
		]
	},
	{
		symbol: "QB",
		factor: decimalBase ** /*#__PURE__*/ BigInt(10),
		names: [
			"QB",
			"quettabyte",
			"quettabytes"
		]
	}
];
const binaryUnits = [
	decimalUnits[0],
	{
		symbol: "KiB",
		factor: binaryBase,
		names: [
			"KiB",
			"kibibyte",
			"kibibytes"
		]
	},
	{
		symbol: "MiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(2),
		names: [
			"MiB",
			"mebibyte",
			"mebibytes"
		]
	},
	{
		symbol: "GiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(3),
		names: [
			"GiB",
			"gibibyte",
			"gibibytes"
		]
	},
	{
		symbol: "TiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(4),
		names: [
			"TiB",
			"tebibyte",
			"tebibytes"
		]
	},
	{
		symbol: "PiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(5),
		names: [
			"PiB",
			"pebibyte",
			"pebibytes"
		]
	},
	{
		symbol: "EiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(6),
		names: [
			"EiB",
			"exbibyte",
			"exbibytes"
		]
	},
	{
		symbol: "ZiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(7),
		names: [
			"ZiB",
			"zebibyte",
			"zebibytes"
		]
	},
	{
		symbol: "YiB",
		factor: binaryBase ** /*#__PURE__*/ BigInt(8),
		names: [
			"YiB",
			"yobibyte",
			"yobibytes"
		]
	}
];
const allUnits = [...decimalUnits, .../*#__PURE__*/ binaryUnits.slice(1)];
const unitsByName = /*#__PURE__*/ new Map(/*#__PURE__*/ allUnits.flatMap((unit) => unit.names.map((name) => [name, unit])));
const make$29 = (value) => value;
const invalid$2 = (message) => {
	throw new Error(`Invalid ByteSize: ${message}`);
};
const fromNumber = (input) => {
	if (!Number.isSafeInteger(input) || input < 0) return invalid$2(`expected a non-negative safe integer, received ${input}`);
	return make$29(BigInt(input));
};
const scaleDecimal = (quantity, factor) => {
	const match = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(quantity);
	if (match === null) return void 0;
	const fraction = match[2] ?? "";
	const numerator = BigInt(match[1] + fraction) * factor;
	const shift = Number(match[3] ?? 0) - fraction.length;
	if (shift >= 0) return numerator * BigInt(10) ** BigInt(shift);
	const scale = BigInt(10) ** BigInt(-shift);
	return numerator % scale === bigint0$1 ? numerator / scale : void 0;
};
/**
* Parses a byte-size string and throws for invalid syntax, unsupported units,
* or quantities that do not represent non-negative integral bytes.
*
* **Details**
*
* Accepts decimal fractions, canonical SI and IEC symbols, lowercase unit
* names, and whitespace around the quantity and unit. Parsing uses exact
* bigint arithmetic, including above the safe integer range.
*
* @see {@link fromString} for non-throwing validation
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromStringUnsafe = (input) => {
	const match = /^\s*(\d+(?:\.\d+)?)\s*([A-Za-z]+)\s*$/.exec(input);
	if (match === null) return invalid$2(`unsupported syntax ${JSON.stringify(input)}`);
	const unit = unitsByName.get(match[2]);
	if (unit === void 0) return invalid$2(`unsupported unit ${JSON.stringify(match[2])}`);
	const value = scaleDecimal(match[1], unit.factor);
	if (value === void 0) return invalid$2(`${JSON.stringify(input)} does not represent an integral number of bytes`);
	return make$29(value);
};
/**
* Decodes a trusted input into a byte size and throws for invalid input.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromInputUnsafe = (input) => {
	switch (typeof input) {
		case "bigint":
			if (input < bigint0$1) return invalid$2(`expected a non-negative bigint, received ${input}`);
			return make$29(input);
		case "number": return fromNumber(input);
		case "string": return fromStringUnsafe(input);
	}
	return invalid$2(`unsupported input ${input}`);
};
/**
* Creates a byte size from a non-negative byte count.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const bytes = (value) => typeof value === "bigint" ? fromInputUnsafe(value) : fromNumber(value);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/pathFilter.js
/** @internal */
const TypeId$28 = "~effect/PathFilter";
/** @internal */
const isFilter = (u) => hasProperty(u, TypeId$28);
/**
* Splits a `/`-separated scope into segments; an empty, `.` or `..` segment
* is a defect.
*
* @internal
*/
const splitScope = (scope) => {
	if (scope === "") return [];
	const segments = scope.split("/");
	for (const segment of segments) if (segment === "" || segment === "." || segment === "..") throw new Error(`PathFilter scope must not contain empty, "." or ".." segments: ${scope}`);
	return segments;
};
const incrementals = /*#__PURE__*/ new WeakMap();
/**
* Registers how to evaluate `matcher` incrementally. The incremental form
* must agree with `match` and `matchesBelow`.
*
* @internal
*/
const register = (matcher, incremental) => {
	incrementals.set(matcher, incremental);
	return matcher;
};
/**
* Evaluates a matcher against scope-relative path strings.
*
* @internal
*/
const fromMatcher = (matcher, directory = true) => ({
	initial: "",
	step: (path, name) => path === "" ? name : `${path}/${name}`,
	accepts: (path, isDirectory) => matcher.match(path, isDirectory),
	matchesBelow: (path) => matcher.matchesBelow === void 0 || matcher.matchesBelow(path),
	directory
});
var Pending = class {
	depth;
	constructor(depth) {
		this.depth = depth;
	}
};
const outside = /*#__PURE__*/ new Pending(-1);
const linkBaseline = -2;
const compileRule = (rule) => {
	const pending = [];
	for (let depth = 0; depth <= rule.scope.length; depth++) pending.push(new Pending(depth));
	return {
		include: rule._tag === "Include",
		inherit: rule.subtree === "inherit",
		barrier: rule.subtree === "barrier",
		directoryOnly: rule.directoryOnly,
		scope: rule.scope,
		incremental: incrementals.get(rule.matcher) ?? fromMatcher(rule.matcher),
		pending
	};
};
const advance = (rule, state, name, explicit) => {
	const step = explicit ? rule.incremental.stepExplicit : rule.incremental.step;
	if (!(state instanceof Pending)) return step === void 0 ? outside : step(state, name);
	if (state === outside) return outside;
	if (state.depth < rule.scope.length) return rule.scope[state.depth] === name ? rule.pending[state.depth + 1] : outside;
	return step === void 0 ? outside : step(rule.incremental.initial, name);
};
const accepted = (rule, state, directory) => !(state instanceof Pending) && (directory || !rule.directoryOnly) && rule.incremental.accepts(state, directory);
const reachable = (rule, state) => {
	if (!(state instanceof Pending)) return rule.incremental.matchesBelow(state);
	if (state === outside) return false;
	return state.depth < rule.scope.length || rule.incremental.matchesBelow(rule.incremental.initial);
};
const literals = (rule, state) => {
	if (state instanceof Pending && state.depth < rule.scope.length) return [rule.scope[state.depth]];
	return rule.incremental.literals?.(state instanceof Pending ? rule.incremental.initial : state);
};
const isUnlisted = (name) => name === "." || name === "..";
const prunedBelow = {
	prune: true,
	reached: false,
	candidates: []
};
const make$28 = (rules, defaultExcluded) => {
	const compiled = rules.map(compileRule);
	const excluded = (decision) => decision >= 0 ? !compiled[decision].include : decision === linkBaseline || defaultExcluded;
	const below = (states, inherited) => {
		if (!excluded(inherited)) return {
			prune: false,
			reached: inherited >= 0,
			candidates: void 0
		};
		let reached = false;
		let candidates = [];
		for (let i = Math.max(inherited + 1, 0); i < compiled.length; i++) {
			const rule = compiled[i];
			if (!rule.include || !reachable(rule, states[i])) continue;
			reached = true;
			const names = candidates && literals(rule, states[i]);
			candidates = names && candidates.concat(names.filter((name) => !isUnlisted(name)));
		}
		return {
			prune: !reached,
			reached,
			candidates: reached ? candidates : []
		};
	};
	const step = (state, name, directory, link) => {
		if (state.barrier !== -1) return {
			state,
			decision: state.barrier,
			excluded: true,
			...prunedBelow
		};
		const next = new Array(compiled.length);
		let decision = state.inherited;
		let inherited = state.inherited;
		for (let i = 0; i < compiled.length; i++) {
			const rule = compiled[i];
			const value = advance(rule, state.rules[i], name, false);
			next[i] = value;
			if (accepted(rule, value, directory)) {
				if (rule.inherit && i > inherited && rule.include === excluded(decision)) inherited = i;
				if (i > decision) decision = i;
			}
		}
		const rule = compiled[decision];
		const isExcluded = excluded(decision);
		if (isExcluded && rule?.barrier) return {
			state: {
				rules: next,
				inherited,
				barrier: decision
			},
			decision,
			excluded: true,
			...prunedBelow
		};
		let children = next;
		if (link) {
			children = compiled.map((rule, i) => rule.include ? advance(rule, state.rules[i], name, true) : next[i]);
			if (inherited >= 0 && compiled[inherited].include && !(inherited !== state.inherited && accepted(compiled[inherited], children[inherited], directory))) inherited = linkBaseline;
		}
		return {
			state: {
				rules: children,
				inherited,
				barrier: -1
			},
			decision,
			excluded: isExcluded,
			...below(children, inherited)
		};
	};
	const initial = {
		rules: compiled.map((rule) => rule.pending[0]),
		inherited: -1,
		barrier: -1
	};
	return {
		initial,
		root: below(initial.rules, -1),
		needsDirectory: compiled.some((rule) => rule.directoryOnly || rule.incremental.directory),
		step,
		excluded
	};
};
const evaluators = /*#__PURE__*/ new WeakMap();
/**
* The evaluator for a rule filter, built once per filter. Restrictions are
* evaluated as separate filters.
*
* @internal
*/
const evaluator = (filter) => {
	let evaluator = evaluators.get(filter);
	if (evaluator === void 0) {
		evaluator = make$28(filter.rules, filter.default === "exclude");
		evaluators.set(filter, evaluator);
	}
	return evaluator;
};
/**
* The rule filters a path must pass: the filter itself, then its
* restrictions.
*
* @internal
*/
const leaves = (filter) => [filter, ...filter.restrictions];
/**
* Evaluates root-relative segments, treating every ancestor as a directory,
* and returns the deciding rule's index, or a negative number for none.
*
* @internal
*/
const evaluate = (evaluator, segments, directory) => {
	let state = evaluator.initial;
	let decision = -1;
	for (let i = 0; i < segments.length; i++) {
		const visit = evaluator.step(state, segments[i], i < segments.length - 1 || directory, false);
		decision = visit.decision;
		if (visit.state.barrier !== -1) return decision;
		state = visit.state;
	}
	return decision;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/glob.js
const maxExpansions = 1e4;
const maxExpandedLength = 2 ** 22;
const maxBraceDepth = 64;
/** @internal */
const compile$1 = (patterns, dot) => {
	const nodes = [];
	const starts = /* @__PURE__ */ new Set();
	for (const pattern of patterns) for (const expanded of expandBraces(pattern)) {
		const start = nodes.length;
		if (compilePattern(expanded, nodes)) starts.add(start);
	}
	return fromNodes(nodes, starts, dot);
};
/**
* Builds an automaton from nodes laid out as `compile` does, starting at
* `starts`.
*
* @internal
*/
const fromNodes = (nodes, starts, dot) => {
	const initial = closure(nodes, starts);
	return {
		nodes,
		initial,
		dot,
		masks: nodes.length <= 32 ? compileMasks(nodes, initial) : void 0
	};
};
const compileMasks = (nodes, initial) => {
	let start = 0;
	for (const state of initial) start |= 1 << state;
	let globstar = 0;
	let end = 0;
	let endFile = 0;
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		const bit = 1 << i;
		if (node._tag === "Globstar") globstar |= bit;
		else if (node._tag === "End") {
			end |= bit;
			if (!node.directoryOnly) endFile |= bit;
		}
	}
	return {
		initial: start,
		globstar,
		end,
		endFile
	};
};
const isUnc = (path) => path.startsWith("//") && path[2] !== void 0 && path[2] !== "/";
const compilePattern = (pattern, nodes) => {
	if (pattern === "" || isUnc(pattern)) return false;
	const raw = splitSegments(pattern);
	const globstar = raw.indexOf("**");
	if (globstar !== -1 && raw.some((segment, i) => i > globstar && (segment === "." || segment === ".."))) return false;
	const { directory, segments } = normalize$1(raw);
	if (segments.length === 0) return false;
	for (const segment of segments) if (segment !== "**") nodes.push(compileSegment(Array.from(segment)));
	else if (nodes[nodes.length - 1] !== globstarNode) nodes.push(globstarNode);
	nodes.push({
		_tag: "End",
		directoryOnly: directory
	});
	return true;
};
const globstarNode = { _tag: "Globstar" };
const splitSegments = (pattern) => {
	const segments = [];
	let start = 0;
	for (let i = 0; i < pattern.length; i++) if (pattern[i] === "\\") i++;
	else if (pattern[i] === "/") {
		segments.push(pattern.slice(start, i));
		start = i + 1;
	}
	segments.push(pattern.slice(start));
	return segments;
};
const drive = /^[A-Za-z]:/;
const isDrive = (segment) => segment.length === 2 && drive.test(segment);
const isRoot = (name) => name === "" || name.length === 3 && name[2] === "/" && drive.test(name);
const isAbsolute = (path) => path.startsWith("/") || path[2] === "/" && drive.test(path);
const normalize$1 = (raw) => {
	const segments = [];
	let i = 0;
	if (raw.length > 1 && (raw[0] === "" || isDrive(raw[0]))) {
		segments.push(raw[0] === "" ? "" : `${raw[0]}/`);
		i = 1;
	}
	let directory = false;
	for (; i < raw.length; i++) {
		const segment = raw[i];
		if (segment === "" || segment === ".") directory = i === raw.length - 1 && segments.length > 0;
		else {
			segments.push(segment);
			directory = false;
		}
	}
	if (segments.length === 0 && raw.includes(".")) segments.push(".");
	return {
		segments,
		directory
	};
};
const compileSegment = (chars) => {
	const tokens = [];
	let literal = "";
	let magic = false;
	let classes = true;
	for (let i = 0; i < chars.length; i++) {
		const char = chars[i];
		if (char === "\\" && i + 1 < chars.length) {
			literal += chars[++i];
			tokens.push({
				_tag: "Char",
				code: chars[i].codePointAt(0)
			});
		} else if (char === "*") {
			magic = true;
			if (tokens[tokens.length - 1]?._tag !== "Star") tokens.push({ _tag: "Star" });
		} else if (char === "?") {
			magic = true;
			tokens.push({ _tag: "Any" });
		} else if (char === "[" && classes) {
			const parsed = parseClass(chars, i);
			if (parsed === void 0) {
				classes = false;
				literal += char;
				tokens.push({
					_tag: "Char",
					code: char.codePointAt(0)
				});
			} else {
				magic = true;
				tokens.push(parsed.token);
				i = parsed.end;
			}
		} else {
			literal += char;
			tokens.push({
				_tag: "Char",
				code: char.codePointAt(0)
			});
		}
	}
	return magic ? makeWildcard(tokens) : {
		_tag: "Literal",
		value: literal
	};
};
/** @internal */
const makeWildcard = (tokens) => {
	const first = tokens[0];
	return {
		_tag: "Wildcard",
		tokens,
		leadingDot: first?._tag === "Char" && first.code === 46,
		affixes: compileAffixes(tokens)
	};
};
const compileAffixes = (tokens) => {
	let prefix = "";
	let suffix;
	for (const token of tokens) if (token._tag === "Star" && suffix === void 0) suffix = "";
	else if (token._tag === "Char" && (token.code < 55296 || token.code > 57343)) {
		const char = String.fromCodePoint(token.code);
		if (suffix === void 0) prefix += char;
		else suffix += char;
	} else return;
	return suffix === void 0 ? void 0 : {
		prefix,
		suffix
	};
};
/** @internal */
const range = (from, to) => [from.codePointAt(0), to.codePointAt(0)];
const posixClasses = {
	alnum: [
		.../*#__PURE__*/ range("0", "9"),
		.../*#__PURE__*/ range("A", "Z"),
		.../*#__PURE__*/ range("a", "z")
	],
	alpha: [.../*#__PURE__*/ range("A", "Z"), .../*#__PURE__*/ range("a", "z")],
	blank: [
		9,
		9,
		32,
		32
	],
	cntrl: [
		0,
		31,
		127,
		127
	],
	digit: /*#__PURE__*/ range("0", "9"),
	graph: [33, 126],
	lower: /*#__PURE__*/ range("a", "z"),
	print: [32, 126],
	punct: [
		33,
		47,
		58,
		64,
		91,
		96,
		123,
		126
	],
	space: [
		9,
		13,
		32,
		32
	],
	upper: /*#__PURE__*/ range("A", "Z"),
	word: [
		.../*#__PURE__*/ range("0", "9"),
		.../*#__PURE__*/ range("A", "Z"),
		95,
		95,
		.../*#__PURE__*/ range("a", "z")
	],
	xdigit: [
		.../*#__PURE__*/ range("0", "9"),
		.../*#__PURE__*/ range("A", "F"),
		.../*#__PURE__*/ range("a", "f")
	]
};
const parsePosixClass = (chars, open) => {
	for (let i = open + 2; i < chars.length && i <= open + 8; i++) if (chars[i] === ":" && chars[i + 1] === "]") {
		const ranges = posixClasses[chars.slice(open + 2, i).join("")];
		return ranges === void 0 ? void 0 : {
			ranges,
			end: i + 1
		};
	}
};
const parseClass = (chars, open) => {
	let i = open + 1;
	const negated = chars[i] === "!" || chars[i] === "^";
	if (negated) i++;
	const ranges = [];
	for (let first = true; i < chars.length; i++, first = false) {
		let char = chars[i];
		if (char === "/") return;
		if (char === "]" && !first) return {
			token: {
				_tag: "Class",
				ranges,
				negated
			},
			end: i
		};
		if (char === "[" && chars[i + 1] === ":") {
			const posix = parsePosixClass(chars, i);
			if (posix !== void 0) {
				ranges.push(...posix.ranges);
				i = posix.end;
				continue;
			}
		}
		if (char === "\\" && i + 1 < chars.length) char = chars[++i];
		if (chars[i + 1] === "-" && i + 2 < chars.length && chars[i + 2] !== "]") {
			let next = i + 2;
			if (chars[next] === "/") return;
			if (chars[next] === "\\" && next + 1 < chars.length) next++;
			ranges.push(...range(char, chars[next]));
			i = next;
			continue;
		}
		ranges.push(...range(char, char));
	}
};
const expandBraces = (pattern) => {
	const chars = Array.from(pattern);
	const groups = matchBraceGroups(chars);
	if (groups.size === 0) return [pattern];
	const sequence = parseBraceSequence(chars, 0, chars.length, groups, 0);
	if (sequence === void 0) return [pattern];
	const count = countExpansions(sequence);
	return count > maxExpansions || count * pattern.length > maxExpandedLength ? [pattern] : expandSequence(sequence);
};
const matchBraceGroups = (chars) => {
	const groups = /* @__PURE__ */ new Map();
	const stack = [];
	let classes = true;
	for (let i = 0; i < chars.length; i++) {
		const char = chars[i];
		if (char === "\\") i++;
		else if (char === "/") classes = true;
		else if (char === "[" && classes) {
			const parsed = parseClass(chars, i);
			if (parsed === void 0) classes = false;
			else i = parsed.end;
		} else if (char === "{") stack.push({
			open: i,
			commas: []
		});
		else if (char === ",") stack[stack.length - 1]?.commas.push(i);
		else if (char === "}") {
			const group = stack.pop();
			if (group !== void 0 && group.commas.length > 0) groups.set(group.open, {
				commas: group.commas,
				close: i
			});
		}
	}
	return groups;
};
const parseBraceSequence = (chars, start, end, groups, depth) => {
	if (depth > maxBraceDepth) return;
	const parts = [];
	let text = "";
	for (let i = start; i < end; i++) {
		const group = groups.get(i);
		if (group === void 0) {
			if (chars[i] === "\\" && i + 1 < end) text += chars[i++];
			text += chars[i];
			continue;
		}
		const alternatives = [];
		let from = i + 1;
		for (const to of [...group.commas, group.close]) {
			const alternative = parseBraceSequence(chars, from, to, groups, depth + 1);
			if (alternative === void 0) return;
			alternatives.push(alternative);
			from = to + 1;
		}
		if (text !== "") {
			parts.push(text);
			text = "";
		}
		parts.push(alternatives);
		i = group.close;
	}
	if (text !== "") parts.push(text);
	return parts;
};
const countExpansions = (sequence) => {
	let count = 1;
	for (const part of sequence) if (typeof part !== "string") {
		let sum = 0;
		for (const alternative of part) sum += countExpansions(alternative);
		count *= sum;
		if (count > maxExpansions) return 1e400;
	}
	return count;
};
const expandSequence = (sequence) => {
	let out = [""];
	for (const part of sequence) if (typeof part === "string") out = out.map((prefix) => prefix + part);
	else {
		const alternatives = part.flatMap(expandSequence);
		out = out.flatMap((prefix) => alternatives.map((alternative) => prefix + alternative));
	}
	return out;
};
/** @internal */
const matchToken = (token, code) => {
	switch (token._tag) {
		case "Char": return token.code === code;
		case "Any": return true;
		case "Star": return false;
		case "Class": {
			let found = false;
			for (let i = 0; i < token.ranges.length && !found; i += 2) found = code >= token.ranges[i] && code <= token.ranges[i + 1];
			return found !== token.negated;
		}
	}
};
const width = (code) => code > 65535 ? 2 : 1;
const matchWildcard = (node, name, dot) => {
	if (name === "." || name === ".." || name.startsWith(".") && !dot && !node.leadingDot) return false;
	if (node.affixes !== void 0) {
		const { prefix, suffix } = node.affixes;
		return name.length >= prefix.length + suffix.length && name.startsWith(prefix) && name.endsWith(suffix);
	}
	const { tokens } = node;
	let t = 0;
	let c = 0;
	let star = -1;
	let resume = 0;
	while (c < name.length) {
		if (tokens[t]?._tag === "Star") {
			star = t++;
			resume = c;
			continue;
		}
		const code = name.codePointAt(c);
		if (t < tokens.length && matchToken(tokens[t], code)) {
			t++;
			c += width(code);
		} else if (star !== -1) {
			t = star + 1;
			resume += width(name.codePointAt(resume));
			c = resume;
		} else return false;
	}
	while (tokens[t]?._tag === "Star") t++;
	return t === tokens.length;
};
const closure = (nodes, states) => {
	for (const state of states) if (nodes[state]._tag === "Globstar") states.add(state + 1);
	return states;
};
const step = (compiled, states, name) => {
	const explicit = /* @__PURE__ */ new Set();
	const viaGlobstar = /* @__PURE__ */ new Set();
	const root = isRoot(name);
	for (const state of states) {
		const node = compiled.nodes[state];
		switch (node._tag) {
			case "Globstar":
				if (!root && name !== "." && name !== ".." && (compiled.dot || !name.startsWith("."))) viaGlobstar.add(state);
				break;
			case "Literal":
				if (node.value === name) explicit.add(state + 1);
				break;
			case "Wildcard": if (!root && matchWildcard(node, name, compiled.dot)) explicit.add(state + 1);
		}
	}
	return {
		explicit: closure(compiled.nodes, explicit),
		globstar: closure(compiled.nodes, viaGlobstar)
	};
};
const union$1 = (step) => {
	if (step.globstar.size === 0) return step.explicit;
	const states = new Set(step.explicit);
	for (const state of step.globstar) states.add(state);
	return states;
};
const accepts = (compiled, states, isDirectory) => {
	for (const state of states) {
		const node = compiled.nodes[state];
		if (node._tag === "End" && (isDirectory || !node.directoryOnly)) return true;
	}
	return false;
};
const canDescend = (compiled, states) => {
	for (const state of states) if (compiled.nodes[state]._tag !== "End") return true;
	return false;
};
const stepMasks = (compiled, masks, states, name, root, explicit = false) => {
	let next = !explicit && !root && name !== "." && name !== ".." && (compiled.dot || !name.startsWith(".")) ? states & masks.globstar : 0;
	let segments = states & ~(masks.globstar | masks.end);
	while (segments !== 0) {
		const bit = segments & -segments;
		segments ^= bit;
		const node = compiled.nodes[31 - Math.clz32(bit)];
		if (node._tag === "Literal" ? node.value === name : node._tag === "Wildcard" && !root && matchWildcard(node, name, compiled.dot)) next |= bit << 1;
	}
	return next | (next & masks.globstar) << 1;
};
/** @internal */
const match$2 = (compiled, path) => {
	if (path === "" || isUnc(path)) return false;
	const { masks } = compiled;
	if (masks === void 0) {
		const { directory, segments } = normalize$1(path.split("/"));
		let states = compiled.initial;
		for (const name of segments) {
			states = union$1(step(compiled, states, name));
			if (states.size === 0) return false;
		}
		return accepts(compiled, states, directory);
	}
	let states = masks.initial;
	let stepped = false;
	let start = 0;
	let end = path.indexOf("/");
	if (end === 0 || end === 2 && drive.test(path)) {
		states = stepMasks(compiled, masks, states, path.slice(0, end === 0 ? 0 : 3), true);
		stepped = true;
		start = end + 1;
		end = path.indexOf("/", start);
	}
	let directory = false;
	let dotted = false;
	while (states !== 0) {
		const name = end === -1 ? path.slice(start) : path.slice(start, end);
		if (name === "" || name === ".") {
			dotted ||= name === ".";
			directory = end === -1 && stepped;
		} else {
			states = stepMasks(compiled, masks, states, name, false);
			stepped = true;
			directory = false;
		}
		if (end === -1) break;
		start = end + 1;
		end = path.indexOf("/", start);
	}
	if (!stepped && dotted) states = stepMasks(compiled, masks, states, ".", false);
	return (states & (directory ? masks.end : masks.endFile)) !== 0;
};
const literalNames = (compiled, states) => {
	const names = [];
	for (const state of states) {
		const node = compiled.nodes[state];
		if (node._tag === "Literal") names.push(node.value);
		else if (node._tag !== "End") return;
	}
	return names;
};
const bits = function* (mask) {
	while (mask !== 0) {
		const bit = mask & -mask;
		mask ^= bit;
		yield 31 - Math.clz32(bit);
	}
};
const incremental = (compiled) => {
	const { masks } = compiled;
	if (masks !== void 0) return {
		initial: masks.initial,
		step: (states, name) => stepMasks(compiled, masks, states, name, false),
		stepExplicit: (states, name) => stepMasks(compiled, masks, states, name, false, true),
		accepts: (states, directory) => (states & (directory ? masks.end : masks.endFile)) !== 0,
		matchesBelow: (states) => (states & ~masks.end) !== 0,
		literals: (states) => literalNames(compiled, bits(states)),
		directory: masks.end !== masks.endFile
	};
	return {
		initial: compiled.initial,
		step: (states, name) => union$1(step(compiled, states, name)),
		stepExplicit: (states, name) => step(compiled, states, name).explicit,
		accepts: (states, directory) => accepts(compiled, states, directory),
		matchesBelow: (states) => canDescend(compiled, states),
		literals: (states) => literalNames(compiled, states),
		directory: compiled.nodes.some((node) => node._tag === "End" && node.directoryOnly)
	};
};
/**
* A `PathMatcher` backed by an automaton, which a filter steps one segment
* at a time and whose `matchesBelow` answers from the live states.
*
* @internal
*/
const pathMatcher = (compiled) => {
	const machine = incremental(compiled);
	const run = (path) => {
		let state = machine.initial;
		let empty = true;
		for (const name of path.split("/")) if (name !== "" && name !== ".") {
			state = machine.step(state, name);
			empty = false;
		}
		return {
			state,
			empty
		};
	};
	return register({
		match: (path, directory) => {
			const { empty, state } = run(path);
			return !empty && machine.accepts(state, directory);
		},
		matchesBelow: (directory) => machine.matchesBelow(run(directory).state)
	}, machine);
};
/**
* Whether every brace expansion of `pattern` is relative, so that it names one
* path segment per entry below the root.
*
* @internal
*/
const isRelativePattern = (pattern) => namesSegments(pattern, false);
const namesSegments = (pattern, absolute) => expandBraces(pattern).every((expanded) => (absolute || !isAbsolute(expanded)) && splitSegments(expanded).every((segment) => {
	const decoded = segment.replace(/\\(.)/gsu, "$1");
	return decoded !== ".." && !decoded.includes("/");
}));
const join = (parent, name) => {
	if (parent === "") return name === "" ? "/" : name;
	return parent.endsWith("/") ? parent + name : `${parent}/${name}`;
};
const isMissing = (error) => error.reason._tag === "NotFound" || error.reason._tag === "BadResource";
const isIgnorable = (error) => isMissing(error) || error.reason._tag === "PermissionDenied";
const isNotLink = (error) => isIgnorable(error) || error.reason._tag === "Unknown";
const DIRECTORY_CONCURRENCY = 16;
const byName = /*#__PURE__*/ mapInput(String$6, (entry) => entry.name);
/** @internal */
const make$27 = (fs, filters) => (input, options) => {
	let filter;
	let absolute;
	try {
		absolute = compileAbsolute(input);
		filter = absolute === void 0 ? filters.fromInput(input) : filters.select([filters.include(absolute.matcher)]);
	} catch (error) {
		return die$2(error);
	}
	if (absolute === void 0) return walk(fs, filter, options?.root ?? "");
	const { includesRoot, root } = absolute;
	const paths = map$3(walk(fs, filter, root), map$6((path) => join(root, path)));
	if (!includesRoot) return paths;
	return zipWith(fs.stat(root).pipe(as(true), catchIf(isMissing, () => succeed$1(false))), paths, (exists, paths) => exists ? [root, ...paths] : paths);
};
const compileAbsolute = (input) => {
	if (typeof input !== "string" || !isAbsolute(input) || isUnc(input)) return;
	if (!namesSegments(input, true)) throw new Error(`FileSystem.glob patterns must not contain ".." segments or escaped "/": ${input}`);
	const root = input.startsWith("/") ? "/" : input.slice(0, 3);
	const compiled = compile$1([input], false);
	const states = union$1(step(compiled, compiled.initial, root === "/" ? "" : root));
	return {
		root,
		matcher: pathMatcher(fromNodes(compiled.nodes, new Set(states), false)),
		includesRoot: accepts(compiled, states, true)
	};
};
const candidatesOf = (belows) => {
	for (const below of belows) if (below.candidates !== void 0) return below.candidates;
};
const walk = /*#__PURE__*/ fnUntraced(function* (fs, filter, root) {
	const evaluators = leaves(filter).map(evaluator);
	const roots = evaluators.map((evaluator) => evaluator.root);
	if (roots.some((below) => below.prune)) return [];
	const needsDirectory = evaluators.some((evaluator) => evaluator.needsDirectory);
	const toFsPath = (relative) => relative === "" ? root === "" ? "." : root : join(root, relative);
	const probe = (parent, name) => {
		const path = toFsPath(join(parent, name));
		return fs.stat(path).pipe(map$3((info) => info.type), catchReason("PlatformError", "NotFound", () => fs.readLink(path).pipe(as("SymbolicLink"), catchIf(isNotLink, () => succeed$1(void 0)))), catchIf(isMissing, () => succeed$1(void 0)), flatMap$1((type) => type === "Directory" ? fs.readLink(path).pipe(as("SymbolicLink"), catchIf(isNotLink, () => succeed$1(type))) : succeed$1(type)), map$3((type) => type === void 0 ? void 0 : {
			name,
			type
		}));
	};
	const entries = (relative, candidates, named) => named && candidates !== void 0 ? map$3(forEach$1(new Set(candidates), (name) => probe(relative, name), { concurrency: 16 }), (found) => ({
		entries: sort(found.filter(isNotUndefined), byName),
		named: true
	})) : map$3(catchIf(fs.readDirectoryEntries(toFsPath(relative)), named ? isMissing : isIgnorable, () => succeed$1([])), (listing) => ({
		entries: sort(listing, byName),
		named: false
	}));
	const visit = ({ name, type }, parent, states) => {
		const relative = join(parent, name);
		const step = (own, link) => evaluators.map((evaluator, i) => evaluator.step(states[i], name, own, link));
		const child = (visits, isDirectory, link) => {
			const accepted = visits.every((visit) => !visit.excluded);
			const descend = isDirectory && visits.every((visit) => !visit.prune) && (!link || visits.some((visit) => visit.reached));
			if (!accepted && !descend) return;
			return {
				relative,
				accepted,
				states: visits.map((visit) => visit.state),
				descend,
				candidates: descend ? candidatesOf(visits) : void 0
			};
		};
		if (type === "Directory" || type === "File") return child(step(type === "Directory", false), type === "Directory", false);
		if (!needsDirectory) {
			const visits = step(false, false);
			if (visits.some((visit) => visit.prune)) return child(visits, false, false);
		}
		const path = toFsPath(relative);
		return fs.stat(path).pipe(map$3((info) => info.type === "Directory"), catchIf(isIgnorable, () => succeed$1(false)), flatMap$1((isDirectory) => {
			if (!isDirectory) return succeed$1(child(step(false, false), false, false));
			if (type === "SymbolicLink") return succeed$1(child(step(false, true), true, true));
			return fs.readLink(path).pipe(as(child(step(false, true), true, true)), catchIf(isNotLink, () => succeed$1(child(step(true, false), true, false))));
		}));
	};
	let slots = DIRECTORY_CONCURRENCY;
	let finishing = false;
	const failed = makeUnsafe$6();
	const fork = (walk) => walk.pipe(onError((cause) => sync(() => {
		if (!finishing) doneUnsafe(failed, failCause$2(cause));
	})), ensuring(sync(() => {
		slots++;
	})), forkChild);
	const directory = fnUntraced(function* (relative, states, candidates, named) {
		const listing = yield* entries(relative, candidates, named);
		const children = [];
		const pending = [];
		for (const entry of listing.entries) {
			const child = visit(entry, relative, states);
			if (isEffect(child)) {
				const index = children.push(void 0) - 1;
				pending.push(map$3(child, (child) => {
					children[index] = child;
				}));
			} else children.push(child);
		}
		if (pending.length > 0) yield* all$1(pending, {
			concurrency: 16,
			discard: true
		});
		const subtrees = [];
		for (const child of children) if (child?.descend) {
			const walk = directory(child.relative, child.states, child.candidates, listing.named);
			if (slots > 0) {
				slots--;
				subtrees.push(join$1(yield* fork(walk)));
			} else subtrees.push(succeed$1(yield* walk));
		}
		const out = [];
		let index = 0;
		for (const child of children) {
			if (child === void 0) continue;
			if (child.accepted) out.push(child.relative);
			if (child.descend) for (const path of yield* subtrees[index++]) out.push(path);
		}
		return out;
	});
	return yield* raceFirst(ensuring(directory("", evaluators.map((evaluator) => evaluator.initial), candidatesOf(roots), true), sync(() => {
		finishing = true;
	})), _await(failed));
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/PathFilter.js
/**
* Decides which `/`-separated, root-relative paths to keep with an ordered
* list of exclusion and inclusion rules, without accessing the file system.
* Pass a `PathFilter`, a pattern or a list of patterns and rules to
* `FileSystem.glob` to find the paths it keeps, or build one from ignore files
* with `IgnoreFile`.
*
* **Details**
*
* Every rule applies to the paths strictly below its `scope` directory and
* matches them relative to it. When several rules match a path, the last one
* wins, except that nothing inside a directory decided by a `barrier`
* exclusion can be included again. A rule's `subtree` says what matching a
* directory means for the paths inside it:
*
* - `barrier`: if the rule decides the directory, every path inside is
*   excluded by it, as with Git exclusions.
* - `inherit`: if the match changed the directory's result at that point in
*   rule order, it also counts for every path inside, and later rules can
*   still override it, as with Docker rules. A match that repeats the result
*   so far, such as the second `d` in `d`, `!d/keep`, `d`, does not.
* - `self`: the paths inside are left to their own rules, as with Git `!`
*   inclusions.
*
* A path no rule decides gets the filter's `default`. Filters built from
* rules or ignore files keep such paths; {@link select} builds a selection,
* which drops them. {@link restrict} combines a selection with ignore rules,
* so that a path must pass both.
*
* **Gotchas**
*
* {@link match} treats every ancestor of a path as a directory. `FileSystem.glob`
* uses each entry's own type instead, so there a link to a directory never
* matches a `directoryOnly` rule.
*
* @stability unstable
* @since 4.0.0
*/
var PathFilter_exports = /* @__PURE__ */ __exportAll({
	concat: () => concat$1,
	empty: () => empty$3,
	exclude: () => exclude,
	excludes: () => excludes,
	fromInput: () => fromInput$1,
	include: () => include,
	isPathFilter: () => isPathFilter,
	make: () => make$26,
	match: () => match$1,
	restrict: () => restrict,
	select: () => select
});
const TypeId$27 = TypeId$28;
const PathFilterProto = {
	[TypeId$27]: TypeId$27,
	toJSON() {
		return {
			_id: "PathFilter",
			rules: this.rules.map(({ _tag, directoryOnly, scope, subtree }) => ({
				_tag,
				directoryOnly,
				scope,
				subtree
			})),
			default: this.default,
			restrictions: this.restrictions.map((restriction) => restriction.toJSON())
		};
	},
	toString() {
		return `PathFilter(${format$2(this.toJSON())})`;
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Checks whether a value is a {@link PathFilter}.
*
* @stability unstable
* @category guards
* @since 4.0.0
*/
const isPathFilter = (u) => isFilter(u);
/**
* Creates a filter from rules, with later rules taking precedence.
*
* **Details**
*
* Paths no rule decides are kept.
*
* **Example** (Including a file inside an excluded directory)
*
* ```ts import.meta.vitest
* import { PathFilter } from "effect"
*
* const filter = PathFilter.make([
*   PathFilter.exclude("dist", { subtree: "inherit" }),
*   PathFilter.include("dist/index.d.ts")
* ])
*
* PathFilter.excludes(filter, "dist/index.js") // => true
* PathFilter.excludes(filter, "dist/index.d.ts") // => false
* ```
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$26 = (rules) => makeFilter$2(Array.from(rules), "include", []);
const makeFilter$2 = (rules, defaultResult, restrictions) => {
	const self = Object.create(PathFilterProto);
	self.rules = rules;
	self.default = defaultResult;
	self.restrictions = restrictions;
	return self;
};
/**
* A filter without rules, which keeps every path.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const empty$3 = /*#__PURE__*/ make$26([]);
/**
* Converts an {@link Input} into a `PathFilter`.
*
* **Details**
*
* Filters are returned unchanged, keeping their default. Strings become
* {@link include} rules, whose wildcards skip names that start with `.`, or
* {@link exclude} rules after a leading `!`, which match those names; write
* `\!` for a literal `!`. An input with at least one including string drops
* the paths no rule decides, as with {@link select}. Any other input keeps
* them, as with {@link make}.
*
* **Gotchas**
*
* An invalid pattern is a defect, as in {@link exclude}.
*
* **Example** (Converting patterns and rules)
*
* ```ts import.meta.vitest
* import { PathFilter } from "effect"
*
* const sources = PathFilter.fromInput(["src/**\/*.ts", "!**\/*.test.ts"])
* const ignored = PathFilter.fromInput([PathFilter.exclude("dist")])
*
* PathFilter.excludes(sources, "README.md") // => true
* PathFilter.excludes(ignored, "README.md") // => false
* PathFilter.fromInput(ignored) === ignored // => true
* ```
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromInput$1 = (input) => {
	if (isPathFilter(input)) return input;
	const items = typeof input === "string" ? [input] : Array.from(input);
	const selects = items.some((item) => typeof item === "string" && !item.startsWith("!"));
	return makeFilter$2(toRules(items, false), selects ? "exclude" : "include", []);
};
/**
* Creates a filter that keeps only the paths its rules include.
*
* **Details**
*
* A path no rule decides is excluded. Strings are patterns that include
* paths, or exclude them after a leading `!`; write `\!` for a literal `!`.
* `dot` says whether the wildcards of include strings match names that start
* with `.`, and defaults to `false`. `!` strings and rules match those names
* unless built with `dot: false`.
*
* **Example** (Selecting source files)
*
* ```ts import.meta.vitest
* import { PathFilter } from "effect"
*
* const sources = PathFilter.select(["src/**\/*.ts", "!**\/*.test.ts"])
*
* PathFilter.excludes(sources, "src/index.ts") // => false
* PathFilter.excludes(sources, "src/index.test.ts") // => true
* PathFilter.excludes(sources, "README.md") // => true
* PathFilter.excludes(sources, "src/.cache/x.ts") // => true
* ```
*
* @see {@link restrict} for removing ignored paths from a selection
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const select = (rules, options) => makeFilter$2(toRules(typeof rules === "string" ? [rules] : Array.from(rules), options?.dot ?? false), "exclude", []);
const toRules = (items, dot) => items.map((item) => typeof item !== "string" ? item : item.startsWith("!") ? exclude(item.slice(1)) : include(item, { dot }));
const toMatcher = (pattern, dot) => {
	if (typeof pattern !== "string") return pattern;
	if (!isRelativePattern(pattern)) throw new Error(`PathFilter patterns must be relative, without ".." segments or escaped "/": ${pattern}`);
	return pathMatcher(compile$1([pattern], dot ?? true));
};
/**
* Creates a rule that excludes the paths matching a pattern.
*
* **Details**
*
* A string pattern uses `Glob` syntax and is anchored at the scope, so
* `*.log` matches only directly inside it and `**\/*.log` at any depth.
* Wildcards match names that start with `.` unless `dot` is `false`. A
* `PathMatcher` is used as is, and `dot` does not apply to it.
*
* `scope` is a `/`-separated directory relative to the root, defaulting to
* the root. `subtree` defaults to `"barrier"`, so nothing inside an excluded
* directory can be included again; use `"inherit"` to allow later inclusions
* there, or `"self"` to leave the paths inside undecided.
*
* **Gotchas**
*
* An absolute pattern, a pattern with a `..` segment or an escaped `/`, and a
* scope with an empty, `.` or `..` segment are defects. A pattern naming only
* the root, such as `.`, never matches.
*
* **Example** (Choosing what an excluded directory means for its contents)
*
* ```ts import.meta.vitest
* import { PathFilter } from "effect"
*
* const keep = PathFilter.include("logs/keep.log")
* const barrier = PathFilter.make([PathFilter.exclude("logs"), keep])
* const inherit = PathFilter.make([PathFilter.exclude("logs", { subtree: "inherit" }), keep])
*
* PathFilter.excludes(barrier, "logs/keep.log") // => true
* PathFilter.excludes(inherit, "logs/keep.log") // => false
* PathFilter.excludes(inherit, "logs/debug.log") // => true
* ```
*
* @see {@link include} for the opposite rule
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const exclude = (pattern, options) => ({
	_tag: "Exclude",
	matcher: toMatcher(pattern, options?.dot),
	directoryOnly: options?.directoryOnly ?? false,
	scope: splitScope(options?.scope ?? ""),
	subtree: options?.subtree ?? "barrier"
});
/**
* Creates a rule that includes the paths matching a pattern, overriding
* earlier rules.
*
* **Details**
*
* Patterns, `scope` and `dot` work as in {@link exclude}. `subtree` defaults
* to `"self"`, so including a directory does not include the paths inside it.
* With `"inherit"`, they are included too if the inclusion changed the
* directory's result, unless a later rule overrides it; including a directory
* that was already included passes nothing down.
*
* **Gotchas**
*
* An inclusion cannot override a `barrier` exclusion of an ancestor
* directory. An absolute pattern, a pattern with a `..` segment or an escaped
* `/`, and a scope with an empty, `.` or `..` segment are defects.
*
* @see {@link exclude} for the opposite rule
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const include = (pattern, options) => ({
	_tag: "Include",
	matcher: toMatcher(pattern, options?.dot),
	directoryOnly: options?.directoryOnly ?? false,
	scope: splitScope(options?.scope ?? ""),
	subtree: options?.subtree ?? "self"
});
/**
* Combines the rules of two filters, with the rules of `that` taking
* precedence.
*
* **Details**
*
* Either side may be any {@link Input}. Both must have the same `default`,
* which the result keeps, so two selections combine into one selection.
*
* **Gotchas**
*
* Combining filters with different defaults, or a filter that has
* restrictions, is a defect. Use {@link restrict} to remove ignored paths from
* a selection; in a single list, an ignore file's `!` lines would add paths to
* it.
*
* **Example** (Layering a nested filter)
*
* ```ts import.meta.vitest
* import { PathFilter } from "effect"
*
* const root = PathFilter.make([PathFilter.exclude("**\/*.log")])
* const nested = PathFilter.make([PathFilter.include("keep.log", { scope: "logs" })])
* const filter = PathFilter.concat(root, nested)
*
* PathFilter.excludes(filter, "logs/keep.log") // => false
* PathFilter.excludes(filter, "keep.log") // => true
* ```
*
* @stability unstable
* @category combining
* @since 4.0.0
*/
const concat$1 = /*#__PURE__*/ dual(2, (self, that) => {
	const left = fromInput$1(self);
	const right = fromInput$1(that);
	if (left.restrictions.length > 0 || right.restrictions.length > 0) throw new Error("PathFilter.concat cannot combine restricted filters; restrict the combined rules instead");
	if (left.default !== right.default) throw new Error(`PathFilter.concat requires filters with the same default, not ${left.default} and ${right.default}`);
	return makeFilter$2([...left.rules, ...right.rules], left.default, []);
});
/**
* Keeps the paths that `self` keeps and `by` does not exclude.
*
* **Details**
*
* Either side may be any {@link Input}. The two are evaluated separately, so
* an inclusion in `by`, such as a `!keep.log` line in an ignore file, cannot
* add a path `self` drops. Restrictions nest: every one of them must keep a
* path. The curried form is `restrict(by)(self)`.
*
* **Example** (Selecting files that are not ignored)
*
* ```ts import.meta.vitest
* import { IgnoreFile, PathFilter } from "effect"
*
* const ignored = IgnoreFile.gitignore("*.log\n!keep.log\n")
* const filter = PathFilter.restrict("**\/*.ts", ignored)
*
* PathFilter.excludes(filter, "src/index.ts") // => false
* PathFilter.excludes(filter, "keep.log") // => true
* ```
*
* @see {@link select} for building a selection
*
* @stability unstable
* @category combining
* @since 4.0.0
*/
const restrict = /*#__PURE__*/ dual(2, (self, by) => {
	const left = fromInput$1(self);
	const right = fromInput$1(by);
	const head = right.restrictions.length === 0 ? right : makeFilter$2(right.rules, right.default, []);
	return makeFilter$2(left.rules, left.default, [
		...left.restrictions,
		head,
		...right.restrictions
	]);
});
const none = { _tag: "None" };
const segmentsOf = (path) => {
	const segments = [];
	for (const segment of path.split("/")) {
		if (segment === "..") throw new Error(`PathFilter paths must not contain ".." segments: ${path}`);
		if (segment !== "" && segment !== ".") segments.push(segment);
	}
	return segments;
};
/**
* Evaluates a `/`-separated path relative to the root and returns the rule
* that decides it.
*
* **Details**
*
* `None` means no rule decided the path, which then gets the filter's
* `default`. For a restricted filter, the last restriction that excludes the
* path decides it, even through its default, and otherwise the filter itself
* does.
*
* Empty and `.` segments are dropped, so a trailing `/` does not mark a
* directory; pass `directory: true` instead. Every ancestor of the path is
* treated as a directory.
*
* **Gotchas**
*
* A path with a `..` segment is a defect.
*
* **Example** (Finding the deciding rule)
*
* ```ts import.meta.vitest
* import { PathFilter } from "effect"
*
* const logs = PathFilter.exclude("**\/*.log")
* const keep = PathFilter.include("logs/keep.log")
* const filter = PathFilter.make([logs, keep])
*
* PathFilter.match(filter, "logs/debug.log") // => { _tag: "Exclude", rule: logs }
* PathFilter.match(filter, "logs/keep.log") // => { _tag: "Include", rule: keep }
* PathFilter.match(filter, "src/index.ts") // => { _tag: "None" }
* ```
*
* @see {@link excludes} for a boolean result
*
* @stability unstable
* @category getters
* @since 4.0.0
*/
const match$1 = /*#__PURE__*/ dual((args) => isPathFilter(args[0]), (self, path, options) => {
	const segments = segmentsOf(path);
	const directory = options?.directory ?? false;
	for (let i = self.restrictions.length - 1; i >= 0; i--) {
		const restriction = self.restrictions[i];
		const evaluator$1 = evaluator(restriction);
		const decision = evaluate(evaluator$1, segments, directory);
		if (evaluator$1.excluded(decision)) return toMatch(restriction, decision);
	}
	return toMatch(self, evaluate(evaluator(self), segments, directory));
});
const toMatch = (filter, decision) => {
	if (decision < 0) return none;
	const rule = filter.rules[decision];
	return rule._tag === "Exclude" ? {
		_tag: "Exclude",
		rule
	} : {
		_tag: "Include",
		rule
	};
};
/**
* Tests whether a filter excludes a `/`-separated path relative to the root.
*
* **Details**
*
* A path is excluded when the filter or one of its restrictions excludes it,
* applying each one's `default` to paths no rule decides. Paths are read as
* in {@link match}: pass `directory: true` for a directory, and every
* ancestor is treated as a directory.
*
* **Example** (Testing directories)
*
* ```ts import.meta.vitest
* import { PathFilter, pipe } from "effect"
*
* const filter = PathFilter.make([PathFilter.exclude("build", { directoryOnly: true })])
*
* PathFilter.excludes(filter, "build") // => false
* PathFilter.excludes(filter, "build", { directory: true }) // => true
* pipe(filter, PathFilter.excludes("build/out.js")) // => true
* ```
*
* @see {@link match} for the deciding rule
*
* @stability unstable
* @category predicates
* @since 4.0.0
*/
const excludes = /*#__PURE__*/ dual((args) => isPathFilter(args[0]), (self, path, options) => {
	const segments = segmentsOf(path);
	const directory = options?.directory ?? false;
	return leaves(self).some((leaf) => {
		const evaluator$2 = evaluator(leaf);
		return evaluator$2.excluded(evaluate(evaluator$2, segments, directory));
	});
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/PlatformError.js
/**
* Normalized errors for platform APIs.
*
* Platform services such as file systems, terminals, and sockets use
* `PlatformError` to report host-level failures in a consistent shape. The
* wrapper records whether the problem came from an invalid argument or from the
* operating system, while preserving useful details such as the module, method,
* path, descriptor, description, and original cause when available.
*
* @stability unstable
* @since 4.0.0
*/
const TypeId$26 = "~effect/PlatformError";
/**
* Error data for an invalid argument passed to a platform API.
*
* **When to use**
*
* Use when you need to model caller input rejected before a platform operation
* runs, including invalid-argument reason data.
*
* **Details**
*
* The error records the module and method that rejected the argument, with an
* optional description and cause. It is usually wrapped in `PlatformError`.
*
* @see {@link badArgument} for creating a wrapped `PlatformError` whose reason is `BadArgument`
* @see {@link SystemError} for failures reported by the host platform or operating system
* @see {@link PlatformError} for the wrapper used by most platform APIs
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var BadArgument = class extends (/*#__PURE__*/ TaggedError$1("BadArgument")) {
	/**
	* Formats the module, method, and optional description that rejected the argument.
	*
	* **When to use**
	*
	* Use to read the formatted error message for a rejected platform argument.
	*
	* @since 4.0.0
	*/
	get message() {
		return `${this.module}.${this.method}${this.description ? `: ${this.description}` : ""}`;
	}
};
/**
* Error data for a platform or system operation failure.
*
* **When to use**
*
* Use when you need normalized reason data for a platform or system operation
* failure, including the operation details.
*
* **Details**
*
* The error records a normalized `_tag`, the module and method that failed,
* and optional details such as the syscall, path or descriptor, description,
* and original cause. It is usually wrapped in `PlatformError`.
*
* @see {@link systemError} for creating the usual `PlatformError` wrapper from this reason data
* @see {@link BadArgument} for platform API failures caused by rejected caller input before an operation runs
* @see {@link SystemErrorTag} for the normalized tag values stored in `_tag`
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SystemError = class extends Error$2 {
	/**
	* Formats the normalized system error tag with operation and path details.
	*
	* **When to use**
	*
	* Use to read the formatted error message for a normalized system failure.
	*
	* @since 4.0.0
	*/
	get message() {
		return `${this._tag}: ${this.module}.${this.method}${this.pathOrDescriptor !== void 0 ? ` (${this.pathOrDescriptor})` : ""}${this.description ? `: ${this.description}` : ""}`;
	}
};
/**
* Tagged error used by platform APIs to report either invalid arguments or
* system-level failures.
*
* **When to use**
*
* Use as the shared error type for platform APIs that expose invalid arguments
* and host or operating-system failures through a single `Effect` error
* channel.
*
* **Details**
*
* The `reason` field contains the underlying `BadArgument` or `SystemError`.
* When that reason has a cause, the cause is preserved on the wrapper.
*
* @see {@link BadArgument} for invalid inputs rejected before an operation runs
* @see {@link SystemError} for failures reported by the host platform or operating system
* @see {@link badArgument} for creating this wrapper from rejected caller input
* @see {@link systemError} for creating this wrapper from a host or operating-system failure
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var PlatformError = class extends (/*#__PURE__*/ TaggedError$1("PlatformError")) {
	constructor(reason) {
		if ("cause" in reason) super({
			reason,
			cause: reason.cause
		});
		else super({ reason });
	}
	/**
	* Marks this value as a platform error wrapper for runtime guards.
	*
	* **When to use**
	*
	* Use to identify `PlatformError` values through their runtime type marker.
	*
	* @since 4.0.0
	*/
	[TypeId$26] = TypeId$26;
	get message() {
		return this.reason.message;
	}
};
/**
* Creates a `PlatformError` whose reason is a `SystemError`.
*
* **When to use**
*
* Use to adapt an operating-system or platform failure into the normalized
* platform error model.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const systemError = (options) => new PlatformError(new SystemError(options));
/**
* Creates a `PlatformError` whose reason is a `BadArgument`.
*
* **When to use**
*
* Use to report a platform API rejecting caller input before performing the
* underlying operation.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const badArgument = (options) => new PlatformError(new BadArgument(options));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Latch.js
/**
* Creates a `Latch` synchronously, outside of `Effect`.
*
* **When to use**
*
* Use when you need to allocate a `Latch` synchronously outside an Effect
* workflow.
*
* **Details**
*
* The latch starts closed by default; pass `true` to create it open.
*
* **Example** (Creating a latch unsafely)
*
* ```ts import.meta.vitest
* import { Effect, Fiber, Latch } from "effect"
*
* const latch = Latch.makeUnsafe(false)
* const waiter = latch.await.pipe(Effect.as("opened"))
*
* const program = Effect.gen(function*() {
*   const fiber = yield* Effect.forkChild(waiter)
*   yield* latch.open
*   return yield* Fiber.join(fiber)
* })
*
* await Effect.runPromise(program) // => "opened"
* ```
*
* @see {@link make} for creating a latch inside Effect code
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeUnsafe$3 = makeLatchUnsafe;
/**
* Creates a `Latch` inside `Effect`.
*
* **When to use**
*
* Use to create a latch for coordinating fibers inside Effect code.
*
* **Details**
*
* The latch starts closed by default; pass `true` to create it open.
*
* **Example** (Creating a latch)
*
* ```ts import.meta.vitest
* import { Effect, Fiber, Latch } from "effect"
*
* const program = Effect.gen(function*() {
*   const latch = yield* Latch.make(false)
*   const waiter = latch.await.pipe(Effect.as("opened"))
*
*   const fiber = yield* Effect.forkChild(waiter)
*   yield* latch.open
*   return yield* Fiber.join(fiber)
* })
*
* await Effect.runPromise(program) // => "opened"
* ```
*
* @see {@link makeUnsafe} for synchronous allocation outside Effect code
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const make$25 = makeLatch;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/MutableRef.js
const TypeId$25 = "~effect/MutableRef";
const MutableRefProto = {
	[TypeId$25]: TypeId$25,
	...PipeInspectableProto,
	toJSON() {
		return {
			_id: "MutableRef",
			current: toJson(this.current)
		};
	}
};
/**
* Creates a new MutableRef with the specified initial value.
*
* **When to use**
*
* Use to create a synchronous `MutableRef` initialized with a value.
*
* **Example** (Creating mutable refs)
*
* ```ts import.meta.vitest
* import { MutableRef } from "effect"
*
* // Create a counter reference
* const counter = MutableRef.make(0)
*
* MutableRef.get(counter) // => 0
*
* // Create a configuration reference
* const config = MutableRef.make({ debug: false, timeout: 5000 })
*
* MutableRef.get(config) // => { debug: false, timeout: 5000 }
*
* // Create a string reference
* const status = MutableRef.make("idle")
* MutableRef.set(status, "running")
*
* MutableRef.get(status) // => "running"
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$24 = (value) => {
	const ref = Object.create(MutableRefProto);
	ref.current = value;
	return ref;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/MutableList.js
/**
* Mutable lists for collecting ordered values and draining them from the front.
* A `MutableList<A>` can append values to the end, prepend values to the
* beginning, take one or more values from the front, inspect its contents as an
* array, filter values, remove values, and clear itself. All operations update
* the same list object in place and keep its `length` field current. Taking
* from an empty list returns the `Empty` symbol.
*
* @stability stable
* @since 4.0.0
*/
/**
* Defines the unique symbol used to represent an empty result when taking elements from a MutableList.
* This symbol is returned by `take` when the list is empty, allowing for safe type checking.
*
* **When to use**
*
* Use to detect that `take` returned no element before handling the result as a
* list item.
*
* **Example** (Checking for empty results)
*
* ```ts import.meta.vitest
* import { MutableList } from "effect"
*
* const list = MutableList.make<string>()
*
* MutableList.take(list) === MutableList.Empty // => true
* ```
*
* @stability stable
* @category symbols
* @since 4.0.0
*/
const Empty = /*#__PURE__*/ Symbol.for("effect/MutableList/Empty");
/**
* Creates an empty MutableList.
*
* **Example** (Creating an empty mutable list)
*
* ```ts import.meta.vitest
* import { MutableList } from "effect"
*
* const list = MutableList.make<string>()
*
* list.length // => 0
* MutableList.append(list, "first")
* MutableList.take(list) // => "first"
* list.length // => 0
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$23 = () => ({
	head: void 0,
	tail: void 0,
	length: 0
});
const compactHead = (self) => {
	const head = self.head;
	if (head.offset >= 1024 && head === self.tail && head.mutable && (head.array.length - head.offset) * 8 <= head.offset) self.head = self.tail = {
		array: head.array.slice(head.offset),
		mutable: true,
		offset: 0,
		next: void 0
	};
};
const emptyBucket = () => ({
	array: [],
	mutable: true,
	offset: 0,
	next: void 0
});
/**
* Appends an element to the end of the MutableList.
* This operation is optimized for high-frequency usage.
*
* **Example** (Appending elements)
*
* ```ts import.meta.vitest
* import { MutableList } from "effect"
*
* const list = MutableList.make<number>()
* MutableList.append(list, 1)
* MutableList.append(list, 2)
* MutableList.append(list, 3)
*
* MutableList.toArray(list) // => [1, 2, 3]
* list.length // => 3
* ```
*
* @stability stable
* @category mutations
* @since 2.0.0
*/
const append = (self, message) => {
	if (!self.tail) self.head = self.tail = emptyBucket();
	else if (!self.tail.mutable) {
		self.tail.next = emptyBucket();
		self.tail = self.tail.next;
	}
	self.tail.array.push(message);
	self.length++;
};
/**
* Removes all elements from the MutableList, resetting it to an empty state.
* This operation is highly optimized and releases all internal memory.
*
* **Example** (Clearing a mutable list)
*
* ```ts import.meta.vitest
* import { MutableList } from "effect"
*
* const list = MutableList.make<number>()
* MutableList.appendAll(list, [1, 2, 3, 4, 5])
*
* MutableList.clear(list)
*
* MutableList.toArray(list) // => []
* list.length // => 0
* MutableList.take(list) === MutableList.Empty // => true
* ```
*
* @stability stable
* @category mutations
* @since 4.0.0
*/
const clear = (self) => {
	self.head = self.tail = void 0;
	self.length = 0;
};
/**
* Takes up to N elements from the beginning of the MutableList and returns them as an array.
* The taken elements are removed from the list. This operation is optimized for performance
* and includes zero-copy optimizations when possible.
*
* **Details**
*
* Finite fractional values of `n` are rounded down. `NaN` and non-positive
* values leave the list unchanged and return an empty array.
*
* **Example** (Taking batches)
*
* ```ts import.meta.vitest
* import { MutableList } from "effect"
*
* const list = MutableList.make<number>()
* MutableList.appendAll(list, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
*
* MutableList.takeN(list, 3) // => [1, 2, 3]
* MutableList.toArray(list) // => [4, 5, 6, 7, 8, 9, 10]
* list.length // => 7
* ```
*
* @stability stable
* @category mutations
* @since 4.0.0
*/
const takeN = (self, n) => {
	n = normalize$2(n);
	if (n <= 0 || !self.head) return [];
	n = Math.min(n, self.length);
	if (n === self.length && self.head?.offset === 0 && !self.head.next) {
		const array = self.head.array;
		clear(self);
		return array;
	}
	const array = new Array(n);
	let index = 0;
	let chunk = self.head;
	while (chunk) {
		while (chunk.offset < chunk.array.length) {
			array[index++] = chunk.array[chunk.offset];
			if (chunk.mutable) chunk.array[chunk.offset] = void 0;
			chunk.offset++;
			if (index === n) {
				self.head = chunk.offset === chunk.array.length && chunk.next ? chunk.next : chunk;
				self.length -= n;
				if (self.length === 0) clear(self);
				else compactHead(self);
				return array;
			}
		}
		chunk = chunk.next;
	}
	clear(self);
	return array;
};
/**
* Removes up to `n` elements from the beginning of the `MutableList` without
* returning them.
*
* **When to use**
*
* Use to discard a bounded number of values from the head of a `MutableList`
* when the removed values are not needed.
*
* **Details**
*
* Finite fractional values of `n` are rounded down. If `n` is `NaN` or
* non-positive, or the list is empty, the list is left unchanged. If the
* normalized count is greater than or equal to the current length, the list is
* cleared.
*
* @see {@link takeN} for removing up to `n` values and returning them as an array
* @see {@link clear} for removing every value from the list
*
* @stability stable
* @category mutations
* @since 4.0.0
*/
const takeNVoid = (self, n) => {
	n = normalize$2(n);
	if (n <= 0 || !self.head) return;
	n = Math.min(n, self.length);
	if (n === self.length && self.head?.offset === 0 && !self.head.next) {
		clear(self);
		return;
	}
	let count = 0;
	let chunk = self.head;
	while (chunk) {
		const size = chunk.array.length - chunk.offset;
		if (count + size > n) {
			chunk.offset += n - count;
			self.head = chunk;
			self.length -= n;
			compactHead(self);
			return;
		}
		count += size;
		chunk = chunk.next;
	}
	clear(self);
};
/**
* Takes a single element from the beginning of the MutableList.
* Returns the element if available, or the Empty symbol if the list is empty.
* The taken element is removed from the list.
*
* **Example** (Taking one element)
*
* ```ts import.meta.vitest
* import { MutableList } from "effect"
*
* const list = MutableList.make<string>()
* MutableList.appendAll(list, ["first", "second", "third"])
*
* MutableList.take(list) // => "first"
* MutableList.toArray(list) // => ["second", "third"]
* list.length // => 2
* ```
*
* @stability stable
* @category mutations
* @since 4.0.0
*/
const take$1 = (self) => {
	if (!self.head) return Empty;
	const message = self.head.array[self.head.offset];
	if (self.head.mutable) self.head.array[self.head.offset] = void 0;
	self.head.offset++;
	self.length--;
	if (self.head.offset === self.head.array.length) {
		if (self.head.next) self.head = self.head.next;
		else clear(self);
	} else compactHead(self);
	return message;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Queue.js
const TypeId$24 = "~effect/Queue";
const EnqueueTypeId = "~effect/Queue/Enqueue";
const DequeueTypeId = "~effect/Queue/Dequeue";
const variance$1 = {
	_A: identity,
	_E: identity
};
const QueueProto = {
	[TypeId$24]: variance$1,
	[EnqueueTypeId]: variance$1,
	[DequeueTypeId]: variance$1,
	...PipeInspectableProto,
	toJSON() {
		return {
			_id: "effect/Queue",
			state: this.state._tag,
			size: sizeUnsafe(this)
		};
	}
};
/**
* Creates a `Queue` with optional capacity and overflow strategy.
*
* **Details**
*
* By default the queue is unbounded and uses the `"suspend"` strategy. Provide
* `capacity` for a bounded queue and choose `"suspend"`, `"dropping"`, or
* `"sliding"` to control what happens when the queue is full. The returned
* queue can be offered to, taken from, failed, ended, interrupted, or shut down.
*
* **Example** (Creating queues)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.make<number, string | Cause.Done>()
*
*   // add messages to the queue
*   yield* Queue.offer(queue, 1)
*   yield* Queue.offer(queue, 2)
*   yield* Queue.offerAll(queue, [3, 4, 5])
*
*   // take messages from the queue
*   const messages = yield* Queue.takeAll(queue)
*
*   // signal that the queue is done
*   yield* Queue.end(queue)
*   const done = yield* Effect.flip(Queue.take(queue))
*
*   // signal that another queue has failed
*   const failedQueue = yield* Queue.make<number, string>()
*   const failed = yield* Queue.fail(failedQueue, "boom")
*   return { messages, done, failed }
* })
*
* await Effect.runPromise(program) // => { messages: [1, 2, 3, 4, 5], done: Cause.Done(), failed: true }
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const make$22 = (options) => withFiber$1((fiber) => {
	const self = Object.create(QueueProto);
	self.dispatcher = fiber.currentDispatcher;
	self.capacity = options?.capacity ?? Number.POSITIVE_INFINITY;
	self.strategy = options?.strategy ?? "suspend";
	self.messages = make$23();
	self.scheduleRunning = false;
	self.state = {
		_tag: "Open",
		takers: /* @__PURE__ */ new Set(),
		offers: /* @__PURE__ */ new Set(),
		awaiters: /* @__PURE__ */ new Set()
	};
	return succeed$4(self);
});
/**
* Creates a bounded queue with the specified capacity that uses backpressure strategy.
*
* **Details**
*
* When the queue reaches capacity, producers will be suspended until space becomes available.
* This ensures all messages are processed but may slow down producers.
*
* **Example** (Creating bounded queues)
*
* ```ts import.meta.vitest
* import { Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<string>(5)
*
*   // This will succeed as queue has capacity
*   yield* Queue.offer(queue, "first")
*   yield* Queue.offer(queue, "second")
*
*   const size = yield* Queue.size(queue)
*   return size
* })
*
* await Effect.runPromise(program) // => 2
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const bounded = (capacity) => make$22({ capacity });
/**
* Creates a bounded queue with sliding strategy. When the queue reaches capacity,
* new elements are added and the oldest elements are dropped.
*
* **When to use**
*
* Use when you need producer offers not to block and can accept dropping the
* oldest messages, such as when maintaining a rolling window of recent values.
*
* **Example** (Creating sliding queues)
*
* ```ts import.meta.vitest
* import { Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.sliding<number>(3)
*
*   // Fill the queue to capacity
*   yield* Queue.offer(queue, 1)
*   yield* Queue.offer(queue, 2)
*   yield* Queue.offer(queue, 3)
*
*   // This will succeed, dropping the oldest element (1)
*   yield* Queue.offer(queue, 4)
*
*   const all = yield* Queue.takeAll(queue)
*   return all
* })
*
* await Effect.runPromise(program) // => [2, 3, 4]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const sliding = (capacity) => make$22({
	capacity,
	strategy: "sliding"
});
/**
* Offers one message to the queue. Returns `false` without waiting if the queue
* is closing or done.
*
* **Details**
*
* On an open queue, the result depends on the strategy:
*
* - A suspending queue waits only if it cannot accept the message immediately.
*   Even a zero-capacity queue can hand a message to a waiting taker.
* - A dropping queue returns `false` if the message does not fit, or `true` if
*   it fits.
* - A sliding queue returns `true` without waiting, discarding messages as
*   needed.
* - An unbounded queue always accepts the message and returns `true` without
*   waiting.
*
* **Example** (Offering a value)
*
* ```ts import.meta.vitest
* import { Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number>(3)
*
*   // Successfully add messages to queue
*   const success1 = yield* Queue.offer(queue, 1)
*   const success2 = yield* Queue.offer(queue, 2)
*
*   // Queue state
*   const size = yield* Queue.size(queue)
*   return { offered: [success1, success2], size }
* })
*
* await Effect.runPromise(program) // => { offered: [true, true], size: 2 }
* ```
*
* @stability stable
* @category offering
* @since 2.0.0
*/
const offer = /*#__PURE__*/ dual(2, (self, message) => self.strategy === "suspend" ? offerOrWait(self, message) : suspend$3(() => offerUnsafe(self, message) ? exitTrue : exitFalse));
/**
* Adds a message to the queue synchronously. Returns `false` without adding the
* message if the queue is closing or done, or if it is full with a non-sliding
* strategy (`"suspend"` or `"dropping"`). A queue with non-positive capacity can
* still accept a message when a taker is waiting. A sliding queue with
* non-positive capacity discards the message when no taker is waiting.
*
* **When to use**
*
* Use when you are already in synchronous queue internals or a performance
* boundary where wrapping the mutation in `Effect` is intentionally avoided.
*
* **Gotchas**
*
* This is an unsafe operation that directly modifies the queue without Effect wrapping.
* Use this only when you're certain about the synchronous nature of the operation.
*
* **Example** (Offering a value synchronously)
*
* ```ts import.meta.vitest
* import { Effect, Queue } from "effect"
*
* // Create a queue effect and extract the queue for unsafe operations
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number>(3)
*
*   // Add messages synchronously using unsafe API
*   const success1 = Queue.offerUnsafe(queue, 1)
*   const success2 = Queue.offerUnsafe(queue, 2)
*
*   // Check current size
*   const size = Queue.sizeUnsafe(queue)
*   return { offered: [success1, success2], size }
* })
*
* await Effect.runPromise(program) // => { offered: [true, true], size: 2 }
* ```
*
* @stability stable
* @category offering
* @since 4.0.0
*/
const offerUnsafe = (self, message) => {
	if (self.state._tag !== "Open") return false;
	else if (self.messages.length >= self.capacity) {
		if (self.capacity <= 0 && self.state.takers.size > (self.strategy === "sliding" ? 0 : self.messages.length)) {
			append(self.messages, message);
			if (self.strategy === "sliding") takeNVoid(self.messages, self.messages.length - self.state.takers.size);
			releaseTakers(self);
			return true;
		} else if (self.strategy === "sliding") {
			if (self.capacity > 0) {
				take$1(self.messages);
				append(self.messages, message);
			}
			return true;
		}
		return false;
	}
	append(self.messages, message);
	scheduleReleaseTaker(self);
	return true;
};
/**
* Fails the queue with a cause. If the queue is already done, `false` is
* returned.
*
* **Example** (Failing queues with a cause)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number, string>(10)
*
*   // Create a cause and fail the queue
*   const cause = Cause.fail("Queue processing failed")
*   const failed = yield* Queue.failCause(queue, cause)
*
*   // The queue is now done with the specified failure cause
*   const exit = yield* Effect.exit(Queue.take(queue))
*   return [failed, exit]
* })
*
* await Effect.runPromise(program) // => [true, Exit.failCause(Cause.fail("Queue processing failed"))]
* ```
*
* @stability stable
* @category completion
* @since 4.0.0
*/
const failCause$1 = /*#__PURE__*/ dual(2, (self, cause) => sync$1(() => failCauseUnsafe(self, cause)));
/**
* Fails the queue with a cause synchronously. If the queue is already done, `false` is
* returned.
*
* **When to use**
*
* Use when queue completion must be driven from synchronous internals while
* preserving the full failure `Cause`.
*
* **Gotchas**
*
* This is an unsafe operation that directly modifies the queue without Effect wrapping.
*
* **Example** (Failing queues with a cause synchronously)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number, string>(10)
*
*   // Create a cause and fail the queue synchronously
*   const cause = Cause.fail("Processing error")
*   const failed = Queue.failCauseUnsafe(queue, cause)
*
*   // The queue is now done with the specified failure cause
*   const exit = Queue.takeUnsafe(queue)
*   return [failed, exit]
* })
*
* await Effect.runPromise(program) // => [true, Exit.failCause(Cause.fail("Processing error"))]
* ```
*
* @stability stable
* @category completion
* @since 4.0.0
*/
const failCauseUnsafe = (self, cause) => {
	if (self.state._tag !== "Open") return false;
	const exit = exitFailCause(cause);
	const fail = exitZipRight(exit, exitFailDone);
	if (self.state.offers.size === 0 && self.messages.length === 0) {
		finalize(self, fail);
		return true;
	}
	self.state = {
		...self.state,
		_tag: "Closing",
		exit: fail
	};
	scheduleReleaseTaker(self);
	return true;
};
/**
* Signals queue completion synchronously.
*
* **When to use**
*
* Use when implementing low-level queue integrations that must complete a queue
* without wrapping the operation in `Effect`.
*
* **Details**
*
* Returns `false` if the queue is already done.
*
* **Gotchas**
*
* This is an unsafe operation that directly modifies the queue without Effect wrapping.
*
* **Example** (Ending queues synchronously)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Queue } from "effect"
*
* // Create a queue and use unsafe operations
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number, Cause.Done>(10)
*
*   // Add some messages
*   Queue.offerUnsafe(queue, 1)
*   Queue.offerUnsafe(queue, 2)
*
*   // End the queue synchronously
*   const ended = Queue.endUnsafe(queue)
*
*   // Existing messages can still be consumed while the queue is closing
*   const states = [queue.state._tag]
*
*   Queue.takeUnsafe(queue)
*   Queue.takeUnsafe(queue)
*
*   // After buffered messages are consumed, the queue is done
*   states.push(queue.state._tag)
*   return { ended, states }
* })
*
* await Effect.runPromise(program) // => { ended: true, states: ["Closing", "Done"] }
* ```
*
* @stability stable
* @category completion
* @since 4.0.0
*/
const endUnsafe = (self) => failCauseUnsafe(self, causeFail(Done$1()));
/**
* Shuts down the queue immediately, discarding buffered messages and resuming
* pending operations.
*
* **Details**
*
* Returns `true` when the queue is shut down by this call, or `false` when it
* has already been shut down or completed.
*
* **Example** (Shutting down queues)
*
* ```ts import.meta.vitest
* import { Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number>(2)
*
*   // Add messages
*   yield* Queue.offer(queue, 1)
*   yield* Queue.offer(queue, 2)
*
*   // Shutdown clears buffered messages and prevents further offers
*   const wasShutdown = yield* Queue.shutdown(queue)
*
*   // Queue is now done and cleared
*   const size = yield* Queue.size(queue)
*   return { wasShutdown, size }
* })
*
* await Effect.runPromise(program) // => { wasShutdown: true, size: 0 }
* ```
*
* @see {@link shutdownUnsafe} for synchronous shutdown
* @stability stable
* @category completion
* @since 2.0.0
*/
const shutdown = (self) => sync$1(() => shutdownUnsafe(self));
/**
* Shuts down the queue synchronously, discarding buffered messages and resuming
* pending operations.
*
* **When to use**
*
* Use when a synchronous callback must discard buffered messages and settle
* pending queue operations before returning.
*
* **Details**
*
* An open queue completes with an interruption. A queue already closing retains
* its completion cause. Call `failCauseUnsafe` first to shut down with a specific
* failure. Returns `true` when the queue is shut down by this call, or `false`
* when it has already been shut down or completed.
*
* @see {@link shutdown} for the effectful variant
* @see {@link failCauseUnsafe} to set a failure before discarding buffered messages
* @stability stable
* @category completion
* @since 4.0.0
*/
const shutdownUnsafe = (self) => {
	if (self.state._tag === "Done") return false;
	clear(self.messages);
	const offers = self.state.offers;
	finalize(self, self.state._tag === "Open" ? exitInterrupt : self.state.exit);
	for (const entry of offers) resumeUnoffered(entry);
	return true;
};
/**
* Takes all currently available messages, waiting until at least one message
* is available when the queue is empty.
*
* **When to use**
*
* Use when consumers should process the next non-empty batch of buffered
* messages instead of repeatedly taking one message at a time.
*
* **Details**
*
* Returns a non-empty array. If the queue completes or fails before a message
* can be taken, the effect fails with the queue's terminal error.
*
* **Example** (Taking all available values)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number, Cause.Done>(5)
*
*   // Add several messages
*   yield* Queue.offerAll(queue, [1, 2, 3, 4, 5])
*
*   // Take all available messages
*   const messages1 = yield* Queue.takeAll(queue)
*   return messages1
* })
*
* await Effect.runPromise(program) // => [1, 2, 3, 4, 5]
* ```
*
* @stability stable
* @category taking
* @since 2.0.0
*/
const takeAll = (self) => takeBetween(self, 1, Number.POSITIVE_INFINITY);
/**
* Takes between `min` and `max` messages from the queue.
*
* **Details**
*
* The operation waits when fewer than the required minimum messages are
* available. It returns at most `max` messages. Finite fractional bounds are
* rounded down, while `NaN` and non-positive bounds are treated as `0`. If the
* queue is closing, drains the currently available messages even when fewer
* than `min` are available. Once the queue is done, the effect fails with the
* queue's terminal error.
*
* **Example** (Taking a bounded batch of values)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number>(10)
*
*   // Add several messages
*   yield* Queue.offerAll(queue, [1, 2, 3, 4, 5, 6, 7, 8])
*
*   // Take between 2 and 5 messages
*   const batch1 = yield* Queue.takeBetween(queue, 2, 5)
*
*   // Take between 1 and 10 messages (but only 3 remain)
*   const batch2 = yield* Queue.takeBetween(queue, 1, 10)
*
*   // No more messages available, will wait or return done
*   // const batch3 = yield* Queue.takeBetween(queue, 1, 3)
*   return [batch1, batch2]
* })
*
* await Effect.runPromise(program) // => [[1, 2, 3, 4, 5], [6, 7, 8]]
* ```
*
* @stability stable
* @category taking
* @since 2.0.0
*/
const takeBetween = /*#__PURE__*/ dual(3, (self, min, max) => {
	min = normalize$2(min);
	max = normalize$2(max);
	return suspendTake(() => takeBetweenUnsafe(self, min, max) ?? andThen$1(awaitTake(self, () => canTake(self, min)), takeBetween(self, min, max)));
});
/**
* Takes a single message from the queue, or wait for a message to be
* available.
*
* **Details**
*
* If the queue is done, it will fail with `Done`. If the
* queue fails, the Effect will fail with the error.
*
* **Example** (Taking one value)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<string, Cause.Done>(3)
*
*   // Add some messages
*   yield* Queue.offer(queue, "first")
*   yield* Queue.offer(queue, "second")
*
*   // Take messages one by one
*   const msg1 = yield* Queue.take(queue)
*   const msg2 = yield* Queue.take(queue)
*
*   // End the queue
*   yield* Queue.end(queue)
*
*   // Taking from an ended queue fails with Done
*   const result = yield* Effect.exit(Queue.take(queue))
*   return [[msg1, msg2], result]
* })
*
* await Effect.runPromise(program) // => [["first", "second"], Exit.fail(Cause.Done())]
* ```
*
* @stability stable
* @category taking
* @since 2.0.0
*/
const take = /*#__PURE__*/ makePrimitive({
	op: "QueueTake",
	[evaluate$1](fiber) {
		const self = this[args];
		const exit = takeUnsafe(self);
		return exit !== void 0 ? exit[evaluate$1](fiber) : andThen$1(awaitTake(self, () => canTake(self, 1)), take(self));
	}
});
/**
* Attempts to take one item from the queue without waiting.
*
* **Details**
*
* Returns `Option.some` when an item is immediately available. Returns
* `Option.none` when no item is available, when the queue is done, or when the
* immediate take observes a queue failure.
*
* **Example** (Polling without blocking)
*
* ```ts import.meta.vitest
* import { Effect, Option, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number>(10)
*
*   // Poll returns Option.none if empty
*   const maybe1 = yield* Queue.poll(queue)
*
*   // Add an item
*   yield* Queue.offer(queue, 42)
*
*   // Poll returns Option.some with the item
*   const maybe2 = yield* Queue.poll(queue)
*   return [maybe1, maybe2]
* })
*
* await Effect.runPromise(program) // => [Option.none(), Option.some(42)]
* ```
*
* @stability stable
* @category taking
* @since 2.0.0
*/
const poll = (self) => suspendTake(() => {
	const result = takeUnsafe(self);
	if (result === void 0) return succeed$4(none$1());
	if (result._tag === "Success") return succeed$4(some(result.value));
	return succeed$4(none$1());
});
/**
* Attempts to take one message from the queue synchronously.
*
* **When to use**
*
* Use when polling queue internals must not suspend or register a waiting taker,
* and `undefined` is an acceptable result for an empty queue.
*
* **Details**
*
* Returns an `Exit` for an immediately available message or for the queue's
* terminal state. Returns `undefined` when no message is immediately available.
* This operation does not wait or register a taker.
*
* **Example** (Taking one value synchronously)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Queue } from "effect"
*
* // Create a queue and use unsafe operations
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number>(10)
*
*   // Add some messages
*   Queue.offerUnsafe(queue, 1)
*   Queue.offerUnsafe(queue, 2)
*
*   // Take a message synchronously
*   const result1 = Queue.takeUnsafe(queue)
*
*   const result2 = Queue.takeUnsafe(queue)
*
*   // No more messages - returns undefined
*   const result3 = Queue.takeUnsafe(queue)
*   return [result1, result2, result3]
* })
*
* await Effect.runPromise(program) // => [Exit.succeed(1), Exit.succeed(2), undefined]
* ```
*
* @stability stable
* @category taking
* @since 4.0.0
*/
const takeUnsafe = (self) => {
	if (self.state._tag === "Done") return self.state.exit;
	if (self.messages.length > 0) {
		const message = take$1(self.messages);
		releaseCapacity(self);
		return exitSucceed(message);
	} else if (self.capacity <= 0 && self.state.offers.size > 0) {
		const message = takeOfferUnsafe(self.state.offers);
		releaseCapacity(self);
		return exitSucceed(message);
	}
};
/**
* Returns the current number of buffered messages in the queue synchronously.
*
* **When to use**
*
* Use when you need an immediate `Queue` size snapshot for diagnostics or
* internals and do not need the read wrapped in `Effect`.
*
* **Details**
*
* After `endUnsafe`, a queue remains `Closing` while buffered messages are
* drained, and its size continues to include those messages. A `Done` queue
* reports a size of `0`. This unsafe operation reads the queue state directly
* without Effect wrapping.
*
* **Example** (Checking queue size synchronously)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Queue } from "effect"
*
* const program = Effect.gen(function*() {
*   const queue = yield* Queue.bounded<number, Cause.Done>(10)
*
*   // Check size of empty queue
*   const size1 = Queue.sizeUnsafe(queue)
*
*   // Add some messages
*   Queue.offerUnsafe(queue, 1)
*   Queue.offerUnsafe(queue, 2)
*   Queue.offerUnsafe(queue, 3)
*
*   // Check size after adding messages
*   const size2 = Queue.sizeUnsafe(queue)
*
*   // End the queue
*   Queue.endUnsafe(queue)
*
*   // Ending retains the buffered size while the queue is Closing
*   const size3 = Queue.sizeUnsafe(queue)
*   return [size1, size2, size3]
* })
*
* await Effect.runPromise(program) // => [0, 3, 3]
* ```
*
* @stability stable
* @category sizes
* @since 4.0.0
*/
const sizeUnsafe = (self) => self.state._tag === "Done" ? 0 : self.messages.length;
const exitFalse = /*#__PURE__*/ exitSucceed(false);
const exitTrue = /*#__PURE__*/ exitSucceed(true);
const exitFailDone = /*#__PURE__*/ exitFail(/*#__PURE__*/ Done$1());
const exitInterrupt = /*#__PURE__*/ exitInterrupt$1();
const releaseTakers = (self) => {
	if (self.state._tag === "Done" || self.state.takers.size === 0) return;
	for (const taker of self.state.takers) {
		if (!taker.ready()) continue;
		self.state.takers.delete(taker);
		taker.resume(exitVoid);
		if (self.messages.length === 0) break;
	}
};
const scheduleReleaseTaker = (self) => {
	if (self.scheduleRunning || self.state._tag === "Done" || self.state.takers.size === 0) return;
	self.scheduleRunning = true;
	self.dispatcher.scheduleTask(() => {
		self.scheduleRunning = false;
		releaseTakers(self);
	}, 0);
};
const takeBetweenUnsafe = (self, min, max) => {
	if (self.state._tag === "Done") return self.state.exit;
	else if (max <= 0 || min <= 0) return exitSucceed([]);
	else if (!canTake(self, min)) return;
	const messages = self.messages.length > 0 ? takeN(self.messages, max) : [takeOfferUnsafe(self.state.offers)];
	releaseCapacity(self);
	return exitSucceed(messages);
};
const suspendTake = /*#__PURE__*/ makePrimitive({
	op: "QueueTake",
	[evaluate$1](fiber) {
		const effect = this[args]();
		return isExit(effect) ? effect[evaluate$1](fiber) : effect;
	}
});
const canTake = (self, min) => self.messages.length >= (self.state._tag === "Closing" ? 1 : Math.min(min, self.capacity || 1)) || self.capacity <= 0 && self.state._tag !== "Done" && self.state.offers.size > 0;
const awaitTake = (self, ready) => callbackNoSignal((resume) => {
	if (self.state._tag === "Done") return resume(self.state.exit);
	if (ready()) return resume(exitVoid);
	const taker = {
		ready,
		resume
	};
	self.state.takers.add(taker);
	return sync$1(() => {
		if (self.state._tag !== "Done") self.state.takers.delete(taker);
	});
}, self);
const offerOrWait = (self, message) => callbackNoSignal((resume) => offerUnsafe(self, message) ? resume(exitTrue) : waitToOffer(self, {
	_tag: "Single",
	message,
	resume
}), self);
const waitToOffer = (self, entry) => {
	if (self.state._tag !== "Open") return resumeUnoffered(entry);
	const offers = self.state.offers;
	offers.add(entry);
	return sync$1(() => {
		if (self.state._tag === "Done") return;
		offers.delete(entry);
		if (self.state._tag === "Closing" && offers.size === 0 && self.messages.length === 0) finalize(self, self.state.exit);
	});
};
const resumeUnoffered = (entry) => entry._tag === "Single" ? entry.resume(exitFalse) : entry.resume(exitSucceed(entry.remaining.slice(entry.offset)));
const takeOfferUnsafe = (offers) => {
	const entry = offers.values().next().value;
	if (entry._tag === "Single") {
		offers.delete(entry);
		entry.resume(exitTrue);
		return entry.message;
	}
	const message = entry.remaining[entry.offset++];
	if (entry.offset === entry.remaining.length) {
		offers.delete(entry);
		entry.resume(exitSucceed([]));
	}
	return message;
};
const releaseCapacity = (self) => {
	if (self.state._tag === "Done") return isDoneCause(self.state.exit.cause);
	else if (self.state.offers.size === 0) {
		if (self.state._tag === "Closing" && self.messages.length === 0) {
			finalize(self, self.state.exit, true);
			return isDoneCause(self.state.exit.cause);
		}
		return false;
	}
	for (const entry of self.state.offers) {
		let n = self.capacity - self.messages.length;
		if (n <= 0) break;
		else if (entry._tag === "Single") {
			append(self.messages, entry.message);
			self.state.offers.delete(entry);
			entry.resume(exitTrue);
		} else {
			for (; entry.offset < entry.remaining.length; entry.offset++) {
				if (n === 0) return false;
				append(self.messages, entry.remaining[entry.offset]);
				n--;
			}
			self.state.offers.delete(entry);
			entry.resume(exitSucceed([]));
		}
		const state = self.state;
		if (state._tag === "Done") return isDoneCause(state.exit.cause);
	}
	return false;
};
const finalize = (self, exit, deferNotify = false) => {
	if (self.state._tag === "Done") return;
	const openState = self.state;
	self.state = {
		_tag: "Done",
		exit
	};
	if (openState.takers.size === 0 && openState.awaiters.size === 0) return;
	const notify = () => {
		for (const taker of openState.takers) taker.resume(exit);
		openState.takers.clear();
		for (const awaiter of openState.awaiters) awaiter(exit);
		openState.awaiters.clear();
	};
	if (deferNotify) self.dispatcher.scheduleTask(notify, 0);
	else notify();
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Semaphore.js
/**
* Creates a `Semaphore` synchronously with the specified total
* number of permits.
*
* **When to use**
*
* Use to construct a semaphore synchronously when an immediate value is
* required outside an Effect workflow.
*
* **Example** (Creating an unsafe semaphore)
*
* ```ts import.meta.vitest
* import { Effect, Semaphore } from "effect"
*
* const semaphore = Semaphore.makeUnsafe(3)
*
* const task = (id: number) =>
*   semaphore.withPermits(1)(
*     Effect.gen(function*() {
*       yield* Effect.yieldNow
*       return id
*     })
*   )
*
* // Only 3 tasks can run concurrently
* const program = Effect.all([
*   task(1),
*   task(2),
*   task(3),
*   task(4),
*   task(5)
* ], { concurrency: "unbounded" })
*
* await Effect.runPromise(program) // => [1, 2, 3, 4, 5]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeUnsafe$2 = (permits) => new SemaphoreImpl(permits);
const firstAvailableWaiter = (self) => {
	if (self.free < self.waiterPermitsLowerBound) return void 0;
	for (const waiter of self.waiters) if (waiter.permits <= self.free) return waiter;
};
const takePermits = (self, n, onAcquire, restore = identity, spanName, options) => withFiber$1((fiber) => {
	if (self.free >= n && firstAvailableWaiter(self) === void 0) {
		self.taken += n;
		return onAcquire(fiber);
	}
	const span = spanName === void 0 ? void 0 : makeSpanUnsafe(fiber, spanName, options);
	const waiter = {
		permits: n,
		resume: void 0
	};
	const remove = (exit) => {
		if (self.waiters.delete(waiter)) {
			if (self.waiters.size === 0) self.waiterPermitsLowerBound = 1e400;
			self.releaseUnsafe(fiber, 0);
			if (span) endSpanUnsafe(span, exit, fiber.getRef(ClockRef), fiber.getRef(TracerTimingEnabled));
		}
	};
	self.waiters.add(waiter);
	if (n < self.waiterPermitsLowerBound) self.waiterPermitsLowerBound = n;
	onExitUnsafe(fiber, remove);
	const wait = restore(callbackNoSignal((resume) => {
		if (firstAvailableWaiter(self) === waiter) resume(void_$2);
		else waiter.resume = resume;
	}, self));
	const claim = withFiber$1(() => {
		if (firstAvailableWaiter(self) !== waiter) return loop;
		self.taken += n;
		const acquired = onAcquire(fiber);
		remove(exitVoid);
		return acquired;
	});
	const loop = flatMap$2(wait, () => claim);
	return loop;
});
const TypeId$23 = "~effect/Semaphore";
const withPermitsImpl = (self, n, spanName, options) => (effect) => uninterruptibleMask$1((restore) => takePermits(self, n, (fiber) => {
	onExitUnsafe(fiber, () => {
		self.releaseUnsafe(fiber, n);
	});
	return restore(effect);
}, restore, spanName, options));
var SemaphoreImpl = class {
	[TypeId$23] = TypeId$23;
	waiters = /*#__PURE__*/ new Set();
	waiterPermitsLowerBound = 1e400;
	taken = 0;
	permits;
	constructor(permits) {
		this.permits = permits;
	}
	get free() {
		return this.permits - this.taken;
	}
	take(n) {
		return takePermits(this, n, () => succeed$4(n));
	}
	takeScoped(n) {
		return uninterruptibleMask$1((restore) => flatMap$2(scope$1, (scope) => takePermits(this, n, () => scopeAddFinalizer(scope, this.release(n)), restore)));
	}
	takeIfAvailable(n) {
		return suspend$3(() => {
			if (this.free < n) return succeed$4(false);
			this.taken += n;
			return succeed$4(true);
		});
	}
	releaseUnsafe(fiber, n) {
		this.taken -= n;
		if (this.waiters.size > 0) fiber.currentDispatcher.scheduleTask(() => {
			let remaining = this.free;
			const woken = [];
			for (const waiter of this.waiters) {
				if (remaining < this.waiterPermitsLowerBound) break;
				if (waiter.permits > remaining) continue;
				remaining -= waiter.permits;
				woken.push(waiter);
			}
			for (const waiter of woken) {
				if (!this.waiters.has(waiter)) continue;
				const resume = waiter.resume;
				waiter.resume = void 0;
				resume?.(void_$2);
			}
		}, 0);
		return this.free;
	}
	resize(permits) {
		return withFiber$1((fiber) => {
			this.permits = permits;
			if (this.free < 0) return void_$2;
			this.releaseUnsafe(fiber, 0);
			return void_$2;
		});
	}
	release(n) {
		return withFiber$1((fiber) => succeed$4(this.releaseUnsafe(fiber, n)));
	}
	get releaseAll() {
		return withFiber$1((fiber) => succeed$4(this.releaseUnsafe(fiber, this.taken)));
	}
	withPermits(n) {
		return withPermitsImpl(this, n);
	}
	withPermit = /*#__PURE__*/ this.withPermits(1);
	withPermitsIfAvailable(n) {
		return (self) => uninterruptibleMask$1((restore) => {
			if (this.free < n) return succeedNone$1;
			this.taken += n;
			return onExitPrimitive$1(restore(asSome(self)), () => {
				this.releaseUnsafe(getCurrentFiber(), n);
			}, true);
		});
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Channel.js
/**
* Provides low-level building blocks for streaming data through Effect.
*
* A `Channel` can read input elements, write output elements, fail with a typed
* error, and finish with a typed result while managing resources safely.
* Streams and sinks are built on channels, so most application code uses those
* higher-level modules instead. This module is useful when implementing stream
* operators or specialized streaming workflows.
*
* Every channel runs in a scope supplied by its consumer, called the channel
* scope. The run functions create that scope and close it before they return,
* however the channel ends: completion, failure, defect, an early stop by a
* downstream operator, or interruption. `toPull` and `toPullScoped` use the
* scope they are given and leave closing it to its owner. Operators that run
* inner channels, such as `flatMap` and `concat`, may give each inner channel
* a child scope that closes sooner.
*
* `acquireUseRelease`, `ensuring`, `onExit`, and `scoped` finalize when their
* channel ends on its own (completion, failure, or defect), before downstream
* observes that end. `callback`, `callbackArray`, `unwrap`, and
* `acquireRelease` register finalizers in the channel scope, so they run when
* that scope closes. A channel that is abandoned because a downstream operator
* stopped pulling from it is finalized no later than when its channel scope
* closes. Under `toPull`, that can be after the pull has returned its final
* result, so close the scope to release what the channel still holds.
*
* @stability stable
* @since 2.0.0
*/
/**
* Runtime identifier stored on `Channel` values and used by `isChannel` to
* recognize them.
*
* @stability stable
* @category type IDs
* @since 4.0.0
*/
const TypeId$22 = "~effect/Channel";
/**
* Checks whether a value is a `Channel`.
*
* **Example** (Checking for channels)
*
* ```ts import.meta.vitest
* import { Channel } from "effect"
*
* const channel = Channel.succeed(42)
* Channel.isChannel(channel) // => true
* Channel.isChannel("not a channel") // => false
* ```
*
* @stability stable
* @category guards
* @since 3.5.4
*/
const isChannel = (u) => hasProperty(u, TypeId$22);
const ChannelProto = {
	[TypeId$22]: {
		_Env: identity,
		_InErr: identity,
		_InElem: identity,
		_OutErr: identity,
		_OutElem: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Creates a `Channel` from a transformation function that operates on upstream pulls.
*
* **Example** (Creating channels from transforms)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* const channel = Channel.fromTransform((upstream, scope) =>
*   Effect.succeed(upstream)
* )
* await Effect.runPromise(Channel.runCollect(channel)) // => []
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromTransform$1 = (transform) => {
	const self = Object.create(ChannelProto);
	self.transform = (upstream, scope) => catchCause(transform(upstream, scope), (cause) => succeed$1(failCause$2(cause)));
	return self;
};
/**
* Transforms a Channel by applying a function to its Pull implementation.
*
* **Example** (Transforming pull behavior)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* // Transform a channel by modifying its pull behavior
* const originalChannel = Channel.fromIterable([1, 2, 3])
*
* const transformedChannel = Channel.transformPull(
*   originalChannel,
*   (pull, scope) =>
*     Effect.succeed(
*       Effect.map(pull, (value) => value * 2)
*     )
* )
* await Effect.runPromise(Channel.runCollect(transformedChannel)) // => [2, 4, 6]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const transformPull$1 = (self, f) => fromTransform$1((upstream, scope) => flatMap$1(toTransform(self)(upstream, scope), (pull) => f(pull, scope)));
/**
* Creates a `Channel` from an `Effect` that produces a `Pull`.
*
* **Example** (Creating channels from pulls)
*
* ```ts import.meta.vitest
* import { Cause, Channel, Effect } from "effect"
*
* const channel = Channel.fromPull(Effect.sync(() => {
*   let emitted = false
*   return Effect.suspend(() => {
*     if (emitted) return Cause.done()
*     emitted = true
*     return Effect.succeed(42)
*   })
* }))
* await Effect.runPromise(Channel.runCollect(channel)) // => [42]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromPull$1 = (effect) => fromTransform$1((_, __) => effect);
/**
* Creates a `Channel` from a transformation function that operates on upstream
* pulls, but also provides a forked scope that closes when the resulting
* Channel completes.
*
* **When to use**
*
* Use when building channels that require scoped resource lifecycle management,
* providing both the channel scope and a forked scope that automatically closes
* when the channel completes.
*
* @see {@link fromTransform} for a simpler transformation without a forked scope
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromTransformBracket = (f) => fromTransform$1(fnUntraced(function* (upstream, scope) {
	const closableScope = forkUnsafe(scope);
	const onCause = (cause) => close(closableScope, doneExitFromCause(cause));
	const pull = yield* onError(f(upstream, scope, closableScope), onCause);
	return onError(pull, onCause);
}));
/**
* Converts a `Channel` back to its underlying transformation function.
*
* **Example** (Extracting channel transforms)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* const channel = Channel.succeed(42)
* const transform = Channel.toTransform(channel)
* typeof transform // => "function"
* Effect.runSync(Channel.runCollect(channel)) // => [42]
* ```
*
* @stability stable
* @category destructors
* @since 4.0.0
*/
const toTransform = (channel) => channel.transform;
const asyncQueue = (scope, f, options) => make$22({
	capacity: options?.bufferSize,
	strategy: options?.strategy
}).pipe(tap((queue) => addFinalizer$1(scope, shutdown(queue))), tap((queue) => provide$2(f(queue), scope).pipe(catchCause((cause) => failCause$1(queue, cause)), forkIn(scope, { startImmediately: true }))));
/**
* Creates a `Channel` that interacts with a callback function using a queue, emitting arrays.
*
* **Details**
*
* The callback effect runs in the channel scope. Finalizers it registers, for
* example with `Effect.acquireRelease`, run when that scope closes, not when
* the queue ends.
*
* **Example** (Creating array channels from callbacks)
*
* ```ts import.meta.vitest
* import { Channel, Effect, Queue } from "effect"
*
* const channel = Channel.callbackArray<number>(Effect.fn(function*(queue) {
*   yield* Queue.offer(queue, 1)
*   yield* Queue.offer(queue, 2)
*   yield* Queue.end(queue)
* }))
* await Effect.runPromise(Channel.runCollect(channel)) // => [[1, 2]]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const callbackArray = (f, options) => fromTransform$1((_, scope) => map$3(asyncQueue(scope, f, options), takeAll));
/**
* Creates a `Channel` that lazily evaluates to another channel.
*
* **Example** (Suspending channel creation)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* const channel = Channel.suspend(() => Channel.succeed(42))
* Effect.runSync(Channel.runCollect(channel)) // => [42]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const suspend$1 = (evaluate) => fromTransform$1((upstream, scope) => suspend$2(() => toTransform(evaluate())(upstream, scope)));
/**
* Creates a `Channel` from an iterator.
*
* **Example** (Creating channels from iterators)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* const numbers = [1, 2, 3, 4, 5]
* const channel = Channel.fromIterator(() => numbers[Symbol.iterator]())
* Effect.runSync(Channel.runCollect(channel)) // => [1, 2, 3, 4, 5]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromIterator = (iterator) => fromPull$1(sync(() => {
	const iter = iterator();
	return suspend$2(() => {
		const state = iter.next();
		return state.done ? done(state.value) : succeed$1(state.value);
	});
}));
/**
* Represents a `Channel` that emits no elements.
*
* **Example** (Creating empty channels)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* // Create an empty channel
* const emptyChannel = Channel.empty
*
* // Use empty channel in composition
* const combined = Channel.concatWith(emptyChannel, () => Channel.succeed(42))
* // Will immediately provide the second channel's output
*
* // Empty channel can be used as a no-op in conditional logic
* const conditionalChannel = (shouldEmit: boolean) =>
*   shouldEmit ? Channel.succeed("data") : Channel.empty
*
* Effect.runSync(Channel.runCollect(conditionalChannel(true))) // => ["data"]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const empty$2 = /*#__PURE__*/ fromPull$1(/*#__PURE__*/ succeed$1(/*#__PURE__*/ done()));
/**
* Constructs a channel that fails immediately with the specified error.
*
* **Example** (Failing with an error)
*
* ```ts import.meta.vitest
* import { Channel, Effect, Exit } from "effect"
*
* const failedChannel = Channel.fail("Something went wrong")
* Effect.runSync(Effect.exit(Channel.runCollect(failedChannel))) // => Exit.fail("Something went wrong")
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fail$2 = (error) => fromPull$1(succeed$1(fail$3(error)));
/**
* Constructs a channel that fails immediately with the specified `Cause`.
*
* **When to use**
*
* Use when the channel failure must preserve a full `Cause`, such as defects,
* interruptions, or combined failures.
*
* **Example** (Failing with causes)
*
* ```ts import.meta.vitest
* import { Cause, Channel, Effect, Exit } from "effect"
*
* const simpleCause = Cause.fail("Simple error")
* const failedChannel = Channel.failCause(simpleCause)
* Effect.runSync(Effect.exit(Channel.runCollect(failedChannel))) // => Exit.failCause(simpleCause)
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const failCause = (cause) => fromPull$1(failCause$2(cause));
/**
* Constructs a channel that fails immediately with the specified defect.
*
* **Example** (Dying with defects)
*
* ```ts import.meta.vitest
* import { Cause, Channel, Effect, Exit } from "effect"
*
* const defect = "Unrecoverable error"
* const diedChannel = Channel.die(defect)
* Effect.runSync(Effect.exit(Channel.runCollect(diedChannel))) // => Exit.failCause(Cause.die(defect))
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const die$1 = (defect) => failCause(die$3(defect));
/**
* Uses an effect and discards its result.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromEffectDrain$1 = (effect) => fromPull$1(flatMap$1(effect, () => done()));
/**
* Maps the output of this channel using the specified function.
*
* **Example** (Mapping channel output)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class TransformError extends Data.TaggedError("TransformError")<{
*   readonly reason: string
* }> {}
*
* // Basic mapping of channel values
* const numbersChannel = Channel.fromIterable([1, 2, 3, 4, 5])
* const doubledChannel = Channel.map(numbersChannel, (n) => n * 2)
* Effect.runSync(Channel.runCollect(doubledChannel)) // => [2, 4, 6, 8, 10]
*
* // Transform string data
* const wordsChannel = Channel.fromIterable(["hello", "world", "effect"])
* const upperCaseChannel = Channel.map(wordsChannel, (word) => word.toUpperCase())
* Effect.runSync(Channel.runCollect(upperCaseChannel)) // => ["HELLO", "WORLD", "EFFECT"]
*
* // Complex object transformation
* type User = { id: number; name: string }
* type UserDisplay = { displayName: string; isActive: boolean }
*
* const usersChannel = Channel.fromIterable([
*   { id: 1, name: "Alice" },
*   { id: 2, name: "Bob" }
* ])
* const displayChannel = Channel.map(usersChannel, (user): UserDisplay => ({
*   displayName: `User: ${user.name}`,
*   isActive: true
* }))
* Effect.runSync(Channel.runCollect(displayChannel)) // => [{ displayName: "User: Alice", isActive: true }, { displayName: "User: Bob", isActive: true }]
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const map$2 = /*#__PURE__*/ dual(2, (self, f) => transformPull$1(self, (pull) => sync(() => {
	let i = 0;
	return map$3(pull, (o) => f(o, i++));
})));
/**
* Maps the done value of this channel using the specified function.
*
* @stability stable
* @category sequencing
* @since 4.0.0
*/
const mapDone = /*#__PURE__*/ dual(2, (self, f) => mapDoneEffect(self, (o) => succeed$1(f(o))));
/**
* Maps the done value of this channel using the specified effectful function.
*
* **When to use**
*
* Use when the terminal done value transformation needs services or can fail,
* while emitted elements should pass through unchanged.
*
* @stability stable
* @category sequencing
* @since 4.0.0
*/
const mapDoneEffect = /*#__PURE__*/ dual(2, (self, f) => transformPull$1(self, (pull) => succeed$1(catchDone(pull, (done$12) => flatMap$1(f(done$12), done)))));
const concurrencyIsSequential = (concurrency) => concurrency === void 0 || concurrency !== "unbounded" && concurrency <= 1;
/**
* Maps each output element to a channel and flattens the child channel
* outputs.
*
* **Details**
*
* The source channel's done value is preserved. Child channel done values are
* used only for child-channel completion. By default child channels are run
* sequentially. Use `options.concurrency` and `options.bufferSize` to run child
* channels concurrently.
*
* **Example** (Flat mapping channel output)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class ProcessError extends Data.TaggedError("ProcessError")<{
*   readonly cause: string
* }> {}
*
* // Create a channel that outputs numbers
* const numberChannel = Channel.fromIterable([1, 2, 3])
*
* // FlatMap each number to create new channels
* const flatMappedChannel = Channel.flatMap(
*   numberChannel,
*   (n) =>
*     Channel.fromIterable(Array.from({ length: n }, (_, i) => `item-${n}-${i}`))
* )
*
* Effect.runSync(Channel.runCollect(flatMappedChannel)) // => ["item-1-0", "item-2-0", "item-2-1", "item-3-0", "item-3-1", "item-3-2"]
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const flatMap = /*#__PURE__*/ dual((args) => isChannel(args[0]), (self, f, options) => concurrencyIsSequential(options?.concurrency) ? flatMapSequential(self, f) : flatMapConcurrent(self, f, options));
const flatMapSequential = (self, f) => fromTransform$1((upstream, scope) => map$3(toTransform(self)(upstream, scope), (pull) => {
	let childPull;
	let childScope;
	const makePull = flatMap$1(pull, (value) => {
		childScope ??= forkUnsafe(scope);
		return flatMapEager(toTransform(f(value))(upstream, childScope), (pull) => {
			childPull = catchHalt(pull);
			return childPull;
		});
	});
	const catchHalt = catchDone((_) => {
		childPull = void 0;
		if (childScope.state._tag === "Empty") return makePull;
		const close$2 = close(childScope, void_$1);
		childScope = void 0;
		return flatMap$1(close$2, () => makePull);
	});
	return suspend$2(() => childPull ?? makePull);
}));
const flatMapConcurrent = (self, f, options) => self.pipe(map$2(f), mergeAll(options));
/**
* Flattens a channel of channels.
*
* **Example** (Flattening nested channels)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class FlattenError extends Data.TaggedError("FlattenError")<{
*   readonly cause: string
* }> {}
*
* // Create a channel that outputs channels
* const nestedChannels = Channel.fromIterable([
*   Channel.fromIterable([1, 2]),
*   Channel.fromIterable([3, 4]),
*   Channel.fromIterable([5, 6])
* ])
*
* // Flatten the nested channels
* const flattenedChannel = Channel.flatten(nestedChannels)
*
* Effect.runSync(Channel.runCollect(flattenedChannel)) // => [1, 2, 3, 4, 5, 6]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const flatten = (channels) => flatMap(channels, identity);
/**
* Maps over a channel statefully with an accumulator, where each element can produce multiple output values.
*
* **Example** (Mapping with accumulated state)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* // Create a channel with numbers
* const numbersChannel = Channel.fromIterable([1, 2, 3, 4])
*
* // Use mapAccum to create running sums and emit both current and sum
* const runningSum = Channel.mapAccum(
*   numbersChannel,
*   () => 0, // initial accumulator state
*   (sum, current) => {
*     const newSum = sum + current
*     // Return [newState, outputValues]
*     return [newSum, [current, newSum]] as const
*   }
* )
* // Using with Effect for async processing
* const asyncMapAccum = Channel.mapAccum(
*   numbersChannel,
*   () => "",
*   (acc, value) =>
*     Effect.gen(function*() {
*       const newAcc = acc + value.toString()
*       return [newAcc, [`${value}-processed`, newAcc]] as const
*     })
* )
* Effect.runSync(Channel.runCollect(runningSum)) // => [1, 1, 2, 3, 3, 6, 4, 10]
* Effect.runSync(Channel.runCollect(asyncMapAccum)) // => ["1-processed", "1", "2-processed", "12", "3-processed", "123", "4-processed", "1234"]
* ```
*
* @stability stable
* @category sequencing
* @since 4.0.0
*/
const mapAccum$1 = /*#__PURE__*/ dual((args) => isChannel(args[0]), (self, initial, f, options) => fromTransform$1((upstream, scope) => map$3(toTransform(self)(upstream, scope), (pull) => {
	let state = initial();
	let current;
	let index = 0;
	let cause;
	const pullNext = matchCauseEffect(pull, {
		onFailure(cause_) {
			cause = cause_;
			const b = options?.onHalt && options.onHalt(state);
			return b && b.length > 0 ? succeed$1([state, b]) : failCause$2(cause_);
		},
		onSuccess(a) {
			const b = f(state, a);
			return isArray(b) ? succeed$1(b) : b;
		}
	});
	return suspend$2(function loop() {
		if (current === void 0) {
			if (cause) return failCause$2(cause);
			return flatMap$1(pullNext, ([newState, values]) => {
				state = newState;
				if (values.length === 0) return loop();
				else if (values.length === 1) return succeed$1(values[0]);
				current = values;
				return loop();
			});
		}
		const next = current[index++];
		if (index >= current.length) {
			current = void 0;
			index = 0;
		}
		return succeed$1(next);
	});
})));
/**
* Runs an effect when the channel fails with a typed error, then preserves the
* original channel failure.
*
* **Details**
*
* The effect is not run for normal channel completion. If the observer effect
* fails, that failure can fail the returned channel.
*
* @stability stable
* @category error handling
* @since 4.0.0
*/
const tapError$1 = /*#__PURE__*/ dual(2, (self, f) => transformPull$1(self, (pull) => succeed$1(tapError$2(pull, (err) => isDone(err) ? void_ : asVoid(f(err))))));
/**
* Transforms the typed errors of a channel using the specified function.
*
* **Details**
*
* Maps every typed error in the cause, preserving defects, interrupts and
* reason order. Unlike typed recovery, mapping does not convert errors to defects.
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const mapError$1 = /*#__PURE__*/ dual(2, (self, f) => transformPull$1(self, (pull) => succeed$1(mapError$2(pull, (err) => isDone(err) ? err : f(err)))));
/**
* Merges multiple channels with specified concurrency and buffering options.
*
* **When to use**
*
* Use when channel outputs are themselves channels and multiple inner channels
* should run with configured concurrency and buffering.
*
* **Example** (Merging nested channels)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class MergeAllError extends Data.TaggedError("MergeAllError")<{
*   readonly reason: string
* }> {}
*
* // Create channels that output other channels
* const nestedChannels = Channel.fromIterable([
*   Channel.fromIterable([1, 2]),
*   Channel.fromIterable([3, 4]),
*   Channel.fromIterable([5, 6])
* ])
*
* // Merge all channels with bounded concurrency
* const mergedChannel = Channel.mergeAll({
*   concurrency: 1,
*   bufferSize: 16
* })(nestedChannels)
*
* await Effect.runPromise(Channel.runCollect(mergedChannel)) // => [1, 2, 3, 4, 5, 6]
* ```
*
* @stability stable
* @category combining
* @since 2.0.0
*/
const mergeAll = /*#__PURE__*/ dual(2, (channels, { bufferSize = 16, concurrency, switch: switch_ = false }) => fromTransformBracket(fnUntraced(function* (upstream, scope, forkedScope) {
	const concurrencyN = concurrency === "unbounded" ? Number.MAX_SAFE_INTEGER : Math.max(1, concurrency);
	const semaphore = switch_ ? void 0 : makeUnsafe$2(concurrencyN);
	const doneLatch = yield* make$25(true);
	const fibers = /* @__PURE__ */ new Map();
	const queue = yield* bounded(bufferSize);
	yield* addFinalizer$1(forkedScope, shutdown(queue));
	const pull = yield* toTransform(channels)(upstream, scope);
	yield* gen(function* () {
		while (true) {
			let pullFiber;
			if (semaphore) {
				if (fibers.size < concurrencyN) yield* semaphore.take(1);
				else {
					pullFiber = yield* forkChild(pull);
					yield* raceFirst(semaphore.take(1), andThen(join$1(pullFiber), never));
				}
			}
			const channel = pullFiber === void 0 ? yield* pull : yield* join$1(pullFiber);
			const childScope = forkUnsafe(forkedScope);
			const childPull = yield* toTransform(channel)(upstream, childScope);
			while (fibers.size >= concurrencyN) {
				const [fiber, fiberScope] = headUnsafe(fibers);
				fibers.delete(fiber);
				if (fibers.size === 0) yield* doneLatch.open;
				yield* interrupt(fiber);
				yield* ignoreCause(close(fiberScope, interrupt$2()));
			}
			const fiber = yield* childPull.pipe(tap(() => yieldNow), flatMap$1((value) => offer(queue, value)), forever({ disableYield: true }), onError(fnUntraced(function* (cause) {
				const exit$2 = doneExitFromCause(cause);
				const closeExit = yield* exit(close(childScope, exit$2));
				if (!fibers.has(fiber)) return;
				const failure = asVoidAll([exit$2, closeExit]);
				if (isFailure(failure)) yield* failCause$1(queue, failure.cause);
				fibers.delete(fiber);
				if (semaphore) yield* semaphore.release(1);
				if (fibers.size === 0) yield* doneLatch.open;
			})), forkChild);
			doneLatch.closeUnsafe();
			fibers.set(fiber, childScope);
		}
	}).pipe(catchCause((cause) => {
		const halt = filterDone(cause);
		if (isSuccess$1(halt)) return doneLatch.whenOpen(failCause$1(queue, cause));
		return failCause$1(queue, cause);
	}), forkIn(forkedScope));
	return take(queue);
})));
/**
* Returns a new channel, which is the merge of this channel and the specified
* channel.
*
* **Example** (Merging channels)
*
* ```ts import.meta.vitest
* import { Channel, Effect } from "effect"
*
* // Create two channels
* const leftChannel = Channel.fromIterable([1, 2, 3])
* const rightChannel = Channel.fromIterable(["a", "b", "c"])
*
* // The default "both" strategy waits for both channels to complete
* const mergedChannel = Channel.merge(leftChannel, rightChannel)
*
* const values = await Effect.runPromise(Channel.runCollect(mergedChannel))
* values.map(String).sort() // => ["1", "2", "3", "a", "b", "c"]
* ```
*
* @stability stable
* @category combining
* @since 4.0.0
*/
const merge$1 = /*#__PURE__*/ dual((args) => isChannel(args[0]) && isChannel(args[1]), (left, right, options) => fromTransformBracket(fnUntraced(function* (upstream, _scope, forkedScope) {
	const strategy = options?.haltStrategy ?? "both";
	const queue = yield* bounded(0);
	yield* addFinalizer$1(forkedScope, shutdown(queue));
	let done = 0;
	function onExit(side, cause) {
		done++;
		if (!isDoneCause(cause)) return failCause$1(queue, cause);
		switch (strategy) {
			case "both": return done === 2 ? failCause$1(queue, cause) : void_;
			case "left":
			case "right": return side === strategy ? failCause$1(queue, cause) : void_;
			case "either": return failCause$1(queue, cause);
		}
	}
	const runSide = (side, channel, scope) => toTransform(channel)(upstream, scope).pipe(flatMap$1((pull) => pull.pipe(flatMap$1((value) => offer(queue, value)), forever)), onError((cause) => onExitPrimitive(doneExitFromCause(cause), (exit) => close(scope, exit)).pipe(matchCauseEffect({
		onFailure: (cause) => onExit(side, cause),
		onSuccess: () => onExit(side, cause)
	}))), forkIn(forkedScope, { startImmediately: true }));
	yield* runSide("left", left, forkUnsafe(forkedScope));
	yield* runSide("right", right, forkUnsafe(forkedScope));
	return take(queue);
})));
/**
* Runs an effect concurrently with a channel while emitting only the channel's
* output elements.
*
* **When to use**
*
* Use when a side effect should run for the lifetime of a channel and only the
* channel's output elements should be emitted.
*
* **Details**
*
* The effect's successful value is ignored. If the effect fails while the
* channel is running, the returned channel fails with that error.
*
* @stability stable
* @category combining
* @since 4.0.0
*/
const mergeEffect$1 = /*#__PURE__*/ dual(2, (self, effect) => merge$1(self, fromEffectDrain$1(effect), { haltStrategy: "left" }));
/**
* Splits upstream string chunks into lines, recognizing `\n`, `\r\n`, and
* standalone `\r` as line terminators. The behavior matches
* `String.linesIterator` regardless of how the input is chunked.
*
* **Details**
*
* A line terminator at the very end of the stream does **not** produce a
* trailing empty line (consistent with `String.linesIterator`). Conversely,
* if the stream ends without a terminator the final partial line is still
* emitted.
*
* **Example** (Splitting string chunks into lines)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const result = await Effect.runPromise(Stream.runCollect(
*   Stream.splitLines(Stream.make("hel", "lo\r\nwor", "ld\n"))
* ))
* result // => ["hello", "world"]
* ```
*
* @stability stable
* @category splitting
* @since 2.0.0
*/
const splitLines$1 = () => fromTransform$1((upstream, _scope) => sync(() => {
	let stringBuilder = "";
	let midCRLF = false;
	let done$11 = none$1();
	function splitLinesArray(chunk) {
		const chunkBuilder = [];
		function pushLine(segment) {
			if (stringBuilder.length === 0) chunkBuilder.push(segment);
			else {
				chunkBuilder.push(stringBuilder + segment);
				stringBuilder = "";
			}
		}
		for (let i = 0; i < chunk.length; i++) {
			const str = chunk[i];
			if (str.length !== 0) {
				let from = 0;
				let indexOfCR = str.indexOf("\r");
				let indexOfLF = str.indexOf("\n");
				if (midCRLF) {
					if (indexOfLF === 0) {
						from = 1;
						indexOfLF = str.indexOf("\n", from);
					}
					midCRLF = false;
				}
				while (indexOfCR !== -1 || indexOfLF !== -1) if (indexOfCR === -1 || indexOfLF !== -1 && indexOfLF < indexOfCR) {
					pushLine(str.substring(from, indexOfLF));
					from = indexOfLF + 1;
					indexOfLF = str.indexOf("\n", from);
				} else {
					pushLine(str.substring(from, indexOfCR));
					if (str.length === indexOfCR + 1) {
						midCRLF = true;
						from = str.length;
						indexOfCR = -1;
					} else {
						from = indexOfCR + (indexOfLF === indexOfCR + 1 ? 2 : 1);
						indexOfCR = str.indexOf("\r", from);
						indexOfLF = str.indexOf("\n", from);
					}
				}
				stringBuilder = stringBuilder + str.substring(from);
			}
		}
		return isReadonlyArrayNonEmpty(chunkBuilder) ? chunkBuilder : null;
	}
	const pullOrFlush = suspend$2(() => {
		if (done$11._tag === "Some") return done(done$11.value);
		return matchEffect$1(upstream, {
			onSuccess: loop,
			onFailure: failCause$2,
			onDone: (leftover) => {
				done$11 = some(leftover);
				if (stringBuilder.length > 0) {
					const last = stringBuilder;
					stringBuilder = "";
					midCRLF = false;
					return succeed$1([last]);
				}
				return done(leftover);
			}
		});
	});
	function loop(chunk) {
		const lines = splitLinesArray(chunk);
		return lines !== null ? succeed$1(lines) : pullOrFlush;
	}
	return pullOrFlush;
}));
/**
* Decodes incoming `Uint8Array` chunks into strings using `TextDecoder`.
*
* **Details**
*
* Input chunks are decoded with streaming enabled so multi-byte characters may
* span `Uint8Array` boundaries. On normal completion, incomplete trailing
* characters become U+FFFD or, with `fatal: true`, a defect. The optional
* `encoding` and `options` are passed to `TextDecoder`.
*
* @stability stable
* @category decoding
* @since 4.0.0
*/
const decodeText$1 = (encoding, options) => fromTransform$1((upstream, _scope) => sync(() => {
	const decoder = new TextDecoder(encoding, options);
	const streamOptions = { stream: true };
	let pull = upstream.pipe(map$3(map$6((bytes) => decoder.decode(bytes, streamOptions))), catchDone((leftover) => {
		pull = done(leftover);
		const last = decoder.decode();
		return last.length > 0 ? succeed$1(of(last)) : pull;
	}));
	return suspend$2(() => pull);
}));
/**
* Returns a new channel that pipes the output of this channel into the
* specified channel. The returned channel has the input type of this channel,
* and the output type of the specified channel, terminating with the value of
* the specified channel.
*
* **Example** (Piping one channel into another)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class PipeError extends Data.TaggedError("PipeError")<{
*   readonly stage: string
* }> {}
*
* // Create source and transform channels
* const sourceChannel = Channel.fromIterable([1, 2, 3])
* const transformChannel = Channel.map(sourceChannel, (n: number) => n * 2)
*
* // Pipe the source into the transform
* const pipedChannel = Channel.pipeTo(sourceChannel, transformChannel)
*
* Effect.runSync(Channel.runCollect(pipedChannel)) // => [2, 4, 6]
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const pipeTo = /*#__PURE__*/ dual(2, (self, that) => fromTransform$1((upstream, scope) => flatMap$1(toTransform(self)(upstream, scope), (upstream) => toTransform(that)(upstream, scope))));
const isUpstreamFailure = (reason) => reason._tag === "Die" && isDone(reason.defect) && isCause(reason.defect.value);
/** @internal */
const hasUpstreamFailure = (cause) => cause.reasons.some(isUpstreamFailure);
/** @internal */
const upstreamFailureToDefect = (pull) => catchCause(pull, (cause) => isDoneCause(cause) ? failCause$2(cause) : die$2(Done(cause)));
/** @internal */
const unwrapUpstreamFailure = (cause) => hasUpstreamFailure(cause) ? fromReasons(cause.reasons.flatMap((reason) => isUpstreamFailure(reason) ? reason.defect.value.reasons : [reason])) : cause;
/**
* The type parameters are explicit because the restored error type includes
* the upstream error, which is not part of the input effect's type.
*
* @internal
*/
const restoreUpstreamFailure = (effect) => catchCause(effect, (cause) => failCause$2(unwrapUpstreamFailure(cause)));
/**
* Constructs a `Channel` from a scoped effect that will result in a
* `Channel` if successful.
*
* **Details**
*
* The effect runs in the channel scope, so finalizers it registers run when
* that scope closes.
*
* **Example** (Unwrapping channel effects)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class UnwrapError extends Data.TaggedError("UnwrapError")<{
*   readonly reason: string
* }> {}
*
* // Create an effect that produces a channel
* const channelEffect = Effect.succeed(
*   Channel.fromIterable([1, 2, 3])
* )
*
* // Unwrap the effect to get the channel
* const unwrappedChannel = Channel.unwrap(channelEffect)
*
* Effect.runSync(Channel.runCollect(unwrappedChannel)) // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const unwrap$5 = (channel) => fromTransform$1((upstream, scope) => {
	let pull;
	return succeed$1(suspend$2(() => {
		if (pull) return pull;
		return channel.pipe(provide$2(scope), flatMap$1((channel) => toTransform(channel)(upstream, scope)), flatMap$1((pull_) => pull = pull_));
	}));
});
const runWith = (self, f, onHalt) => suspend$2(() => {
	const scope = makeUnsafe$5();
	const makePull = toTransform(self)(done(), scope);
	return catchDone(flatMap$1(makePull, f), onHalt ? onHalt : succeed$1).pipe(onExit((exit) => close(scope, exit)));
});
/**
* Runs a channel and discards all output elements, returning only the final result.
*
* **Example** (Draining channel output at runtime)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class DrainError extends Data.TaggedError("DrainError")<{
*   readonly stage: string
* }> {}
*
* // Create a channel that outputs elements and completes with a result
* const resultChannel = Channel.fromIterable([1, 2, 3])
* const completedChannel = Channel.concat(resultChannel, Channel.end("completed"))
*
* // Drain all elements and get only the final result
* const drainEffect = Channel.runDrain(completedChannel)
*
* Effect.runSync(drainEffect) // => "completed"
* ```
*
* @stability stable
* @category running
* @since 2.0.0
*/
const runDrain$1 = (self) => runWith(self, (pull) => forever(pull, { disableYield: true }));
/**
* Runs a channel and folds over all output elements with an accumulator.
*
* **Example** (Folding channel output)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect } from "effect"
*
* class FoldError extends Data.TaggedError("FoldError")<{
*   readonly operation: string
* }> {}
*
* // Create a channel with numbers
* const numbersChannel = Channel.fromIterable([1, 2, 3, 4, 5])
*
* // Fold to calculate sum
* const sumEffect = Channel.runFold(numbersChannel, () => 0, (acc, n) => acc + n)
*
* Effect.runSync(sumEffect) // => 15
* ```
*
* @stability stable
* @category running
* @since 4.0.0
*/
const runFold$1 = /*#__PURE__*/ dual(3, (self, initial, f) => suspend$2(() => {
	let state = initial();
	return runWith(self, (pull) => whileLoop({
		while: constTrue,
		body: () => pull,
		step: (value) => {
			state = f(state, value);
		}
	}), () => succeed$1(state));
}));
/**
* Converts a channel to a Pull within an existing scope.
*
* **Details**
*
* The channel runs in the provided scope, which the pull leaves open; close it
* to release any resources the channel still holds.
*
* **Example** (Converting channels to scoped pulls)
*
* ```ts import.meta.vitest
* import { Channel, Data, Effect, Scope } from "effect"
*
* class ScopedPullError extends Data.TaggedError("ScopedPullError")<{
*   readonly reason: string
* }> {}
*
* // Create a channel
* const numbersChannel = Channel.fromIterable([1, 2, 3])
*
* // Convert to Pull with explicit scope
* const scopedPullEffect = Effect.gen(function*() {
*   const scope = yield* Effect.scope
*   const pull = yield* Channel.toPullScoped(numbersChannel, scope)
*   return [yield* pull, yield* pull, yield* pull]
* })
* await Effect.runPromise(Effect.scoped(scopedPullEffect)) // => [1, 2, 3]
* ```
*
* @stability stable
* @category destructors
* @since 4.0.0
*/
const toPullScoped = (self, scope) => toTransform(self)(done(), scope);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/stream.js
const TypeId$21 = "~effect/Stream";
const streamVariance = {
	_R: identity,
	_E: identity,
	_A: identity
};
const Stream = function(channel) {
	this.channel = channel;
};
Stream.prototype = {
	[TypeId$21]: streamVariance,
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/** @internal */
const fromChannel$2 = (channel) => new Stream(channel);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Sink.js
const TypeId$20 = "~effect/Sink";
const endVoid = /*#__PURE__*/ succeed$1([void 0]);
const sinkVariance = {
	_A: identity,
	_In: identity,
	_L: identity,
	_E: identity,
	_R: identity
};
const SinkProto = {
	[TypeId$20]: sinkVariance,
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Checks whether a value is a Sink.
*
* **Example** (Checking for a sink)
*
* ```ts import.meta.vitest
* import { Sink } from "effect"
*
* const sink = Sink.never
* const notStream = { data: [1, 2, 3] }
*
* Sink.isSink(sink) // => true
* Sink.isSink(notStream) // => false
* ```
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isSink = (u) => hasProperty(u, TypeId$20);
/**
* Creates a sink from a `Channel`.
*
* **When to use**
*
* Use to create a `Sink` from a `Channel` that processes non-empty arrays of
* input values.
*
* **Example** (Using channel completion as the sink result)
*
* ```ts import.meta.vitest
* import { Channel, Effect, Sink, Stream } from "effect"
*
* const channel = Channel.identity<readonly [number, ...Array<number>], never, void>().pipe(
*   Channel.drain,
*   Channel.mapDone(() => ["consumed"] as const)
* )
* const sink = Sink.fromChannel(channel)
*
* await Effect.runPromise(Stream.run(Stream.make(1, 2, 3), sink)) // => "consumed"
* ```
*
* @see {@link toChannel} for converting a `Sink` back to a `Channel`
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fromChannel$1 = (channel) => fromTransform((upstream, scope) => toTransform(channel)(upstream, scope).pipe(flatMap$1(forever({ disableYield: true })), catchDone(succeed$1)));
/**
* Creates a `Sink` from a low-level transform function.
*
* **Details**
*
* The transform receives the upstream pull of non-empty input arrays and the
* active scope, and returns an effect that completes with the sink's `End`
* value.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromTransform = (transform) => {
	const self = Object.create(SinkProto);
	self.transform = transform;
	return self;
};
/**
* Creates a `Channel` from a Sink.
*
* **Example** (Running a sink as a channel)
*
* ```ts import.meta.vitest
* import { Channel, Effect, Sink, Stream } from "effect"
*
* const channel = Stream.toChannel(Stream.make(1, 2, 3)).pipe(
*   Channel.pipeTo(Sink.toChannel(Sink.sum))
* )
*
* await Effect.runPromise(Channel.runDrain(channel)) // => [6]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const toChannel$1 = (self) => fromTransform$1((upstream, scope) => succeed$1(flatMap$1(self.transform(upstream, scope), done)));
/**
* Consumes and ignores all stream inputs.
*
* **When to use**
*
* Use to consume all upstream input and complete with void when the input
* values and any aggregate result are not needed.
*
* @see {@link count} for consuming all input while returning the number of elements
* @see {@link forEach} for consuming all input while running an effect for each element
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const drain = /*#__PURE__*/ fromTransform((upstream) => catchDone(forever(upstream, { disableYield: true }), () => endVoid));
/**
* A sink that executes the provided effectful function for every item fed
* to it.
*
* **Example** (Running effects for each item)
*
* ```ts import.meta.vitest
* import { Effect, Sink, Stream } from "effect"
*
* const processed: Array<number> = []
* const sink = Sink.forEach((item: number) => Effect.sync(() => processed.push(item)))
*
* // Use it with a stream
* const stream = Stream.make(1, 2, 3)
* await Effect.runPromise(Stream.run(stream, sink))
* processed // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const forEach = (f) => forEachArray(forEach$1((_) => f(_), { discard: true }));
/**
* A sink that executes the provided effectful function for every Chunk fed
* to it.
*
* **Example** (Running effects for each chunk)
*
* ```ts import.meta.vitest
* import { Effect, Sink, Stream } from "effect"
*
* const processed: Array<Array<number>> = []
* const sink = Sink.forEachArray((chunk: ReadonlyArray<number>) => Effect.sync(() => processed.push([...chunk])))
*
* // Use it with a stream
* const stream = Stream.make(1, 2, 3, 4, 5)
* await Effect.runPromise(Stream.run(stream, sink))
* processed // => [[1, 2, 3, 4, 5]]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const forEachArray = (f) => fromTransform((upstream) => upstream.pipe(flatMap$1(f), forever({ disableYield: true }), catchDone(() => endVoid)));
/**
* Creates a sink produced from a scoped effect.
*
* **Example** (Unwrapping a sink effect)
*
* ```ts import.meta.vitest
* import { Effect, Sink, Stream } from "effect"
*
* // Create a sink from an effect that produces a sink
* const processed: Array<number> = []
* const sinkEffect = Effect.succeed(
*   Sink.forEach((item: number) => Effect.sync(() => processed.push(item)))
* )
* const sink = Sink.unwrap(sinkEffect)
*
* // Use it with a stream
* const stream = Stream.make(1, 2, 3)
* await Effect.runPromise(Stream.run(stream, sink))
* processed // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const unwrap$4 = (effect) => fromChannel$1(unwrap$5(map$3(effect, toChannel$1)));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/rcRef.js
const TypeId$19 = "~effect/RcRef";
const stateEmpty = { _tag: "Empty" };
const stateClosed = { _tag: "Closed" };
const variance = {
	_A: identity,
	_E: identity
};
var RcRefImpl = class {
	[TypeId$19] = variance;
	pipe() {
		return pipeArguments(this, arguments);
	}
	state = stateEmpty;
	acquire;
	context;
	scope;
	idleTimeToLive;
	constructor(acquire, context, scope, idleTimeToLive) {
		this.acquire = acquire;
		this.context = context;
		this.scope = scope;
		this.idleTimeToLive = idleTimeToLive;
	}
};
/** @internal */
const make$21 = (options) => withFiber((fiber) => {
	const context = fiber.context;
	const scope = get$2(context, Scope);
	const ref = new RcRefImpl(options.acquire, context, scope, options.idleTimeToLive !== void 0 ? fromInputUnsafe$1(options.idleTimeToLive) : void 0);
	return as(addFinalizerExit(scope, () => {
		const state = ref.state;
		ref.state = stateClosed;
		if (state._tag === "Acquired") return close(state.scope, void_$1);
		if (state._tag === "Acquiring") return interrupt(state.fiber);
		return void_;
	}), ref);
});
const getState = (self, restore) => {
	switch (self.state._tag) {
		case "Closed": return interrupt$1;
		case "Acquired": {
			const state = self.state;
			state.refCount++;
			return state.fiber ? as(interrupt(state.fiber), state) : succeed$1(state);
		}
		case "Acquiring": {
			const state = self.state;
			state.awaiters++;
			return awaitAcquiring(self, state, restore);
		}
		case "Empty": {
			const acquiring = {
				_tag: "Acquiring",
				fiber: void 0,
				awaiters: 1,
				acquired: void 0
			};
			self.state = acquiring;
			const scope = makeUnsafe$5();
			const acquire = provideContext(self.acquire, add(self.context, Scope, scope)).pipe(flatMap$1((value) => {
				if (self.state !== acquiring) return interrupt$1;
				const state = {
					_tag: "Acquired",
					value,
					scope,
					fiber: void 0,
					refCount: acquiring.awaiters,
					invalidated: false
				};
				self.state = state;
				acquiring.acquired = state;
				return succeed$1(state);
			}), onExit((exit) => {
				if (isSuccess(exit)) return void_;
				if (self.state === acquiring) self.state = stateEmpty;
				return close(scope, exit);
			}));
			acquiring.fiber = runForkWith(getCurrent().context)(acquire);
			return awaitAcquiring(self, acquiring, restore);
		}
	}
};
const awaitAcquiring = (self, acquiring, restore) => onExit(restore(join$1(acquiring.fiber)), (exit) => {
	const acquired = acquiring.acquired;
	if (acquired !== void 0) return isFailure(exit) ? release(self, acquired) : void_;
	if (--acquiring.awaiters > 0 || self.state !== acquiring) return void_;
	self.state = stateEmpty;
	return interrupt(acquiring.fiber);
});
/** @internal */
const get$1 = (self_) => {
	const self = self_;
	return uninterruptibleMask((restore) => flatMap$1(scope, (scope) => flatMap$1(getState(self, restore), (state) => as(addFinalizerExit(scope, () => release(self, state)), state.value))));
};
const release = (self, state) => {
	state.refCount--;
	if (state.refCount > 0) return void_;
	const idleTimeToLive = self.idleTimeToLive;
	if (idleTimeToLive === void 0 || state.invalidated) {
		if (self.state === state) self.state = stateEmpty;
		return close(state.scope, void_$1);
	} else if (!isFinite$1(idleTimeToLive)) return void_;
	state.fiber = uninterruptibleMask((restore) => flatMap$1(restore(sleep(idleTimeToLive)), () => {
		if (self.state === state && state.refCount === 0) {
			self.state = stateEmpty;
			return ignoreCause(close(state.scope, void_$1), {
				log: "Unhandled",
				message: "Unhandled error in RcRef finalizer"
			});
		}
		return void_;
	})).pipe(ensuring(sync(() => {
		state.fiber = void 0;
	})), runForkWith(self.context), runIn(self.scope));
	return void_;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/RcRef.js
/**
* Creates an `RcRef` from an acquire effect.
*
* **When to use**
*
* Use to create a lazily acquired, reference-counted resource from an acquire
* effect.
*
* **Details**
*
* The resource is acquired lazily on the first `get` and shared by subsequent
* gets while it remains cached. Each `get` adds a reference to the current
* `Scope`. When the last reference is released, the resource is closed
* immediately by default, or after `idleTimeToLive` when that option is
* provided.
*
* **Example** (Creating a reference-counted resource)
*
* ```ts import.meta.vitest
* import { Effect, RcRef } from "effect"
*
* const events: Array<string> = []
*
* const program = Effect.gen(function*() {
*   const ref = yield* RcRef.make({
*     acquire: Effect.acquireRelease(
*       Effect.succeed("foo"),
*       () => Effect.sync(() => events.push("released foo"))
*     )
*   })
*
*   // will only acquire the resource once, and release it
*   // when the scope is closed
*   yield* RcRef.get(ref).pipe(
*     Effect.andThen(RcRef.get(ref)),
*     Effect.scoped
*   )
* })
*
* await Effect.runPromise(Effect.scoped(program))
* events // => ["released foo"]
* ```
*
* @stability stable
* @category constructors
* @since 3.5.0
*/
const make$20 = make$21;
/**
* Gets the value from an `RcRef`, acquiring it first if needed.
*
* **When to use**
*
* Use to borrow the current resource within a `Scope`, acquiring it first if
* necessary.
*
* **Details**
*
* The reference count is incremented for the current `Scope`, and a release
* finalizer is added to that scope. When the current scope closes, the
* reference is released; the resource is closed when the final reference is
* released, subject to any configured idle time-to-live.
*
* **Example** (Sharing one acquired value)
*
* ```ts import.meta.vitest
* import { Effect, RcRef } from "effect"
*
* const events: Array<string> = []
*
* const program = Effect.gen(function*() {
*   // Create an RcRef with a resource
*   const ref = yield* RcRef.make({
*     acquire: Effect.acquireRelease(
*       Effect.succeed("shared resource"),
*       (resource) => Effect.sync(() => events.push(`released ${resource}`))
*     )
*   })
*
*   // Get the value from the RcRef
*   const value1 = yield* RcRef.get(ref)
*   const value2 = yield* RcRef.get(ref)
*
*   return [value1 === value2, events] as const
* })
*
* await Effect.runPromise(Effect.scoped(program)) // => [true, ["released shared resource"]]
* ```
*
* @stability stable
* @category combinators
* @since 3.5.0
*/
const get = get$1;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Stream.js
/**
* Describes effectful sources that emit values over time.
*
* A `Stream<A, E, R>` can emit many `A` values, fail with `E`, and require
* services `R` while it is being consumed. Streams are useful for data that is
* pulled in steps, such as values from collections, queues, pubsubs, schedules,
* callbacks, async iterables, or platform streams. The APIs here cover the full
* stream lifecycle: create a stream, transform or combine it, control buffering
* and timing, handle failures, and finally consume it.
*
* Every stream runs in a scope supplied by its consumer, called the stream's
* scope. The run functions create that scope and close it before they return,
* however the stream ends: completion, failure, defect, an early stop by a
* downstream operator such as `take`, or interruption. `toPull` uses the scope
* it is given and leaves closing it to its owner. Operators that run inner
* streams, such as `flatMap` and `concat`, may give each inner stream a child
* scope that closes sooner.
*
* `ensuring`, `onExit`, and `scoped` finalize when their stream ends on its own
* (completion, failure, or defect), before downstream observes that end.
* `callback` and `unwrap` register finalizers in the stream's scope, so they
* run when that scope closes. A stream that is abandoned because a downstream
* operator such as `take` stopped pulling from it is finalized no later than
* when its scope closes. Under `toPull`, that can be after the pull has
* returned its final result, so close the scope to release what the stream
* still holds. `toQueue` and `toPubSub` use the given scope for the queue or
* pubsub and for the fiber that feeds it. That fiber runs the stream like a run
* function, so the stream's resources are released when it ends, without
* waiting for the scope to close.
*
* @stability stable
* @since 2.0.0
*/
/**
* Runtime identifier stored on `Stream` values and used by `isStream` to
* recognize them.
*
* **Details**
*
* This marker is part of the runtime representation of `Stream` values. Prefer
* `isStream` when narrowing unknown values.
*
* @see {@link isStream} for the public guard that checks this identifier
*
* @stability stable
* @category type IDs
* @since 4.0.0
*/
const TypeId$18 = "~effect/Stream";
/**
* Checks whether a value is a Stream.
*
* **Example** (Checking whether a value is a Stream)
*
* ```ts import.meta.vitest
* import { Stream } from "effect"
*
* Stream.isStream(Stream.make(1, 2, 3)) // => true
* Stream.isStream({ data: [1, 2, 3] }) // => false
* ```
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isStream = (u) => hasProperty(u, TypeId$18);
/**
* Creates a stream from a array-emitting `Channel`.
*
* **Example** (Creating a stream from an array-emitting channel)
*
* ```ts import.meta.vitest
* import { Channel, Effect, Stream } from "effect"
*
* const channel = Channel.succeed([1, 2, 3] as const)
* const stream = Stream.fromChannel(channel)
* await Effect.runPromise(Stream.runCollect(stream)) // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fromChannel = fromChannel$2;
/**
* Creates a stream that runs the effect and emits no elements.
*
* **Example** (Draining an effect into a stream)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* let drained = false
* await Effect.runPromise(
*   Stream.fromEffectDrain(Effect.sync(() => {
*     drained = true
*   })).pipe(Stream.runDrain)
* )
* drained // => true
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const fromEffectDrain = (effect) => fromPull(succeed$1(flatMap$1(effect, () => done())));
/**
* Creates a stream from a pull effect, such as one produced by `Stream.toPull`.
*
* **Details**
*
* A pull effect yields chunks on demand and completes when the upstream stream ends.
* See `Stream.toPull` for a matching producer.
*
* **Example** (Creating a stream from a pull effect)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const program = Effect.scoped(
*   Effect.gen(function*() {
*     const source = Stream.make(1, 2, 3)
*     const pull = yield* Stream.toPull(source)
*     const stream = Stream.fromPull(Effect.succeed(pull))
*     return yield* Stream.runCollect(stream)
*   })
* )
*
* await Effect.runPromise(program) // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fromPull = (pull) => fromChannel(fromPull$1(pull));
/**
* Derives a stream by transforming its pull effect.
*
* **Example** (Transforming a pull effect)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const stream = Stream.make(1, 2, 3)
*
* const transformed = Stream.transformPull(stream, (pull) => Effect.succeed(pull))
*
* await Effect.runPromise(Stream.runCollect(transformed)) // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const transformPull = (self, f) => fromChannel(fromTransform$1((_, scope) => flatMap$1(toPullScoped(self.channel, scope), (pull) => f(pull, scope))));
/**
* Creates a channel from a stream.
*
* **Example** (Converting a stream to a channel)
*
* ```ts import.meta.vitest
* import { Channel, Effect, Stream } from "effect"
*
* const channel = Stream.toChannel(Stream.make(1, 2, 3))
* const values = await Effect.runPromise(Channel.runCollect(channel))
* values.flat() // => [1, 2, 3]
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const toChannel = (stream) => stream.channel;
/**
* Creates a stream from a callback that can emit values into a queue.
*
* **When to use**
*
* Use when you need callback-based code to emit stream values by offering to a
* `Queue`, or signal stream completion through the `Queue` module APIs.
*
* **Details**
*
* The callback effect runs in the stream's scope. Finalizers it registers, for
* example with `Effect.acquireRelease`, run when that scope closes, not when
* the queue ends.
*
* By default it uses an "unbounded" buffer size. You can customize the buffer
* size and strategy by passing an object as the second argument with the
* `bufferSize` and `strategy` fields.
*
* **Example** (Creating a stream from a callback that can emit values into a queue)
*
* ```ts import.meta.vitest
* import { Effect, Queue, Stream } from "effect"
*
* const stream = Stream.callback<number>((queue) =>
*   Effect.sync(() => {
*     // Emit values to the stream
*     Queue.offerUnsafe(queue, 1)
*     Queue.offerUnsafe(queue, 2)
*     Queue.offerUnsafe(queue, 3)
*     // Signal completion
*     Queue.endUnsafe(queue)
*   })
* )
*
* await Effect.runPromise(Stream.runCollect(stream)) // => [1, 2, 3]
* ```
*
* **Example** (Unregistering a listener when the stream scope closes)
*
* ```ts import.meta.vitest
* import { Effect, Queue, Stream } from "effect"
*
* const listeners = new Set<(value: number) => void>()
*
* const stream = Stream.callback<number>(Effect.fnUntraced(function*(queue) {
*   const listener = (value: number) => {
*     Queue.offerUnsafe(queue, value)
*   }
*   yield* Effect.acquireRelease(
*     Effect.sync(() => listeners.add(listener)),
*     () => Effect.sync(() => listeners.delete(listener))
*   )
*   listeners.forEach((notify) => notify(1))
* }))
*
* const values = await Effect.runPromise(Stream.runCollect(stream.pipe(Stream.take(1))))
* values // => [1]
* listeners.size // => 0
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const callback = (f, options) => fromChannel(callbackArray(f, options));
/**
* Creates an empty stream.
*
* **Example** (Creating an empty stream)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* await Effect.runPromise(Stream.runCollect(Stream.empty)) // => []
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const empty$1 = /*#__PURE__*/ fromChannel(empty$2);
/**
* Creates a lazily constructed stream.
*
* **Details**
*
* The stream factory is evaluated each time the stream is run.
*
* **Example** (Creating a lazily constructed stream)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* await Effect.runPromise(Stream.suspend(() => Stream.make(1, 2, 3)).pipe(Stream.runCollect)) // => [1, 2, 3]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const suspend = (stream) => {
	const suspended = fromChannel(suspend$1(() => stream().channel));
	suspendedStreams.set(suspended, stream);
	return suspended;
};
const suspendedStreams = /*#__PURE__*/ new WeakMap();
/**
* Terminates with the specified error.
*
* **Example** (Failing a stream)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Stream } from "effect"
*
* await Effect.runPromise(Effect.exit(Stream.runCollect(Stream.fail("Uh oh!")))) // => Exit.fail("Uh oh!")
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const fail$1 = (error) => fromChannel(fail$2(error));
/**
* The stream that dies with the specified defect.
*
* **Example** (Dying with a defect)
*
* ```ts import.meta.vitest
* import { Cause, Effect, Exit, Stream } from "effect"
*
* const defect = new Error("Boom")
* const stream = Stream.die(defect)
*
* await Effect.runPromise(Effect.exit(Stream.runCollect(stream))) // => Exit.failCause(Cause.die(defect))
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const die = (defect) => fromChannel(die$1(defect));
/**
* Creates a stream produced from an `Effect`.
*
* **Details**
*
* The effect runs in the stream's scope, so finalizers it registers run when
* that scope closes.
*
* **Example** (Unwrapping a stream effect)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const effect = Effect.succeed(Stream.make(1, 2, 3))
*
* const stream = Stream.unwrap(effect)
*
* const program = Effect.gen(function*() {
*   const chunk = yield* Stream.runCollect(stream)
*   chunk // => [ 1, 2, 3 ]
* })
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const unwrap$3 = (effect) => fromChannel(unwrap$5(map$3(effect, toChannel)));
/**
* Transforms the elements of this stream using the supplied function.
*
* **Example** (Mapping stream values)
*
* ```ts import.meta.vitest
* import { Effect, Option, Stream } from "effect"
*
* const stream = Stream.fromArray([1, 2, 3]).pipe(Stream.map((n, i) => n + i))
* await Effect.runPromise(Stream.runCollect(stream)) // => [1, 3, 5]
* ```
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map$1 = /*#__PURE__*/ dual(2, (self, f) => suspend(() => {
	let i = 0;
	return fromChannel(map$2(self.channel, map$6((o) => f(o, i++))));
}));
/**
* Runs the provided stream in the background while this stream runs, interrupting it
* when this stream completes and failing if the background stream fails or defects.
*
* **Example** (Draining a stream in the background)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const events: Array<string> = []
* const foreground = Stream.make(1, 2)
* const background = Stream.fromEffect(Effect.sync(() => events.push("background task")))
*
* const program = Effect.gen(function*() {
*   const values = yield* foreground.pipe(
*     Stream.drainFork(background),
*     Stream.runCollect
*   )
*   values // => [1, 2]
* })
*
* await Effect.runPromise(program)
* events // => ["background task"]
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const drainFork = /*#__PURE__*/ dual(2, (self, that) => mergeEffect(self, runDrain(that)));
/**
* Concatenates two streams, emitting all elements from the first stream
* followed by all elements from the second stream.
*
* **Example** (Concatenating streams)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const stream = Stream.concat(Stream.make(1, 2, 3), Stream.make(4, 5, 6))
*
* await Effect.runPromise(Effect.gen(function*() {
*   const values = yield* Stream.runCollect(stream)
*   values // => [ 1, 2, 3, 4, 5, 6 ]
* }))
* ```
*
* @stability stable
* @category sequencing
* @since 2.0.0
*/
const concat = /*#__PURE__*/ dual(2, (self, that) => {
	const stream = fromChannel(flatten(fromIterator(() => concatChannels(self, that))));
	concatParts.set(stream, [self, that]);
	return stream;
});
const concatParts = /*#__PURE__*/ new WeakMap();
function* concatChannels(self, that) {
	const stack = [that, self];
	while (stack.length > 0) {
		const stream = stack.pop();
		const parts = concatParts.get(stream);
		if (parts !== void 0) {
			stack.push(parts[1], parts[0]);
			continue;
		}
		const evaluate = suspendedStreams.get(stream);
		if (evaluate === void 0) {
			yield stream.channel;
			continue;
		}
		try {
			stack.push(evaluate());
		} catch (defect) {
			stack.push(die(defect));
		}
		yield empty$2;
	}
}
/**
* Merges two streams, emitting elements from both as they arrive.
*
* **Details**
*
* By default, the merged stream ends when both streams end. Use
* `haltStrategy` to change the termination behavior.
*
* **Example** (Merging stream values)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const fast = Stream.make(1, 2, 3)
* const slow = Stream.fromEffect(Effect.delay(Effect.succeed(4), "50 millis"))
*
* const program = Effect.gen(function*() {
*   const result = yield* Stream.runCollect(Stream.merge(fast, slow))
*   result // => [ 1, 2, 3, 4 ]
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category merging
* @since 2.0.0
*/
const merge = /*#__PURE__*/ dual((args) => isStream(args[0]) && isStream(args[1]), (self, that, options) => fromChannel(merge$1(toChannel(self), toChannel(that), options)));
/**
* Merges this stream with a background effect, keeping the stream's elements.
*
* **When to use**
*
* Use when an effect should run concurrently for the lifetime of a stream while
* only the stream's elements remain in the output.
*
* **Details**
*
* The effect runs concurrently, fails the stream if it fails, and is interrupted
* when the stream completes.
*
* **Example** (Merging with a background effect)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const events: Array<string> = []
* const program = Effect.gen(function*() {
*   const values = yield* Stream.make(1, 2, 3).pipe(
*     Stream.mergeEffect(Effect.sync(() => events.push("side task"))),
*     Stream.runCollect
*   )
*
*   values // => [1, 2, 3]
* })
*
* await Effect.runPromise(program)
* events // => ["side task"]
* ```
*
* @stability stable
* @category merging
* @since 4.0.0
*/
const mergeEffect = /*#__PURE__*/ dual(2, (self, effect) => self.channel.pipe(mergeEffect$1(effect), fromChannel));
/**
* Peeks at errors effectfully without changing the stream unless the tap fails.
*
* **Example** (Effectfully peeking at errors)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const errors: Array<string> = []
* const stream = Stream.make(1, 2).pipe(
*   Stream.concat(Stream.fail("boom")),
*   Stream.tapError((error) => Effect.sync(() => errors.push(error))),
*   Stream.catch(() => Stream.make(999))
* )
*
* const program = Effect.gen(function*() {
*   const values = yield* Stream.runCollect(stream)
*   values // => [1, 2, 999]
* })
*
* await Effect.runPromise(program)
* errors // => ["boom"]
* ```
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const tapError = /*#__PURE__*/ dual(2, (self, f) => self.channel.pipe(tapError$1(f), fromChannel));
/**
* Transforms the errors emitted by this stream using `f`.
*
* **Details**
*
* Maps every typed error in the cause, preserving defects, interrupts and
* reason order. Unlike typed recovery, mapping does not convert errors to defects.
*
* **Example** (Mapping stream errors)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const program = Effect.gen(function*() {
*   const result = yield* Stream.fail("bad").pipe(
*     Stream.mapError((error) => `mapped: ${error}`),
*     Stream.catch((error) => Stream.make(`recovered from ${error}`)),
*     Stream.runCollect
*   )
*   result // => [ 'recovered from mapped: bad' ]
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category error handling
* @since 2.0.0
*/
const mapError = /*#__PURE__*/ dual(2, (self, f) => fromChannel(mapError$1(self.channel, f)));
/**
* Maps elements statefully, emitting zero or more outputs per input.
*
* **Example** (Statefully mapping stream values)
*
* ```ts import.meta.vitest
* import { Console, Effect, Stream } from "effect"
*
* const program = Effect.gen(function*() {
*   const totals = yield* Stream.make(0, 1, 2, 3, 4, 5, 6).pipe(
*     Stream.mapAccum(() => 0, (total, n) => {
*       const next = total + n
*       return [next, [next]] as const
*     }),
*     Stream.runCollect
*   )
*
*   totals // => [0, 1, 3, 6, 10, 15, 21]
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const mapAccum = /*#__PURE__*/ dual((args) => isStream(args[0]), (self, initial, f, options) => fromChannel(mapAccum$1(self.channel, initial, (state, arr) => {
	const acc = empty$4();
	for (let index = 0; index < arr.length; index++) {
		const [newState, values] = f(state, arr[index]);
		state = newState;
		for (let i = 0; i < values.length; i++) acc.push(values[i]);
	}
	return [state, isArrayNonEmpty(acc) ? of(acc) : emptyArr];
}, options?.onHalt ? { onHalt(state) {
	const arr = options.onHalt(state);
	return isReadonlyArrayNonEmpty(arr) ? of(arr) : emptyArr;
} } : void 0)));
const emptyArr = /*#__PURE__*/ empty$4();
/**
* Applies a sink transducer to the stream and emits each sink result.
*
* **Example** (Transducing with a sink)
*
* ```ts import.meta.vitest
* import { Effect, Sink, Stream } from "effect"
*
* const program = Effect.gen(function* () {
*   const result = yield* Stream.make(1, 2, 3, 4).pipe(
*     Stream.transduce(Sink.take(2)),
*     Stream.runCollect
*   )
*
*   result // => [ [ 1, 2 ], [ 3, 4 ], [] ]
* })
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category aggregation
* @since 2.0.0
*/
const transduce = /*#__PURE__*/ dual(2, (self, sink) => transformPull(self, (upstream, scope) => sync(() => {
	let done$8;
	let leftover;
	const upstreamWithLeftover = suspend$2(() => {
		if (leftover !== void 0) {
			const chunk = leftover;
			leftover = void 0;
			return succeed$1(chunk);
		}
		return upstream;
	}).pipe(catch_((error) => {
		done$8 = fail$6(error);
		return done();
	}));
	const pull = map$3(suspend$2(() => sink.transform(upstreamWithLeftover, scope)), ([value, leftover_]) => {
		leftover = leftover_;
		return of(value);
	});
	return suspend$2(() => done$8 ? done$8 : pull);
})));
/**
* Decodes Uint8Array chunks into strings using TextDecoder with an optional encoding.
*
* **Example** (Decoding Uint8Array chunks into strings using TextDecoder with an optional encoding)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const encoder = new TextEncoder()
* const stream = Stream.make(
*   encoder.encode("Hello"),
*   encoder.encode(" World")
* )
*
* const program = Effect.gen(function*() {
*   const decoded = yield* stream.pipe(
*     Stream.decodeText,
*     Stream.runCollect
*   )
*   decoded // => [ 'Hello', ' World' ]
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category text
* @since 2.0.0
*/
const decodeText = /*#__PURE__*/ dual((args) => isStream(args[0]), (self, options) => self.channel.pipe(pipeTo(decodeText$1(options?.encoding)), fromChannel));
/**
* Splits a stream of strings into lines, handling `\n`, `\r`, and `\r\n` delimiters across chunks.
*
* **Example** (Splitting streamed text into lines)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* await Effect.runPromise(Effect.gen(function* () {
*   const lines = yield* Stream.runCollect(
*     Stream.make("a\nb\r\n", "c\n").pipe(Stream.splitLines)
*   )
*   lines // => [ 'a', 'b', 'c' ]
* }))
* ```
*
* @stability stable
* @category text
* @since 2.0.0
*/
const splitLines = (self) => self.channel.pipe(pipeTo(splitLines$1()), fromChannel);
/**
* Runs a stream with a sink and returns the sink result.
*
* **Example** (Running a stream with a sink)
*
* ```ts import.meta.vitest
* import { Effect, Sink, Stream } from "effect"
*
* const program = Stream.run(Stream.make(1, 2, 3), Sink.sum)
*
* await Effect.runPromise(program) // => 6
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const run$1 = /*#__PURE__*/ dual(2, (self, sink) => scopedWith((scope) => toPullScoped(self.channel, scope).pipe(flatMap$1((upstream) => runSink(sink, upstream, scope)), map$3(([a]) => a))));
/**
* Runs `sink` against `upstream`. Upstream failures bypass the sink's error
* handlers and are restored once the sink has exited.
*/
const runSink = (sink, upstream, scope) => restoreUpstreamFailure(sink.transform(upstreamFailureToDefect(upstream), scope));
/**
* Runs the stream and collects all elements into an array.
*
* **Example** (Collecting stream values)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const stream = Stream.make(1, 2, 3, 4, 5)
*
* const program = Effect.gen(function*() {
*   const collected = yield* Stream.runCollect(stream)
*   collected // => [ 1, 2, 3, 4, 5 ]
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const runCollect = (self) => runFold$1(self.channel, () => [], (acc, chunk) => {
	for (let i = 0; i < chunk.length; i++) acc.push(chunk[i]);
	return acc;
});
/**
* Runs the stream and folds elements using a pure reducer.
*
* **Example** (Folding stream values)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const program = Effect.gen(function*() {
*   const total = yield* Stream.runFold(
*     Stream.make(1, 2, 3),
*     () => 0,
*     (acc, n) => acc + n
*   )
*   total // => 6
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const runFold = /*#__PURE__*/ dual(3, (self, initial, f) => runFold$1(self.channel, initial, (acc, arr) => {
	for (let i = 0; i < arr.length; i++) acc = f(acc, arr[i]);
	return acc;
}));
/**
* Runs the stream for its effects, discarding emitted elements.
*
* **Example** (Draining a stream run)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const values: Array<number> = []
* const program = Effect.gen(function*() {
*   const stream = Stream.make(1, 2, 3).pipe(
*     Stream.mapEffect((n) => Effect.sync(() => values.push(n)))
*   )
*
*   yield* Stream.runDrain(stream)
* })
*
* await Effect.runPromise(program)
* values // => [1, 2, 3]
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const runDrain = (self) => runDrain$1(self.channel);
/**
* Concatenates all emitted strings into a single string.
*
* **Example** (Joining strings from a stream)
*
* ```ts import.meta.vitest
* import { Effect, Stream } from "effect"
*
* const stream = Stream.make("Hello", " ", "World", "!")
* const program = Effect.gen(function*() {
*   const text = yield* Stream.mkString(stream)
*   text // => "Hello World!"
* })
*
* await Effect.runPromise(program)
* ```
*
* @stability stable
* @category destructors
* @since 2.0.0
*/
const mkString = (self) => runFold$1(self.channel, () => "", (acc, chunk) => acc + chunk.join(""));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/FileSystem.js
/**
* Defines the portable file system service for Effect programs.
*
* `FileSystem` is the boundary between Effect code and the host file system.
* Platform packages provide concrete layers, while this module defines the
* operations for reading, writing, inspecting, streaming, and watching files.
* Operations return `Effect`, `Stream`, or `Sink` values and fail with
* `PlatformError`. The module also includes file handles, open flags, watch
* events, and the watch backend service.
*
* @stability unstable
* @since 4.0.0
*/
const TypeId$17 = "~effect/FileSystem";
/**
* Service tag for platform file-system operations.
*
* **When to use**
*
* Use to access or provide operations for files, directories, permissions,
* streams, and sinks through the Effect context.
*
* **Details**
*
* This key is used to provide and access the FileSystem service in the Effect context.
*
* **Example** (Accessing and providing FileSystem)
*
* ```ts import.meta.vitest
* import { Effect, FileSystem } from "effect"
*
* const customFs = FileSystem.makeNoop({
*   exists: () => Effect.succeed(true),
*   readFileString: () => Effect.succeed("contents")
* })
*
* // Access the FileSystem service
* const program = Effect.gen(function*() {
*   const fs = yield* FileSystem.FileSystem
*
*   const exists = yield* fs.exists("./data.txt")
*   return exists ? yield* fs.readFileString("./data.txt") : undefined
* })
*
* const withCustomFs = Effect.provideService(
*   program,
*   FileSystem.FileSystem,
*   customFs
* )
* Effect.runSync(withCustomFs) // => "contents"
* ```
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const FileSystem = /*#__PURE__*/ Service("effect/FileSystem");
/**
* Creates a FileSystem implementation from a partial implementation.
*
* **When to use**
*
* Use to build a concrete `FileSystem` service from platform-specific core
* operations while deriving the convenience methods that can be implemented
* from them.
*
* **Details**
*
* This function takes a partial FileSystem implementation and automatically provides
* default implementations for `exists`, `glob`, `readFileString`, `stream`, `sink`,
* and `writeFileString` methods based on the provided core methods. `glob` walks
* the tree with `readDirectoryEntries`, using `stat` and `readLink` for entries
* whose type is `"Unknown"`.
*
* @see {@link makeNoop} for a testing stub that accepts method overrides without requiring a complete implementation
* @see {@link layerNoop} for providing a no-op `FileSystem` as a `Layer` in tests
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$19 = (impl) => FileSystem.of({
	...impl,
	[TypeId$17]: TypeId$17,
	glob: make$27(impl, PathFilter_exports),
	exists: (path) => pipe(impl.access(path), as(true), catchTag("PlatformError", (e) => e.reason._tag === "NotFound" ? succeed$1(false) : fail$3(e))),
	readFileString: (path, encoding) => flatMap$1(impl.readFile(path), (_) => try_({
		try: () => new TextDecoder(encoding).decode(_),
		catch: (cause) => badArgument({
			module: "FileSystem",
			method: "readFileString",
			description: "invalid encoding",
			cause
		})
	})),
	stream: fnUntraced(function* (path, options) {
		const file = yield* impl.open(path, { flag: "r" });
		const offset = options?.offset === void 0 ? void 0 : fromInputUnsafe(options.offset);
		if (offset) yield* file.seek(offset, "start");
		const bytesToRead = options?.bytesToRead === void 0 ? void 0 : fromInputUnsafe(options.bytesToRead);
		let totalBytesRead = BigInt(0);
		const chunkSize = Number(BigInt(options?.chunkSize ?? 65536));
		const readChunk = file.readAlloc(chunkSize);
		return fromPull(succeed$1(flatMap$1(suspend$2(() => {
			if (bytesToRead !== void 0 && bytesToRead <= totalBytesRead) return done();
			return bytesToRead !== void 0 && bytesToRead - totalBytesRead < chunkSize ? file.readAlloc(Number(bytesToRead - totalBytesRead)) : readChunk;
		}), match$6({
			onNone: () => done(),
			onSome: (buf) => {
				totalBytesRead += BigInt(buf.length);
				return succeed$1(of(buf));
			}
		}))));
	}, unwrap$3),
	sink: (path, options) => pipe(impl.open(path, {
		...options,
		flag: options?.flag ?? "w"
	}), map$3((file) => forEach((_) => file.writeAll(_))), unwrap$4),
	writeFileString: (path, data, options) => flatMap$1(try_({
		try: () => new TextEncoder().encode(data),
		catch: (cause) => badArgument({
			module: "FileSystem",
			method: "writeFileString",
			description: "could not encode string",
			cause
		})
	}), (_) => impl.writeFile(path, _, options))
});
/**
* Runtime type identifier attached to `FileSystem.File` handles and used by
* `isFile` to recognize them.
*
* **Details**
*
* This marker is part of the runtime representation of file handles. Prefer
* `isFile` when narrowing unknown values.
*
* @see {@link File} for the open file handle shape that carries this marker
* @see {@link isFile} for the public guard that checks this marker
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const FileTypeId = "~effect/FileSystem/File";
/**
* Service key for file system watch backend implementations.
*
* **Details**
*
* This service provides the low-level file watching capabilities that can be
* implemented differently on various platforms (e.g., inotify on Linux,
* FSEvents on macOS, etc.).
*
* **Example** (Providing a custom watch backend)
*
* ```ts import.meta.vitest
* import { Effect, FileSystem, Option, Stream } from "effect"
*
* // Custom watch backend implementation
* const customWatchBackend = {
*   register: (path: string, stat: FileSystem.File.Info) => {
*     // Implementation would depend on platform
*     return Option.some(Stream.empty) // Placeholder implementation
*   }
* }
*
* const program = Effect.gen(function*() {
*   const backend = yield* FileSystem.WatchBackend
*   return Option.isSome(
*     backend.register("./directory", { type: "Directory" } as FileSystem.File.Info)
*   )
* })
*
* const withCustomBackend = Effect.provideService(
*   program,
*   FileSystem.WatchBackend,
*   customWatchBackend
* )
* Effect.runSync(withCustomBackend) // => true
* ```
*
* @stability unstable
* @category services
* @since 4.0.0
*/
var WatchBackend = class extends (/*#__PURE__*/ Service()("effect/FileSystem/WatchBackend")) {};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Path.js
/**
* Provides path operations through the Effect environment.
*
* The `Path` service works with file system paths without tying code to one
* concrete platform module. It exposes common operations such as joining,
* normalizing, parsing, formatting, resolving, and converting paths to or from
* file URLs. This module includes the service interface, parsed path type,
* service tag, runtime marker, and built-in POSIX path layer.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Runtime type identifier used to mark implementations of the `Path` service.
*
* **Details**
*
* The marker is the exact string stored on `Path` service implementations.
* Most code should depend on the `Path` service instead of inspecting this
* value directly.
*
* @see {@link layer} for the built-in POSIX `Path` service layer
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const TypeId$16 = "~effect/Path";
/**
* Service tag for accessing the current `Path` implementation.
*
* **When to use**
*
* Use when you need path operations supplied by an effect's environment.
*
* **Example** (Providing a custom Path service)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Path } from "effect"
*
* // Create a custom path implementation
* const customPath = Path.make({
*   sep: "/",
*   basename: (path: string, suffix?: string) => {
*     const base = path.split("/").pop() || ""
*     return suffix && base.endsWith(suffix)
*       ? base.slice(0, -suffix.length)
*       : base
*   },
*   dirname: (path: string) => path.split("/").slice(0, -1).join("/") || "/",
*   extname: (path: string) => {
*     const match = path.match(/\.[^.]*$/)
*     return match ? match[0] : ""
*   },
*   format: (pathObject) => {
*     const dir = pathObject.dir || ""
*     const name = pathObject.name || ""
*     const ext = pathObject.ext || ""
*     return dir ? `${dir}/${name}${ext}` : `${name}${ext}`
*   },
*   fromFileUrl: (url: URL) => Effect.succeed(url.pathname),
*   isAbsolute: (path: string) => path.startsWith("/"),
*   join: (...paths: ReadonlyArray<string>) => paths.join("/"),
*   normalize: (path: string) => path.replace(/\/+/g, "/"),
*   parse: (path: string) => ({
*     root: path.startsWith("/") ? "/" : "",
*     dir: path.split("/").slice(0, -1).join("/") || "/",
*     base: path.split("/").pop() || "",
*     ext: path.match(/\.[^.]*$/)?.[0] || "",
*     name: path.split("/").pop()?.replace(/\.[^.]*$/, "") || ""
*   }),
*   relative: (from: string, to: string) => to.replace(from, ""),
*   resolve: (...pathSegments: ReadonlyArray<string>) => pathSegments.join("/"),
*   toFileUrl: (path: string) => Effect.succeed(new URL(`file://${path}`)),
*   toNamespacedPath: (path: string) => path
* })
*
* // Provide the path service
* const customPathLayer = Layer.succeed(Path.Path)(customPath)
*
* const program = Effect.gen(function*() {
*   const path = yield* Path.Path
*   return path.join("home", "user", "file.txt")
* })
*
* // Run with custom path implementation
* Effect.runSync(Effect.provide(program, customPathLayer)) // => "home/user/file.txt"
* ```
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const Path$1 = /*#__PURE__*/ Service("effect/Path");
/**
* Creates a `Path` service from platform path operations.
*
* **When to use**
*
* Use to build a `Path` implementation, such as a platform layer or a test
* double, without implementing the operations that can be derived from the
* others.
*
* **Details**
*
* Adds the `Path` type marker and derives `resolveWithin` from the provided
* `parse`, `resolve`, `relative`, `isAbsolute`, and `sep`, so containment
* follows the same platform rules as those operations.
*
* @see {@link layer} for the built-in POSIX `Path` service layer
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$18 = (impl) => Path$1.of({
	...impl,
	[TypeId$16]: TypeId$16,
	resolveWithin(root, input) {
		if (impl.parse(input).root !== "") return none$1();
		const base = impl.resolve(root);
		const candidate = impl.resolve(base, input);
		const relative = impl.relative(base, candidate);
		return relative === ".." || relative.startsWith(`..${impl.sep}`) || impl.isAbsolute(relative) ? none$1() : some(candidate);
	}
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/annotations.js
/** @internal */
function resolve$1(ast) {
	return ast.checks ? ast.checks[ast.checks.length - 1].annotations : ast.annotations;
}
/** @internal */
const STRUCTURAL_ANNOTATION_KEY = "~structural";
/** @internal */
const SENTINELS_ANNOTATION_KEY = "~sentinels";
/** @internal */
const CONSTRUCTOR_ANNOTATION_KEY = "~constructor";
/** @internal */
const getExpected = /*#__PURE__*/ memoize((ast) => {
	const identifier = resolve$1(ast)?.identifier;
	if (typeof identifier === "string") return identifier;
	return ast.getExpected(getExpected);
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/parser.js
/** @internal */
const missing = /*#__PURE__*/ Symbol.for("effect/schema/parser/missing");
/** @internal */
const succeed = succeed$3;
/** @internal */
const missingExit = /*#__PURE__*/ succeed(missing);
/** @internal */
const sameExit = /*#__PURE__*/ Object.assign(/*#__PURE__*/ succeed(missing), { [missing]: true });
/** @internal */
const isSameExit = (result) => result[missing] === true;
/** @internal */
const toOption = (value) => value === missing ? none$1() : some(value);
/** @internal */
const fromOptionExit = (option) => option._tag === "None" ? missingExit : succeed(option.value);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaIssue.js
/**
* Describes problems found while decoding, encoding, or checking data with
* schemas.
*
* An `Issue` records what failed and, for nested data, where the failure
* happened. The Schema system uses these values for missing keys, unexpected
* keys, invalid types, invalid values, failed filters, failed transformations,
* and alternatives that did not match. This module also formats issues.
*
* @stability stable
* @since 4.0.0
*/
const TypeId$15 = "~effect/SchemaIssue/Issue";
/**
* Returns `true` if the given value is an {@link Issue}.
*
* **When to use**
*
* Use when you need to narrow an `unknown` value to `Issue` in error-handling
* code, such as distinguishing an `Issue` from other error types in a catch-all
* handler.
*
* **Details**
*
* - Checks for the internal `TypeId` brand on the value.
*
* **Example** (Type-guarding an unknown error)
*
* ```ts import.meta.vitest
* import { SchemaIssue } from "effect"
*
* const issue = new SchemaIssue.MissingKey(undefined)
* SchemaIssue.isIssue(issue) // => true
* SchemaIssue.isIssue("not an issue") // => false
* ```
*
* @see {@link Issue}
*
* @stability stable
* @category guards
* @since 4.0.0
*/
function isIssue(u) {
	return hasProperty(u, TypeId$15) && u[TypeId$15] === TypeId$15;
}
/**
* Returns `true` when an issue contains an input reported by the schema parser.
*
* **When to use**
*
* Use when reading `Issue.input`, especially when `undefined` is a valid input
* value.
*
* **Details**
*
* Reported input is stored as an own property. This guard checks for that
* property and narrows `input` from optional to required.
*
* **Example** (Reading a reported input)
*
* ```ts import.meta.vitest
* import { Result, Schema, SchemaIssue } from "effect"
*
* const result = Schema.decodeUnknownResult(Schema.String)(1, { reportInput: true })
* if (Result.isFailure(result) && SchemaIssue.hasInput(result.failure.issue)) {
*   result.failure.issue.input // => 1
* }
* ```
*
* @see {@link Issue} for the complete issue model
*
* @stability stable
* @category guards
* @since 4.0.0
*/
function hasInput(issue) {
	return Object.hasOwn(issue, "input");
}
var IssueNodeImpl = class {
	[TypeId$15] = TypeId$15;
	constructor(input, options) {
		if (options?.reportInput === true && input !== missing) this.input = input;
	}
};
/**
* Constructs a schema issue for a failed refinement check.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Filter$1 = class extends IssueNodeImpl {
	_tag = "Filter";
	/**
	* The filter that failed.
	*/
	filter;
	/**
	* The issue that occurred.
	*/
	issue;
	constructor(filter, issue, input, options) {
		super(input, options);
		this.filter = filter;
		this.issue = issue;
	}
};
/**
* Constructs a schema issue for a failed transformation.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Encoding = class extends IssueNodeImpl {
	_tag = "Encoding";
	/**
	* The schema that caused the issue.
	*/
	ast;
	/**
	* The issue that occurred.
	*/
	issue;
	constructor(ast, issue, input, options) {
		super(input, options);
		this.ast = ast;
		this.issue = issue;
	}
};
/**
* Constructs a schema issue that points to a nested location.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Pointer = class extends IssueNodeImpl {
	_tag = "Pointer";
	/**
	* The path to the location in the input that caused the issue.
	*/
	path;
	/**
	* The issue that occurred.
	*/
	issue;
	constructor(path, issue) {
		super();
		this.path = path;
		this.issue = issue;
	}
};
/**
* Constructs a schema issue for a missing key or tuple index.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const MissingKey = class extends IssueNodeImpl {
	_tag = "MissingKey";
	/**
	* The metadata for the issue.
	*/
	annotations;
	constructor(annotations) {
		super();
		this.annotations = annotations;
	}
};
/**
* Constructs a schema issue for an unexpected key or tuple index.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const UnexpectedKey = class extends IssueNodeImpl {
	_tag = "UnexpectedKey";
	/**
	* The schema that caused the issue.
	*/
	ast;
	constructor(ast, input, options) {
		super(input, options);
		this.ast = ast;
	}
};
/**
* Constructs a schema issue that groups multiple child issues.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Composite = class extends IssueNodeImpl {
	_tag = "Composite";
	/**
	* The schema that caused the issue.
	*/
	ast;
	/**
	* The issues that occurred.
	*/
	issues;
	constructor(ast, issues, input, options) {
		super(input, options);
		this.ast = ast;
		this.issues = issues;
	}
};
/**
* Constructs a schema issue for an input with an invalid runtime type.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const InvalidType = class extends IssueNodeImpl {
	_tag = "InvalidType";
	/**
	* The schema that caused the issue.
	*/
	ast;
	constructor(ast, input, options) {
		super(input, options);
		this.ast = ast;
	}
};
/**
* Constructs a schema issue for a value that violates a constraint.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const InvalidValue = class extends IssueNodeImpl {
	_tag = "InvalidValue";
	/**
	* The metadata for the issue.
	*/
	annotations;
	constructor(annotations, input, options) {
		super(input, options);
		this.annotations = annotations;
	}
};
/** @internal */
function makeCompositeAtKey(compositeAst, pointerKey, pointerIssue, compositeInput, parseOptions) {
	return new Composite(compositeAst, [new Pointer([pointerKey], pointerIssue)], compositeInput, parseOptions);
}
/**
* Constructs a schema issue for a forbidden parsing operation.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Forbidden = class extends IssueNodeImpl {
	_tag = "Forbidden";
	/**
	* The metadata for the issue.
	*/
	annotations;
	constructor(annotations, input, options) {
		super(input, options);
		this.annotations = annotations;
	}
};
/**
* Constructs a schema issue for a value that matches no union member.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const AnyOf = class extends IssueNodeImpl {
	_tag = "AnyOf";
	/**
	* The schema that caused the issue.
	*/
	ast;
	/**
	* The issues that occurred.
	*/
	issues;
	constructor(ast, issues, input, options) {
		super(input, options);
		this.ast = ast;
		this.issues = issues;
	}
};
/**
* Constructs a schema issue for a value that matches multiple union members.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const OneOf = class extends IssueNodeImpl {
	_tag = "OneOf";
	/**
	* The schema that caused the issue.
	*/
	ast;
	/**
	* The schemas that were successful.
	*/
	successes;
	constructor(ast, successes, input, options) {
		super(input, options);
		this.ast = ast;
		this.successes = successes;
	}
};
function makeFilterIssue(entry, input, options) {
	if (isIssue(entry)) return entry;
	if (typeof entry === "string") return new InvalidValue({ message: entry }, input, options);
	const inner = typeof entry.issue === "string" ? new InvalidValue({ message: entry.issue }, input, options) : entry.issue;
	return new Pointer(entry.path, inner);
}
/** @internal */
function makeSingle(out, input, options) {
	if (out === void 0) return;
	if (typeof out === "boolean") return out ? void 0 : new InvalidValue(void 0, input, options);
	return makeFilterIssue(out, input, options);
}
/** @internal */
function normalizeFilterOutput(ast, out, input, options) {
	if (Array.isArray(out)) {
		if (!isReadonlyArrayNonEmpty(out)) return;
		return out.length === 1 ? makeFilterIssue(out[0], input, options) : new Composite(ast, map$6(out, (entry) => makeFilterIssue(entry, input, options)), input, options);
	}
	return makeSingle(out, input, options);
}
/**
* Returns the built-in {@link LeafHook} used by default formatters.
*
* **When to use**
*
* Use as the default leaf renderer when customizing only the {@link CheckHook}.
*
* **Details**
*
* - Checks for a `message` annotation first; returns it if present.
* - For `InvalidValue`, an `expected` annotation uses the standard expected
*   value message and includes reported input when available.
* - Otherwise generates a default message per `_tag`. When the issue reports
*   input, the message includes its formatted value where applicable:
*   - `InvalidType` → `"Expected <type>"` or `"Expected <type>, got <input>"`
*   - `InvalidValue` → `"Expected a valid value"` or `"Invalid data <input>"`
*   - `MissingKey` → `"Missing key"`
*   - `UnexpectedKey` → `"Expected no excess property"` or
*     `"Unexpected key with value <input>"`
*   - `Forbidden` → `"Forbidden operation"`
*   - `OneOf` → `"Expected exactly one member to match"` or
*     `"Expected exactly one member to match the input <input>"`
*
* **Example** (Formatting Standard Schema issues with defaultLeafHook)
*
* ```ts import.meta.vitest
* import { SchemaIssue } from "effect"
*
* const formatter = SchemaIssue.makeFormatterStandardSchemaV1({
*   leafHook: SchemaIssue.defaultLeafHook
* })
* formatter(new SchemaIssue.MissingKey(undefined)) // => { issues: [{ path: [], message: "Missing key" }] }
* ```
*
* @see {@link LeafHook}
* @see {@link makeFormatterStandardSchemaV1}
*
* @stability stable
* @category formatting
* @since 4.0.0
*/
const defaultLeafHook = (issue) => {
	const message = findMessage(issue);
	if (message !== void 0) return message;
	switch (issue._tag) {
		case "InvalidType": return getExpectedMessage(getExpected(issue.ast), issue);
		case "InvalidValue": {
			const expected = findExpected(issue);
			if (expected !== void 0) return getExpectedMessage(expected, issue);
			const input = formatInput(issue);
			return input === void 0 ? "Expected a valid value" : `Invalid data ${input}`;
		}
		case "MissingKey": return "Missing key";
		case "UnexpectedKey": {
			const input = formatInput(issue);
			return input === void 0 ? "Expected no excess property" : `Unexpected key with value ${input}`;
		}
		case "Forbidden": return "Forbidden operation";
		case "OneOf": {
			const input = formatInput(issue);
			return input === void 0 ? "Expected exactly one member to match" : `Expected exactly one member to match the input ${input}`;
		}
	}
};
/**
* Returns the built-in {@link CheckHook} used by default formatters.
*
* **When to use**
*
* Use as the default filter renderer when customizing only the {@link LeafHook}.
*
* **Details**
*
* - Looks for a `message` annotation on the filter first, then on the inner
*   issue.
* - Returns `undefined` when no annotation is found, causing the formatter to
*   fall back to `"Expected <filter>"` or, when the filter reports input,
*   `"Expected <filter>, got <input>"`.
*
* @see {@link CheckHook}
* @see {@link makeFormatterStandardSchemaV1}
*
* @stability stable
* @category formatting
* @since 4.0.0
*/
const defaultCheckHook = (issue) => findMessage(issue) ?? findMessage(issue.issue);
/**
* Creates a {@link Formatter} that produces a `StandardSchemaV1.FailureResult`.
*
* **When to use**
*
* Use when you need schema parse errors in
* [Standard Schema V1](https://github.com/standard-schema/standard-schema)
* format, optionally customizing leaf or check issue rendering.
*
* **Details**
*
* - Returns a `Formatter<StandardSchemaV1.FailureResult>`.
* - Each leaf issue is flattened into `{ message, path }` entries.
* - `Pointer` paths are accumulated to produce full property paths.
* - Falls back to {@link defaultLeafHook} / {@link defaultCheckHook} when no
*   hooks are provided.
* - Default messages include reported input when the issue that produces the
*   message has an `input` field. The returned Standard Schema issues do not
*   receive an `input` field.
*
* **Gotchas**
*
* Reported input can appear inside the Standard Schema `message` string even
* though it is not exposed as a separate property. Custom hooks control their
* complete message and are not modified.
*
* **Example** (Creating a Standard Schema V1 formatter)
*
* ```ts import.meta.vitest
* import { SchemaIssue } from "effect"
*
* const formatter = SchemaIssue.makeFormatterStandardSchemaV1()
* formatter(new SchemaIssue.MissingKey(undefined)).issues[0].message // => "Missing key"
* ```
*
* @see {@link makeFormatterDefault} — produces a plain string instead
* @see {@link LeafHook}
* @see {@link CheckHook}
*
* @stability stable
* @category formatting
* @since 4.0.0
*/
function makeFormatterStandardSchemaV1(options) {
	return (issue) => ({ issues: toDefaultIssues(issue, [], options?.leafHook ?? defaultLeafHook, options?.checkHook ?? defaultCheckHook) });
}
function formatInput(issue) {
	return hasInput(issue) ? format$2(issue.input) : void 0;
}
function findExpected(issue) {
	const expected = issue.annotations?.expected;
	return typeof expected === "string" ? expected : void 0;
}
function getExpectedMessage(expected, issue) {
	const input = formatInput(issue);
	return input === void 0 ? `Expected ${expected}` : `Expected ${expected}, got ${input}`;
}
function getFilterMessage(issue, checkHook) {
	const message = checkHook(issue);
	if (message !== void 0 || issue.issue._tag !== "InvalidValue") return message;
	const expected = findExpected(issue.issue);
	return expected === void 0 ? getExpectedMessage(formatCheck(issue.filter), issue) : getExpectedMessage(expected, issue.issue);
}
function toDefaultIssues(issue, path, leafHook, checkHook, messageOverride) {
	switch (issue._tag) {
		case "Filter": return toDefaultIssues(issue.issue, path, leafHook, checkHook, messageOverride ?? getFilterMessage(issue, checkHook));
		case "Encoding": return toDefaultIssues(issue.issue, path, leafHook, checkHook, messageOverride);
		case "Pointer": return toDefaultIssues(issue.issue, [...path, ...issue.path], leafHook, checkHook, messageOverride);
		case "Composite":
		case "AnyOf":
			if (issue._tag === "Composite" || issue.issues.length > 0) return issue.issues.flatMap((issue) => toDefaultIssues(issue, path, leafHook, checkHook, messageOverride));
			return [{
				path,
				message: messageOverride ?? findMessage(issue) ?? getExpectedMessage(getExpected(issue.ast), issue)
			}];
		default: return [{
			path,
			message: messageOverride ?? leafHook(issue)
		}];
	}
}
function formatCheck(check) {
	const expected = check.annotations?.expected;
	if (typeof expected === "string") return expected;
	switch (check._tag) {
		case "Filter": return "<filter>";
		case "FilterGroup": return check.checks.map((check) => formatCheck(check)).join(" & ");
	}
}
/**
* Creates a {@link Formatter} that converts an {@link Issue} into a
* human-readable multi-line string.
*
* **When to use**
*
* Use when you need to format a `SchemaIssue.Issue` as error messages for
* logging, CLI output, or developer-facing diagnostics.
*
* **Details**
*
* - Flattens the issue tree into `{ message, path }` entries using
*   {@link defaultLeafHook} and {@link defaultCheckHook}.
* - Includes reported input in default messages when the node producing the
*   message has an `input` field.
* - Each entry is rendered as `"<message>"` or `"<message>\n  at <path>"`.
* - Multiple entries are joined with newlines.
*
* **Gotchas**
*
* Formatting an issue can disclose input retained with `reportInput: true`.
* Wrapper inputs are not inherited by child messages, and custom messages are
* returned unchanged.
*
* **Example** (Formatting an issue as a string)
*
* ```ts import.meta.vitest
* import { SchemaIssue } from "effect"
*
* const formatter = SchemaIssue.makeFormatterDefault()
* formatter(new SchemaIssue.MissingKey(undefined)) // => "Missing key"
* ```
*
* @see {@link makeFormatterStandardSchemaV1} — produces Standard Schema V1 format instead
* @see {@link Formatter}
*
* @stability stable
* @category formatting
* @since 4.0.0
*/
function makeFormatterDefault() {
	return (issue) => formatIssue$1(issue, "");
}
/** @internal */
const defaultFormatter = /*#__PURE__*/ makeFormatterDefault();
function formatIssue$1(issue, path, messageOverride) {
	let message;
	switch (issue._tag) {
		case "Filter": return formatIssue$1(issue.issue, path, messageOverride ?? getFilterMessage(issue, defaultCheckHook));
		case "Encoding": return formatIssue$1(issue.issue, path, messageOverride);
		case "Pointer": return formatIssue$1(issue.issue, path + formatPath(issue.path), messageOverride);
		case "Composite":
		case "AnyOf":
			if (issue._tag === "Composite" || issue.issues.length > 0) return issue.issues.map((issue) => formatIssue$1(issue, path, messageOverride)).join("\n");
			message = messageOverride ?? findMessage(issue) ?? getExpectedMessage(getExpected(issue.ast), issue);
			break;
		default: message = messageOverride ?? defaultLeafHook(issue);
	}
	return path ? `${message}\n  at ${path}` : message;
}
function findMessage(issue) {
	if (issue._tag === "Pointer" || issue._tag === "Composite") return;
	if (issue._tag === "Encoding") return findMessage(issue.issue);
	const message = (issue._tag === "Filter" ? issue.filter.annotations : "annotations" in issue ? issue.annotations : issue.ast.annotations)?.[issue._tag === "MissingKey" ? "messageMissingKey" : issue._tag === "UnexpectedKey" ? "messageUnexpectedKey" : "message"];
	if (typeof message === "string") return message;
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/cause.js
/** @internal */
function getSchemaIssue(cause) {
	let issue;
	for (const reason of cause.reasons) {
		if (!isFailReason(reason) || !isIssue(reason.error)) return;
		issue ??= reason.error;
	}
	return issue;
}
/** @internal */
function getSchemaIssueOrThrow(cause, message) {
	const issue = getSchemaIssue(cause);
	if (issue === void 0) throw new Error(message, { cause });
	return issue;
}
const typedArrayPrototype = /*#__PURE__*/ Object.getPrototypeOf(Uint8Array.prototype);
(/*#__PURE__*/ Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")).get;
(/*#__PURE__*/ Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")).get;
(/*#__PURE__*/ Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")).get;
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const codes = /*#__PURE__*/ (/* @__PURE__ */ new Uint8Array(123)).fill(255);
for (let i = 0; i < 64; i++) codes[/*#__PURE__*/ alphabet.charCodeAt(i)] = i;
codes[/*#__PURE__*/ "=".charCodeAt(0)] = 0;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaGetter.js
const makeGetter = (fields) => Object.assign(Object.create(Prototype$1), fields);
/**
* Creates a getter that always fails with the given issue.
*
* **When to use**
*
* Use when you need a schema getter that unconditionally rejects input.
* - Building custom validation getters that produce specific error types.
*
* **Details**
*
* - Always fails with the `Issue` returned by `f`.
* - The failure function receives the original `Option<E>` input and the
*   effective `ParseOptions` for error context.
*
* **Example** (Defining an always-failing getter)
*
* ```ts import.meta.vitest
* import { Effect, Option, SchemaGetter, SchemaIssue } from "effect"
*
* const rejectAll = SchemaGetter.fail<string, string>(
*   () => new SchemaIssue.InvalidValue({ message: "not allowed" })
* )
* const issue = await Effect.runPromise(
*   Effect.flip(SchemaGetter.run(rejectAll, Option.some("x"), {}))
* )
* issue._tag // => "InvalidValue"
* ```
*
* @see {@link forbidden} for a convenience helper for `Forbidden` issues
* @see {@link checkEffect} to fail conditionally based on input value
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function fail(f) {
	return transformOptionalEffect((oe, options) => fail$3(f(oe, options)));
}
/**
* Creates a getter that always fails with a `Forbidden` issue.
*
* **When to use**
*
* Use when you need a schema getter to disallow a field or direction
* (encode/decode) entirely.
* - You want a clear "forbidden" error message in schema validation output.
*
* **Details**
*
* - Always fails with `SchemaIssue.Forbidden`.
* - The message function receives the `Option<E>` input for context.
*
* **Example** (Forbidding a decode direction)
*
* ```ts import.meta.vitest
* import { Effect, Option, SchemaGetter } from "effect"
*
* const noEncode = SchemaGetter.forbidden<string, number>(
*   () => "encoding is not supported"
* )
* const issue = await Effect.runPromise(
*   Effect.flip(SchemaGetter.run(noEncode, Option.some(1), {}))
* )
* issue._tag // => "Forbidden"
* ```
*
* @see {@link fail} to fail with a custom issue type
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function forbidden(message) {
	return fail((oe, options) => {
		const annotations = { message: message(oe) };
		return isSome(oe) ? new Forbidden(annotations, oe.value, options) : new Forbidden(annotations);
	});
}
/**
* Getter that always fails with a `Forbidden` issue indicating that encoding is unsupported.
*
* **When to use**
*
* Use as the encode side of a decode-only Schema transformation.
*
* **Details**
*
* Its `Getter<never, unknown>` type is assignable to every encoding getter because it accepts any input and never
* produces an output value.
*
* **Example** (Rejecting encoding)
*
* ```ts import.meta.vitest
* import { Effect, Option, SchemaGetter } from "effect"
*
* const issue = await Effect.runPromise(
*   Effect.flip(SchemaGetter.run(SchemaGetter.forbiddenEncoding, Option.some("value"), {}))
* )
* issue._tag // => "Forbidden"
* ```
*
* @see {@link forbidden} for a forbidden getter with a custom message
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const forbiddenEncoding = /*#__PURE__*/ forbidden(() => "Encoding is not supported");
const passthrough_$1 = /*#__PURE__*/ makeGetter({ _tag: "Passthrough" });
function passthrough$1() {
	return passthrough_$1;
}
/**
* Creates a getter that applies a pure function to present values.
*
* **When to use**
*
* Use when you need a schema getter for a pure, infallible transformation
* between types.
* - Building encode/decode pairs for `Schema.decodeTo`.
*
* **Details**
*
* - This is the most commonly used constructor.
* - Transforms `Some(e)` to `Some(f(e))` and leaves `None` unchanged.
* - Skips `None` inputs — only called when a value is present.
* - Never fails.
*
* **Example** (Transforming strings to numbers)
*
* ```ts import.meta.vitest
* import { Schema, SchemaGetter } from "effect"
*
* const NumberFromString = Schema.String.pipe(
*   Schema.decodeTo(Schema.Number, {
*     decode: SchemaGetter.transform((s) => Number(s)),
*     encode: SchemaGetter.transform((n) => String(n))
*   })
* )
* Schema.decodeSync(NumberFromString)("42") // => 42
* ```
*
* @see {@link transformEffect} when the transformation returns an `Effect`
* @see {@link transformOptional} when you need to handle `None` inputs
* @see {@link passthrough} when no transformation is needed
*
* @stability stable
* @category transforming
* @since 4.0.0
*/
function transform$1(f) {
	return makeGetter({
		_tag: "Transform",
		transform: f
	});
}
/**
* Creates a getter that applies an effectful transformation to present values.
*
* **When to use**
*
* Use when you need a schema getter for a transformation that may fail, require
* Effect services, or run asynchronously.
*
* **Details**
*
* - Skips `None` inputs — only called when a value is present.
* - On success, wraps the result in `Some`.
* - On failure, propagates the `Issue`.
*
* **Example** (Parsing with failure)
*
* ```ts import.meta.vitest
* import { Effect, Option, SchemaGetter, SchemaIssue } from "effect"
*
* const safeParseInt = SchemaGetter.transformEffect<number, string>(
*   (s, options) => {
*     const n = parseInt(s, 10)
*     return isNaN(n)
*       ? Effect.fail(new SchemaIssue.InvalidValue({ message: "not an integer" }, s, options))
*       : Effect.succeed(n)
*   }
* )
* await Effect.runPromise(SchemaGetter.run(safeParseInt, Option.some("42"), {})) // => Option.some(42)
* ```
*
* @see {@link transform} when transformation cannot fail
* @see {@link transformOptionalEffect} when you need full `Option` control over the output
*
* @stability stable
* @category transforming
* @since 4.0.0
*/
function transformEffect$1(f) {
	return makeGetter({
		_tag: "TransformEffect",
		transform: f
	});
}
/**
* Creates a getter that effectfully transforms the full `Option`.
*
* @stability stable
* @category transforming
* @since 4.0.0
*/
function transformOptionalEffect(f) {
	return makeGetter({
		_tag: "TransformOptionalEffect",
		transform: f
	});
}
/**
* Coerces any value to a `string` using the global `String()` constructor.
*
* **When to use**
*
* Use when you need a schema getter to coerce a present encoded value to a
* string with `String()`.
*
* **Details**
*
* The getter is pure, never fails, and delegates to `globalThis.String`.
*
* **Example** (Coercing to a string)
*
* ```ts import.meta.vitest
* import { Effect, Option, SchemaGetter } from "effect"
*
* const toString = SchemaGetter.String<number>()
* Effect.runSync(SchemaGetter.run(toString, Option.some(42), {})) // => Option.some("42")
* ```
*
* @see {@link transform} for custom string conversions
*
* @stability stable
* @category converting
* @since 4.0.0
*/
function String$4() {
	return transform$1(globalThis.String);
}
/**
* Coerces any value to a `number` using the global `Number()` constructor.
*
* **When to use**
*
* Use when you need a schema getter to coerce a present encoded value to a
* number with `Number()`.
*
* **Details**
*
* The getter is pure, never fails, and delegates to `globalThis.Number`. It may
* produce `NaN` for non-numeric inputs.
*
* **Example** (Coercing to a number)
*
* ```ts import.meta.vitest
* import { Effect, Option, SchemaGetter } from "effect"
*
* const toNumber = SchemaGetter.Number<string>()
* Effect.runSync(SchemaGetter.run(toNumber, Option.some("42"), {})) // => Option.some(42)
* ```
*
* @see {@link transformEffect} for effectful or validated number parsing
*
* @stability stable
* @category converting
* @since 4.0.0
*/
function Number$3() {
	return transform$1(globalThis.Number);
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/BigDecimal.js
/**
* Decimal numbers and arithmetic for cases where JavaScript `number` rounding
* is not precise enough. A `BigDecimal` stores digits as a `bigint` plus a
* decimal scale, which lets the module parse, compare, add, subtract, multiply,
* divide, round, and format decimal values such as money, quantities, and
* measurements.
*
* Parsed scales are limited to ±10,000, and operations that align scales throw
* a `RangeError` when the scales differ by more than 20,000.
*
* @stability stable
* @since 2.0.0
*/
const TypeId$14 = "~effect/BigDecimal";
const BigDecimalProto = {
	[TypeId$14]: TypeId$14,
	[symbol$1]() {
		const normalized = normalize(this);
		return combine(string$1(String(normalized.value)), number$1(normalized.scale));
	},
	[symbol](that) {
		return isBigDecimal(that) && compare(this, that) === 0;
	},
	toString() {
		return `BigDecimal(${format$1(this)})`;
	},
	toJSON() {
		return {
			_id: "BigDecimal",
			value: String(this.value),
			scale: this.scale
		};
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Checks whether a given value is a `BigDecimal`.
*
* **When to use**
*
* Use to validate unknown input and narrow it to `BigDecimal`.
*
* **Example** (Checking BigDecimal values)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* const decimal = BigDecimal.fromNumber(123.45)
* BigDecimal.isBigDecimal(decimal) // => false
* BigDecimal.isBigDecimal(BigDecimal.fromStringUnsafe("123.45")) // => true
* BigDecimal.isBigDecimal(123.45) // => false
* BigDecimal.isBigDecimal("123.45") // => false
* ```
*
* @stability stable
* @category guards
* @since 2.0.0
*/
const isBigDecimal = (u) => hasProperty(u, TypeId$14);
/**
* Creates a `BigDecimal` from a `bigint` value and a safe integer scale.
*
* **When to use**
*
* Use to construct a decimal directly from its unscaled integer value and
* decimal scale.
*
* **Gotchas**
*
* Throws a `RangeError` if `scale` is not a safe integer.
*
* **Example** (Creating decimals from bigint and scale)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* // Create 123.45 (12345 with scale 2)
* const decimal = BigDecimal.make(12345n, 2)
* decimal // => BigDecimal.fromStringUnsafe("123.45")
*
* // Create 42 (42 with scale 0)
* const integer = BigDecimal.make(42n, 0)
* integer // => BigDecimal.fromBigInt(42n)
* ```
*
* @see {@link fromBigInt} for constructing an integer decimal from a `bigint`
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$16 = (value, scale) => {
	if (!Number.isSafeInteger(scale)) throw new RangeError(`Scale must be a safe integer, got ${scale}`);
	const o = Object.create(BigDecimalProto);
	o.value = value;
	o.scale = scale;
	return o;
};
const setNormalized = (self, normalized) => Object.defineProperty(self, "normalized", {
	value: normalized,
	writable: true,
	configurable: true
}).normalized;
const makeNormalized = (value, scale) => {
	const o = make$16(value, scale);
	return setNormalized(o, o);
};
const bigint0 = /*#__PURE__*/ BigInt(0);
const bigint1 = /*#__PURE__*/ BigInt(1);
const bigint10 = /*#__PURE__*/ BigInt(10);
const zero = /*#__PURE__*/ makeNormalized(bigint0, 0);
/**
* Normalizes a given `BigDecimal` by removing trailing zeros.
*
* **When to use**
*
* Use to canonicalize decimals that have equivalent values but different
* internal scales.
*
* **Example** (Normalizing trailing zeros)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* const decimal = BigDecimal.normalize(BigDecimal.fromStringUnsafe("123.00000"))
* const decimalStorage = [decimal.value, decimal.scale] // => [123n, 0]
*
* const largeDecimal = BigDecimal.normalize(BigDecimal.fromStringUnsafe("12300000"))
* const largeDecimalStorage = [largeDecimal.value, largeDecimal.scale] // => [123n, -5]
* ```
*
* @see {@link format} for rendering normalized decimals as strings
*
* @stability stable
* @category scaling
* @since 2.0.0
*/
const normalize = (self) => {
	if (self.normalized !== void 0) return self.normalized;
	if (self.value === bigint0) return setNormalized(self, zero);
	const digits = `${self.value}`;
	const zeros = trailingZeros(digits);
	return setNormalized(self, makeNormalized(BigInt(digits.slice(0, digits.length - zeros)), self.scale - zeros));
};
const trailingZeros = (digits) => {
	let end = digits.length;
	while (digits[end - 1] === "0") end--;
	return digits.length - end;
};
const MAX_COMPARISON_SCALE_ALIGNMENT = 100;
const comparisonPowersOfTen = [bigint1];
const compareBigInt = (self, that) => self === that ? 0 : self < that ? -1 : 1;
const compareMagnitude = (self, that) => {
	const selfDigits = `${self.value < bigint0 ? -self.value : self.value}`;
	const thatDigits = `${that.value < bigint0 ? -that.value : that.value}`;
	const exponentDifference = BigInt(selfDigits.length - thatDigits.length) - BigInt(self.scale) + BigInt(that.scale);
	if (exponentDifference !== bigint0) return exponentDifference < bigint0 ? -1 : 1;
	const length = Math.max(selfDigits.length, thatDigits.length);
	return String$6(selfDigits.padEnd(length, "0"), thatDigits.padEnd(length, "0"));
};
const compare = (self, that) => {
	if (self.scale === that.scale) return compareBigInt(self.value, that.value);
	const selfSign = sign(self);
	const thatSign = sign(that);
	if (selfSign !== thatSign) return selfSign < thatSign ? -1 : 1;
	if (selfSign === 0) return 0;
	const scaleDifference = self.scale - that.scale;
	const absoluteScaleDifference = Math.abs(scaleDifference);
	if (absoluteScaleDifference > MAX_COMPARISON_SCALE_ALIGNMENT) return selfSign === -1 ? compareMagnitude(that, self) : compareMagnitude(self, that);
	const powerOfTen = comparisonPowersOfTen[absoluteScaleDifference] ??= bigint10 ** BigInt(absoluteScaleDifference);
	return scaleDifference > 0 ? compareBigInt(self.value, that.value * powerOfTen) : compareBigInt(self.value * powerOfTen, that.value);
};
/**
* Determines the sign of a given `BigDecimal`.
*
* **When to use**
*
* Use to classify a `BigDecimal` as negative, zero, or positive.
*
* **Example** (Reading decimal signs)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* BigDecimal.sign(BigDecimal.fromStringUnsafe("-5")) // => -1
* BigDecimal.sign(BigDecimal.fromStringUnsafe("0")) // => 0
* BigDecimal.sign(BigDecimal.fromStringUnsafe("5")) // => 1
* ```
*
* @stability stable
* @category math
* @since 2.0.0
*/
const sign = (n) => n.value === bigint0 ? 0 : n.value < bigint0 ? -1 : 1;
/**
* Formats a `BigDecimal` as a string.
*
* **When to use**
*
* Use to render a `BigDecimal` as plain decimal text when possible.
*
* **Details**
*
* The value is normalized before formatting. Scientific notation is used when
* the absolute value of the normalized scale is at least `16`; otherwise plain
* decimal notation is used.
*
* **Example** (Formatting decimals)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* BigDecimal.format(BigDecimal.fromStringUnsafe("-5")) // => "-5"
* BigDecimal.format(BigDecimal.fromStringUnsafe("123.456")) // => "123.456"
* BigDecimal.format(BigDecimal.fromStringUnsafe("-0.00000123")) // => "-0.00000123"
* ```
*
* @see {@link toExponential} for always rendering scientific notation
*
* @stability stable
* @category converting
* @since 2.0.0
*/
const format$1 = (n) => {
	const normalized = normalize(n);
	if (Math.abs(normalized.scale) >= 16) return toExponential(normalized);
	const negative = normalized.value < bigint0;
	const absolute = `${negative ? -normalized.value : normalized.value}`;
	const digits = normalized.scale > 0 ? absolute.padStart(normalized.scale + 1, "0") : absolute.padEnd(absolute.length - normalized.scale, "0");
	const point = digits.length - normalized.scale;
	const complete = normalized.scale > 0 ? `${digits.slice(0, point)}.${digits.slice(point)}` : digits;
	return negative ? `-${complete}` : complete;
};
/**
* Formats a given `BigDecimal` as a `string` in scientific notation.
*
* **When to use**
*
* Use to render a `BigDecimal` in scientific notation.
*
* **Example** (Formatting decimals exponentially)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* BigDecimal.toExponential(BigDecimal.make(123456n, -5)) // => "1.23456e+10"
* ```
*
* @see {@link format} for plain decimal formatting when possible
*
* @stability stable
* @category converting
* @since 3.11.0
*/
const toExponential = (n) => {
	if (isZero(n)) return "0e+0";
	const normalized = normalize(n);
	const digits = `${normalized.value}`;
	const point = normalized.value < bigint0 ? 2 : 1;
	const head = digits.slice(0, point);
	const tail = digits.slice(point);
	const exp = tail.length - normalized.scale;
	return `${head}${tail === "" ? "" : `.${tail}`}e${exp >= 0 ? "+" : ""}${exp}`;
};
/**
* Checks whether a given `BigDecimal` is `0`.
*
* **When to use**
*
* Use to test whether a `BigDecimal` is exactly zero.
*
* **Example** (Checking zero decimals)
*
* ```ts import.meta.vitest
* import { BigDecimal } from "effect"
*
* BigDecimal.isZero(BigDecimal.fromStringUnsafe("0")) // => true
* BigDecimal.isZero(BigDecimal.fromStringUnsafe("1")) // => false
* ```
*
* @stability stable
* @category predicates
* @since 2.0.0
*/
const isZero = (n) => n.value === bigint0;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaTransformation.js
/**
* Constructs schema middleware from its decode and encode functions.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Middleware = class extends Class$1 {
	_tag = "Middleware";
	decode;
	encode;
	constructor(decode, encode) {
		super();
		this.decode = decode;
		this.encode = encode;
	}
	flip() {
		return new Middleware(this.encode, this.decode);
	}
};
const TypeId$13 = "~effect/SchemaTransformation/Transformation";
/**
* Constructs a bidirectional schema transformation from its decode and encode getters.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Transformation = class extends Class$1 {
	[TypeId$13] = TypeId$13;
	_tag = "Transformation";
	decode;
	encode;
	constructor(decode, encode) {
		super();
		this.decode = decode;
		this.encode = encode;
	}
	flip() {
		return new Transformation(this.encode, this.decode);
	}
};
/**
* Returns `true` if `u` is a `Transformation` instance.
*
* **When to use**
*
* Use to check whether a value is already a schema transformation before
* wrapping it.
*
* **Details**
*
* - Pure predicate, no side effects.
* - Acts as a TypeScript type guard.
*
* **Example** (Checking a value)
*
* ```ts import.meta.vitest
* import { SchemaTransformation } from "effect"
*
* SchemaTransformation.isTransformation(SchemaTransformation.trim()) // => true
* SchemaTransformation.isTransformation({ decode: null, encode: null }) // => false
* ```
*
* @see {@link Transformation}
* @see {@link makeTransformation}
*
* @stability stable
* @category guards
* @since 4.0.0
*/
function isTransformation(u) {
	return hasProperty(u, TypeId$13) && u[TypeId$13] === TypeId$13;
}
/**
* Constructs a `Transformation` from an object with `decode` and `encode`
* `Getter`s. If the input is already a `Transformation`, returns it as-is.
*
* **When to use**
*
* Use when you already have schema getter instances and want to pair them into
* a schema transformation.
* - You want idempotent wrapping (won't double-wrap).
*
* **Details**
*
* - Returns the input unchanged if it is already a `Transformation`.
*
* **Example** (Wrapping existing getters)
*
* ```ts import.meta.vitest
* import { SchemaGetter, SchemaTransformation } from "effect"
*
* const t = SchemaTransformation.makeTransformation({
*   decode: SchemaGetter.transform<number, string>((s) => Number(s)),
*   encode: SchemaGetter.transform<string, number>((n) => String(n))
* })
* t._tag // => "Transformation"
* ```
*
* @see {@link transform} — simpler constructor from pure functions
* @see {@link transformEffect} — constructor from effectful functions
* @see {@link Transformation}
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
const makeTransformation = (options) => {
	if (isTransformation(options)) return options;
	return new Transformation(options.decode, options.encode);
};
/**
* Creates a `Transformation` from effectful decode and encode functions.
*
* **When to use**
*
* Use when you need a schema transformation that may fail or require Effect
* services.
*
* **Details**
*
* - Each function receives the input value and `ParseOptions`.
* - Must return an `Effect` that succeeds with the output or fails with `Issue`.
* - Skips `None` inputs (missing keys) — functions are only called on present values.
*
* **Example** (Parsing a date string that can fail)
*
* ```ts import.meta.vitest
* import { Effect, Option, Schema, SchemaIssue, SchemaTransformation } from "effect"
*
* const DateFromString = Schema.String.pipe(
*   Schema.decodeTo(
*     Schema.Date,
*     SchemaTransformation.transformEffect({
*       decode: (s, options) => {
*         const d = new Date(s)
*         return isNaN(d.getTime())
*           ? Effect.fail(new SchemaIssue.InvalidValue({ message: "Invalid date" }, s, options))
*           : Effect.succeed(d)
*       },
*       encode: (d) => Effect.succeed(d.toISOString())
*     })
*   )
* )
* Schema.decodeSync(DateFromString)("2024-01-01").toISOString() // => "2024-01-01T00:00:00.000Z"
* ```
*
* @see {@link transform} — for infallible, pure transformations
* @see {@link transformOptional} — for transformations that handle missing keys
* @see {@link makeTransformation} — for transformations from existing Getters
*
* @stability stable
* @category transforming
* @since 3.10.0
*/
function transformEffect(options) {
	return new Transformation(transformEffect$1(options.decode), transformEffect$1(options.encode));
}
/**
* Creates a `Transformation` from pure (sync, infallible) decode and encode
* functions.
*
* **When to use**
*
* Use when you need an infallible schema transformation that does not require
* Effect services.
*
* **Details**
*
* - Each function receives the input and returns the output directly.
* - Skips `None` inputs (missing keys) — functions are only called on present values.
* - Does not allocate Effects internally; uses optimized sync path.
*
* **Example** (Converting between cents and dollars)
*
* ```ts import.meta.vitest
* import { Schema, SchemaTransformation } from "effect"
*
* const CentsFromDollars = Schema.Number.pipe(
*   Schema.decodeTo(
*     Schema.Number,
*     SchemaTransformation.transform({
*       decode: (dollars) => dollars * 100,
*       encode: (cents) => cents / 100
*     })
*   )
* )
* Schema.decodeSync(CentsFromDollars)(2.5) // => 250
* ```
*
* @see {@link transformEffect} — for fallible or effectful transformations
* @see {@link transformOptional} — for transformations that handle missing keys
* @see {@link passthrough} — when no conversion is needed
*
* @stability stable
* @category transforming
* @since 3.10.0
*/
function transform(options) {
	return new Transformation(transform$1(options.decode), transform$1(options.encode));
}
const passthrough_ = /*#__PURE__*/ new Transformation(/*#__PURE__*/ passthrough$1(), /*#__PURE__*/ passthrough$1());
function passthrough() {
	return passthrough_;
}
/**
* Decodes a `string` into a `number` and encodes a `number` back to a
* `string`.
*
* **When to use**
*
* Use when you need a schema transformation to parse numeric strings from APIs,
* form data, or URL parameters.
*
* **Details**
*
* Decoding coerces the string to a number like `Number(s)`. Encoding coerces
* the number to a string like `String(n)`, except that negative zero is
* preserved as `"-0"`. This does not validate that the result is finite;
* combine with `Schema.Finite` or `Schema.Int` for stricter checks.
*
* **Example** (Converting a string to a number)
*
* ```ts import.meta.vitest
* import { Schema, SchemaTransformation } from "effect"
*
* const schema = Schema.String.pipe(
*   Schema.decodeTo(Schema.Number, SchemaTransformation.numberFromString)
* )
* Schema.decodeSync(schema)("42") // => 42
* ```
*
* @see {@link bigintFromString}
* @see {@link transform}
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const numberFromString = /*#__PURE__*/ new Transformation(/*#__PURE__*/ Number$3(), /*#__PURE__*/ transform$1((n) => Object.is(n, -0) ? "-0" : globalThis.String(n)));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaAST.js
/**
* Represents Effect schemas as runtime trees.
*
* Every `Schema` has an AST made from nodes for declarations, primitives,
* literals, arrays, objects, unions, suspended schemas, checks, annotations,
* encoding links, and parsing context. Most users work with the higher-level
* `Schema` module. Use `SchemaAST` when you need to inspect schema nodes, build
* ASTs programmatically, change encoded or decoded views, collect issues, or
* run low-level schema checks.
*
* @stability stable
* @since 4.0.0
*/
function makeGuard(tag) {
	return (ast) => ast._tag === tag;
}
/**
* Narrows an {@link AST} to {@link Declaration}.
*
* **When to use**
*
* Use to recognize declaration AST nodes before running declaration-specific
* handling.
*
* @see {@link Declaration} for the AST node type narrowed by this guard
*
* @stability stable
* @category guards
* @since 3.10.0
*/
const isDeclaration = /*#__PURE__*/ makeGuard("Declaration");
/**
* Narrows an {@link AST} to {@link Never}.
*
* **When to use**
*
* Use to detect the AST node for a schema that can never match before handling
* other schema variants.
*
* @see {@link Never} for the AST node type narrowed by this guard
* @see {@link never} for the singleton `Never` AST instance
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isNever = /*#__PURE__*/ makeGuard("Never");
/**
* Narrows an {@link AST} to {@link Literal}.
*
* **When to use**
*
* Use to recognize exact string, number, boolean, or bigint literal AST nodes.
*
* @see {@link Literal} for the AST node type narrowed by this guard
* @see {@link LiteralValue} for the values stored by literal nodes
*
* @stability stable
* @category guards
* @since 3.10.0
*/
const isLiteral = /*#__PURE__*/ makeGuard("Literal");
/**
* Narrows an {@link AST} to {@link UniqueSymbol}.
*
* @stability stable
* @category guards
* @since 3.10.0
*/
const isUniqueSymbol = /*#__PURE__*/ makeGuard("UniqueSymbol");
/**
* Narrows an {@link AST} to {@link Arrays}.
*
* **When to use**
*
* Use to recognize array-like AST nodes before reading their element, rest, or
* mutability metadata.
*
* @see {@link Arrays} for the AST node type narrowed by this guard
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isArrays = /*#__PURE__*/ makeGuard("Arrays");
/**
* Narrows an {@link AST} to {@link Objects}.
*
* @stability stable
* @category guards
* @since 4.0.0
*/
const isObjects = /*#__PURE__*/ makeGuard("Objects");
/**
* Narrows an {@link AST} to {@link Suspend}.
*
* @stability stable
* @category guards
* @since 3.10.0
*/
const isSuspend = /*#__PURE__*/ makeGuard("Suspend");
/**
* Constructs a {@link Link}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Link = class {
	to;
	transformation;
	constructor(to, transformation) {
		this.to = to;
		this.transformation = transformation;
	}
};
/** @internal */
const defaultParseOptions = {};
/**
* Constructs a {@link Context}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Context = class {
	isOptional;
	isMutable;
	/** Used for constructor default values (e.g. `withConstructorDefault` API) */
	constructorDefault;
	annotations;
	constructor(isOptional, isMutable, constructorDefault = void 0, annotations = void 0) {
		this.isOptional = isOptional;
		this.isMutable = isMutable;
		this.constructorDefault = constructorDefault;
		this.annotations = annotations;
	}
};
const TypeId$12 = "~effect/Schema";
var ASTNodeImpl = class {
	[TypeId$12] = TypeId$12;
	annotations;
	checks;
	encoding;
	context;
	constructor(annotations = void 0, checks = void 0, encoding = void 0, context = void 0) {
		this.annotations = annotations;
		this.checks = checks;
		this.encoding = encoding;
		this.context = context;
	}
	toString() {
		return `<${this._tag}>`;
	}
};
function flipChecks(ast) {
	return ast.checks === ast.encodingChecks ? ast : copy$1(ast, {
		checks: ast.encodingChecks,
		encodingChecks: ast.checks,
		encoding: void 0
	});
}
/**
* Constructs a {@link Declaration}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Declaration = class extends ASTNodeImpl {
	_tag = "Declaration";
	typeParameters;
	run;
	encodingChecks;
	/**
	* Parser factory {@link flip} swaps in, so a declaration can behave
	* differently when encoding. `undefined` reuses `run`.
	*/
	encodingRun;
	constructor(typeParameters, run, annotations, checks, encoding, context, encodingChecks, encodingRun) {
		super(annotations, checks, encoding, context);
		this.typeParameters = typeParameters;
		this.run = run;
		this.encodingChecks = encodingChecks;
		this.encodingRun = encodingRun;
	}
	/** @internal */
	getParser() {
		let run;
		return (input, options) => {
			if (input === missing) return missingExit;
			run ??= this.run(this.typeParameters);
			try {
				return run(input, this, options);
			} catch (error) {
				return die$2(error);
			}
		};
	}
	/** @internal */
	recur(recur) {
		const typeParameters = mapOrSame(this.typeParameters, recur);
		return typeParameters === this.typeParameters ? this : copy$1(this, {
			typeParameters,
			encoding: void 0
		});
	}
	/** @internal */
	flip(recur) {
		const out = flipChecks(this.recur(recur));
		return this.run === this.encodingRun ? out : copy$1(out, {
			run: this.encodingRun ?? this.run,
			encodingRun: this.run,
			encoding: void 0
		});
	}
	/** @internal */
	getExpected() {
		const expected = this.annotations?.expected;
		if (typeof expected === "string") return expected;
		return "<Declaration>";
	}
};
/**
* Constructs a {@link Unknown}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Unknown$1 = class extends ASTNodeImpl {
	_tag = "Unknown";
	/** @internal */
	getParser() {
		return fromRefinement(this, isUnknown);
	}
	/** @internal */
	getExpected() {
		return "unknown";
	}
};
/**
* Provides the singleton {@link Unknown} AST instance.
*
* **When to use**
*
* Use when you need the reusable AST singleton for a schema node that accepts
* every value while keeping parsed values opaque.
*
* @see {@link any} for the singleton that accepts every value as `any`
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const unknown = /*#__PURE__*/ new Unknown$1();
/**
* Constructs a {@link Literal}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Literal$1 = class extends ASTNodeImpl {
	_tag = "Literal";
	constructor(literal, annotations, checks, encoding, context) {
		super(annotations, checks, encoding, context);
		if (typeof literal === "number" && !globalThis.Number.isFinite(literal)) throw new Error(`A numeric literal must be finite, got ${format$2(literal)}`);
		this.literal = literal;
	}
	/** @internal */
	getParser() {
		const literal = this.literal;
		return fromRefinement(this, (input) => input === literal);
	}
	/** @internal */
	matchPart(s, _options) {
		return s === globalThis.String(this.literal) ? this.literal : void 0;
	}
	/** @internal */
	toCodecJson() {
		return typeof this.literal === "bigint" ? literalToString(this) : this;
	}
	/** @internal */
	toCodecStringTree() {
		return typeof this.literal === "string" ? this : literalToString(this);
	}
	/** @internal */
	getExpected() {
		return typeof this.literal === "string" ? JSON.stringify(this.literal) : globalThis.String(this.literal);
	}
};
function literalToString(ast) {
	const literalAsString = globalThis.String(ast.literal);
	return replaceEncoding(ast, [new Link(new Literal$1(literalAsString), new Transformation(transform$1(() => ast.literal), transform$1(() => literalAsString)))]);
}
/**
* Constructs a {@link String}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const String$3 = class extends ASTNodeImpl {
	_tag = "String";
	/** @internal */
	getParser() {
		return fromRefinement(this, isString$1);
	}
	/** @internal */
	matchPart(s, options) {
		const checks = this.checks;
		return checks && !options.disableChecks && collectIssues(checks, s, void 0, this, options) ? void 0 : s;
	}
	/** @internal */
	getExpected() {
		return "string";
	}
};
/**
* Provides the singleton {@link String} AST instance.
*
* **When to use**
*
* Use as the shared `SchemaAST` node for unconstrained JavaScript strings.
*
* @see {@link String} for the AST node class
* @see {@link isString} for narrowing an AST to a string node
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const string = /*#__PURE__*/ new String$3();
/**
* Constructs a {@link Number}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Number$2 = class extends ASTNodeImpl {
	_tag = "Number";
	/** @internal */
	getParser() {
		return fromRefinement(this, isNumber);
	}
	/** @internal */
	matchKey(s, options) {
		return this._match(isStringNumberRegExp, s, options);
	}
	/** @internal */
	matchPart(s, options) {
		return this._match(isStringFiniteRegExp, s, options);
	}
	/** @internal */
	getPrefixEnd(input, pos) {
		templateNumberPrefix.lastIndex = pos;
		return templateNumberPrefix.test(input) ? templateNumberPrefix.lastIndex : pos - 1;
	}
	_match(regexp, s, options) {
		if (!regexp.test(s)) return void 0;
		const value = globalThis.Number(s);
		if (options.disableChecks || !this.checks) return value;
		return collectIssues(this.checks, value, void 0, this, options) ? void 0 : value;
	}
	/** @internal */
	toCodecJson() {
		if (this.checks && (hasCheck(this.checks, "effect/schema/isFinite") || hasCheck(this.checks, "effect/schema/isInt"))) return this;
		return replaceEncoding(this, [numberToJson]);
	}
	/** @internal */
	toCodecStringTree() {
		if (this.toCodecJson() === this) return replaceEncoding(this, [finiteToString]);
		return replaceEncoding(this, [numberToString]);
	}
	/** @internal */
	getExpected() {
		return "number";
	}
};
function hasCheck(checks, id) {
	return checks.some((check) => check.annotations?.representation?.id === id || check._tag === "FilterGroup" && hasCheck(check.checks, id));
}
/**
* Provides the singleton {@link Number} AST instance.
*
* **When to use**
*
* Use when you need the canonical `SchemaAST` node for schemas that accept any
* JavaScript number value.
*
* @see {@link Number} for the AST node class and serialization behavior
* @see {@link Literal} for exact finite numeric literal AST nodes
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const number = /*#__PURE__*/ new Number$2();
/**
* Constructs a {@link Arrays}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Arrays = class extends ASTNodeImpl {
	_tag = "Arrays";
	isMutable;
	elements;
	rest;
	encodingChecks;
	constructor(isMutable, elements, rest, annotations, checks, encoding, context, encodingChecks) {
		super(annotations, checks, encoding, context);
		this.isMutable = isMutable;
		this.elements = elements;
		this.rest = rest;
		this.encodingChecks = encodingChecks;
		let hasOptional = false;
		for (let i = 0; i < elements.length; i++) if (isOptional(elements[i])) hasOptional = true;
		else if (hasOptional) throw new Error("A required element cannot follow an optional element. ts(1257)");
		if (hasOptional && rest.length > 1) throw new Error("A required element cannot follow an optional element. ts(1257)");
		for (let i = 1; i < rest.length; i++) if (isOptional(rest[i])) throw new Error("An optional element cannot follow a rest element. ts(1266)");
	}
	/** @internal */
	getParser(compile, compileField = compile) {
		const ast = this;
		let elements;
		let rest;
		let itemRefinement;
		const elementLen = ast.elements.length;
		const tailLen = Math.max(0, ast.rest.length - 1);
		function getParser(tailThreshold, index) {
			if (index < elementLen) return elements[index];
			else if (index >= tailThreshold) return rest[index - tailThreshold + 1];
			return rest[0];
		}
		const finish = (state) => {
			const { input, len, options } = state;
			if (ast.rest.length === 0 && len > elementLen) for (let i = elementLen; i < len; i++) {
				const unexpected = new UnexpectedKey(ast, input[i], options);
				const failure = addIssue(state, ast, new Pointer([i], unexpected));
				if (failure) return failure;
			}
			if (state.issues) return fail$3(new Composite(ast, state.issues, input, options));
			return succeed(state.output);
		};
		const parse = (input, options) => {
			const len = input.length;
			const concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency);
			const output = [];
			const refinement = concurrency === 1 ? itemRefinement : void 0;
			let start = 0;
			let item;
			if (refinement !== void 0) {
				while (start < len && refinement(item = input[start])) output[start++] = item;
				if (start === len) return succeed(output);
			}
			const state = {
				ast,
				getParser,
				input,
				len,
				tailThreshold: Math.max(elementLen, len - tailLen),
				output,
				issues: void 0,
				options
			};
			if (refinement !== void 0) {
				const exit = rest[0].parser(item, options);
				const terminal = stepArray(state, item, exit, start++);
				if (terminal) return terminal;
			}
			const end = ast.rest.length === 0 ? elementLen : Math.max(len, elementLen + tailLen);
			const eff = concurrency === 1 ? parseArray(state, input, start, end) : parseArrayConcurrent(state, input, {
				concurrency,
				end
			});
			if (!eff) return finish(state);
			if (effectIsExit(eff)) return flatMapEager(eff, () => finish(state));
			let first = true;
			return suspend$2(() => {
				if (!first) return parse(input, options);
				first = false;
				return flatMap$1(eff, () => finish(state));
			});
		};
		return (input, options) => {
			if (input === missing) return missingExit;
			try {
				if (!Array.isArray(input)) return fail$3(new InvalidType(ast, input, options));
				if (!elements) {
					elements = ast.elements.map((ast) => ({
						ast,
						parser: compileField(ast)
					}));
					rest = ast.rest.map((ast) => ({
						ast,
						parser: compileField(ast)
					}));
					if (elementLen === 0 && rest.length === 1) itemRefinement = refinements.get(rest[0].parser);
				}
				return parse(input, options);
			} catch (error) {
				return die$2(error);
			}
		};
	}
	/** @internal */
	recur(recur) {
		const elements = mapOrSame(this.elements, recur);
		const rest = mapOrSame(this.rest, recur);
		return elements === this.elements && rest === this.rest ? this : new Arrays(this.isMutable, elements, rest, this.annotations, this.checks, void 0, this.context, this.encodingChecks);
	}
	/** @internal */
	flip(recur) {
		return flipChecks(this.recur(recur));
	}
	/** @internal */
	getExpected() {
		return "array";
	}
};
/** @internal */
function stepArray(s, item, exit, i) {
	if (exit._tag === "Failure") return wrapPropertyKeyIssue(s, s.ast, i, exit);
	const value = isSameExit(exit) ? item : exit[args];
	if (value !== missing) s.output[i] = value;
	else {
		const p = s.getParser(s.tailThreshold, i);
		if (isOptional(p.ast)) return;
		return addIssue(s, s.ast, new Pointer([i], new MissingKey(p.ast.context?.annotations)));
	}
}
const parseArrayOptions = {
	onItem(s, item, i) {
		const value = i < s.len ? item : missing;
		return s.getParser(s.tailThreshold, i).parser(value, s.options);
	},
	step: stepArray
};
/** @internal */
const parseArray = /*#__PURE__*/ iterateEager()(parseArrayOptions);
const parseArrayConcurrent = /*#__PURE__*/ iterateConcurrent()(parseArrayOptions);
const wrapPropertyKeyIssue = (s, ast, key, exit) => {
	if (exit.cause.reasons.length === 0) return exit;
	const issue = getSchemaIssue(exit.cause);
	if (issue === void 0) return failCause$4(map$4(exit.cause, (issue) => new Composite(ast, [new Pointer([key], issue)], s.input, s.options)));
	return addIssue(s, ast, new Pointer([key], issue));
};
const addIssue = (s, ast, issue) => {
	if (s.options.errors !== "all") return fail$6(new Composite(ast, [issue], s.input, s.options));
	if (s.issues) s.issues.push(issue);
	else s.issues = [issue];
};
/**
* floating point or integer, with optional exponent
*
* The mantissa alternation keeps rejection linear: `\d*\.?\d+` retries
* every split of a long digit run.
* @internal
*/
const FINITE_PATTERN = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:[Ee][+-]?\\d+)?";
/**
* Returns the object keys that match the index signature parameter schema.
* @internal
*/
function getIndexSignatureKeys(input, parameter, options = defaultParseOptions) {
	let stringKeys;
	let symbolKeys;
	function go(parameter) {
		switch (parameter._tag) {
			case "String":
			case "TemplateLiteral": return (stringKeys ??= Object.keys(input)).filter((k) => parameter.matchPart(k, options) !== void 0);
			case "Number": return (stringKeys ??= Object.keys(input)).filter((k) => parameter.matchKey(k, options) !== void 0);
			case "Symbol": return (symbolKeys ??= Object.getOwnPropertySymbols(input)).filter((k) => Object.prototype.propertyIsEnumerable.call(input, k) && parameter.matchKey(k, options) !== void 0);
			case "Union": return [...new Set(parameter.types.flatMap(go))];
			default: return [];
		}
	}
	return go(parameterFromPropertyKey(toEncoded(parameter)));
}
/**
* Constructs a {@link PropertySignature}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const PropertySignature = class {
	name;
	type;
	constructor(name, type) {
		this.name = name;
		this.type = type;
	}
};
function isIndexSignatureParameterSide(ast) {
	switch (ast._tag) {
		case "String":
		case "Number":
		case "Symbol":
		case "TemplateLiteral": return true;
		case "Union": return ast.types.every(isIndexSignatureParameterSide);
		default: return false;
	}
}
function isIndexSignatureParameterEncodedSide(ast) {
	const encoded = getLastEncoding(ast);
	switch (encoded._tag) {
		case "String":
		case "Number":
		case "Symbol":
		case "TemplateLiteral": return true;
		case "Union": return encoded.types.every(isIndexSignatureParameterEncodedSide);
		default: return false;
	}
}
function isIndexSignatureParameter(ast) {
	return isIndexSignatureParameterSide(ast) && isIndexSignatureParameterEncodedSide(ast);
}
/**
* Constructs a {@link IndexSignature}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const IndexSignature = class {
	parameter;
	type;
	constructor(parameter, type) {
		if (!isIndexSignatureParameter(parameter)) throw new Error(`Invalid index signature parameter ${parameter._tag}`);
		this.parameter = parameter;
		this.type = type;
		if (isOptional(type) || type.encoding !== void 0 && isOptional(toEncoded(type))) throw new Error("Cannot use `Schema.optionalKey` or `Schema.optional` with index signatures. Index signatures already allow keys to be absent; use `Schema.UndefinedOr` to allow `undefined` values.");
	}
};
/**
* Constructs a {@link Objects}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Objects = class extends ASTNodeImpl {
	_tag = "Objects";
	propertySignatures;
	indexSignatures;
	encodingChecks;
	constructor(propertySignatures, indexSignatures, annotations, checks, encoding, context, encodingChecks) {
		super(annotations, checks, encoding, context);
		this.propertySignatures = propertySignatures;
		this.indexSignatures = indexSignatures;
		this.encodingChecks = encodingChecks;
	}
	/** @internal */
	getParser(compile, compileField = compile) {
		const ast = this;
		const hasProperties = ast.propertySignatures.length;
		const indexCount = ast.indexSignatures.length;
		if (!hasProperties && !indexCount) return fromRefinement(ast, isNotNullish);
		let properties;
		let indexes;
		const compileMembers = () => {
			if (!properties) {
				properties = ast.propertySignatures.map((ps) => ({
					parser: compileField(ps.type),
					name: ps.name,
					type: ps.type,
					ownOnly: requiresOwnProperty(ps.name)
				}));
				indexes = indexCount ? ast.indexSignatures.map((is) => ({
					is,
					parserKey: compile(parameterFromPropertyKey(is.parameter)),
					parserValue: compileField(is.type)
				})) : void 0;
			}
			return properties;
		};
		const makeFallback = () => {
			const expectedKeys = new Set(ast.propertySignatures.map((ps) => typeof ps.name === "number" ? globalThis.String(ps.name) : ps.name));
			const finishIndex = (s, key, k2, inputValue, exitValue) => {
				if (exitValue._tag === "Failure") return wrapPropertyKeyIssue(s, ast, key, exitValue) ?? void_$1;
				const value = isSameExit(exitValue) ? inputValue : exitValue[args];
				if (k2 !== missing && value !== missing) {
					if (hasProperties && (expectedKeys.has(key) || expectedKeys.has(typeof k2 === "number" ? globalThis.String(k2) : k2))) return void_$1;
					assignProperty(s.out, k2, value);
				}
				return void_$1;
			};
			const parseIndex = (s, key, index, exitKey) => {
				if (!exitKey) {
					const eff = index.parserKey(key, s.options);
					if (!effectIsExit(eff)) return flatMap$1(exit(eff), (exit) => parseIndex(s, key, index, exit));
					exitKey = eff;
				}
				if (exitKey._tag === "Failure") return wrapPropertyKeyIssue(s, ast, key, exitKey) ?? void_$1;
				const k2 = isSameExit(exitKey) ? key : exitKey[args];
				const inputValue = s.input[key];
				const result = index.parserValue(inputValue, s.options);
				return effectIsExit(result) ? finishIndex(s, key, k2, inputValue, result) : flatMap$1(exit(result), (exit) => finishIndex(s, key, k2, inputValue, exit));
			};
			const parseStringIndex = (s, key, index) => {
				const inputValue = s.input[key];
				const result = index.parserValue(inputValue, s.options);
				return effectIsExit(result) ? finishIndex(s, key, key, inputValue, result) : flatMap$1(exit(result), (exit) => finishIndex(s, key, key, inputValue, exit));
			};
			const parseIndexes = indexCount ? iterateConcurrent()({
				onItem: (s, [key, index]) => index.is.parameter === string ? parseStringIndex(s, key, index) : parseIndex(s, key, index),
				step: (_s, _item, exit) => exit._tag === "Failure" ? exit : void 0
			}) : void 0;
			return fnUntracedEager(function* (input, options) {
				if (input === missing) return missing;
				if (!(typeof input === "object" && input !== null && !Array.isArray(input))) return yield* fail$3(new InvalidType(ast, input, options));
				compileMembers();
				const record = input;
				const out = {};
				const state = {
					ast,
					input: record,
					out,
					issues: void 0,
					options
				};
				const onExcessPropertyError = options.onExcessProperty === "error";
				const concurrency = options.concurrency === void 0 ? 1 : resolveConcurrency(options.concurrency);
				const indexKeys = indexCount && onExcessPropertyError ? ast.indexSignatures.map((index) => getIndexSignatureKeys(record, index.parameter, options)) : void 0;
				if (onExcessPropertyError) {
					const coveredKeys = indexKeys ? new Set(expectedKeys) : expectedKeys;
					if (indexKeys) for (const keys of indexKeys) for (const key of keys) coveredKeys.add(key);
					const inputKeys = ownEnumerableKeys(record);
					for (let i = 0; i < inputKeys.length; i++) {
						const key = inputKeys[i];
						if (!coveredKeys.has(key)) {
							const unexpected = new UnexpectedKey(ast, record[key], options);
							const failure = addIssue(state, ast, new Pointer([key], unexpected));
							if (failure) return yield* failure;
						}
					}
				}
				if (hasProperties) {
					const eff = concurrency === 1 ? parseProperties(state, properties) : parsePropertiesConcurrent(state, properties, { concurrency });
					if (eff) yield* eff;
				}
				if (indexCount && concurrency === 1) for (let i = 0; i < indexCount; i++) {
					const index = indexes[i];
					const parse = index.is.parameter === string ? parseStringIndex : parseIndex;
					const keys = indexKeys?.[i] ?? (index.is.parameter === string ? Object.keys(record) : getIndexSignatureKeys(record, index.is.parameter, options));
					for (let j = 0; j < keys.length; j++) {
						const eff = parse(state, keys[j], index);
						if (!effectIsExit(eff)) yield* eff;
						else if (eff._tag === "Failure") return yield* eff;
					}
				}
				else if (parseIndexes) {
					const keyPairs = empty$4();
					for (let i = 0; i < indexCount; i++) {
						const index = indexes[i];
						const keys = indexKeys?.[i] ?? (index.is.parameter === string ? Object.keys(record) : getIndexSignatureKeys(record, index.is.parameter, options));
						for (let j = 0; j < keys.length; j++) keyPairs.push([keys[j], index]);
					}
					const eff = parseIndexes(state, keyPairs, { concurrency });
					if (eff) yield* eff;
				}
				if (state.issues) return yield* fail$3(new Composite(ast, state.issues, input, options));
				return out;
			});
		};
		if (indexCount) return makeFallback();
		let fallback;
		const resume = (snapshot, index, pending) => {
			const property = properties[index];
			return flatMap$1(exit(pending), (exit) => {
				const state = {
					...snapshot,
					out: { ...snapshot.out }
				};
				const terminal = stepProperty(state, property, exit);
				if (terminal) return terminal;
				const done = () => succeed(state.out);
				const eff = parseProperties(state, properties.slice(index + 1));
				return eff ? flatMapEager(eff, done) : done();
			});
		};
		return (input, options) => {
			if (input === missing) return missingExit;
			if (options.errors === "all" || options.onExcessProperty !== void 0 || options.concurrency !== void 0 && resolveConcurrency(options.concurrency) !== 1) return (fallback ??= makeFallback())(input, options);
			if (!(typeof input === "object" && input !== null && !Array.isArray(input))) return fail$3(new InvalidType(ast, input, options));
			const props = compileMembers();
			const record = input;
			const out = {};
			const state = {
				ast,
				input: record,
				out,
				issues: void 0,
				options
			};
			try {
				for (let index = 0; index < props.length; index++) {
					const property = props[index];
					const name = property.name;
					const hasKey = property.ownOnly ? Object.hasOwn(record, name) : name in record;
					const value = hasKey ? record[name] : missing;
					const exit = property.parser(value, options);
					if (!effectIsExit(exit)) return resume(state, index, exit);
					if (isSameExit(exit)) {
						if (hasKey) assignProperty(out, name, value);
						continue;
					}
					const terminal = stepProperty(state, property, exit);
					if (terminal) return terminal;
				}
			} catch (error) {
				return die$2(error);
			}
			return succeed(out);
		};
	}
	/** @internal */
	recur(recur, recurParameter = recur) {
		const props = mapOrSame(this.propertySignatures, (ps) => {
			const t = recur(ps.type);
			return t === ps.type ? ps : new PropertySignature(ps.name, t);
		});
		const indexes = mapOrSame(this.indexSignatures, (is) => {
			const p = recurParameter(is.parameter);
			const t = recur(is.type);
			return p === is.parameter && t === is.type ? is : new IndexSignature(p, t);
		});
		return props === this.propertySignatures && indexes === this.indexSignatures ? this : copy$1(this, {
			propertySignatures: props,
			indexSignatures: indexes,
			encoding: void 0
		});
	}
	/** @internal */
	flip(recur) {
		return flipChecks(this.recur(recur));
	}
	/** @internal */
	getExpected() {
		if (this.propertySignatures.length === 0 && this.indexSignatures.length === 0) return "object | array";
		return "object";
	}
};
/** @internal */
function stepProperty(s, p, exit) {
	if (exit._tag === "Failure") return wrapPropertyKeyIssue(s, s.ast, p.name, exit);
	if (isSameExit(exit)) return;
	const value = exit[args];
	if (value !== missing) {
		assignProperty(s.out, p.name, value);
		return;
	}
	delete s.out[p.name];
	if (!isOptional(p.type)) return addIssue(s, s.ast, new Pointer([p.name], new MissingKey(p.type.context?.annotations)));
}
const parsePropertiesOptions = {
	onItem(s, p) {
		if (!(p.ownOnly ? Object.hasOwn(s.input, p.name) : p.name in s.input)) return p.parser(missing, s.options);
		const value = s.input[p.name];
		assignProperty(s.out, p.name, value);
		return p.parser(value, s.options);
	},
	step: stepProperty
};
/** @internal */
const parseProperties = /*#__PURE__*/ iterateEager()(parsePropertiesOptions);
const parsePropertiesConcurrent = /*#__PURE__*/ iterateConcurrent()(parsePropertiesOptions);
function combineChecks(a, b) {
	if (!a) return b;
	if (!b) return a;
	return [...a, ...b];
}
/** @internal */
function struct(fields, checks, annotations) {
	return new Objects(ownEnumerableKeys(fields).map((key) => {
		return new PropertySignature(key, fields[key].ast);
	}), [], annotations, checks);
}
/** @internal */
function getAST(self) {
	return self.ast;
}
/** @internal */
function union(members, options, checks) {
	return new Union$1(members.map(getAST), options, void 0, checks);
}
/** @internal */
const toCandidate = /*#__PURE__*/ memoizeIdempotent((ast) => {
	while (true) {
		if (isSuspend(ast)) return unknown;
		const encoding = ast.encoding;
		if (!encoding) return ast.recur?.(toCandidate, identity) ?? ast;
		if (encoding.some((link) => link.transformation._tag === "Middleware" && link.transformation.decode !== identity)) return unknown;
		ast = encoding[encoding.length - 1].to;
	}
});
function getCandidateTypes(ast) {
	switch (ast._tag) {
		case "Null": return ["null"];
		case "Undefined": return ["undefined"];
		case "String":
		case "TemplateLiteral": return ["string"];
		case "Number": return ["number"];
		case "Boolean": return ["boolean"];
		case "Symbol":
		case "UniqueSymbol": return ["symbol"];
		case "BigInt": return ["bigint"];
		case "Arrays": return ["array"];
		case "ObjectKeyword": return [
			"object",
			"array",
			"function"
		];
		case "Objects": return ast.propertySignatures.length || ast.indexSignatures.length ? ["object"] : [
			"string",
			"number",
			"boolean",
			"symbol",
			"bigint",
			"object",
			"array",
			"function"
		];
		case "Enum": return Array.from(new Set(ast.enums.map(([, v]) => typeof v)));
		case "Literal": return [typeof ast.literal];
		case "Union": return Array.from(new Set(ast.types.flatMap(getCandidateTypes)));
		default: return [
			"null",
			"undefined",
			"string",
			"number",
			"boolean",
			"symbol",
			"bigint",
			"object",
			"array",
			"function"
		];
	}
}
/** @internal */
function collectSentinels(ast) {
	switch (ast._tag) {
		default: return [];
		case "Declaration": {
			const s = ast.annotations?.[SENTINELS_ANNOTATION_KEY];
			return Array.isArray(s) ? s : [];
		}
		case "Objects": return ast.propertySignatures.flatMap((ps) => {
			const type = ps.type;
			if (!isOptional(type)) {
				if (isLiteral(type)) return [{
					key: ps.name,
					literal: type.literal
				}];
				if (isUniqueSymbol(type)) return [{
					key: ps.name,
					literal: type.symbol
				}];
			}
			return [];
		});
		case "Arrays": return ast.elements.flatMap((e, i) => {
			if (!isOptional(e)) {
				if (isLiteral(e)) return [{
					key: i,
					literal: e.literal
				}];
				if (isUniqueSymbol(e)) return [{
					key: i,
					literal: e.symbol
				}];
			}
			return [];
		});
		case "Union": {
			if (ast.types.length === 0) return [];
			const members = ast.types.map((type) => collectSentinels(toCandidate(type)));
			return members[0].filter((s) => members.every((sentinels) => sentinels.some((o) => o.key === s.key && o.literal === s.literal)));
		}
		case "Suspend": return collectSentinels(ast.thunk());
	}
}
const candidateIndexCache = /*#__PURE__*/ new WeakMap();
const emptyCandidates = /*#__PURE__*/ Object.freeze([]);
const getRuntimeType = (input) => input === null ? "null" : Array.isArray(input) ? "array" : typeof input;
const objectPrototypeKeys = /*#__PURE__*/ new Set(Reflect.ownKeys(Object.prototype)).add("__proto__");
/**
* Fields named after `Object.prototype` members must be own properties.
*
* @internal
*/
const requiresOwnProperty = (key) => objectPrototypeKeys.has(typeof key === "number" ? globalThis.String(key) : key);
const hasPropertySignature = (input, key) => Object.hasOwn(input, key) || key in input && !requiresOwnProperty(key);
/** @internal */
function getCandidateIndex(types) {
	let index = candidateIndexCache.get(types);
	if (index) return index;
	let bySentinel;
	let sentinelCandidateCount = 0;
	let otherwise;
	let literalCandidates;
	let onlyLiterals = true;
	const literalOf = [];
	for (let i = 0; i < types.length; i++) {
		const a = types[i];
		const encoded = toCandidate(a);
		if (isNever(encoded)) continue;
		if (isLiteral(encoded) || isUniqueSymbol(encoded)) {
			literalCandidates ??= /* @__PURE__ */ new Map();
			const literal = isLiteral(encoded) ? encoded.literal : encoded.symbol;
			literalOf[i] = literal;
			let arr = literalCandidates.get(literal);
			if (!arr) literalCandidates.set(literal, arr = []);
			arr.push(i);
		} else onlyLiterals = false;
		const sentinels = collectSentinels(encoded);
		if (sentinels.length) {
			bySentinel ??= /* @__PURE__ */ new Map();
			sentinelCandidateCount++;
			for (const { key, literal } of sentinels) {
				let entry = bySentinel.get(key);
				if (!entry) bySentinel.set(key, entry = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Set()]);
				entry[1].add(i);
				let indexes = entry[0].get(literal);
				if (!indexes) entry[0].set(literal, indexes = /* @__PURE__ */ new Set());
				indexes.add(i);
			}
		} else {
			otherwise ??= {};
			const candidateTypes = getCandidateTypes(encoded);
			for (const t of candidateTypes) (otherwise[t] ??= []).push(i);
		}
	}
	const fallbacks = {};
	const getFallback = (type) => fallbacks[type] ??= Object.freeze(otherwise?.[type] ?? emptyCandidates);
	if (onlyLiterals && literalCandidates) {
		literalCandidates.forEach(Object.freeze);
		index = (input) => literalCandidates.get(input) ?? emptyCandidates;
	} else if (bySentinel?.size === 1 && !otherwise) {
		const [key, [byValue]] = bySentinel.entries().next().value;
		const candidates = /* @__PURE__ */ new Map();
		for (const [literal, indexes] of byValue) candidates.set(literal, Object.freeze(Array.from(indexes)));
		const all = Object.freeze(types.map((_, i) => i));
		index = (input, isConstructor) => {
			if (isObjectKeyword(input)) {
				const value = hasPropertySignature(input, key) ? input[key] : void 0;
				if (value !== void 0) return candidates.get(value) ?? emptyCandidates;
				if (isConstructor) return all;
			}
			return emptyCandidates;
		};
	} else if (bySentinel) {
		let commonSentinel;
		for (const entry of bySentinel) if ((!commonSentinel || entry[1][0].size > commonSentinel[1][0].size) && entry[1][1].size === sentinelCandidateCount) commonSentinel = entry;
		index = (input, isConstructor) => {
			const runtimeType = getRuntimeType(input);
			if (!isObjectKeyword(input)) return getFallback(runtimeType);
			const selected = new Set(otherwise?.[runtimeType]);
			let directKey;
			if (commonSentinel) {
				const [key, [byValue]] = commonSentinel;
				const hasKey = hasPropertySignature(input, key);
				const value = hasKey ? input[key] : void 0;
				if (hasKey && (!isConstructor || value !== void 0)) {
					const match = byValue.get(value);
					if (!match) return getFallback(runtimeType);
					for (const i of match) selected.add(i);
					directKey = key;
				}
			}
			if (directKey === void 0) for (const [key, [byValue, all]] of bySentinel) {
				const hasKey = hasPropertySignature(input, key);
				const value = hasKey ? input[key] : void 0;
				if (hasKey && (!isConstructor || value !== void 0)) {
					const match = byValue.get(value);
					if (match) for (const i of match) selected.add(i);
				} else if (isConstructor) for (const i of all) selected.add(i);
			}
			for (const [key, [byValue, all]] of bySentinel) {
				if (key === directKey) continue;
				const hasKey = hasPropertySignature(input, key);
				const value = hasKey ? input[key] : void 0;
				if (hasKey && (!isConstructor || value !== void 0)) {
					const match = byValue.get(value);
					for (const i of selected) if (all.has(i) && !match?.has(i)) selected.delete(i);
				}
			}
			return Array.from(selected).sort((a, b) => a - b);
		};
	} else index = (input) => {
		const fallback = getFallback(getRuntimeType(input));
		return literalCandidates ? fallback.filter((i) => literalOf[i] === void 0 || literalOf[i] === input) : fallback;
	};
	candidateIndexCache.set(types, index);
	return index;
}
/**
* Constructs a {@link Union}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Union$1 = class extends ASTNodeImpl {
	_tag = "Union";
	types;
	options;
	encodingChecks;
	constructor(types, options, annotations, checks, encoding, context, encodingChecks) {
		super(annotations, checks, encoding, context);
		this.types = types;
		this.options = options;
		this.encodingChecks = encodingChecks;
	}
	/** @internal */
	getParser(compile, compileField) {
		const ast = this;
		const isConstructor = compileField !== void 0;
		const parsers = [];
		const parser = (i) => parsers[i] ??= compile(ast.types[i]);
		let index;
		return (input, options) => {
			if (input === missing) return missingExit;
			const candidates = (index ??= getCandidateIndex(ast.types))(input, isConstructor);
			if (candidates.length === 0) return fail$3(new AnyOf(ast, [], input, options));
			if (candidates.length === 1) {
				const result = parser(candidates[0])(input, options);
				if (result._tag === "Success") return result;
				return effectIsExit(result) ? failSingleUnionCandidate(ast, result.cause, input, options) : catchSingleUnionCandidate(ast, result, input, options);
			}
			return parseUnionCandidates(ast, parser, candidates, input, options);
		};
	}
	/** @internal */
	recur(recur) {
		const types = mapOrSame(this.types, recur);
		return types === this.types ? this : copy$1(this, {
			types,
			encoding: void 0
		});
	}
	/** @internal */
	flip(recur) {
		return flipChecks(this.recur(recur));
	}
	/** @internal */
	matchPart(s, options) {
		for (const type of this.types) {
			const out = type.matchPart(s, options);
			if (out !== void 0) return out;
		}
	}
	/** @internal */
	getExpected(getExpected) {
		const expected = this.annotations?.expected;
		if (typeof expected === "string") return expected;
		if (this.types.length === 0) return "never";
		const types = this.types.map((type) => {
			const encoded = toEncoded(type);
			switch (encoded._tag) {
				case "Arrays": {
					const literals = encoded.elements.filter(isLiteral);
					if (literals.length > 0) return `${formatIsMutable(encoded.isMutable)}[ ${literals.map((e) => getExpected(e) + formatIsOptional(e.context?.isOptional)).join(", ")}, ... ]`;
					break;
				}
				case "Objects": {
					const literals = encoded.propertySignatures.filter((ps) => isLiteral(ps.type));
					if (literals.length > 0) return `{ ${literals.map((ps) => `${formatIsMutable(ps.type.context?.isMutable)}${formatPropertyKey(ps.name)}${formatIsOptional(ps.type.context?.isOptional)}: ${getExpected(ps.type)}`).join(", ")}, ... }`;
					break;
				}
			}
			return getExpected(encoded);
		});
		return Array.from(new Set(types)).join(" | ");
	}
};
function failSingleUnionCandidate(ast, cause, input, options) {
	const issue = getSchemaIssue(cause);
	if (!issue) return failCause$4(cause);
	return fail$6(new AnyOf(ast, [issue], input, options));
}
function catchSingleUnionCandidate(ast, result, input, options) {
	return catchCause(result, (cause) => failSingleUnionCandidate(ast, cause, input, options));
}
function parseUnionCandidates(ast, parser, candidates, input, options) {
	const state = {
		ast,
		parser,
		input,
		out: void 0,
		successes: ast.options?.mode === "oneOf" ? [] : void 0,
		issues: void 0,
		options
	};
	const eff = parseUnion(state, candidates);
	if (!eff) {
		if (state.out) return state.out;
		return fail$3(new AnyOf(ast, state.issues ?? [], input, options));
	}
	if (effectIsExit(eff)) return resumeUnion(eff, state);
	let first = true;
	return suspend$2(() => {
		if (!first) return parseUnionCandidates(ast, parser, candidates, input, options);
		first = false;
		return resumeUnion(eff, state);
	});
}
function resumeUnion(eff, state) {
	return flatMapEager(eff, (_) => {
		if (state.out) return isSameExit(state.out) ? succeed$1(state.input) : state.out;
		return fail$3(new AnyOf(state.ast, state.issues ?? [], state.input, state.options));
	});
}
const parseUnion = /*#__PURE__*/ iterateEager()({
	onItem(s, i) {
		return s.parser(i)(s.input, s.options);
	},
	step(s, i, exit) {
		if (exit._tag === "Failure") {
			const issue = getSchemaIssue(exit.cause);
			if (issue === void 0) return exit;
			if (s.issues) s.issues.push(issue);
			else s.issues = [issue];
		} else {
			if (s.out && s.successes) {
				s.successes.push(s.ast.types[i]);
				return fail$6(new OneOf(s.ast, s.successes, s.input, s.options));
			}
			s.out = exit;
			if (s.successes) s.successes.push(s.ast.types[i]);
			else return void_$1;
		}
	}
});
const nonFiniteLiterals = /*#__PURE__*/ new Union$1([
	/*#__PURE__*/ new Literal$1("Infinity"),
	/*#__PURE__*/ new Literal$1("-Infinity"),
	/*#__PURE__*/ new Literal$1("NaN")
]);
function formatIsMutable(isMutable) {
	return isMutable ? "" : "readonly ";
}
function formatIsOptional(isOptional) {
	return isOptional ? "?" : "";
}
function memoizeThunk(thunk) {
	let ast;
	return () => ast ??= thunk();
}
/**
* Constructs a {@link Filter}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Filter = class extends Class$1 {
	_tag = "Filter";
	run;
	annotations;
	/**
	* Whether the parsing process should be aborted after this check has failed.
	*/
	aborted;
	constructor(run, annotations = void 0, aborted = false) {
		super();
		this.run = run;
		this.annotations = annotations;
		this.aborted = aborted;
	}
	annotate(annotations) {
		return new Filter(this.run, {
			...this.annotations,
			...annotations
		}, this.aborted);
	}
	abort() {
		return new Filter(this.run, this.annotations, true);
	}
	and(other, annotations) {
		return new FilterGroup([this, other], annotations);
	}
};
/**
* Constructs a {@link FilterGroup}.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const FilterGroup = class extends Class$1 {
	_tag = "FilterGroup";
	checks;
	annotations;
	constructor(checks, annotations = void 0) {
		super();
		this.checks = checks;
		this.annotations = annotations;
	}
	annotate(annotations) {
		return new FilterGroup(this.checks, {
			...this.annotations,
			...annotations
		});
	}
	and(other, annotations) {
		return new FilterGroup([this, other], annotations);
	}
};
/** @internal */
function makeFilter$1(filter, annotations, aborted = false) {
	return new Filter((input, ast, options) => normalizeFilterOutput(ast, filter(input, ast, options), input, options), annotations, aborted);
}
/** @internal */
function isFinite(annotations) {
	return makeFilter$1((n) => globalThis.Number.isFinite(n), {
		expected: "a finite number",
		representation: {
			id: "effect/schema/isFinite",
			payload: null
		},
		toJsonSchema: () => ({ type: "number" }),
		arbitraryConstraint: { number: "finite" },
		...annotations
	});
}
const numberToJson = /*#__PURE__*/ new Link(/*#__PURE__*/ new Union$1([/* @__PURE__ */ appendChecks(number, [/*#__PURE__*/ isFinite()]), nonFiniteLiterals]), /*#__PURE__*/ new Transformation(/*#__PURE__*/ Number$3(), /*#__PURE__*/ transform$1((n) => globalThis.Number.isFinite(n) ? n : globalThis.String(n))));
/**
* Creates a {@link Filter} that validates strings by running `RegExp.test`.
*
* **When to use**
*
* Use when string validation should be represented as a schema `Filter` backed
* by a regular expression.
*
* **Details**
*
* The filter can be used with `Schema.check` or attached directly to a
* `String` AST node through checks. The regular expression is cloned and its
* `lastIndex` is reset before each test, so global and sticky expressions are
* deterministic and the provided regular expression is not mutated. The
* regular expression source is stored in annotations for serialization and
* arbitrary generation.
*
* **Gotchas**
*
* Arbitrary metadata preserves both `regExp.source` and `regExp.flags`.
* Implementations that cannot consume all flags may still use the source as a
* generation hint because the Schema filter validates every generated value.
* JSON Schema has no way to carry JavaScript regular-expression flags. Unless
* annotations provide `toJsonSchema`, the RegExp constraint is omitted from
* JSON Schema export.
*
* **Example** (Validating an email pattern)
*
* ```ts import.meta.vitest
* import { SchemaAST } from "effect"
*
* const emailFilter = SchemaAST.isPattern(/^[^@]+@[^@]+$/)
* emailFilter.run("alice@example.com", SchemaAST.string, {}) // => undefined
* emailFilter.run("invalid", SchemaAST.string, {})?._tag // => "InvalidValue"
* ```
*
* @see {@link Filter}
* @stability stable
* @category constructors
* @since 4.0.0
*/
function isPattern$1(regExp, annotations) {
	const copy = new globalThis.RegExp(regExp);
	const payload = {
		source: copy.source,
		flags: copy.flags
	};
	return makeFilter$1((s) => {
		copy.lastIndex = 0;
		return copy.test(s);
	}, {
		expected: `a string matching the RegExp ${payload.source}`,
		representation: {
			id: "effect/schema/isPattern",
			payload
		},
		toJsonSchema: () => [{}, true],
		arbitraryConstraint: { patterns: [payload] },
		...annotations
	});
}
const bodyOwners = /*#__PURE__*/ new WeakMap();
function copy$1(ast, changes) {
	return Object.assign(Object.create(Object.getPrototypeOf(ast)), ast, changes);
}
function copyBody(ast, changes) {
	const out = copy$1(ast, changes);
	bodyOwners.set(out, getContextOwner(ast));
	return out;
}
/** @internal */
function getContextOwner(ast) {
	const existing = bodyOwners.get(ast);
	if (existing !== void 0) return existing;
	if (ast.encoding === void 0) return ast;
	const owner = copy$1(ast, { encoding: void 0 });
	bodyOwners.set(ast, owner);
	return owner;
}
/** @internal */
function replaceEncoding(ast, encoding) {
	return ast.encoding === encoding ? ast : copyBody(ast, { encoding });
}
/** @internal */
function replaceContext(ast, context) {
	if (ast.context === context) return ast;
	const owner = getContextOwner(ast);
	if (owner.context === context && owner.encoding === ast.encoding) return owner;
	return copyBody(ast, { context });
}
/** @internal */
function getLastEncoding(ast) {
	return ast.encoding ? getLastEncoding(ast.encoding[ast.encoding.length - 1].to) : ast;
}
/** @internal */
function annotate(ast, annotations) {
	if (ast.checks) return replaceChecks(ast, mapLast(ast.checks, (check) => check.annotate(annotations)));
	return copy$1(ast, { annotations: {
		...ast.annotations,
		...annotations
	} });
}
/** @internal */
function replaceChecks(ast, checks) {
	if (ast._tag === "Suspend" && checks) throw new Error("Cannot add checks to Suspend");
	if (ast.checks === checks) return ast;
	return copy$1(ast, { checks });
}
/** @internal */
function appendChecks(ast, checks) {
	return replaceChecks(ast, combineChecks(ast.checks, checks));
}
/** @internal */
function mapLink(link, f) {
	const to = f(link.to);
	return to === link.to ? link : new Link(to, link.transformation);
}
function mapLast(items, f) {
	const last = items[items.length - 1];
	const out = f(last);
	if (last === out) return items;
	const copy = [...items];
	copy[copy.length - 1] = out;
	return copy;
}
function updateLastLink(encoding, f) {
	return mapLast(encoding, (link) => mapLink(link, f));
}
/** @internal */
function applyToLastLink(f) {
	return (ast) => ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, f)) : ast;
}
/** @internal */
function replaceContextLastLink(ast, context) {
	return applyToLastLink((ast) => replaceContext(ast, context))(ast);
}
/** @internal */
function applyToSelfOrLastLinkEncoding(f) {
	function out(ast) {
		return ast.encoding ? replaceEncoding(ast, updateLastLink(ast.encoding, out)) : f(ast);
	}
	return memoize(out);
}
/** @internal */
function applyToSelfOrLastLinkEncodingIdempotent(f, options) {
	function out(ast) {
		if (ast.encoding) {
			const last = ast.encoding[ast.encoding.length - 1];
			return options?.stopAt?.(last) ? ast : replaceEncoding(ast, updateLastLink(ast.encoding, out));
		}
		return f(ast);
	}
	return memoizeIdempotent(out);
}
function appendTransformation(from, transformation, to) {
	const link = new Link(from, transformation);
	return replaceEncoding(to, to.encoding ? [...to.encoding, link] : [link]);
}
function mapOrSame(as, f) {
	let out;
	for (let i = 0; i < as.length; i++) {
		const a = as[i];
		const fa = f(a);
		if (out) out[i] = fa;
		else if (fa !== a) {
			out = new Array(as.length);
			for (let j = 0; j < i; j++) out[j] = as[j];
			out[i] = fa;
		}
	}
	return out ?? as;
}
function updateContext(ast, optional = isOptional(ast), mutable = isMutable(ast), constructorDefault = ast.context?.constructorDefault, annotations = ast.context?.annotations) {
	return replaceContext(ast, new Context(optional, mutable, constructorDefault, annotations));
}
function setContextFlag(key) {
	const optional = key === "isOptional" ? true : void 0;
	const mutable = key === "isMutable" ? true : void 0;
	const set = memoizeIdempotent((ast) => last(ast.context?.[key] ? ast : updateContext(ast, optional, mutable)));
	const last = applyToLastLink(set);
	return set;
}
/** @internal */
function annotateKey$1(ast, annotations) {
	return updateContext(ast, void 0, void 0, void 0, ast.context ? {
		...ast.context.annotations,
		...annotations
	} : annotations);
}
/** @internal */
const optionalKey$1 = /*#__PURE__*/ setContextFlag("isOptional");
/** @internal */
function withConstructorDefault$1(ast, defaultValue) {
	return updateContext(ast, void 0, void 0, defaultValue);
}
/**
* Attaches a `Transformation` to the `to` AST, making it decode from the
* `from` AST and encode back to it.
*
* **Details**
*
* This is the low-level primitive behind `Schema.decodeTo`. It appends a
* {@link Link} to the `to` node's encoding chain.
*
* - Returns a new AST with the same type as `to`.
*
* @see {@link Link}
* @see {@link Encoding}
* @see {@link flip}
* @stability stable
* @category transforming
* @since 4.0.0
*/
function decodeTo$1(from, to, transformation) {
	return appendTransformation(from, transformation, to);
}
function parseParameter(ast) {
	const literals = [];
	const parameters = [];
	function addLiteral(literal) {
		if (!literals.includes(literal)) literals.push(literal);
	}
	function go(ast) {
		switch (ast._tag) {
			case "Literal":
				if (isPropertyKey(ast.literal)) addLiteral(ast.literal);
				return;
			case "UniqueSymbol":
				addLiteral(ast.symbol);
				return;
			case "Enum":
				for (const [, value] of ast.enums) addLiteral(value);
				return;
			case "Never": return;
			case "Union":
				for (let i = 0; i < ast.types.length; i++) go(ast.types[i]);
				return;
			default: parameters.push(ast);
		}
	}
	go(ast);
	return {
		literals,
		parameters
	};
}
/** @internal */
function record(key, value) {
	const { literals, parameters: indexSignatures } = parseParameter(key);
	return new Objects(literals.map((literal) => new PropertySignature(literal, value)), indexSignatures.map((parameter) => new IndexSignature(parameter, value)));
}
/**
* Returns `true` if the AST node represents an optional property.
*
* **Details**
*
* Checks `ast.context?.isOptional`. Defaults to `false` when no
* {@link Context} is set.
*
* @see `Schema.optionalKey`
* @see {@link Context}
* @stability stable
* @category predicates
* @since 4.0.0
*/
function isOptional(ast) {
	return ast.context?.isOptional ?? false;
}
/** @internal */
function isMutable(ast) {
	return ast.context?.isMutable ?? false;
}
function isStructuralCheck(check) {
	return check.annotations?.["~structural"] === true || check._tag === "FilterGroup" && check.checks.every(isStructuralCheck);
}
function extractStructuralChecks(checks) {
	function extract(check) {
		if (isStructuralCheck(check)) return [check];
		return check._tag === "FilterGroup" ? check.checks.flatMap(extract) : [];
	}
	const out = checks.flatMap(extract);
	return isArrayNonEmpty(out) ? out : void 0;
}
function everyNode(root, predicate, proven) {
	const nodes = /* @__PURE__ */ new Set([root]);
	for (const ast of nodes) {
		if (proven?.has(ast)) continue;
		if (!predicate(ast)) return false;
		if (!isSuspend(ast) && "recur" in ast) ast.recur(visit);
	}
	if (proven) for (const ast of nodes) proven.add(ast);
	return true;
	function visit(child) {
		nodes.add(child);
		return child;
	}
}
const preservesShape = /*#__PURE__*/ new WeakSet();
function projectChecks(ast, checks) {
	const structural = isArrays(ast) || isObjects(ast) || isDeclaration(ast) && ast.typeParameters.length > 0;
	if (structural && checks.every(isStructuralCheck) || everyNode(ast, (node) => !node.encoding && !isSuspend(node), preservesShape)) return checks;
	if (structural) return extractStructuralChecks(checks);
}
function hasDirectionalParser(ast) {
	return isDeclaration(ast) && ast.encodingRun !== void 0 && ast.encodingRun !== ast.run;
}
function canReuse(root, edge) {
	function same(ast) {
		if (isSuspend(ast)) return ast.thunk === edge;
		return !hasDirectionalParser(ast) && !("encodingChecks" in ast && ast.checks && projectChecks(ast, ast.checks) !== ast.checks);
	}
	return everyNode(root, same);
}
const types = /*#__PURE__*/ new WeakMap();
const reversed = /*#__PURE__*/ new WeakMap();
const encoded = /*#__PURE__*/ new WeakSet();
const reprojected = /*#__PURE__*/ new WeakSet();
const flippedFrom = /*#__PURE__*/ new WeakMap();
const flippedThunks = /*#__PURE__*/ new WeakMap();
/**
* Strips all encoding transformations from an AST, returning the decoded
* (type-level) representation.
*
* **Details**
*
* - Memoized: same input reference → same output reference.
* - Recursively walks into composite nodes ({@link Arrays}, {@link Objects},
*   {@link Union}, {@link Suspend}).
*
* **Example** (Getting the type AST)
*
* ```ts import.meta.vitest
* import { Schema, SchemaAST } from "effect"
*
* const schema = Schema.NumberFromString
* const typeAst = SchemaAST.toType(schema.ast)
* typeAst._tag // => "Number"
* ```
*
* @see {@link toEncoded}
* @see {@link flip}
* @stability stable
* @category transforming
* @since 4.0.0
*/
const toType = (ast) => flippedFrom.has(ast) ? toFlippedType(ast) : stripEncoding(ast);
const toFlippedType = /*#__PURE__*/ memoize((ast) => {
	const source = flippedFrom.get(ast);
	if (source && encoded.has(source)) return source;
	const out = stripEncoding(ast);
	if (source) encoded.add(out);
	return out;
});
function stripEncoding(ast) {
	const cached = types.get(ast);
	if (cached) return cached;
	const source = flippedFrom.get(ast);
	const wasProjected = source && types.get(source) === source;
	const out = source && reversed.get(source) || projectType(ast);
	if (wasProjected) reversed.set(source, out);
	types.set(ast, out);
	if (out !== ast) types.set(out, out);
	return out;
}
function projectOwner(ast, project) {
	const owner = getContextOwner(ast);
	if (owner !== ast) {
		const out = project(owner);
		return out === owner && !ast.encoding ? ast : replaceContext(out, ast.context);
	}
}
function projectType(ast) {
	const owned = projectOwner(ast, stripEncoding);
	if (owned) return owned;
	if (isSuspend(ast)) return flippedThunks.get(ast.thunk)?.project(ast) ?? ast.recur(stripEncoding);
	const type = "recur" in ast ? ast.recur(stripEncoding) : ast;
	if ("encodingChecks" in type && type.encodingChecks) return copy$1(type, {
		encodingChecks: void 0,
		checks: combineChecks(projectChecks(ast, type.encodingChecks), type.checks)
	});
	return type === ast && hasDirectionalParser(type) && flippedFrom.has(ast) ? copy$1(type, {}) : type;
}
/**
* Returns the encoded (wire-format) AST by flipping and then stripping
* encodings.
*
* **Details**
*
* Equivalent to `toType(flip(ast))`. This gives you the AST that describes
* the shape of the serialized/encoded data.
*
* - Memoized: same input reference → same output reference.
*
* **Example** (Getting the encoded AST)
*
* ```ts import.meta.vitest
* import { Schema, SchemaAST } from "effect"
*
* const schema = Schema.NumberFromString
* const encodedAst = SchemaAST.toEncoded(schema.ast)
* encodedAst._tag // => "String"
* ```
*
* @see {@link toType}
* @see {@link flip}
* @stability stable
* @category transforming
* @since 4.0.0
*/
const toEncoded = (ast) => toType(flip(ast));
function flipEncoding(ast, encoding) {
	let from = replaceEncoding(ast, void 0);
	const reversed = encoding.map((link) => {
		const out = new Link(flip(from), link.transformation.flip());
		from = link.to;
		return out;
	}).reverse();
	const to = flip(from);
	return replaceEncoding(to, to.encoding ? [...to.encoding, ...reversed] : reversed);
}
/**
* Swaps the decode and encode directions of an AST's {@link Encoding} chain.
*
* **Details**
*
* After flipping, what was decoding becomes encoding and vice versa. This is
* the core operation behind `Schema.encodeEffect` — encoding a value is decoding
* with a flipped SchemaAST.
*
* - Memoized: same input reference → same output reference.
* - Recursively walks composite nodes.
*
* @see {@link toType}
* @see {@link toEncoded}
* @stability stable
* @category transforming
* @since 4.0.0
*/
const flip = /*#__PURE__*/ memoize((ast) => {
	const out = flipAST(ast);
	if (out !== ast) flippedFrom.set(out, ast);
	return out;
});
function flipAST(ast) {
	if (ast.encoding) return flipEncoding(ast, ast.encoding);
	const owned = projectOwner(ast, flip);
	if (owned) return owned;
	if (isSuspend(ast)) {
		const previous = flippedThunks.get(ast.thunk);
		if (previous) return copy$1(ast, { thunk: previous.source.thunk });
		const flipped = ast.recur(flip);
		flippedThunks.set(flipped.thunk, {
			source: ast,
			project(node) {
				const thunk = memoizeThunk(() => reverseBody(ast.thunk(), thunk));
				return copy$1(node, { thunk });
			}
		});
		return flipped;
	}
	return "flip" in ast ? ast.flip(flip) : ast;
}
function reverseBody(body, edge) {
	if (types.get(body) !== body) return stripEncoding(flip(body));
	const existing = reversed.get(body);
	if (existing) return existing;
	if (canReuse(body, edge)) {
		reversed.set(body, body);
		return body;
	}
	const out = stripEncoding(flip(body));
	if (reprojected.has(body) && !reversed.has(out)) reversed.set(out, body);
	reprojected.add(out);
	return out;
}
const refinements = /*#__PURE__*/ new WeakMap();
function fromRefinement(ast, refinement) {
	const parser = (input, options) => {
		if (input === missing) return missingExit;
		if (refinement(input)) return sameExit;
		return fail$3(new InvalidType(ast, input, options));
	};
	refinements.set(parser, refinement);
	return parser;
}
const templateNumberPrefix = /*#__PURE__*/ new globalThis.RegExp(FINITE_PATTERN, "y");
/** @internal */
const parameterFromPropertyKey = /*#__PURE__*/ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
	switch (ast._tag) {
		default: return ast;
		case "Number": return ast.toCodecStringTree();
		case "Union": return ast.recur(parameterFromPropertyKey);
	}
});
/** @internal */
const parameterFromString = /*#__PURE__*/ applyToSelfOrLastLinkEncodingIdempotent((ast) => {
	switch (ast._tag) {
		default: return ast;
		case "Symbol":
		case "UniqueSymbol": return ast.toCodecStringTree();
		case "Union": return ast.recur(parameterFromString);
	}
});
const isStringFiniteRegExp = /*#__PURE__*/ new globalThis.RegExp(`^${FINITE_PATTERN}$`);
const isStringNumberRegExp = /*#__PURE__*/ new globalThis.RegExp(`^(?:${FINITE_PATTERN}|Infinity|-Infinity|NaN)$`);
/** @internal */
function isStringFinite(annotations) {
	return isPattern$1(isStringFiniteRegExp, {
		expected: "a string representing a finite number",
		representation: {
			id: "effect/schema/isStringFinite",
			payload: null
		},
		toJsonSchema: () => ({ pattern: isStringFiniteRegExp.source }),
		...annotations
	});
}
const finiteString = /*#__PURE__*/ appendChecks(string, [/*#__PURE__*/ isStringFinite()]);
const finiteToString = /*#__PURE__*/ new Link(finiteString, numberFromString);
const numberToString = /*#__PURE__*/ new Link(/*#__PURE__*/ new Union$1([finiteString, nonFiniteLiterals]), numberFromString);
/** @internal */
function collectIssues(checks, value, issues, ast, options) {
	for (let i = 0; i < checks.length; i++) {
		const check = checks[i];
		if (check._tag === "FilterGroup") {
			issues = collectIssues(check.checks, value, issues, ast, options);
			if (issues && (options.errors !== "all" || issues[issues.length - 1].filter.aborted)) return issues;
		} else {
			const issue = check.run(value, ast, options);
			if (issue) {
				const filter = new Filter$1(check, issue, value, options);
				if (issues) issues.push(filter);
				else issues = [filter];
				if (options.errors !== "all" || check.aborted) return issues;
			}
		}
	}
	return issues;
}
/** @internal */
function getConstructorDescriptor(ast) {
	if (!isDeclaration(ast)) return void 0;
	const getDescriptor = ast.annotations?.[CONSTRUCTOR_ANNOTATION_KEY];
	return isFunction(getDescriptor) ? getDescriptor(ast.typeParameters) : void 0;
}
function isStringTreeLeaf(u) {
	return u === void 0 || typeof u === "string";
}
function isTree(u, isLeaf) {
	const cache = /* @__PURE__ */ new WeakMap();
	const stack = [];
	outer: while (true) {
		if (typeof u !== "object" || u === null) {
			if (!isLeaf(u)) return false;
		} else {
			const value = u;
			const cached = cache.get(value);
			if (cached === false) return false;
			if (cached === void 0) {
				const isArray = Array.isArray(value);
				if (!isArray) {
					const prototype = Object.getPrototypeOf(value);
					if (prototype !== null && prototype !== Object.prototype && Object.getPrototypeOf(prototype) !== null) return false;
				}
				cache.set(value, false);
				stack.push({
					value,
					keys: isArray ? value.length : Object.keys(value),
					index: 0
				});
			}
		}
		while (stack.length > 0) {
			const frame = stack[stack.length - 1];
			const keys = frame.keys;
			if (typeof keys === "number") {
				if (frame.index < keys) {
					u = frame.value[frame.index++];
					continue outer;
				}
			} else if (frame.index < keys.length) {
				u = frame.value[keys[frame.index++]];
				continue outer;
			}
			cache.set(frame.value, true);
			stack.pop();
		}
		return true;
	}
}
/**
* Returns true if the value is a StringTree value.
*
* When a cyclic reference is detected, returns false.
*
* @internal
*/
function isStringTree(u) {
	return isTree(u, isStringTreeLeaf);
}
/** @internal */
const unknownToStringTree = /*#__PURE__*/ new Link(/* @__PURE__ */ new Declaration([], () => (input, ast, options) => isStringTree(input) ? sameExit : fail$3(new InvalidType(ast, input, options)), {
	expected: "StringTree",
	toCodecStringTree: () => void 0
}), /*#__PURE__*/ passthrough());
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Brand.js
/**
* Returns a `Constructor` that **does not apply any runtime checks** and just
* returns the provided value.
*
* **When to use**
*
* Use to create nominal types that allow distinguishing between two values
* of the same type but with different meanings.
*
* @see {@link make} for constructing branded values with validation.
* @see {@link check} for constructing branded values from schema checks.
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
function nominal() {
	return Object.assign((input) => input, {
		option: (input) => some(input),
		result: (input) => succeed$5(input),
		is: (_) => true
	});
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/process/ChildProcessSpawner.js
/**
* Service boundary for starting and controlling child processes.
*
* `ChildProcessSpawner` is the service used by `ChildProcess` commands to start
* operating-system processes. A spawner turns a command description into a
* handle that can write to stdin, read stdout and stderr, wait for exit, kill
* the process, and manage whether the process keeps its parent alive. Platform
* backends implement this service, while most application code uses the higher
* level `ChildProcess` module.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Constructs branded child process `ExitCode` values.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const ExitCode = /*#__PURE__*/ nominal();
/**
* Constructs branded child process `ProcessId` values.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const ProcessId = /*#__PURE__*/ nominal();
const HandleTypeId = "~effect/process/ChildProcessSpawner/ChildProcessHandle";
const HandleProto = {
	[HandleTypeId]: HandleTypeId,
	...BaseProto,
	toJSON() {
		return {
			_id: "ChildProcessHandle",
			pid: this.pid
		};
	}
};
/**
* Constructs a new `ChildProcessHandle`.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const makeHandle = (params) => Object.setPrototypeOf({ ...params }, HandleProto);
/**
* Creates a `ChildProcessSpawner` service from a `spawn` function, deriving
* helpers for exit codes and output collection from that implementation.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$15 = (spawn) => {
	const streamString = (command, options) => spawn(command).pipe(map$3((handle) => decodeText(options?.includeStderr === true ? handle.all : drainFork(handle.stdout, handle.stderr))), unwrap$3);
	const streamLines = (command, options) => splitLines(streamString(command, options));
	return ChildProcessSpawner.of({
		spawn,
		exitCode: (command) => scoped(flatMap$1(spawn(command), (handle) => raceFirst(handle.exitCode, andThen(runDrain(handle.all), never)))),
		streamString,
		streamLines,
		lines: (command, options) => runCollect(streamLines(command, options)),
		string: (command, options) => mkString(streamString(command, options))
	});
};
/**
* Service tag for child process spawning.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
var ChildProcessSpawner = class extends (/*#__PURE__*/ Service()("effect/process/ChildProcessSpawner")) {};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/redacted.js
/** @internal */
const redactedRegistry = /*#__PURE__*/ new WeakMap();
/** @internal */
const value$1 = (self) => {
	if (redactedRegistry.has(self)) return redactedRegistry.get(self);
	else throw new Error("Unable to get redacted value" + (self.label ? ` with label: "${self.label}"` : ""));
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Redacted.js
/**
* Wraps sensitive values so normal output does not reveal them.
*
* A `Redacted<A>` shows a redacted placeholder in string, JSON, and inspection
* output, while still storing the original value for trusted code that needs to
* recover it. This helps reduce accidental leaks in logs and diagnostics. This
* module includes constructors, runtime checks, value recovery, wiping of stored
* values, and comparison helpers that avoid exposing the wrapped value at the
* call site.
*
* @stability stable
* @since 3.3.0
*/
const TypeId$11 = "~effect/Redacted";
/**
* Returns `true` if a value is a `Redacted` wrapper.
*
* **When to use**
*
* Use to validate unknown input and narrow it to `Redacted`.
*
* **Details**
*
* When this function returns `true`, TypeScript narrows the value to
* `Redacted<unknown>`.
*
* **Example** (Checking for redacted values)
*
* ```ts import.meta.vitest
* import { Redacted } from "effect"
*
* const secret = Redacted.make("my-secret")
* const plainString = "not-secret"
*
* Redacted.isRedacted(secret) // => true
* Redacted.isRedacted(plainString) // => false
* ```
*
* @stability stable
* @category guards
* @since 3.3.0
*/
const isRedacted = (u) => hasProperty(u, TypeId$11);
/**
* Creates a `Redacted` wrapper for a sensitive value.
*
* **When to use**
*
* Use to wrap a sensitive value so normal string, JSON, and inspection output
* is redacted.
*
* **Details**
*
* The wrapper redacts string, JSON, and inspection output to reduce accidental
* disclosure. The original value remains retrievable with `Redacted.value`
* until the wrapper is wiped or becomes unreachable.
*
* **Example** (Creating a redacted value)
*
* ```ts import.meta.vitest
* import { Redacted } from "effect"
*
* const API_KEY = Redacted.make("1234567890")
* String(API_KEY) // => "<redacted>"
* ```
*
* @stability stable
* @category constructors
* @since 3.3.0
*/
const make$14 = (value, options) => {
	const self = Object.create(Proto$6);
	if (options?.label) self.label = options.label;
	redactedRegistry.set(self, value);
	return self;
};
const Proto$6 = {
	[TypeId$11]: { _A: (_) => _ },
	label: void 0,
	...PipeInspectableProto,
	toJSON() {
		return this.toString();
	},
	toString() {
		return `<redacted${isString$1(this.label) ? ":" + this.label : ""}>`;
	},
	[symbol$1]() {
		return hash(redactedRegistry.get(this));
	},
	[symbol](that) {
		return isRedacted(that) && equals$1(redactedRegistry.get(this), redactedRegistry.get(that));
	}
};
/**
* Retrieves the original value from a `Redacted` instance. Use this function
* with caution, as it exposes the sensitive data.
*
* **When to use**
*
* Use when you need the underlying sensitive value at a trusted boundary.
*
* **Example** (Retrieving a redacted value)
*
* ```ts import.meta.vitest
* import { Redacted } from "effect"
*
* const API_KEY = Redacted.make("1234567890")
*
* Redacted.value(API_KEY) // => "1234567890"
* ```
*
* @stability stable
* @category getters
* @since 3.3.0
*/
const value = value$1;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/process/CommandLine.js
/**
* Builds command lines, the single strings that a shell or a Windows program
* turns back into arguments, and argument lists from templates. It is
* unrelated to `effect/cli`, which parses the arguments of your own program.
*
* The rules depend on what parses the string, not on the platform that builds
* it, so `quote`, `join` and `display` take an explicit `format`:
*
* - `"posix"` (the default) for `sh`, `dash`, `bash` and `zsh`. Quoted output
*   is also read the same way by `fish`.
* - `"powershell"` for PowerShell 7.3 or later.
* - `"windows"` for the Microsoft C runtime rules that most Windows programs
*   use to split their command line.
*
* SSH sends one command line to the login shell of the remote account, so the
* format must match that shell. The remote shell must be a POSIX shell or
* PowerShell: Windows OpenSSH uses `cmd.exe` by default, which no format
* supports, so set its `DefaultShell` to PowerShell. Docker and Kubernetes exec
* take argument lists and need no command line at all.
*
* Arguments can be `Redacted` strings. `quote` and `join` include their values,
* because their output is meant to run, while `display` replaces them with
* `<redacted>`.
*
* @stability unstable
* @since 4.1.0
*/
/**
* Error returned when a command line or a template cannot be built.
*
* **Details**
*
* - `NulCharacter`: an argument passed to {@link quote} or {@link join}
*   contains a NUL character, which no command line can carry.
* - `InvalidArgument`: the format cannot carry an argument: a Windows program
*   name with a double quote, or the argument `--%`, which PowerShell drops
*   when it calls a native program.
* - `InvalidEscape`: template text ends with a backslash that escapes nothing,
*   or contains an invalid JavaScript escape sequence.
* - `UnterminatedQuote`: a quoted section of a template is not closed.
* - `UnsupportedSyntax`: template text contains shell syntax that cannot work
*   without a shell, such as operators, expansions, globs, comments or
*   variable assignments, or an interpolated array is not a separate argument.
*
* Messages never include the input, which may contain secrets.
*
* @stability unstable
* @category errors
* @since 4.1.0
*/
var CommandLineError = class extends (/*#__PURE__*/ TaggedError$1("CommandLineError")) {};
/**
* Renders a command for logs and error messages.
*
* **When to use**
*
* Use when you show a command to a person, for example in an error message,
* and secrets and control characters must not reach the output.
*
* **Details**
*
* - Quotes like {@link join}, so commands without control characters or
*   secrets can be copied into a terminal of the given format.
* - Replaces `Redacted` arguments with `<redacted>`.
* - Writes control characters and Unicode line separators as escapes such as
*   `\n` or `\u001b`, so output cannot move the cursor or inject terminal
*   sequences.
* - Never fails: input that {@link join} rejects is rendered anyway.
*
* **Gotchas**
*
* The output is for reading only. It is not a reliable command line: escapes
* and `<redacted>` change what a shell would run.
*
* **Example** (Showing a command with a secret)
*
* ```ts import.meta.vitest
* import { Redacted } from "effect"
* import { CommandLine } from "effect/process"
*
* const token = Redacted.make("hunter2")
*
* CommandLine.display(["curl", "-H", token, "https://x.dev/a b"]) // => "curl -H <redacted> 'https://x.dev/a b'"
* ```
*
* @see {@link join} for building a command line to run
*
* @stability unstable
* @category encoding
* @since 4.1.0
*/
const display = (words, options) => {
	if (words.length === 0) return "";
	const format = options?.format ?? "posix";
	return joinWords(format, words.map((word, i) => isRedacted(word) ? "<redacted>" : escapeControlCharacters(quoteWord(format, word, i === 0))));
};
/**
* Builds an argument list from a template literal.
*
* **When to use**
*
* Use to write a command as it would look in a shell while keeping every
* interpolated value a literal argument.
*
* **Details**
*
* - The template text is split into words as a POSIX shell does: spaces,
*   tabs and line breaks separate words, and quotes and backslash escapes are
*   removed. A long command can span several lines.
* - Text that would need a shell fails with `UnsupportedSyntax`: operators
*   (`| & ; < > ( )`), expansions (`$NAME`, `${...}`, `$(...)`, backticks, a
*   leading `~`, braces such as `{a,b}`, and a leading `=` that `zsh`
*   expands), globs (`* ? [`), comments (`#` at the start of a word), and a
*   variable assignment in the program position. Quote such characters to
*   pass them literally.
* - No shell runs, so a program such as `if` or `time` names an executable.
* - Each `${}` value is inserted literally, without splitting or quote
*   processing. Next to other text or inside quotes, it becomes part of the
*   surrounding argument.
* - An array adds one argument per element and must stand alone as a whole
*   argument.
* - Numbers and booleans are converted with `String`.
* - An argument that contains a `Redacted` value becomes `Redacted` as a
*   whole.
*
* **Gotchas**
*
* - An invalid JavaScript escape sequence in the text, such as `\u` without
*   hex digits, fails with `InvalidEscape`. Use `String.raw` or a `${}` value
*   for backslashes.
* - Neither the text nor the values are checked for NUL characters.
*   {@link join} and the child process spawners reject them where they would
*   truncate an argument.
*
* **Example** (Building arguments with interpolated values)
*
* ```ts import.meta.vitest
* import { Redacted, Result } from "effect"
* import { CommandLine } from "effect/process"
*
* const msg = "fix: handle $HOME"
* const files = ["a.ts", "b.ts"]
*
* CommandLine.template`git commit -m ${msg} ${files}` // => Result.succeed(["git", "commit", "-m", msg, ...files])
*
* const password = Redacted.make("hunter2")
* const words = Result.getOrThrow(CommandLine.template`psql "--password=${password}"`)
*
* CommandLine.display(words) // => "psql <redacted>"
* ```
*
* @stability unstable
* @category constructors
* @since 4.1.0
*/
const template = (strings, ...expressions) => {
	const index = strings.findIndex((text) => text === void 0);
	if (index !== -1) return fail$8(new CommandLineError({
		reason: "InvalidEscape",
		message: `Template part ${index} contains an invalid escape sequence`
	}));
	return parseTemplate$1(strings, expressions);
};
const unwrap$2 = (item) => isRedacted(item) ? value(item) : String(item);
const toWord = (item) => isRedacted(item) ? item : String(item);
const reservedWords = /*#__PURE__*/ new Set([
	"!",
	"{",
	"}",
	"and",
	"begin",
	"case",
	"coproc",
	"do",
	"done",
	"elif",
	"else",
	"end",
	"esac",
	"fi",
	"for",
	"foreach",
	"function",
	"if",
	"in",
	"nocorrect",
	"not",
	"or",
	"repeat",
	"select",
	"switch",
	"then",
	"time",
	"until",
	"while"
]);
const quoteWord = (format, value, program) => {
	switch (format) {
		case "posix": return program && reservedWords.has(value) ? `'${value}'` : quotePosix(value);
		case "powershell": return quotePowerShell(value);
		case "windows": return program && !value.includes("\"") ? quoteWindowsProgram(value) : quoteWindowsArgument(value);
	}
};
const joinWords = (format, quoted) => format === "powershell" ? `& ${quoted.join(" ")}` : quoted.join(" ");
const posixSafe = /^[A-Za-z0-9_@+:,./-]+$/;
const quotePosix = (value) => posixSafe.test(value) ? value : `'${value.replace(/['\\]/g, (char) => `'\\${char}'`)}'`;
const quotePowerShell = (value) => `'${value.replace(/['\u2018\u2019\u201A\u201B]/g, "$&$&")}'`;
const windowsNeedsQuotes = /[ \t\n\v"]/;
const quoteWindowsArgument = (value) => {
	if (value.length > 0 && !windowsNeedsQuotes.test(value)) return value;
	let out = "\"";
	let backslashes = 0;
	for (const char of value) if (char === "\\") backslashes++;
	else if (char === "\"") {
		out += "\\".repeat(backslashes * 2 + 1) + "\"";
		backslashes = 0;
	} else {
		out += "\\".repeat(backslashes) + char;
		backslashes = 0;
	}
	return out + "\\".repeat(backslashes * 2) + "\"";
};
const quoteWindowsProgram = (value) => value.length > 0 && !/[ \t]/.test(value) ? value : `"${value}"`;
const controlCharacters = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;
const controlEscapes = {
	"\n": "\\n",
	"\r": "\\r",
	"	": "\\t"
};
const escapeControlCharacters = (value) => value.replace(controlCharacters, (char) => controlEscapes[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
const operators = "|&;<>()";
const globs = "*?[";
const expansionStart = /[A-Za-z_0-9{(@*#?$!'"-]/;
const quotedExpansionStart = /[A-Za-z_0-9{(@*#?$!-]/;
const assignmentName = /^[A-Za-z_][A-Za-z0-9_]*\+?$/;
const isBlank = (char) => char === " " || char === "	" || char === "\n";
const unsupportedSyntax = (char, next, wordStart) => {
	if (operators.includes(char)) return `The operator "${char}" needs a shell`;
	if (char === "`") return "Command substitution needs a shell";
	if (char === "$" && next !== void 0 && expansionStart.test(next)) return `The expansion "$${next}" needs a shell`;
	if (globs.includes(char)) return `The glob character "${char}" needs a shell`;
	if (!wordStart) return void 0;
	if (char === "#") return "A comment needs a shell";
	if (char === "~") return "Tilde expansion needs a shell";
	if (char === "=" && next !== void 0 && !isBlank(next)) return "A leading \"=\" is expanded by zsh";
};
const parseTemplate$1 = (texts, values) => {
	const words = [];
	let word = [];
	let plain = true;
	let braceDepth = 0;
	let quote = void 0;
	let quotePart = 0;
	let part = 0;
	const error = (reason, message, at = part) => fail$8(new CommandLineError({
		reason,
		message: `${message} in template part ${at}`
	}));
	const endWord = () => {
		if (word.length === 0) return;
		const value = word.map(unwrap$2).join("");
		words.push(word.length === 1 && isRedacted(word[0]) ? word[0] : word.some(isRedacted) ? make$14(value) : value);
		word = [];
		plain = true;
		braceDepth = 0;
	};
	const scan = (text) => {
		for (let i = 0; i < text.length; i++) {
			const char = text[i];
			const next = text[i + 1];
			if (quote === "'") {
				if (char === "'") quote = void 0;
				else word.push(char);
			} else if (quote === "\"") {
				if (char === "\"") quote = void 0;
				else if (char === "\\" && next !== void 0 && "$`\"\\\n".includes(next)) {
					if (next !== "\n") word.push(next);
					i++;
				} else if (char === "`") return error("UnsupportedSyntax", "Command substitution needs a shell");
				else if (char === "$" && next !== void 0 && quotedExpansionStart.test(next)) return error("UnsupportedSyntax", `The expansion "$${next}" needs a shell`);
				else word.push(char);
			} else if (isBlank(char)) endWord();
			else if (char === "\\") {
				if (next === void 0) return error("InvalidEscape", "A trailing backslash escapes nothing");
				if (next !== "\n") {
					word.push(next);
					plain = false;
				}
				i++;
			} else if (char === "'" || char === "\"") {
				quote = char;
				quotePart = part;
				word.push("");
				plain = false;
			} else {
				const unsupported = unsupportedSyntax(char, next, word.length === 0);
				if (unsupported !== void 0) return error("UnsupportedSyntax", unsupported);
				if (char === "{") braceDepth++;
				else if (char === "}") {
					if (braceDepth > 0) braceDepth--;
				} else if (braceDepth > 0 && (char === "," || char === "." && next === ".")) return error("UnsupportedSyntax", "Brace expansion needs a shell");
				else if (char === "=" && words.length === 0 && plain && assignmentName.test(word.join(""))) return error("UnsupportedSyntax", "A variable assignment needs a shell");
				word.push(char);
			}
		}
	};
	for (; part < texts.length; part++) {
		const failure = scan(texts[part]);
		if (failure !== void 0) return failure;
		if (part === values.length) break;
		const expression = values[part];
		if (Array.isArray(expression)) {
			const after = texts[part + 1][0];
			if (word.length > 0 || (after === void 0 ? part + 1 < values.length : !isBlank(after))) return error("UnsupportedSyntax", "An interpolated array must be a separate argument");
			for (const item of expression) words.push(toWord(item));
		} else {
			word.push(toWord(expression));
			plain = false;
		}
	}
	if (quote !== void 0) return error("UnterminatedQuote", "The quote is not closed", quotePart);
	endWord();
	return succeed$5(words);
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/process/ChildProcess.js
/**
* Describes child processes before they are started.
*
* A `Command` stores the executable, arguments, environment, standard streams,
* working directory, and other process options. Commands can also be piped
* together. A command is an `Effect`; running it asks the
* `ChildProcessSpawner` service to start the process and returns a
* `ChildProcessHandle`.
*
* @stability unstable
* @since 4.0.0
*/
const TypeId$10 = "~effect/process/ChildProcess";
const Proto$5 = {
	.../*#__PURE__*/ Prototype({
		label: "Command",
		evaluate(fiber) {
			return getUnsafe(fiber.context, ChildProcessSpawner).spawn(this);
		}
	}),
	[TypeId$10]: TypeId$10
};
const makeStandardCommand = (command, args, options) => Object.assign(Object.create(Proto$5), {
	_tag: "StandardCommand",
	command,
	args,
	options
});
/**
* Create a command from a template literal, options + template, or array form.
*
* **Details**
*
* This function supports three calling conventions:
* 1. Template literal: `make\`npm run build\``
* 2. Options + template literal: `make({ cwd: "/app" })\`npm run build\``
* 3. Array form: `make("npm", ["run", "build"], options?)`
*
* Templates are split with `CommandLine.template`: quotes group words, each
* `${}` value is one literal argument, and an argument that contains a
* `Redacted` value stays `Redacted`. Arguments in the array form can be
* `Redacted` too.
*
* With the `shell` option, the template text is the shell script and is kept
* as written.
*
* **Gotchas**
*
* - A template is parsed when `make` is called. Shell syntax such as `|`,
*   `$HOME`, `*` or `~` throws a `CommandLine.CommandLineError`: quote it, or
*   pass the value with `${}`.
* - A template with the `shell` option cannot contain `${}` values, because
*   their quoting depends on the shell. Build the script with
*   `CommandLine.quote` and pass it as a string.
* - The program name, the first word, cannot be `Redacted`.
* - A NUL character in the command, an argument or an `env` value fails with
*   a `BadArgument` error when the command is spawned.
*
* **Example** (Creating commands)
*
* ```ts import.meta.vitest
* import { ChildProcess } from "effect/process"
*
* // Template literal form; quotes group words
* const cmd1 = ChildProcess.make`echo "hello world"`
*
* // With options
* const cmd2 = ChildProcess.make({ cwd: "/tmp" })`ls -la`
*
* // Array form
* const cmd3 = ChildProcess.make("git", ["status"])
*
* const result = [cmd1.args[0], cmd2.options.cwd, cmd3.args[0]] // => ["hello world", "/tmp", "status"]
* ```
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$13 = function make(...args) {
	if (isTemplateString(args[0])) {
		const [templates, ...expressions] = args;
		const [command, cmdArgs] = parseTemplate(templates, expressions);
		return makeStandardCommand(command, cmdArgs, {});
	}
	if (typeof args[0] === "object" && !Array.isArray(args[0]) && !isTemplateString(args[0])) {
		const options = args[0];
		return function(templates, ...expressions) {
			if (options.shell !== void 0 && options.shell !== false) return makeStandardCommand(shellScript(templates, expressions), [], options);
			const [command, cmdArgs] = parseTemplate(templates, expressions);
			return makeStandardCommand(command, cmdArgs, options);
		};
	}
	if (typeof args[0] === "string" && !Array.isArray(args[1])) {
		const [command, options = {}] = args;
		return makeStandardCommand(command, [], options);
	}
	const [command, cmdArgs = [], options = {}] = args;
	return makeStandardCommand(command, cmdArgs, options);
};
const isTemplateString = (u) => Array.isArray(u) && "raw" in u && Array.isArray(u.raw);
/**
* Parses an fd name like "fd3" to its numeric index.
* Returns undefined if the name is invalid.
*
* @stability unstable
* @category converting
* @since 4.0.0
*/
const parseFdName = (name) => {
	const match = /^fd(\d+)$/.exec(name);
	if (match === null) return void 0;
	const fd = parseInt(match[1], 10);
	return fd >= 3 ? fd : void 0;
};
/**
* Create an fd name from its numeric index.
*
* @stability unstable
* @category converting
* @since 4.0.0
*/
const fdName = (fd) => `fd${fd}`;
const parseTemplate = (templates, expressions) => {
	const [program = "", ...args] = getOrThrow(template(templates, ...expressions));
	if (typeof program !== "string") throw new CommandLineError({
		reason: "InvalidArgument",
		message: "The program name of a command cannot be Redacted"
	});
	return [program, args];
};
const shellScript = (templates, expressions) => {
	if (expressions.length > 0) throw new CommandLineError({
		reason: "UnsupportedSyntax",
		message: "A shell template cannot interpolate values; build the script with CommandLine.quote"
	});
	const script = templates[0];
	if (script === void 0) throw new CommandLineError({
		reason: "InvalidEscape",
		message: "Template part 0 contains an invalid escape sequence"
	});
	return script;
};
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/internal/nodeChildProcessSpawner.js
const buildSpawnOptions = (options, base, platform) => {
	const detached = options.detached ?? platform !== "win32";
	return {
		...base,
		detached,
		shell: options.shell,
		windowsHide: options.windowsHide ?? !detached
	};
};
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/internal/utils.js
/** @internal */
const handleErrnoException = (module, method) => (err, [path]) => {
	let reason = "Unknown";
	switch (err.code) {
		case "ENOENT":
			reason = "NotFound";
			break;
		case "EACCES":
		case "EPERM":
			reason = "PermissionDenied";
			break;
		case "EEXIST":
			reason = "AlreadyExists";
			break;
		case "EISDIR":
			reason = "BadResource";
			break;
		case "ENOTDIR":
			reason = "BadResource";
			break;
		case "EBUSY":
			reason = "Busy";
			break;
		case "ENOTEMPTY":
			reason = "DirectoryNotEmpty";
			break;
		case "ELOOP": reason = "BadResource";
	}
	return systemError({
		_tag: reason,
		module,
		method,
		pathOrDescriptor: path,
		syscall: err.syscall,
		cause: err
	});
};
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/internal/stream.js
const destroyStream = (stream, cleanup, onDestroyed) => {
	if (!("closed" in stream)) {
		cleanup();
		onDestroyed?.();
		return;
	}
	const onDone = () => {
		clearImmediate(immediate);
		stream.off("error", onDone);
		stream.off("close", onDone);
		onDestroyed?.();
	};
	const onClosed = () => {
		if (stream.closed) onDone();
		else {
			immediate = setImmediate(onClosed);
			if (!onDestroyed) immediate.unref();
		}
	};
	let immediate = setImmediate(onClosed);
	if (!onDestroyed) immediate.unref();
	stream.once("error", onDone);
	stream.once("close", onDone);
	cleanup();
	if (!stream.closed) stream.destroy();
};
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeSink.js
/**
* Creates a `Sink` that writes chunks to a Node writable stream, respecting
* backpressure and mapping writable errors with `onError`. Unless `endOnDone`
* is `false`, the writable is ended on completion and destroyed on upstream
* failure or interruption.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromWritable = (options) => fromChannel$1(mapDone(fromWritableChannel(options), (_) => [_]));
/**
* Creates a `Channel` that pulls chunks from upstream and writes them to a
* Node writable stream, respecting backpressure. Unless `endOnDone` is
* `false`, the writable is ended when upstream is done and destroyed on
* upstream failure or interruption.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromWritableChannel = (options) => fromTransform$1((pull) => {
	const writable = options.evaluate();
	const write = pullIntoWritable({
		...options,
		writable,
		pull
	});
	return succeed$1(options.endOnDone === false ? write : onError(write, (cause) => isDoneCause(cause) ? void_ : releaseWritable(writable)));
});
const releaseWritable = (writable) => callback$1((resume) => {
	const onDestroyed = () => resume(void_);
	if (writable.closed) {
		const cleanup = finished(writable, { readable: false }, () => {
			cleanup();
			onDestroyed();
		});
	} else destroyStream(writable, constVoid, onDestroyed);
});
/**
* Writes Effect chunks into a Node writable stream.
*
* **When to use**
*
* Use to implement custom Node stream adapters that already have an upstream
* pull and need direct control over a writable stream.
*
* **Details**
*
* The loop waits for `drain` when needed, fails on writable errors, and ends
* the writable on upstream completion unless `endOnDone` is `false`.
*
* @stability unstable
* @category converting
* @since 4.0.0
*/
const pullIntoWritable = (options) => withFiber((fiber) => {
	const dispatcher = fiber.currentDispatcher;
	const completion = makeUnsafe$6();
	const failure = makeUnsafe$6();
	const onError = (error) => doneUnsafe(failure, failSync(() => options.onError(error)));
	let errorEmitted = false;
	const onStreamError = (error) => {
		errorEmitted = true;
		onError(error);
	};
	options.writable.on("error", onStreamError);
	const cleanup = finished(options.writable, { readable: false }, (error) => {
		if (error) onError(error);
		else doneUnsafe(completion, void_);
	});
	return options.pull.pipe(flatMap$1((chunk) => {
		let i = 0;
		return callback$1((resume) => {
			let cancelled = false;
			const onFinish = () => dispatcher.scheduleTask(loop, 0);
			const loop = () => {
				options.writable.off("drain", loop);
				options.writable.off("finish", onFinish);
				for (; i < chunk.length;) {
					if (cancelled) return;
					if (!options.writable.write(chunk[i++], options.encoding, (error) => {
						if (!error) return;
						if (options.writable.closed) onError(error);
						else dispatcher.scheduleTask(() => onError(error), 0);
					})) {
						if (!cancelled) {
							options.writable.once("drain", loop);
							options.writable.once("finish", onFinish);
						}
						return;
					}
				}
				if (!cancelled) resume(void_);
			};
			loop();
			return sync(() => {
				cancelled = true;
				options.writable.off("drain", loop);
				options.writable.off("finish", onFinish);
			});
		});
	}), forever({ disableYield: true }), options.endOnDone !== false ? catchDone((_) => {
		options.writable.end();
		return andThen(_await(completion), done(_));
	}) : identity, raceFirst(_await(failure)), ensuring(sync(() => {
		cleanup();
		const removeErrorListener = () => {
			options.writable.off("error", onStreamError);
			options.writable.off("error", removeErrorListener);
			options.writable.off("close", removeErrorListener);
		};
		if (options.writable.errored && !options.writable.closed && !errorEmitted) {
			options.writable.once("error", removeErrorListener);
			options.writable.once("close", removeErrorListener);
		} else removeErrorListener();
	})));
});
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeStream.js
/**
* Adapters between Node streams and Effect streams, channels, and readables.
*
* This module is the stream boundary for Node APIs. It wraps `Readable` and
* `Duplex` values as Effect `Stream`s and `Channel`s, pipes Effect streams
* through Node duplex streams, exposes an Effect `Stream` back to Node as a
* `Readable`, and collects readable payloads into strings, array buffers, or
* `Uint8Array`s with optional byte limits.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Converts a Node readable stream into an Effect `Stream`, reading chunks with
* independent read sizes and batch limits, mapping stream errors with `onError`,
* and destroying the readable on completion unless `closeOnDone` is `false`.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromReadable = (options) => fromChannel(fromReadableChannel(options));
/**
* Creates a `Channel` that pulls chunks from a Node readable stream, mapping
* errors with `onError` and destroying the readable on completion unless
* `closeOnDone` is `false`.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromReadableChannel = (options) => fromTransform$1((_, scope) => readableToPullUnsafe({
	scope,
	readable: options.evaluate(),
	onError: options.onError ?? defaultOnError,
	chunkSize: options.chunkSize,
	readSize: options.readSize,
	closeOnDone: options.closeOnDone
}));
const readableToPullUnsafe = (options) => {
	const readable = options.readable;
	const chunkSize = options.chunkSize ?? 4096;
	const closeOnDone = options.closeOnDone ?? true;
	const exit = options.exit ?? make$24(void 0);
	const latch = options.latch ?? makeUnsafe$3(false);
	function onReadable() {
		latch.openUnsafe();
	}
	readable.on("readable", onReadable);
	const cleanup = finished(readable, {
		readable: true,
		writable: false
	}, (error) => {
		exit.current ??= fail$6(error ? options.onError(error) : Done());
		latch.openUnsafe();
	});
	const pull = suspend$2(function loop() {
		let item = options.readable.read(options.readSize);
		if (item === null) {
			if (exit.current) return exit.current;
			if (readable.readableEnded) return fail$3(Done());
			latch.closeUnsafe();
			return flatMap$1(latch.await, loop);
		}
		const chunk = of(item);
		while (chunk.length < chunkSize) {
			item = options.readable.read(options.readSize);
			if (item === null) break;
			chunk.push(item);
		}
		return succeed$1(chunk);
	});
	return as(addFinalizer$1(options.scope, sync(() => {
		readable.off("readable", onReadable);
		if (closeOnDone) destroyStream(readable, cleanup);
		else cleanup();
	})), pull);
};
const defaultOnError = (error) => new UnknownError(error);
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeChildProcessSpawner.js
const toError = (error) => error instanceof globalThis.Error ? error : new globalThis.Error(String(error));
const toPlatformError = (method, error, command) => {
	const { commands } = flattenCommand(command);
	const format = globalThis.process.platform === "win32" ? "windows" : "posix";
	const commandStr = commands.map((cmd) => display([cmd.command, ...cmd.args], { format })).join(" | ");
	return handleErrnoException("ChildProcess", method)(error, [commandStr]);
};
const unwrap$1 = (value$7) => isRedacted(value$7) ? value(value$7) : value$7;
const findNulCharacter = (command) => {
	if (command.command.includes("\0")) return "The command contains a NUL character";
	const index = command.args.findIndex((arg) => unwrap$1(arg).includes("\0"));
	if (index !== -1) return `Argument ${index + 1} contains a NUL character`;
	for (const [name, value] of Object.entries(command.options.env ?? {})) if (value !== void 0 && unwrap$1(value).includes("\0")) return `The environment variable ${name} contains a NUL character`;
};
const makePipeline = () => ({
	failure: makeUnsafe$6(),
	feeders: []
});
const settlePipeline = (pipeline, exitStatus) => cached(raceFirst(_await(pipeline.failure), tap(exitStatus, () => awaitAll(pipeline.feeders))).pipe(flatMap$1((status) => isDoneUnsafe(pipeline.failure) ? _await(pipeline.failure) : succeed$1(status))));
const toExitCode = (status, command) => {
	if (status._tag === "Exited") return succeed$1(status.code);
	const error = new globalThis.Error(`Process interrupted due to receipt of signal: '${status.signal}'`);
	return fail$3(toPlatformError("exitCode", error, command));
};
const processGroupGraceMillis = 1e3;
const processGroupPollIntervalMillis = 10;
const handleInputErrors = (writable) => {
	const onError = () => {};
	writable.on("error", onError);
	writable.once("close", () => writable.off("error", onError));
};
/** Node has recorded the leader's exit, after which its PID may be reused by an unrelated process. */
const hasExited = (childProcess) => childProcess.exitCode !== null || childProcess.signalCode !== null;
/** Only a detached POSIX child leads its own process group. */
const ownsProcessGroup = (command) => globalThis.process.platform !== "win32" && command.options.detached !== false;
/**
* The process group exists but has no member that can be signalled, such as
* on macOS when its remaining members are zombies.
*/
const isUnsignallableProcessGroup = (error) => error?.code === "EPERM";
/**
* The leader has not exited, or a member of its process group still exists. A
* process whose exit status can no longer be observed is not reported alive,
* since it may have exited and its ID been reused.
*/
const isProcessAlive = (command, childProcess) => {
	if (childProcess.lost === true) return false;
	if (!hasExited(childProcess)) return true;
	if (!ownsProcessGroup(command)) return false;
	try {
		globalThis.process.kill(-childProcess.pid, 0);
		return true;
	} catch (error) {
		return isUnsignallableProcessGroup(error);
	}
};
const taskkill = (childProcess, onExit = () => {}) => {
	if (hasExited(childProcess)) {
		onExit(null);
		return;
	}
	NodeChildProcess.execFile("taskkill", [
		"/pid",
		String(childProcess.pid),
		"/T",
		"/F"
	], { windowsHide: true }, onExit);
};
const spawnDirect = (command, args, options, halfOpen) => {
	const childProcess = NodeChildProcess.spawn(command, args, options);
	for (const fd of halfOpen) {
		const stream = childProcess.stdio[fd];
		if (stream && "allowHalfOpen" in stream) stream.allowHalfOpen = true;
	}
	return childProcess;
};
/**
* Layer that provides the `NodeChildProcessSpawner` implementation.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layer$9 = /*#__PURE__*/ effect(ChildProcessSpawner, /*#__PURE__*/ (/* @__PURE__ */ fnUntraced(function* (prepareSpawn, supportsInheritedFds) {
	const fs = yield* FileSystem;
	const path = yield* Path$1;
	const resolveWorkingDirectory = fnUntraced(function* (options) {
		if (isUndefined(options.cwd)) return void 0;
		yield* fs.access(options.cwd);
		return path.resolve(options.cwd);
	});
	const resolveEnvironment = (options) => {
		if (options.env === void 0) return void 0;
		const env = options.extendEnv === true ? { ...globalThis.process.env } : {};
		for (const [key, value] of Object.entries(options.env)) if (value === void 0) delete env[key];
		else env[key] = unwrap$1(value);
		return env;
	};
	const inputToStdioOption = (input) => isStream(input) ? "pipe" : input;
	const outputToStdioOption = (input) => isSink(input) ? "pipe" : input;
	const resolveStdinOption = (options) => {
		const defaultConfig = {
			stream: "pipe",
			encoding: "utf-8",
			endOnDone: true
		};
		if (isUndefined(options.stdin)) return defaultConfig;
		if (typeof options.stdin !== "object" || isStream(options.stdin)) return {
			...defaultConfig,
			stream: options.stdin
		};
		return {
			stream: options.stdin.stream,
			encoding: options.stdin.encoding ?? defaultConfig.encoding,
			endOnDone: options.stdin.endOnDone ?? defaultConfig.endOnDone
		};
	};
	const resolveOutputOption = (options, streamName) => {
		const option = options[streamName];
		if (isUndefined(option)) return { stream: "pipe" };
		if (typeof option !== "object" || isSink(option)) return { stream: option };
		return { stream: option.stream ?? "pipe" };
	};
	const resolveAdditionalFds = (options) => {
		if (isUndefined(options.additionalFds)) return [];
		const result = [];
		for (const [name, config] of Object.entries(options.additionalFds)) {
			const fd = parseFdName(name);
			if (isNotUndefined(fd)) result.push({
				fd,
				config
			});
		}
		return result.sort((a, b) => a.fd - b.fd);
	};
	const buildStdioArray = (stdinConfig, stdoutConfig, stderrConfig, additionalFds) => {
		const stdio = [
			inputToStdioOption(stdinConfig.stream),
			outputToStdioOption(stdoutConfig.stream),
			outputToStdioOption(stderrConfig.stream)
		];
		if (additionalFds.length === 0) return stdio;
		const maxFd = additionalFds.reduce((max, { fd }) => Math.max(max, fd), 2);
		for (let i = 3; i <= maxFd; i++) stdio[i] = "ignore";
		for (const { config, fd } of additionalFds) stdio[fd] = typeof config === "number" ? config : "pipe";
		return stdio;
	};
	const findInvalidFd = (stdio) => {
		const fd = stdio.findIndex((io) => typeof io === "number" && (!supportsInheritedFds || !(Number.isInteger(io) && io >= 0)));
		if (fd === -1) return void 0;
		if (!supportsInheritedFds) return "Numeric file descriptors are unsupported by NodeChildProcessSpawner.layerProxyProcess";
		return `Invalid ${[
			"stdin",
			"stdout",
			"stderr"
		][fd] ?? fdName(fd)} file descriptor: ${stdio[fd]}`;
	};
	const runInputStream = (stream, sink, inputFailure) => forkScoped(run$1(tapError(stream, (error) => fail$5(inputFailure, error)), sink));
	const sourceFd = (from) => from === "all" ? "all" : from === "stderr" ? 2 : parseFdName(from ?? "stdout") ?? 1;
	const isDiscarded = (forwarded, fd) => forwarded !== void 0 && (forwarded === "all" ? fd > 2 : fd !== forwarded);
	const feedUnforwardedSink = (readable, stream, sink, pipeline) => run$1(stream, sink).pipe(catchCause((cause) => failCause$3(pipeline.failure, cause)), ensuring(sync(() => readable.unpipe().resume())), forkScoped, map$3((fiber) => {
		pipeline.feeders.push(fiber);
	}));
	const setupAdditionalFds = fnUntraced(function* (command, childProcess, additionalFds, pipeline, forwarded) {
		const inputFailure = pipeline.failure;
		if (additionalFds.length === 0) return {
			getInputFd: () => drain,
			getOutputFd: () => empty$1
		};
		const inputSinks = /* @__PURE__ */ new Map();
		const outputStreams = /* @__PURE__ */ new Map();
		const setupInput = (fd, nodeStream, stream) => suspend$2(() => {
			let sink = drain;
			if (nodeStream && "write" in nodeStream) {
				handleInputErrors(nodeStream);
				sink = fromWritable({
					evaluate: () => nodeStream,
					onError: (error) => toPlatformError(`fromWritable(fd${fd})`, toError(error), command)
				});
			}
			if (stream) return map$3(runInputStream(stream, sink, inputFailure), () => {
				inputSinks.set(fd, sink);
			});
			inputSinks.set(fd, sink);
			return void_;
		});
		const setupOutput = (fd, nodeStream, sink) => {
			const discarded = isDiscarded(forwarded, fd);
			if (discarded && !sink) {
				if (nodeStream && "read" in nodeStream) nodeStream.on("error", () => {}).resume();
				return void_;
			}
			let stream = empty$1;
			if (nodeStream && "read" in nodeStream) {
				const passThrough = new PassThrough();
				let error = void 0;
				passThrough.on("error", (cause) => {
					error ??= cause;
				});
				nodeStream.on("error", (cause) => passThrough.destroy(cause));
				nodeStream.pipe(passThrough);
				const onError = (cause) => toPlatformError(`fromReadable(fd${fd})`, toError(cause), command);
				stream = suspend(() => error === void 0 ? fromReadable({
					evaluate: () => passThrough,
					onError
				}) : fail$1(onError(error)));
			}
			if (discarded) return nodeStream && "read" in nodeStream && sink ? feedUnforwardedSink(nodeStream, stream, sink, pipeline) : void_;
			if (sink) stream = transduce(stream, sink);
			outputStreams.set(fd, stream);
			return void_;
		};
		for (const { config, fd } of additionalFds) {
			if (typeof config === "number") continue;
			const nodeStream = childProcess.stdio[fd];
			switch (config.type) {
				case "input":
					yield* setupInput(fd, nodeStream, config.stream);
					break;
				case "output":
					yield* setupOutput(fd, nodeStream, config.sink);
					break;
				case "duplex":
					yield* setupOutput(fd, nodeStream, config.sink);
					yield* setupInput(fd, nodeStream, config.stream);
			}
		}
		return {
			getInputFd: (fd) => inputSinks.get(fd) ?? drain,
			getOutputFd: (fd) => outputStreams.get(fd) ?? empty$1
		};
	});
	const setupChildStdin = (command, childProcess, config, inputFailure) => suspend$2(() => {
		let sink = drain;
		if (isNotNull(childProcess.stdin)) {
			handleInputErrors(childProcess.stdin);
			sink = fromWritable({
				evaluate: () => childProcess.stdin,
				onError: (error) => toPlatformError("fromWritable(stdin)", toError(error), command),
				endOnDone: config.endOnDone,
				encoding: config.encoding
			});
		}
		if (isStream(config.stream)) return as(runInputStream(config.stream, sink, inputFailure), sink);
		return succeed$1(sink);
	});
	const setupChildOutputStreams = (command, childProcess, stdoutConfig, stderrConfig) => {
		let stdout = childProcess.stdout ? (() => {
			const passThrough = new PassThrough();
			childProcess.stdout.on("error", (error) => passThrough.destroy(error));
			childProcess.stdout.pipe(passThrough);
			return fromReadable({
				evaluate: () => passThrough,
				onError: (error) => toPlatformError("fromReadable(stdout)", toError(error), command)
			});
		})() : empty$1;
		let stderr = childProcess.stderr ? (() => {
			const passThrough = new PassThrough();
			childProcess.stderr.on("error", (error) => passThrough.destroy(error));
			childProcess.stderr.pipe(passThrough);
			return fromReadable({
				evaluate: () => passThrough,
				onError: (error) => toPlatformError("fromReadable(stderr)", toError(error), command)
			});
		})() : empty$1;
		if (isSink(stdoutConfig.stream)) stdout = transduce(stdout, stdoutConfig.stream);
		if (isSink(stderrConfig.stream)) stderr = transduce(stderr, stderrConfig.stream);
		const all = merge(stdout, stderr);
		return {
			stdout,
			stderr,
			all
		};
	};
	const spawn = (spawnProcess, command, spawnOptions, halfOpen) => callback$1((resume) => {
		const deferred = makeUnsafe$6();
		const onError = (error) => {
			const err = toError(error);
			if (command.args.some(isRedacted)) Object.assign(err, { spawnargs: [command.command, ...command.args.map((arg) => isRedacted(arg) ? "<redacted>" : arg)] });
			resume(fail$3(toPlatformError("spawn", err, command)));
		};
		let handle;
		try {
			handle = spawnProcess(command.command, command.args.map(unwrap$1), spawnOptions, halfOpen);
		} catch (error) {
			onError(error);
			return;
		}
		handle.on("error", onError);
		handle.on("exit", (...args) => {
			doneUnsafe(deferred, succeed$3(args));
		});
		handle.on("lost", (error) => {
			doneUnsafe(deferred, fail$6(toPlatformError("exitCode", error, command)));
		});
		handle.on("spawn", () => {
			resume(succeed$1([handle, deferred]));
		});
		return sync(() => {
			handle.kill("SIGTERM");
		});
	});
	const killProcessGroup = (command, childProcess, signal) => {
		if (globalThis.process.platform === "win32") return callback$1((resume) => {
			taskkill(childProcess, (error) => {
				if (error) resume(fail$3(toPlatformError("kill", toError(error), command)));
				else resume(void_);
			});
		});
		return try_({
			try: () => {
				globalThis.process.kill(-childProcess.pid, signal);
			},
			catch: (error) => toPlatformError("kill", toError(error), command)
		});
	};
	const killProcessGroupOnExit = (childProcess, signal) => {
		try {
			globalThis.process.kill(-childProcess.pid, signal);
		} catch {}
	};
	const killProcess = (command, childProcess, signal) => try_({
		try: () => {
			if (!childProcess.kill(signal)) throw new globalThis.Error("Failed to kill child process");
		},
		catch: (error) => toPlatformError("kill", toError(error), command)
	});
	/**
	* Waits for the leader and its process group, bounded by native time. Stops
	* waiting when the exit status can no longer be observed.
	*/
	const awaitProcessExit = (command, childProcess, timeoutMillis) => callback$1((resume) => {
		const deadline = Date.now() + timeoutMillis;
		let timer;
		const stop = () => {
			clearTimeout(timer);
			childProcess.removeListener("exit", poll);
			childProcess.removeListener("lost", poll);
		};
		const poll = () => {
			clearTimeout(timer);
			if (Date.now() >= deadline || !isProcessAlive(command, childProcess)) {
				stop();
				resume(void_);
				return;
			}
			timer = setTimeout(poll, processGroupPollIntervalMillis);
		};
		childProcess.on("exit", poll);
		childProcess.on("lost", poll);
		poll();
		return sync(stop);
	});
	const terminateProcessGroup = fnUntraced(function* (command, childProcess, exitSignal, options) {
		const signalGroup = (signal) => globalThis.process.platform === "win32" || ownsProcessGroup(command) ? killProcessGroup(command, childProcess, signal).pipe(catch_((error) => hasExited(childProcess) && isUnsignallableProcessGroup(error.cause) ? void_ : killProcess(command, childProcess, signal))) : killProcess(command, childProcess, signal);
		yield* signalGroup(options?.killSignal ?? "SIGTERM");
		if (isUndefined(options?.forceKillAfter)) {
			yield* _await(exitSignal);
			yield* awaitProcessExit(command, childProcess, processGroupGraceMillis);
		} else {
			yield* awaitProcessExit(command, childProcess, toMillis(options.forceKillAfter));
			if (isProcessAlive(command, childProcess)) {
				yield* signalGroup("SIGKILL");
				yield* awaitProcessExit(command, childProcess, processGroupGraceMillis);
			}
		}
		yield* _await(exitSignal);
	});
	const getSourceStream = (handle, fd) => fd === "all" ? handle.all : fd === 1 ? handle.stdout : fd === 2 ? handle.stderr : handle.getOutputFd(fd);
	const spawnCommand = fnUntraced(function* (cmd, forwarded, parent) {
		switch (cmd._tag) {
			case "StandardCommand": {
				if (cmd.options.shell !== void 0 && cmd.options.shell !== false && cmd.args.length > 0) return yield* fail$3(badArgument({
					module: "ChildProcess",
					method: "spawn",
					description: "The shell option cannot be combined with arguments; pass the whole script as the command"
				}));
				const stdinConfig = resolveStdinOption(cmd.options);
				const stdoutConfig = resolveOutputOption(cmd.options, "stdout");
				const stderrConfig = resolveOutputOption(cmd.options, "stderr");
				const resolvedAdditionalFds = resolveAdditionalFds(cmd.options);
				const stdio = buildStdioArray(stdinConfig, stdoutConfig, stderrConfig, resolvedAdditionalFds);
				for (const [fd, config] of [[1, stdoutConfig], [2, stderrConfig]]) if (isDiscarded(forwarded, fd) && !isSink(config.stream) && (stdio[fd] === "pipe" || stdio[fd] === "overlapped")) stdio[fd] = "ignore";
				const invalidArgument = findNulCharacter(cmd) ?? findInvalidFd(stdio);
				if (invalidArgument !== void 0) return yield* fail$3(badArgument({
					module: "ChildProcess",
					method: "spawn",
					description: invalidArgument
				}));
				let isReferenced = true;
				const cwd = yield* resolveWorkingDirectory(cmd.options);
				const env = resolveEnvironment(cmd.options);
				const halfOpen = resolvedAdditionalFds.flatMap(({ config, fd }) => typeof config === "object" && config.type === "duplex" ? [fd] : []);
				const releaseProcess = fnUntraced(function* (childProcess, exitSignal) {
					if (childProcess.lost === true || !isReferenced) return;
					if (isDoneUnsafe(exitSignal)) {
						const [code] = yield* orDie(_await(exitSignal));
						if ((code === 0 || isNull(code)) && !ownsProcessGroup(cmd)) return;
					}
					yield* ignore(terminateProcessGroup(cmd, childProcess, exitSignal, cmd.options));
				});
				const spawnProcess = yield* prepareSpawn;
				const inputScope = makeUnsafe$5();
				const [childProcess, exitSignal] = yield* acquireRelease(spawn(spawnProcess, cmd, buildSpawnOptions(cmd.options, {
					cwd,
					env,
					stdio
				}, process.platform), halfOpen), ([childProcess, exitSignal], exit) => all$1([close(inputScope, exit), releaseProcess(childProcess, exitSignal)], {
					concurrency: "unbounded",
					discard: true
				}));
				const pid = ProcessId(childProcess.pid);
				if (ownsProcessGroup(cmd)) childProcess.on("exit", (code) => {
					if (isReferenced && code !== 0 && isNotNull(code)) killProcessGroupOnExit(childProcess, cmd.options.killSignal ?? "SIGTERM");
				});
				const reref = sync(() => {
					if (!isReferenced) {
						childProcess.ref();
						isReferenced = true;
					}
				});
				const unref = sync(() => {
					if (isReferenced) {
						childProcess.unref();
						isReferenced = false;
					}
					return reref;
				});
				const pipeline = parent ?? makePipeline();
				const inputFailure = pipeline.failure;
				const stdin = yield* provide$2(inputScope)(setupChildStdin(cmd, childProcess, stdinConfig, inputFailure));
				const { all, stderr, stdout } = setupChildOutputStreams(cmd, childProcess, isDiscarded(forwarded, 1) ? {} : stdoutConfig, isDiscarded(forwarded, 2) ? {} : stderrConfig);
				for (const [fd, readable, stream, config] of [[
					1,
					childProcess.stdout,
					stdout,
					stdoutConfig
				], [
					2,
					childProcess.stderr,
					stderr,
					stderrConfig
				]]) if (readable && isDiscarded(forwarded, fd) && isSink(config.stream)) yield* provide$2(inputScope)(feedUnforwardedSink(readable, stream, config.stream, pipeline));
				const { getInputFd, getOutputFd } = yield* provide$2(inputScope)(setupAdditionalFds(cmd, childProcess, resolvedAdditionalFds, pipeline, forwarded));
				const isRunning = suspend$2(() => isDoneUnsafe(exitSignal) ? as(_await(exitSignal), false) : succeed$1(true));
				const exitStatus = flatMap$1(raceFirst(_await(exitSignal), _await(inputFailure)), ([code, signal]) => {
					if (isDoneUnsafe(inputFailure)) return _await(inputFailure);
					if (isNotNull(code)) return succeed$1({
						_tag: "Exited",
						code: ExitCode(code)
					});
					return succeed$1({
						_tag: "Signaled",
						signal
					});
				});
				const exitCode = flatMap$1(exitStatus, (status) => toExitCode(status, cmd));
				const kill = (options) => terminateProcessGroup(cmd, childProcess, exitSignal, options);
				return makeHandle({
					pid,
					exitCode,
					exitStatus,
					isRunning,
					kill,
					stdin,
					stdout,
					stderr,
					all,
					getInputFd,
					getOutputFd,
					unref
				});
			}
			case "PipedCommand": {
				const { commands, pipeOptions } = flattenCommand(cmd);
				const [root, ...pipeline] = commands;
				const forwarded = pipeOptions.map((options) => sourceFd(options.from));
				const state = makePipeline();
				const handles = [yield* spawnCommand(root, forwarded[0], state)];
				for (let i = 0; i < pipeline.length; i++) {
					const command = pipeline[i];
					const options = pipeOptions[i] ?? {};
					const stdinConfig = resolveStdinOption(command.options);
					const sourceStream = getSourceStream(handles[handles.length - 1], forwarded[i]);
					const fd = parseFdName(options.to ?? "stdin");
					let stageOptions;
					if (isNotUndefined(fd)) {
						const fdName$1 = fdName(fd);
						const existingFds = command.options.additionalFds ?? {};
						const existingFd = existingFds[fdName$1];
						const fdConfig = typeof existingFd === "object" && existingFd.type === "duplex" ? {
							...existingFd,
							stream: sourceStream
						} : {
							type: "input",
							stream: sourceStream
						};
						stageOptions = {
							...command.options,
							additionalFds: {
								...existingFds,
								[fdName$1]: fdConfig
							}
						};
					} else stageOptions = {
						...command.options,
						stdin: {
							...stdinConfig,
							stream: sourceStream
						}
					};
					handles.push(yield* spawnCommand(make$13(command.command, command.args, stageOptions), forwarded[i + 1], state));
				}
				const handle = handles[handles.length - 1];
				const exitStatus = yield* settlePipeline(state, handle.exitStatus);
				const kill = (options) => forEach$1([...handles].reverse(), (handle) => ignore(handle.kill(options)), { discard: true });
				const unref = gen(function* () {
					const rerefs = [];
					for (const handle of handles) rerefs.push(yield* handle.unref);
					return forEach$1([...rerefs].reverse(), (reref) => reref, { discard: true });
				});
				return makeHandle({
					pid: handle.pid,
					exitCode: flatMap$1(exitStatus, (status) => toExitCode(status, commands[commands.length - 1])),
					exitStatus,
					isRunning: handle.isRunning,
					kill,
					stdin: handles[0].stdin,
					stdout: handle.stdout,
					stderr: handle.stderr,
					all: handle.all,
					getInputFd: handle.getInputFd,
					getOutputFd: handle.getOutputFd,
					unref
				});
			}
		}
	});
	return make$15((command) => spawnCommand(command));
}))(/*#__PURE__*/ succeed$1(spawnDirect), true));
/**
* Flattens a `Command` into an array of `StandardCommand`s along with pipe
* options for each connection.
*
* @stability unstable
* @category transforming
* @since 4.0.0
*/
const flattenCommand = (command) => {
	const commands = [];
	const pipeOptions = [];
	const flatten = (cmd) => {
		switch (cmd._tag) {
			case "StandardCommand":
				commands.push(cmd);
				break;
			case "PipedCommand":
				flatten(cmd.left);
				pipeOptions.push(cmd.options);
				flatten(cmd.right);
		}
	};
	flatten(command);
	if (commands.length === 0) throw new Error("flattenCommand produced empty commands array");
	const [first, ...rest] = commands;
	return {
		commands: [first, ...rest],
		pipeOptions
	};
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Ref.js
/**
* Stores fiber-safe mutable state inside Effect programs.
*
* A `Ref<A>` holds one value and exposes reads, writes, and atomic
* transformations as effects, so state changes compose with Effect's
* concurrency model. This module includes constructors, safe and unsafe reads,
* set and get-and-set helpers, update and modify helpers, and conditional
* update variants that leave the value unchanged when an `Option.none` result
* is returned.
*
* @stability stable
* @since 2.0.0
*/
const RefProto = {
	["~effect/Ref"]: { _A: identity },
	...PipeInspectableProto,
	toJSON() {
		return {
			_id: "Ref",
			ref: this.ref
		};
	}
};
/**
* Creates a new Ref with the specified initial value (unsafe version).
*
* **When to use**
*
* Use when you need immediate synchronous construction and can guarantee
* that creating the `Ref` outside of `Effect` is safe.
*
* **Gotchas**
*
* Prefer `Ref.make` for Effect-wrapped creation in Effect programs.
*
* **Example** (Creating a ref unsafely)
*
* ```ts import.meta.vitest
* import { Ref } from "effect"
*
* const counter = Ref.makeUnsafe(0)
* Ref.getUnsafe(counter) // => 0
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeUnsafe = (value) => {
	const self = Object.create(RefProto);
	self.ref = make$24(value);
	return self;
};
/**
* Creates a new Ref with the specified initial value.
*
* **When to use**
*
* Use to create a `Ref` for shared mutable state inside an Effect program.
*
* **Example** (Creating a ref)
*
* ```ts import.meta.vitest
* import { Effect, Ref } from "effect"
*
* const program = Effect.gen(function*() {
*   const ref = yield* Ref.make(42)
*   return yield* Ref.get(ref)
* })
*
* await Effect.runPromise(program) // => 42
* ```
*
* @see {@link makeUnsafe} for synchronous construction outside Effect code
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const make$12 = (value) => sync(() => makeUnsafe(value));
/**
* Updates the value of the Ref atomically using the given function.
*
* **When to use**
*
* Use to apply a `Ref` state transition without returning a value.
*
* **Example** (Updating a value)
*
* ```ts import.meta.vitest
* import { Effect, Ref } from "effect"
*
* const program = Effect.gen(function*() {
*   const counter = yield* Ref.make(5)
*
*   yield* Ref.update(counter, (n) => n * 2)
*   return yield* Ref.get(counter)
* })
*
* const program2 = Effect.gen(function*() {
*   const counter = yield* Ref.make(5)
*   yield* Ref.update(counter, (n: number) => n + 10)
*   return yield* Ref.get(counter)
* })
*
* await Effect.runPromise(program) // => 10
* await Effect.runPromise(program2) // => 15
* ```
*
* @see {@link updateAndGet} for returning the new value
* @see {@link getAndUpdate} for returning the previous value
*
* @stability stable
* @category mutations
* @since 2.0.0
*/
const update = /*#__PURE__*/ dual(2, (self, f) => sync(() => {
	self.ref.current = f(self.ref.current);
}));
({ ...BaseProto });
({ ...BaseProto });
BaseProto.toString, BaseProto[NodeInspectSymbol];
({ ...PipeInspectableProto });
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/interpreter.js
const flatMapTransformation = (result, current, f) => isSameExit(result) ? f(current) : flatMapEager(result, f);
function compileTransformation(transformation) {
	const apply = compileTransformationUnsafe(transformation);
	return (result, current, options) => {
		try {
			return apply(result, current, options);
		} catch (error) {
			return die$2(error);
		}
	};
}
function compileTransformationUnsafe(transformation) {
	if (transformation._tag === "Middleware") return (result, current, options) => {
		const transformed = isSameExit(result) ? transformation.decode(succeed(toOption(current)), options) : transformation.decode(mapEager(result, toOption), options);
		return fromOptionalEffect(transformed);
	};
	const getter = transformation.decode;
	switch (getter._tag) {
		case "Passthrough": return (result, current) => isSameExit(result) ? succeed(current) : result;
		case "Transform": {
			const transform = (value) => value === missing ? missingExit : succeed(getter.transform(value));
			return (result, current) => flatMapTransformation(result, current, transform);
		}
		case "TransformOptional": {
			const transform = (value) => fromOptionExit(getter.transform(toOption(value)));
			return (result, current) => flatMapTransformation(result, current, transform);
		}
		case "TransformEffect": return (result, current, options) => flatMapTransformation(result, current, (value) => value === missing ? missingExit : getter.transform(value, options));
		case "TransformOptionalEffect": return (result, current, options) => flatMapTransformation(result, current, (value) => fromOptionalEffect(getter.transform(toOption(value), options)));
	}
}
const fromOptionalEffect = (effect) => flatMapEager(effect, fromOptionExit);
/** @internal */
const wrapEncoding = (ast, input, options, effect) => catchCause(effect, (cause) => failCauseSync(() => map$4(cause, (issue) => new Encoding(ast, issue, input, options))));
function makeConstructorParser(descriptor, compile) {
	const transform = compileTransformation(descriptor.link.transformation);
	let sourceParser;
	return (input, options) => {
		if (input === missing) return missingExit;
		if (descriptor.isConstructed(input)) return sameExit;
		const result = (sourceParser ??= compile(descriptor.link.to))(input, options);
		return transform(result, input, options);
	};
}
function withDefault$1(ast, parser) {
	const defaultValue = ast.context.constructorDefault;
	return (input, options) => {
		if (input !== missing && input !== void 0) return parser(input, options);
		const result = defaultValue;
		if (effectIsExit(result) && result._tag === "Success") {
			const local = parser(result[args], options);
			return isSameExit(local) ? result : local;
		}
		return flatMapEager(wrapEncoding(ast, input, options, result), (value) => {
			const local = parser(value, options);
			return isSameExit(local) ? succeed(value) : local;
		});
	};
}
/** @internal */
function compileField(ast, compile) {
	const parser = compile(ast);
	return ast.context?.constructorDefault === void 0 ? parser : withDefault$1(ast, parser);
}
/** @internal */
function compile(ast, compile, compileField, base, specialize) {
	if (ast._tag === "Declaration") for (const parameter of ast.typeParameters) compile(parameter);
	const descriptor = compileField ? getConstructorDescriptor(ast) : void 0;
	const parser = descriptor ? makeConstructorParser(descriptor, compile) : base ?? ast.getParser(compile, compileField);
	const checks = ast.checks;
	const links = ast.encoding;
	const transformations = links?.map((link) => compileTransformation(link.transformation));
	const encodingChecks = ast.encodingChecks;
	if (!links && !checks && !encodingChecks) return parser;
	let encodingParsers;
	const parseChecks = (input, options) => {
		let result = parser(input, options);
		try {
			if (encodingChecks && !options.disableChecks) {
				if (effectIsExit(result)) {
					if (result._tag === "Success") {
						const output = isSameExit(result) ? input : result[args];
						if (input !== missing && output !== missing) {
							const issues = collectIssues(encodingChecks, input, void 0, ast, options);
							if (issues) result = fail$3(new Composite(ast, issues, input, options));
						}
					}
				} else result = flatMap$1(result, (value) => {
					if (input !== missing && value !== missing) {
						const issues = collectIssues(encodingChecks, input, void 0, ast, options);
						if (issues) return fail$3(new Composite(ast, issues, input, options));
					}
					return succeed$1(value);
				});
			}
			if (checks && !options.disableChecks) {
				if (effectIsExit(result)) {
					if (result._tag === "Success") {
						const value = isSameExit(result) ? input : result[args];
						if (value === missing) return result;
						const issues = collectIssues(checks, value, void 0, ast, options);
						if (issues) result = fail$3(new Composite(ast, issues, value, options));
					}
				} else result = flatMap$1(result, (value) => {
					if (value !== missing) {
						const issues = collectIssues(checks, value, void 0, ast, options);
						if (issues) return fail$3(new Composite(ast, issues, value, options));
					}
					return succeed$1(value);
				});
			}
			return result;
		} catch (error) {
			return die$2(error);
		}
	};
	const parseLocal = specialize === void 0 ? parseChecks : specialize(parseChecks);
	if (!links) return parseLocal;
	return (input, options) => {
		const parsers = encodingParsers ??= links.map((link) => compile(link.to));
		let current = input;
		let result = parsers[parsers.length - 1](input, options);
		for (let i = links.length - 1; i >= 0; i--) {
			result = transformations[i](result, current, options);
			if (i !== 0) {
				const next = parsers[i - 1];
				if (result._tag === "Success") {
					current = result[args];
					result = next(current, options);
				} else result = flatMapEager(result, (value) => {
					const nextResult = next(value, options);
					return isSameExit(nextResult) ? succeed(value) : nextResult;
				});
			}
		}
		if (result._tag === "Success") {
			const value = result[args];
			const local = parseLocal(value, options);
			return isSameExit(local) ? result : local;
		}
		result = wrapEncoding(ast, input, options, result);
		return flatMapEager(result, (value) => {
			const local = parseLocal(value, options);
			return isSameExit(local) ? succeed(value) : local;
		});
	};
}
const cache = /*#__PURE__*/ new WeakMap();
const decodeChild = (ast) => resolve(ast).parser;
const makeChild = (ast) => resolve(ast).makeEffect;
const makeField = (ast) => compileField(ast, makeChild);
var InterpretedEntry = class {
	ast;
	constructor(ast) {
		this.ast = ast;
	}
	get decodeEffect() {
		return this.cachedDecodeEffect ??= compile(this.ast, decodeChild);
	}
	get parser() {
		return this.decodeEffect;
	}
	get makeEffect() {
		return this.cachedMakeEffect ??= compile(this.ast, makeChild, makeField);
	}
};
/** @internal */
function resolve(ast) {
	const cached = cache.get(ast);
	if (cached !== void 0) return cached;
	const entry = new InterpretedEntry(ast);
	cache.set(ast, entry);
	return entry;
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SchemaParser.js
/**
* Runs schemas against real values.
*
* Schema parsers construct values from schema input, check whether a value
* matches a schema, decode encoded input, and encode decoded values back to
* their external form. This module exposes those operations through several
* result styles, including `Effect`, `Promise`, `Exit`, `Option`, `Result`, and
* synchronous functions that throw. It also contains the lower-level runner that
* walks a schema AST and reports schema failures as `SchemaIssue.Issue` values.
*
* @stability stable
* @since 4.0.0
*/
/**
* Creates an effectful maker for the schema's decoded type side.
*
* **When to use**
*
* Use to construct decoded schema values in `Effect` while preserving
* construction failures as `SchemaIssue.Issue` values in the error channel.
*
* **Details**
*
* The returned function accepts constructor input, applies constructor defaults,
* runs type-side validation unless checks are disabled, and fails with a
* `SchemaIssue.Issue` when construction fails.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function makeEffect(schema) {
	const ast = schema.ast;
	let entry;
	return (input, options) => constructEffect(entry ??= resolve(toType(ast)), input, constructorParseOptions(options));
}
/**
* Creates a synchronous maker that returns `Option.some` with the constructed
* value on success, or `Option.none` when construction fails with schema issues.
*
* **When to use**
*
* Use when you need to validate schema constructor input and only care whether
* construction succeeds, without exposing `SchemaIssue.Issue` details.
*
* **Gotchas**
*
* Only causes made entirely of schema issues are converted to `Option.none`.
* Causes that contain defects, interruptions, or asynchronous work at this
* synchronous boundary throw an `Error` whose cause is the underlying `Cause`.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function makeOption(schema) {
	const parser = makeEffect(schema);
	return (input, options) => exitToOption(runSyncExit(parser(input, options)));
}
/**
* Creates a synchronous maker for the schema's decoded type side.
*
* **When to use**
*
* Use to construct decoded schema values synchronously when invalid input
* should throw an `Error` whose cause is `SchemaIssue.Issue`.
*
* **Details**
*
* The returned function constructs a value from constructor input and throws an
* `Error` with the `SchemaIssue.Issue` in its `cause` when construction fails.
* Schema validation failures use the generic message `"Schema validation failed"`.
* Format the `cause` explicitly with `SchemaIssue.makeFormatterDefault()` when
* human-readable details are needed.
*
* **Gotchas**
*
* Causes that contain defects, interruptions, or asynchronous work at this
* synchronous boundary throw an `Error` whose cause is the underlying `Cause`,
* instead of being converted to a schema validation error.
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function make$9(schema) {
	return makeConstructorSync(toType(schema.ast));
}
/**
* Creates an effectful decoder for `unknown` input.
*
* **When to use**
*
* Use when you need to decode untyped boundary input in an `Effect` whose
* failure channel is `SchemaIssue.Issue`, while preserving transformations
* and service requirements.
*
* **Details**
*
* The returned function succeeds with the schema's decoded `Type` or fails with a
* `SchemaIssue.Issue`. Decoding service requirements are preserved in the returned
* `Effect`. Parse options may be provided when creating the decoder and overridden
* when applying it.
*
* @see {@link decodeEffect} for input already typed as the schema's `Encoded` type
*
* @stability stable
* @category decoding
* @since 4.0.0
*/
function decodeUnknownEffect(schema, options) {
	return withParseOptions(run(schema.ast), options);
}
/**
* Creates a decoder for `unknown` input that reports failure safely as a
* `Result`.
*
* **When to use**
*
* Use when decoding untyped boundary input and you want `SchemaIssue.Issue`
* failures returned as data in a `Result`.
*
* **Details**
*
* The returned function produces `Result.succeed` with the decoded `Type` on
* success or `Result.fail` with a `SchemaIssue.Issue` on decoding failure.
*
* **Gotchas**
*
* This adapter runs synchronously. Causes made entirely of schema issues become
* `Result.fail`, but causes that contain defects, interruptions, or asynchronous
* work at this synchronous boundary throw instead.
*
* @see {@link decodeResult} for input already typed as the schema's `Encoded` type
* @see {@link decodeUnknownEffect} for effectful or service-requiring decoding
*
* @stability stable
* @category decoding
* @since 4.0.0
*/
function decodeUnknownResult$1(schema, options) {
	return asResult(decodeUnknownEffect(schema, options));
}
function withParseOptions(parse, options) {
	return options === void 0 ? parse : (input, overrides) => parse(input, overrides ? {
		...options,
		...overrides
	} : options);
}
const getValue = (value) => {
	if (value === missing) return fail$3(new InvalidValue());
	return succeed$1(value);
};
/** @internal */
function run(ast) {
	return runWithCompiler(normalCompiler, ast);
}
function parserResult(result, input) {
	if (isSameExit(result)) return succeed$1(input);
	if (!effectIsExit(result)) return flatMapEager(result, getValue);
	return result["~effect/Effect/args"] === missing ? getValue(missing) : result;
}
function runWithCompiler(compiler, ast) {
	let parser;
	return (input, options) => {
		return parserResult((parser ??= compiler(ast))(input, options ?? defaultParseOptions), input);
	};
}
function asExit(parser) {
	return (input, options) => runSyncExit(parser(input, options));
}
function exitToOption(exit) {
	if (isSuccess(exit)) return some(exit.value);
	getSchemaIssueOrThrow(exit.cause, "Option adapter can only return none for schema issues");
	return none$1();
}
function asResult(parser) {
	const parserExit = asExit(parser);
	return (input, options) => {
		const exit = parserExit(input, options);
		if (isSuccess(exit)) return succeed$5(exit.value);
		return fail$8(getSchemaIssueOrThrow(exit.cause, "Result adapter can only return schema issues"));
	};
}
function runSync(effect, message) {
	const exit = runSyncExit(effect);
	if (isSuccess(exit)) return exit.value;
	const issue = getSchemaIssueOrThrow(exit.cause, message);
	throw new Error("Schema validation failed", { cause: issue });
}
const constructorDefectMessage = "Constructor adapter can only throw schema issues";
function throwConstructorDefect(error) {
	throw new Error(constructorDefectMessage, { cause: die$3(error) });
}
function makeConstructorSync(ast) {
	let entry;
	return (input, options) => constructSync(entry ??= resolve(ast), input, options);
}
function constructorParseOptions(options) {
	return options?.disableChecks ? {
		...options.parseOptions,
		disableChecks: true
	} : options?.parseOptions ?? defaultParseOptions;
}
function constructEffect(entry, input, options) {
	return parserResult(entry.makeEffect(input, options), input);
}
function constructSync(entry, input, options) {
	return runSync(constructEffect(entry, input, constructorParseOptions(options)), constructorDefectMessage);
}
/**
* Constructs a class instance from its type-side declaration.
*
* When the declaration has no compiled constructor, the fields are validated first
* and the instance is built outside the parser, so stacks captured by the
* class constructor keep the caller's frames.
*
* @internal
*/
function makeClassSync(ast, input, options, construct) {
	const entry = resolve(ast);
	const descriptor = getConstructorDescriptor(ast);
	if (descriptor === void 0 || entry.make !== void 0 || entry.compiledMakeEffect !== void 0) return constructSync(entry, input, options);
	if (descriptor.isConstructed(input)) return input;
	const fields = constructSync((entry.resolve ?? resolve)(descriptor.link.to), input, options);
	try {
		return construct(fields);
	} catch (error) {
		throwConstructorDefect(error);
	}
}
const normalCompiler = (ast) => resolve(ast).parser;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/make.js
/** @internal */
const TypeId$6 = "~effect/Schema/Schema";
const RebuildOptions = /*#__PURE__*/ Symbol();
const SchemaProto = {
	[TypeId$6]: TypeId$6,
	get make() {
		const value = make$9(this);
		Object.defineProperty(this, "make", {
			value,
			enumerable: true
		});
		return value;
	},
	get makeEffect() {
		const value = makeEffect(this);
		Object.defineProperty(this, "makeEffect", {
			value,
			enumerable: true
		});
		return value;
	},
	get makeOption() {
		const value = makeOption(this);
		Object.defineProperty(this, "makeOption", {
			value,
			enumerable: true
		});
		return value;
	},
	pipe() {
		return pipeArguments(this, arguments);
	},
	annotate(annotations) {
		return this.rebuild(annotate(this.ast, annotations));
	},
	annotateKey(annotations) {
		return this.rebuild(annotateKey$1(this.ast, annotations));
	},
	check(...checks) {
		return this.rebuild(appendChecks(this.ast, checks));
	},
	rebuild(ast) {
		return make$8(ast, this[RebuildOptions]);
	}
};
/** @internal */
function make$8(ast, options) {
	function Schema() {}
	const self = Object.setPrototypeOf(Schema, SchemaProto);
	if (options && (Object.hasOwn(options, "name") || Object.hasOwn(options, "length") || Object.hasOwn(options, "__proto__"))) Object.defineProperties(self, Object.getOwnPropertyDescriptors({ ...options }));
	else Object.assign(self, options);
	self[RebuildOptions] = options;
	self.ast = ast;
	return self;
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schema/toCodec.js
function makeCodecDerivation(step, options) {
	const deriveBody = memoize((owner) => {
		const body = replaceContext(owner, void 0);
		const out = step(body, recur);
		return out === body ? null : out;
	});
	const recur = applyToSelfOrLastLinkEncodingIdempotent((ast) => {
		const derived = deriveBody(getContextOwner(ast));
		if (derived === null) return ast;
		const out = replaceContext(derived, ast.context);
		return ast.context === void 0 ? out : replaceContextLastLink(out, withoutConstructorDefault(ast.context));
	}, options);
	return recur;
}
function withoutConstructorDefault(context) {
	return context.constructorDefault === void 0 ? context : new Context(context.isOptional, context.isMutable, void 0, context.annotations);
}
function validateCanonicalObjectPropertyNames(ast) {
	if (ast.propertySignatures.some((ps) => typeof ps.name !== "string")) throw new globalThis.Error("Objects property names must be strings", { cause: ast });
}
function makeReorder(getPriority) {
	return (types) => {
		const sortedTypes = [...types].sort((a, b) => getPriority(toEncoded(a)) - getPriority(toEncoded(b)));
		if (!sortedTypes.some((ast, index) => ast !== types[index])) return types;
		return sortedTypes;
	};
}
/** @internal */
function toCodecStringTree$1(schema) {
	return make$8(toCodecStringTreeAST(schema.ast), { schema });
}
const toStringTreeReorder = /*#__PURE__*/ makeReorder((ast) => {
	switch (ast._tag) {
		case "Null":
		case "Boolean":
		case "Number":
		case "BigInt":
		case "Symbol":
		case "UniqueSymbol": return 0;
		default: return 1;
	}
});
function toCodecStringTreeASTStep(ast, recur, onMissingAnnotation) {
	switch (ast._tag) {
		case "Declaration": {
			const typeParameters = ast.typeParameters.map((tp) => make$8(recur(toEncoded(tp))));
			const getStringTreeLink = ast.annotations?.toCodecStringTree;
			if (isFunction(getStringTreeLink)) {
				const link = getStringTreeLink(typeParameters);
				if (link === void 0) return ast;
				return replaceEncoding(ast, [mapLink(link, recur)]);
			}
			const getJsonLink = ast.annotations?.toCodecJson;
			const jsonLink = isFunction(getJsonLink) ? getJsonLink(typeParameters) : void 0;
			const getLink = jsonLink === void 0 ? ast.annotations?.toCodec : void 0;
			const link = jsonLink ?? (isFunction(getLink) ? getLink(typeParameters) : void 0);
			return link === void 0 ? onMissingAnnotation(ast) : replaceEncoding(ast, [mapLink(link, recur)]);
		}
		case "Null": return replaceEncoding(ast, [nullToString]);
		case "Boolean": return replaceEncoding(ast, [booleanToString]);
		case "Unknown":
		case "ObjectKeyword": return replaceEncoding(ast, [unknownToStringTree]);
		case "Enum":
		case "Number":
		case "Literal":
		case "UniqueSymbol":
		case "Symbol":
		case "BigInt": return ast.toCodecStringTree();
		case "Objects":
			validateCanonicalObjectPropertyNames(ast);
			return ast.recur(recur, parameterFromString);
		case "Union": {
			const sortedTypes = toStringTreeReorder(ast.types);
			if (sortedTypes !== ast.types) return new Union$1(sortedTypes, ast.options, ast.annotations, ast.checks, ast.encoding, ast.context, ast.encodingChecks).recur(recur);
			return ast.recur(recur);
		}
		case "Arrays":
		case "Suspend": return ast.recur(recur);
	}
	return ast;
}
const nullToString = /*#__PURE__*/ new Link(/*#__PURE__*/ new Literal$1("null"), /*#__PURE__*/ new Transformation(/*#__PURE__*/ transform$1(() => null), /*#__PURE__*/ transform$1(() => "null")));
const booleanToString = /*#__PURE__*/ new Link(/*#__PURE__*/ new Union$1([/*#__PURE__*/ new Literal$1("true"), /*#__PURE__*/ new Literal$1("false")]), /*#__PURE__*/ new Transformation(/*#__PURE__*/ transform$1((s) => s === "true"), /*#__PURE__*/ String$4()));
const arrayFromSingleTransformation = /*#__PURE__*/ new Transformation(/*#__PURE__*/ transform$1((input) => typeof input === "string" ? [input] : input), /*#__PURE__*/ passthrough$1());
const isCodecArrayFromSingleLink = (link) => link.transformation === arrayFromSingleTransformation;
const toCodecStringTreeAST = /*#__PURE__*/ makeCodecDerivation((ast, recur) => toCodecStringTreeASTStep(ast, recur, (ast) => {
	throw new globalThis.Error("Missing structural codec for StringTree", { cause: ast });
}), { stopAt: isCodecArrayFromSingleLink });
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Struct.js
/**
* Wraps a plain function as a {@link Lambda} value so it can be used with
* {@link map}, {@link mapPick}, and {@link mapOmit}.
*
* **When to use**
*
* Use to create a typed lambda for struct mapping APIs that need type-level
* input and output tracking.
*
* **Details**
*
* The type parameter `L` encodes both the input and output types at the type
* level, allowing the compiler to track how struct value types change. At
* runtime, the returned value is the same function; `lambda` only adjusts the
* type.
*
* **Example** (Wrapping values in arrays)
*
* ```ts import.meta.vitest
* import { pipe, Struct } from "effect"
*
* interface AsArray extends Struct.Lambda {
*   <A>(self: A): Array<A>
*   readonly "~lambda.out": Array<this["~lambda.in"]>
* }
*
* const asArray = Struct.lambda<AsArray>((a) => [a])
* const result = pipe({ x: 1, y: "hello" }, Struct.map(asArray))
* result // => { x: [1], y: ["hello"] }
* ```
*
* @see {@link Lambda} – the type-level interface
* @see {@link map} – apply a lambda to all struct values
* @stability stable
* @category constructors
* @since 4.0.0
*/
const lambda = (f) => f;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/schemaError.js
const SchemaErrorTypeId = "~effect/Schema/SchemaError";
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/SemVer.js
/**
* Immutable [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html)
* values with strict parsing, canonical formatting, spec precedence ordering,
* and version bumps.
*
* A `SemVer` has numeric major, minor, and patch components, optional
* pre-release identifiers, and optional build metadata. Structural equality
* and hashing include build metadata, while `Order` follows spec precedence
* and ignores it. Version ranges live in `SemVerRange`.
*
* @stability unstable
* @since 4.0.6
*/
const TypeId$5 = "~effect/SemVer";
const SemVerErrorTypeId = "~effect/SemVer/SemVerError";
/**
* Error raised for invalid version strings, ranges, or components.
*
* @see {@link isSemVerError} for narrowing unknown values
* @stability unstable
* @category errors
* @since 4.0.6
*/
var SemVerError = class extends (/*#__PURE__*/ TaggedError$1("SemVerError")) {
	[SemVerErrorTypeId] = SemVerErrorTypeId;
};
/**
* Checks whether a value is a `SemVerError`.
*
* @stability unstable
* @category guards
* @since 4.0.6
*/
const isSemVerError = (u) => hasProperty(u, SemVerErrorTypeId);
/** @internal */
const invalid = (message) => {
	throw new SemVerError({ message });
};
const attempt = (evaluate) => try_$2({
	try: evaluate,
	catch: (error) => {
		if (!isSemVerError(error)) throw error;
		return error;
	}
});
/** @internal */
const tryParse = (label, input, parse) => mapError$4(attempt(() => parse(input)), (error) => new SemVerError({
	message: `Invalid ${label} ${JSON.stringify(input)}: ${error.message}`,
	input
}));
const numericPattern = /^(?:0|[1-9]\d*)$/;
const digitsPattern = /^\d+$/;
const identifierPattern = /^[0-9A-Za-z-]+$/;
const checkComponent = (value, label) => {
	if (!Number.isSafeInteger(value) || value < 0) return invalid(`${label} must be a non-negative safe integer, received ${value}`);
	return value;
};
/** @internal */
const parseComponent = (value, label) => {
	if (!numericPattern.test(value)) return invalid(`${label} must be a non-negative integer without leading zeros, received ${JSON.stringify(value)}`);
	return checkComponent(Number(value), label);
};
/** @internal */
const prereleaseIdentifier = (identifier) => {
	if (typeof identifier === "number") return checkComponent(identifier, "numeric pre-release identifier");
	if (!identifierPattern.test(identifier)) return invalid(`pre-release identifier must be non-empty [0-9A-Za-z-], received ${JSON.stringify(identifier)}`);
	return digitsPattern.test(identifier) ? parseComponent(identifier, "numeric pre-release identifier") : identifier;
};
const buildIdentifier = (identifier) => {
	if (!identifierPattern.test(identifier)) return invalid(`build identifier must be non-empty [0-9A-Za-z-], received ${JSON.stringify(identifier)}`);
	return identifier;
};
const comparePrerelease = (self, that) => {
	if (self.length === 0) return that.length === 0 ? 0 : 1;
	if (that.length === 0) return -1;
	const length = Math.min(self.length, that.length);
	for (let i = 0; i < length; i++) {
		const a = self[i];
		const b = that[i];
		if (a === b) continue;
		if (typeof a === "number") return typeof b === "number" ? Number$4(a, b) : -1;
		if (typeof b === "number") return 1;
		return String$6(a, b);
	}
	return Number$4(self.length, that.length);
};
/** @internal */
const compareCore = (self, that) => Number$4(self.major, that.major) || Number$4(self.minor, that.minor) || Number$4(self.patch, that.patch) || comparePrerelease(self.prerelease, that.prerelease);
const SemVerProto = {
	[TypeId$5]: TypeId$5,
	[symbol](that) {
		return isSemVer(that) && Equivalence(this, that);
	},
	[symbol$1]() {
		return string$1(format(this));
	},
	toString() {
		return `SemVer(${format(this)})`;
	},
	toJSON() {
		return {
			_id: "SemVer",
			value: format(this)
		};
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
const unchecked = (major, minor, patch, prerelease, build) => {
	const self = Object.create(SemVerProto);
	self.major = major;
	self.minor = minor;
	self.patch = patch;
	self.prerelease = prerelease;
	self.build = build;
	return self;
};
const increment = (value, label) => {
	if (value >= Number.MAX_SAFE_INTEGER) return invalid(`${label} cannot be incremented past Number.MAX_SAFE_INTEGER`);
	return value + 1;
};
/**
* Checks whether a value is a `SemVer`.
*
* @stability unstable
* @category guards
* @since 4.0.6
*/
const isSemVer = (u) => hasProperty(u, TypeId$5);
/**
* Creates a version from its components and throws `SemVerError` for invalid
* components.
*
* **Details**
*
* Components must be non-negative safe integers. Identifiers must be non-empty
* and contain only ASCII alphanumerics and hyphens. Digit-only pre-release
* strings are normalized to numbers and must not have leading zeros.
*
* A `SemVer` spreads into exactly these components, so `make({ ...version,
* patch: version.patch + 1 })` derives a validated version from an existing
* one.
*
* **Example** (Creating a pre-release version)
*
* ```ts import.meta.vitest
* import { SemVer } from "effect"
*
* SemVer.format(SemVer.make({ major: 1, minor: 0, patch: 0, prerelease: ["beta", "2"] })) // => "1.0.0-beta.2"
* ```
*
* @see {@link parse} for decoding version strings
* @stability unstable
* @category constructors
* @since 4.0.6
*/
const make$7 = (components) => unchecked(checkComponent(components.major, "major"), checkComponent(components.minor, "minor"), checkComponent(components.patch, "patch"), components.prerelease?.map(prereleaseIdentifier) ?? [], components.build?.map(buildIdentifier) ?? []);
const parseOrThrow = (input) => {
	let rest = input;
	let build = [];
	const plus = rest.indexOf("+");
	if (plus !== -1) {
		build = rest.slice(plus + 1).split(".").map(buildIdentifier);
		rest = rest.slice(0, plus);
	}
	let prerelease = [];
	const dash = rest.indexOf("-");
	if (dash !== -1) {
		prerelease = rest.slice(dash + 1).split(".").map(prereleaseIdentifier);
		rest = rest.slice(0, dash);
	}
	const core = rest.split(".");
	if (core.length !== 3) return invalid("expected MAJOR.MINOR.PATCH");
	return unchecked(parseComponent(core[0], "major"), parseComponent(core[1], "minor"), parseComponent(core[2], "patch"), prerelease, build);
};
/**
* Parses a strict Semantic Versioning 2.0.0 string.
*
* **Details**
*
* The input must match the spec grammar exactly. Leading zeros in numeric
* components or pre-release identifiers, empty identifiers, and numbers above
* `Number.MAX_SAFE_INTEGER` are rejected.
*
* **Gotchas**
*
* A `v` prefix, surrounding whitespace, and partial versions such as `1.2` are
* rejected because they are not semantic versions.
*
* **Example** (Parsing version strings)
*
* ```ts import.meta.vitest
* import { Result, SemVer } from "effect"
*
* Result.isSuccess(SemVer.parse("1.2.3-alpha.1+001")) // => true
* Result.isFailure(SemVer.parse("v1.2.3")) // => true
* ```
*
* @see {@link parseUnsafe} for throwing on invalid input
* @see {@link format} for the inverse operation
* @stability unstable
* @category constructors
* @since 4.0.6
*/
const parse$1 = (input) => tryParse("SemVer", input, parseOrThrow);
/**
* Formats a version as its canonical string, including pre-release identifiers
* and build metadata.
*
* @see {@link parse} for the inverse operation
* @stability unstable
* @category converting
* @since 4.0.6
*/
const format = (self) => {
	let out = `${self.major}.${self.minor}.${self.patch}`;
	if (self.prerelease.length > 0) out += `-${self.prerelease.join(".")}`;
	if (self.build.length > 0) out += `+${self.build.join(".")}`;
	return out;
};
/**
* Checks whether a version has pre-release identifiers.
*
* @stability unstable
* @category predicates
* @since 4.0.6
*/
const isPrerelease = (self) => self.prerelease.length > 0;
/**
* Checks whether a version has build metadata.
*
* **Details**
*
* Build metadata does not affect precedence, but it is part of structural
* equality.
*
* @stability unstable
* @category predicates
* @since 4.0.6
*/
const hasBuild = (self) => self.build.length > 0;
/**
* Orders versions by Semantic Versioning precedence.
*
* **Details**
*
* Major, minor, and patch are compared numerically. A pre-release has lower
* precedence than its release. Pre-release identifiers are compared left to
* right: numeric identifiers compare numerically and sort before alphanumeric
* identifiers, which compare in ASCII order. A longer list of otherwise equal
* identifiers has higher precedence.
*
* **Gotchas**
*
* Build metadata is ignored, so versions that differ only in build metadata
* compare as `0` even though they are not `Equal`.
*
* **Example** (Sorting by precedence)
*
* ```ts import.meta.vitest
* import { Array, SemVer } from "effect"
*
* const versions = ["1.0.0", "1.0.0-rc.1", "1.0.0-beta.11", "1.0.0-beta.2", "1.0.0-alpha"].map(SemVer.parseUnsafe)
*
* Array.sort(versions, SemVer.Order).map(SemVer.format) // => ["1.0.0-alpha", "1.0.0-beta.2", "1.0.0-beta.11", "1.0.0-rc.1", "1.0.0"]
* ```
*
* @see {@link Equivalence} for structural equality including build metadata
* @stability unstable
* @category instances
* @since 4.0.6
*/
const Order = /*#__PURE__*/ make$34(compareCore);
const identifiersEqual = /*#__PURE__*/ Array_(/*#__PURE__*/ strictEqual());
/**
* Provides structural equivalence for versions, including build metadata.
*
* @see {@link Order} for precedence that ignores build metadata
* @stability unstable
* @category instances
* @since 4.0.6
*/
const Equivalence = /*#__PURE__*/ make$35((self, that) => self.major === that.major && self.minor === that.minor && self.patch === that.patch && identifiersEqual(self.prerelease, that.prerelease) && identifiersEqual(self.build, that.build));
/**
* Checks whether the first version has higher precedence than the second.
*
* @stability unstable
* @category predicates
* @since 4.0.6
*/
const isGreaterThan$1 = /*#__PURE__*/ isGreaterThan$2(Order);
/**
* Returns the next major release.
*
* **Details**
*
* Returns the smallest major release with higher precedence, so a pre-release
* of a major version, such as `2.0.0-rc.1`, becomes `2.0.0`. Pre-release
* identifiers and build metadata are removed.
*
* **Example** (Bumping major versions)
*
* ```ts import.meta.vitest
* import { SemVer } from "effect"
*
* SemVer.format(SemVer.bumpMajor(SemVer.parseUnsafe("1.2.3"))) // => "2.0.0"
* SemVer.format(SemVer.bumpMajor(SemVer.parseUnsafe("2.0.0-rc.1"))) // => "2.0.0"
* SemVer.format(SemVer.bumpMajor(SemVer.parseUnsafe("2.1.0-rc.1"))) // => "3.0.0"
* ```
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpMajor = (self) => unchecked(self.minor === 0 && self.patch === 0 && self.prerelease.length > 0 ? self.major : increment(self.major, "major"), 0, 0, [], []);
/**
* Returns the next minor release.
*
* **Details**
*
* Returns the smallest minor release with higher precedence, so a pre-release
* of a minor version, such as `1.3.0-rc.1`, becomes `1.3.0`. Pre-release
* identifiers and build metadata are removed.
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpMinor = (self) => unchecked(self.major, self.patch === 0 && self.prerelease.length > 0 ? self.minor : increment(self.minor, "minor"), 0, [], []);
/**
* Returns the next patch release.
*
* **Details**
*
* Returns the smallest patch release with higher precedence, so a pre-release
* such as `1.2.3-rc.1` becomes `1.2.3`. Pre-release identifiers and build
* metadata are removed.
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpPatch = (self) => unchecked(self.major, self.minor, self.prerelease.length > 0 ? self.patch : increment(self.patch, "patch"), [], []);
const startPrerelease = (identifier) => identifier === void 0 ? [0] : [prereleaseIdentifier(identifier), 0];
const isSemVerArgs = (args) => isSemVer(args[0]);
/**
* Returns the first pre-release of the next major version.
*
* **Details**
*
* Increments major, resets minor and patch, and starts the pre-release at
* `[identifier, 0]`, or `[0]` without an identifier. Build metadata is removed.
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpPremajor = /*#__PURE__*/ dual(isSemVerArgs, (self, identifier) => unchecked(increment(self.major, "major"), 0, 0, startPrerelease(identifier), []));
/**
* Returns the first pre-release of the next minor version.
*
* **Details**
*
* Increments minor, resets patch, and starts the pre-release at
* `[identifier, 0]`, or `[0]` without an identifier. Build metadata is removed.
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpPreminor = /*#__PURE__*/ dual(isSemVerArgs, (self, identifier) => unchecked(self.major, increment(self.minor, "minor"), 0, startPrerelease(identifier), []));
/**
* Returns the first pre-release of the next patch version.
*
* **Details**
*
* Increments patch and starts the pre-release at `[identifier, 0]`, or `[0]`
* without an identifier. Build metadata is removed.
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpPrepatch = /*#__PURE__*/ dual(isSemVerArgs, (self, identifier) => unchecked(self.major, self.minor, increment(self.patch, "patch"), startPrerelease(identifier), []));
const nextPrerelease = (prerelease) => {
	for (let i = prerelease.length - 1; i >= 0; i--) {
		const identifier = prerelease[i];
		if (typeof identifier === "number") {
			const next = prerelease.slice();
			next[i] = increment(identifier, "pre-release identifier");
			return next;
		}
	}
	return [...prerelease, 0];
};
/**
* Returns the next pre-release.
*
* **Details**
*
* - A release starts the pre-release of the next patch, like
*   {@link bumpPrepatch}.
* - An identifier that differs from the first pre-release identifier restarts
*   the pre-release at `[identifier, 0]`.
* - Otherwise the right-most numeric identifier is incremented, or `0` is
*   appended when there is none.
*
* Build metadata is removed.
*
* **Gotchas**
*
* Switching to an identifier that sorts lower, such as from `beta` to `alpha`,
* returns a version with lower precedence.
*
* **Example** (Advancing pre-releases)
*
* ```ts import.meta.vitest
* import { SemVer } from "effect"
*
* SemVer.format(SemVer.bumpPrerelease(SemVer.parseUnsafe("1.2.3"), "alpha")) // => "1.2.4-alpha.0"
* SemVer.format(SemVer.bumpPrerelease(SemVer.parseUnsafe("1.2.4-alpha.0"))) // => "1.2.4-alpha.1"
* SemVer.format(SemVer.bumpPrerelease(SemVer.parseUnsafe("1.2.4-alpha.1"), "beta")) // => "1.2.4-beta.0"
* ```
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bumpPrerelease = /*#__PURE__*/ dual(isSemVerArgs, (self, identifier) => {
	if (self.prerelease.length === 0) return unchecked(self.major, self.minor, increment(self.patch, "patch"), startPrerelease(identifier), []);
	if (identifier !== void 0) {
		const normalized = prereleaseIdentifier(identifier);
		if (self.prerelease[0] !== normalized) return unchecked(self.major, self.minor, self.patch, [normalized, 0], []);
	}
	return unchecked(self.major, self.minor, self.patch, nextPrerelease(self.prerelease), []);
});
/**
* Bumps a version by release type.
*
* **When to use**
*
* Use when the release type is data, such as a CLI argument, configuration, or
* the result of {@link difference}.
*
* **Details**
*
* Dispatches to {@link bumpMajor}, {@link bumpMinor}, {@link bumpPatch},
* {@link bumpPremajor}, {@link bumpPreminor}, {@link bumpPrepatch}, or
* {@link bumpPrerelease}, with the same semantics.
*
* **Gotchas**
*
* The pre-release `identifier` is ignored for `"major"`, `"minor"`, and
* `"patch"`.
*
* **Example** (Bumping by a release type from input)
*
* ```ts import.meta.vitest
* import { SemVer } from "effect"
*
* const version = SemVer.parseUnsafe("1.2.3")
*
* SemVer.format(SemVer.bump(version, "minor")) // => "1.3.0"
* SemVer.format(SemVer.bump(version, "premajor", "rc")) // => "2.0.0-rc.0"
* ```
*
* **Example** (Defining custom bump rules)
*
* ```ts import.meta.vitest
* import { SemVer } from "effect"
*
* // Always increment patch, even for pre-releases, and keep build metadata
* const customBump = (version: SemVer.SemVer, releaseType: SemVer.ReleaseType): SemVer.SemVer =>
*   releaseType === "patch"
*     ? SemVer.make({ ...version, patch: version.patch + 1, prerelease: [] })
*     : SemVer.withBuild(SemVer.bump(version, releaseType), version.build)
*
* SemVer.format(customBump(SemVer.parseUnsafe("1.2.3-rc.1+b"), "patch")) // => "1.2.4+b"
* SemVer.format(customBump(SemVer.parseUnsafe("1.2.3-rc.1+b"), "minor")) // => "1.3.0+b"
* ```
*
* @stability unstable
* @category transforming
* @since 4.0.6
*/
const bump = /*#__PURE__*/ dual(isSemVerArgs, (self, releaseType, identifier) => {
	switch (releaseType) {
		case "major": return bumpMajor(self);
		case "minor": return bumpMinor(self);
		case "patch": return bumpPatch(self);
		case "premajor": return bumpPremajor(self, identifier);
		case "preminor": return bumpPreminor(self, identifier);
		case "prepatch": return bumpPrepatch(self, identifier);
		case "prerelease": return bumpPrerelease(self, identifier);
	}
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Schema.js
const TypeId$4 = TypeId$6;
/**
* Creates a schema for a **parametric** type (a generic container such as
* `Array<A>`, `Option<A>`, etc.) by accepting a list of type-parameter schemas
* and a decoder factory.
*
* **When to use**
*
* Use when you are defining a schema for a generic container whose validation
* depends on one or more type-parameter schemas.
*
* **Details**
*
* The outer call `declareConstructor<T, E, Iso>()` fixes the decoded type `T`,
* the encoded type `E`, and the optional iso type. The inner call receives:
* - `typeParameters` — the concrete schemas for each type variable
* - `run` — a factory that, given resolved codecs for each type parameter,
*   returns a parsing function `(u, ast, options) => Effect<T, Issue>`
* - `annotations` — optional metadata
*
* @see {@link declare} for creating schemas for non-parametric types.
*
* **Example** (Schema for a parametric `Box<A>` type)
*
* ```ts import.meta.vitest
* import { Effect, Schema, SchemaIssue, SchemaParser } from "effect"
*
* interface Box<A> {
*   readonly value: A
* }
*
* const isBox = (u: unknown): u is Box<unknown> =>
*   typeof u === "object" && u !== null && "value" in u
*
* const Box = <A extends Schema.Constraint>(item: A) =>
*   Schema.declareConstructor<Box<A["Type"]>, Box<A["Encoded"]>>()(
*     [item],
*     ([itemCodec]) =>
*       (u, ast, options) => {
*         if (!isBox(u)) {
*           return Effect.fail(new SchemaIssue.InvalidType(ast, u, options))
*         }
*         return Effect.map(
*           SchemaParser.decodeUnknownEffect(itemCodec)(u.value, options),
*           (value) => ({ value })
*         )
*       }
*   )
*
* const schema = Box(Schema.Number)
* Effect.runSync(Schema.decodeUnknownEffect(schema)({ value: 1 })) // => { value: 1 }
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function declareConstructor() {
	return (typeParameters, run, annotations) => {
		return make$6(new Declaration(typeParameters.map(getAST), (typeParameters) => run(typeParameters.map((ast) => make$6(ast))), annotations));
	};
}
/**
* Creates a schema for a **non-parametric** opaque type using a type-guard
* function. The schema accepts any unknown value and succeeds when `is` returns
* `true`, failing with an `InvalidType` issue otherwise.
*
* **When to use**
*
* Use when you are defining a schema for an opaque type with no type parameters
* and validation can be expressed as a type guard.
*
* **Example** (Defining a schema for a custom `UserId` branded type)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* type UserId = string & { readonly _tag: "UserId" }
*
* const isUserId = (u: unknown): u is UserId =>
*   typeof u === "string" && u.startsWith("user_")
*
* const UserId = Schema.declare<UserId>(isUserId, {
*   title: "UserId",
*   description: "A user identifier starting with 'user_'"
* })
* Schema.decodeUnknownSync(UserId)("user_123") // => "user_123"
* ```
*
* @see {@link declareConstructor} for creating schemas for parametric types.
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
function declare(is, annotations) {
	return declareConstructor()([], () => (input, ast, options) => is(input) ? succeed$1(input) : fail$3(new InvalidType(ast, input, options)), annotations);
}
/**
* Adds key-level annotations to a schema field. This is the pipeable
* (curried) counterpart of the `.annotateKey` method.
*
* **Details**
*
* Key annotations apply to a field's position inside a `Struct` or `Tuple`
* rather than to the field's value type. They can carry a
* `messageMissingKey` to customise the error shown when the field is absent,
* as well as standard documentation fields such as `title`, `description`,
* and `examples`.
*
* **Example** (Customizing the missing-key message for a required field)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const schema = Schema.Struct({
*   username: Schema.String.pipe(
*     Schema.annotateKey({
*       description: "The username used to log in",
*       messageMissingKey: "Username is required"
*     })
*   )
* })
* schema.fields.username.ast.context?.annotations?.messageMissingKey // => "Username is required"
* ```
*
* @stability stable
* @category annotations
* @since 4.0.0
*/
function annotateKey(annotations) {
	return (self) => {
		return self.rebuild(annotateKey$1(self.ast, annotations));
	};
}
/**
* Error thrown or returned when schema decoding or encoding fails.
*
* **Details**
*
* The `issue` field contains a structured {@link SchemaIssue.Issue} tree describing
* every validation failure, including the path to the problematic value and
* the expected type or constraint. The `message` field renders the issue tree
* with the default formatter.
*
* **Gotchas**
*
* Parsing with `reportInput: true` adds an enumerable `input` field to
* value-bearing issues. Built-in messages may include reported input, and
* custom annotations or messages are not sanitized.
*
* **Example** (Inspecting a SchemaError)
*
* ```ts import.meta.vitest
* import { Result, Schema } from "effect"
*
* const result = Schema.decodeUnknownResult(Schema.Number)("not a number")
* const message = Result.isFailure(result) ? result.failure.message : ""
* message // => "Expected number"
* ```
*
* @see {@link isSchemaError} for narrowing unknown values
* @stability stable
* @category errors
* @since 4.0.0
*/
var SchemaError = class extends (/*#__PURE__*/ TaggedError$1("SchemaError")) {
	[SchemaErrorTypeId] = SchemaErrorTypeId;
	constructor(issue) {
		const stackTraceLimit = getStackTraceLimit();
		setStackTraceLimit(0);
		try {
			super({ issue });
		} finally {
			setStackTraceLimit(stackTraceLimit);
		}
	}
	get message() {
		return defaultFormatter(this.issue);
	}
	toJSON() {
		return {
			_tag: this._tag,
			message: this.message
		};
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	toString() {
		return `SchemaError(${this.message})`;
	}
};
/**
* Decodes an `unknown` input against a schema, returning a `Result` that
* succeeds with the decoded value or fails with a {@link SchemaError} for schema
* mismatches.
*
* **When to use**
*
* Use when you do not know the input type statically and want schema mismatches
* returned as `Result.fail` with `SchemaError`.
*
* **Details**
*
* For input already typed as the schema's `Encoded` type use
* {@link decodeResult}.
* Options may be provided either when creating the decoder or when applying it;
* application options override creation options.
* Schema mismatches are returned as `Result.fail` with `SchemaError`.
*
* **Gotchas**
*
* Only causes made entirely of schema issues are returned as `Result.fail`.
* Causes that contain defects, interruptions, or other non-schema reasons throw
* instead.
*
* @see {@link SchemaParser.decodeUnknownResult} for the adapter that fails with `SchemaIssue.Issue` directly
*
* @stability stable
* @category decoding
* @since 4.0.0
*/
function decodeUnknownResult(schema, options) {
	const parser = decodeUnknownResult$1(schema, options);
	return (input, options) => {
		return mapError$4(parser(input, options), (issue) => new SchemaError(issue));
	};
}
/**
* Creates a schema from an AST (Abstract Syntax Tree) node.
*
* **Details**
*
* This is the fundamental constructor for all schemas in the Effect Schema
* library. It takes an AST node and wraps it in a fully-typed schema that
* preserves all type information and provides the complete schema API.
*
* The `make` function is used internally to create all primitive schemas like
* `String`, `Number`, `Boolean`, etc., as well as more complex schemas. It's
* the bridge between the untyped AST representation and the strongly-typed
* schema.
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
const make$6 = make$8;
/**
* Checks whether a value is a `Schema`.
*
* @stability stable
* @category guards
* @since 3.10.0
*/
function isSchema(u) {
	return hasProperty(u, TypeId$4) && u[TypeId$4] === TypeId$4;
}
/**
* Creates an exact optional key schema for struct fields. Unlike `optional`,
* this creates exact optional properties (not `| undefined`) that can be
* completely omitted from the object.
*
* **Example** (Creating a struct with optional key)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const schema = Schema.Struct({
*   name: Schema.String,
*   age: Schema.optionalKey(Schema.Number)
* })
*
* // Type: { readonly name: string; readonly age?: number }
* type Person = typeof schema["Type"]
* ```
*
* @stability stable
* @category combinators
* @since 4.0.0
*/
const optionalKey = /*#__PURE__*/ lambda((schema) => make$6(optionalKey$1(schema.ast), { schema }));
/**
* Creates a schema for a single literal value (string, number, bigint, boolean, or null).
*
* **Example** (Defining a string literal)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const schema = Schema.Literal("hello")
* // Type: Schema.Literal<"hello">
* Schema.decodeSync(schema)("hello") // => "hello"
* ```
*
* @see {@link Literals} for a schema that represents a union of literals.
* @see {@link tag} for a schema that represents a literal value that can be
* used as a discriminator field in tagged unions and has a constructor default.
* @stability stable
* @category constructors
* @since 3.10.0
*/
function Literal(literal) {
	const out = make$6(new Literal$1(literal), {
		literal,
		transform(to) {
			return out.pipe(decodeTo(Literal(to), {
				decode: transform$1(() => to),
				encode: transform$1(() => literal)
			}));
		}
	});
	return out;
}
/**
* Schema for the `unknown` type. Accepts any value without validation.
*
* **When to use**
*
* Use as a top schema when you need to accept any input while preserving
* TypeScript's `unknown` safety at use sites.
*
* @see {@link Any} for the `any` variant.
* @stability stable
* @category schemas
* @since 3.10.0
*/
const Unknown = /*#__PURE__*/ make$6(unknown);
/**
* Schema for `string` values. Validates that the input is `typeof` `"string"`.
*
* @stability stable
* @category schemas
* @since 4.0.0
*/
const String$2 = /*#__PURE__*/ make$6(string);
/**
* Schema for `number` values, including `NaN`, `Infinity`, and `-Infinity`.
*
* **Details**
*
* Default JSON serializer:
*
* - Finite numbers are serialized as numbers.
* - Non-finite values are serialized as strings (`"NaN"`, `"Infinity"`, `"-Infinity"`).
*
* @see {@link Finite} for a schema that excludes non-finite values.
* @stability stable
* @category schemas
* @since 4.0.0
*/
const Number$1 = /*#__PURE__*/ make$6(number);
function makeStruct(ast, fields) {
	return make$6(ast, {
		fields,
		mapFields(f, options) {
			const fields = f(this.fields);
			return makeStruct(struct(fields, options?.unsafePreserveChecks ? this.ast.checks : void 0), fields);
		}
	});
}
/**
* Defines a struct schema from a map of field schemas.
*
* **Details**
*
* Each field value is a schema. Use {@link optionalKey} or {@link optional} to
* mark fields as optional, and {@link mutableKey} to mark them as mutable.
* Field definitions are discovered from own enumerable string and symbol
* properties of `fields`. Non-enumerable and inherited definitions are ignored.
*
* The resulting schema's `Type` is a readonly object type with the fields'
* decoded types. The `Encoded` form mirrors the field schemas' encoded types.
* Declared fields on the input may be non-enumerable or inherited and are copied
* to own properties in the output. The `__proto__` field is accepted only when
* it is an own property.
* Parsing does not guarantee that output keys retain their input order.
*
* **Example** (Defining a basic struct)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const Person = Schema.Struct({
*   name: Schema.String,
*   age: Schema.Number,
*   email: Schema.optionalKey(Schema.String)
* })
*
* // { readonly name: string; readonly age: number; readonly email?: string }
* type Person = typeof Person.Type
*
* Schema.decodeUnknownSync(Person)({ name: "Alice", age: 30 }) // => { name: "Alice", age: 30 }
* ```
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
function Struct(fields) {
	return makeStruct(struct(fields, void 0), fields);
}
/**
* Defines a record schema whose dynamic properties are selected by a key schema
* and decoded with a value schema.
*
* **Details**
*
* For dynamic keys, the key schema selects matching own properties and the
* value schema decodes or encodes only those selected properties. Checks on
* string, number, symbol, and template literal key schemas narrow which
* properties are selected.
*
* For transformed key schemas, property selection is based on encoded property
* names before the selected key is decoded.
*
* **Gotchas**
*
* Dynamic records reject value schemas wrapped with {@link optionalKey} or
* {@link optional}. Index signatures already allow keys to be absent; use
* {@link UndefinedOr} when existing entries may contain `undefined`. Optional
* value schemas remain valid for finite literal keys, which become declared
* properties.
*
* When decoded or encoded key transformations produce the same property key,
* sequential parsing applies selected own properties in selection order, so
* the later selected property overwrites the earlier value. Dynamic key
* selection always examines own properties. Finite literal and enum keys are
* declared fields and may therefore be inherited. Output key order is not
* guaranteed.
*
* **Example** (Defining a string-keyed record of numbers)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const schema = Schema.Record(Schema.String, Schema.Number)
*
* // { readonly [x: string]: number }
* type R = typeof schema.Type
*
* Schema.decodeUnknownSync(schema)({ a: 1, b: 2 }) // => { a: 1, b: 2 }
* ```
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
function Record(key, value) {
	return make$6(record(key.ast, value.ast), {
		key,
		value
	});
}
/**
* @category constructors
* @since 4.0.0
*/
const ArraySchema = /*#__PURE__*/ lambda((schema) => make$6(new Arrays(false, [], [schema.ast]), { value: schema }));
function makeUnion(ast, members) {
	return make$6(ast, {
		members,
		mapMembers(f, options) {
			const members = f(this.members);
			return makeUnion(union(members, this.ast.options, options?.unsafePreserveChecks ? this.ast.checks : void 0), members);
		}
	});
}
/**
* Creates a union schema from a fixed-length tuple of member schemas. Members
* are tested in order; the first match is returned.
*
* **Details**
*
* Optionally, specify `mode`:
* - `"anyOf"` (default) — matches if any member matches.
* - `"oneOf"` — matches if exactly one member matches.
*
* **Gotchas**
*
* Use an inline tuple or `as const`. Widened arrays, such as `Object.values(...)`
* or `.map(...)` results, and open-ended tuples are unsupported despite being
* accepted by the signature.
*
* **Example** (Defining a string or number union)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const schema = Schema.Union([Schema.String, Schema.Number])
*
* Schema.decodeUnknownSync(schema)("hello") // => "hello"
* Schema.decodeUnknownSync(schema)(42) // => 42
* ```
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
function Union(members, options) {
	return makeUnion(union(members, options, void 0), members);
}
/**
* Creates a union schema from a fixed-length tuple of literal values.
*
* **Gotchas**
*
* Use an inline tuple or `as const` to preserve positions for `mapMembers` and
* `transform`. Widened arrays and open-ended tuples are unsupported.
*
* **Example** (Defining status codes)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const schema = Schema.Literals(["active", "inactive", "pending"])
* Schema.decodeSync(schema)("active") // => "active"
* ```
*
* @see {@link Literal} for a schema that represents a single literal.
* @stability stable
* @category constructors
* @since 4.0.0
*/
function Literals(literals) {
	const members = literals.map(Literal);
	return make$6(union(members, void 0, void 0), {
		literals,
		members,
		mapMembers(f) {
			return Union(f(this.members));
		},
		pick(literals) {
			return Literals(literals);
		},
		transform(to) {
			return Union(members.map((member, index) => member.transform(to[index])));
		}
	});
}
function decodeTo(to, transformation) {
	return (from) => {
		return make$6(decodeTo$1(from.ast, to.ast, transformation ? makeTransformation(transformation) : passthrough()), {
			from,
			to
		});
	};
}
/**
* Constructs a decode-only `SchemaAST.Link`.
*
* @internal
*/
function linkDecoding() {
	return (to, decode) => link$1()(to, {
		decode,
		encode: forbiddenEncoding
	});
}
/**
* Attaches a constructor default value to a schema field.
*
* **Details**
*
* Constructor defaults are applied only during `make*`, not during decoding or
* encoding. Failures are represented directly as `SchemaIssue.Issue` values.
*
* **Example** (Defining an optional field with a static default)
*
* ```ts import.meta.vitest
* import { Effect, Schema } from "effect"
*
* const MySchema = Schema.Struct({
*   name: Schema.String.pipe(
*     Schema.optionalKey,
*     Schema.withConstructorDefault(Effect.succeed("anonymous"))
*   )
* })
*
* MySchema.make({}).name // => "anonymous"
* ```
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
function withConstructorDefault(defaultValue) {
	return (schema) => make$6(withConstructorDefault$1(schema.ast, defaultValue), { schema });
}
/**
* Combines a {@link Literal} schema with {@link withConstructorDefault}, making it ideal
* for discriminator fields in tagged unions. When constructing via `make`, the
* `_tag` field can be omitted and will be filled automatically.
*
* **Example** (Defining a discriminated union tag)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const A = Schema.Struct({ _tag: Schema.tag("A"), value: Schema.Number })
*
* // _tag is optional in make, auto-filled to "A"
* const a = A.make({ value: 42 })
* a // => { _tag: "A", value: 42 }
* ```
*
* @see {@link tagDefaultOmit} to also omit the tag during encoding
* @see {@link TaggedStruct} for a shorthand that adds `_tag` automatically
* @stability stable
* @category constructors
* @since 3.10.0
*/
function tag(literal) {
	return Literal(literal).pipe(withConstructorDefault(succeed$1(literal)));
}
/**
* Creates a struct schema with an automatically populated `_tag` field.
*
* **When to use**
*
* Use to define a tagged union case from a literal tag and a set of fields.
*
* **Details**
*
* When using the `make` method, the `_tag` field is optional and will be
* added automatically. However, when decoding or encoding, the `_tag` field
* must be present in the input.
*
* **Example** (Defining a tagged struct shorthand)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* // Defines a struct with a fixed `_tag` field
* const tagged = Schema.TaggedStruct("A", {
*   a: Schema.String
* })
*
* // This is the same as writing:
* const equivalent = Schema.Struct({
*   _tag: Schema.tag("A"),
*   a: Schema.String
* })
* void tagged
* void equivalent
* ```
*
* **Example** (Accessing the literal value of the tag)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
*
* const tagged = Schema.TaggedStruct("A", {
*   a: Schema.String
* })
*
* tagged.fields._tag.schema.literal // => "A"
* ```
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
function TaggedStruct(value, fields) {
	return Struct({
		_tag: tag(value),
		...fields
	});
}
/**
* Constructs an `SchemaAST.Link` that describes how a value of type `T` encodes to and decodes from a `To` schema.
* Used when building low-level AST transformations that bridge two schema types.
*
* @stability stable
* @category transforming
* @since 4.0.0
*/
function link$1() {
	return (encodeTo, transformation) => {
		return new Link(encodeTo.ast, makeTransformation(transformation));
	};
}
/**
* Creates a custom validation filter from a predicate function.
*
* **Details**
*
* The predicate receives the decoded input value, the schema AST, and parse
* options, and returns a `FilterOutput`. Non-success outputs are normalized into
* schema issues. The `annotations` parameter annotates the filter itself; with
* the default formatter, failures use `message` first, `expected` second, and
* `<filter>` when neither is provided.
*
* When `abort` is `true`, parsing stops after this filter fails instead of
* collecting later check failures.
*
* **Example** (Reporting failure at a nested path)
*
* ```ts import.meta.vitest
* import { Result, Schema } from "effect"
*
* const schema = Schema.Struct({ password: Schema.String, confirmPassword: Schema.String }).check(
*   Schema.makeFilter((o) =>
*     o.password === o.confirmPassword
*       ? undefined
*       : { path: ["password"], issue: "password and confirmPassword must match" }
*   )
* )
*
* const result = Schema.decodeUnknownResult(schema)({ password: "123456", confirmPassword: "1234567" })
* const message = Result.isFailure(result) ? result.failure.message : ""
* message // => "password and confirmPassword must match\n  at [\"password\"]"
* ```
*
* **Example** (Reporting multiple failures at once)
*
* ```ts import.meta.vitest
* import { Result, Schema } from "effect"
*
* const schema = Schema.Struct({ a: Schema.Finite, b: Schema.Finite, c: Schema.Finite }).check(
*   Schema.makeFilter((o) => {
*     const issues: Array<Schema.FilterIssue> = []
*     if (o.a > 0) {
*       if (o.b <= 0) issues.push({ path: ["b"], issue: "b must be greater than 0" })
*       if (o.c <= 0) issues.push({ path: ["c"], issue: "c must be greater than 0" })
*     }
*     return issues
*   })
* )
*
* const result = Schema.decodeUnknownResult(schema)({ a: 1, b: 0, c: 0 })
* const message = Result.isFailure(result) ? result.failure.message : ""
* message // => "b must be greater than 0\n  at [\"b\"]\nc must be greater than 0\n  at [\"c\"]"
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeFilter = makeFilter$1;
/**
* Validates that a string matches the specified regular expression pattern.
*
* **Details**
*
* JSON Schema:
*
* Unless annotations override `toJsonSchema`, JSON Schema receives a `pattern`
* only when the JavaScript RegExp uses the Unicode flag and its other flags are
* `d`, `g`, or `y`. Sticky patterns are anchored at the start of the string.
*
* Arbitrary:
*
* During arbitrary generation, this applies a `patterns`
* constraint to ensure generated strings match the specified RegExp pattern.
*
* @stability stable
* @category validation
* @since 4.0.0
*/
function isPattern(regExp, annotations) {
	const source = regExp.source;
	const flags = regExp.flags;
	const canExport = /^[dg]*uy?$/.test(flags);
	return isPattern$1(regExp, {
		toJsonSchema: () => canExport ? { pattern: flags.endsWith("y") ? `^(?:${source})` : source } : [{}, true],
		...annotations
	});
}
/**
* Creates a greater-than-or-equal-to (`>=`) check for any ordered type from an
* `Order.Order` instance.
*
* @stability stable
* @category validation
* @since 4.0.0
*/
function makeIsGreaterThanOrEqualTo(options) {
	const gte = isGreaterThanOrEqualTo$1(options.order);
	const formatter = options.formatter ?? format$2;
	return (minimum, annotations) => {
		return makeFilter((input) => gte(input, minimum), {
			expected: `a value greater than or equal to ${formatter(minimum)}`,
			arbitraryConstraint: {
				order: options.order,
				minimum
			},
			...options.annotate?.(minimum),
			...annotations
		});
	};
}
function encodeNumberPayload(number) {
	if (!globalThis.Number.isFinite(number)) throw new globalThis.RangeError(`Expected a finite number, got ${format$2(number)}`);
	return number;
}
/**
* Validates that a number is greater than or equal to the specified value
* (inclusive).
*
* **Details**
*
* JSON Schema:
*
* This check corresponds to the `minimum` constraint in JSON Schema.
*
* Arbitrary:
*
* During arbitrary generation, this applies a `minimum` constraint
* to ensure generated numbers are greater than or equal to the specified value.
*
* @stability stable
* @category validation
* @since 4.0.0
*/
const isGreaterThanOrEqualTo = /*#__PURE__*/ makeIsGreaterThanOrEqualTo({
	order: Number$4,
	annotate: (minimum) => ({
		representation: {
			id: "effect/schema/isGreaterThanOrEqualTo",
			payload: { minimum: encodeNumberPayload(minimum) }
		},
		toJsonSchema: () => ({ minimum })
	})
});
/**
* Validates that a number is a safe integer (within the safe integer range
* that can be exactly represented in JavaScript).
*
* **Details**
*
* JSON Schema:
*
* This check corresponds to `type: "integer"` with `minimum: Number.MIN_SAFE_INTEGER`
* and `maximum: Number.MAX_SAFE_INTEGER` in JSON Schema.
*
* Arbitrary:
*
* During arbitrary generation, this applies an integer constraint.
*
* @stability stable
* @category validation
* @since 4.0.0
*/
function isInt(annotations) {
	return makeFilter((n) => globalThis.Number.isSafeInteger(n), {
		expected: "an integer",
		representation: {
			id: "effect/schema/isInt",
			payload: null
		},
		toJsonSchema: () => ({
			type: "integer",
			minimum: globalThis.Number.MIN_SAFE_INTEGER,
			maximum: globalThis.Number.MAX_SAFE_INTEGER
		}),
		arbitraryConstraint: { number: "integer" },
		...annotations
	});
}
/**
* Schema for non-negative safe integers, including zero.
*
* **When to use**
*
* Use when you need a count, index, or size that cannot be negative.
*
* @see {@link Int} for safe integers that may be negative
*
* @stability stable
* @category schemas
* @since 4.0.0
*/
const Natural = /*#__PURE__*/ (/* @__PURE__ */ Number$1.check(/*#__PURE__*/ isInt())).check(/*#__PURE__*/ isGreaterThanOrEqualTo(0));
function makeIsMinLength(minLength, minCodePoints, annotations) {
	return makeFilter((input) => input.length >= minLength, {
		expected: `a value with a length of at least ${minLength}`,
		representation: {
			id: "effect/schema/isMinLength",
			payload: { minLength }
		},
		toJsonSchema: ({ type }) => type === "string" ? minLength <= 1 ? { minLength: minCodePoints } : [{ minLength: minCodePoints }, true] : type === "array" ? { minItems: minLength } : type === void 0 ? [{
			minLength: minCodePoints,
			minItems: minLength
		}, true] : [{}, true],
		[STRUCTURAL_ANNOTATION_KEY]: true,
		arbitraryConstraint: { minLength },
		...annotations
	});
}
/**
* Validates that a value has at least one element. Works with strings and arrays.
* This is equivalent to `isMinLength(1)`.
*
* **Details**
*
* JSON Schema:
*
* This check corresponds to the `minLength: 1` constraint for strings or the
* `minItems: 1` constraint for arrays in JSON Schema.
*
* Arbitrary:
*
* During arbitrary generation, this applies a `minLength: 1`
* constraint to ensure generated strings or arrays are non-empty.
*
* @stability stable
* @category validation
* @since 4.0.0
*/
function isNonEmpty(annotations) {
	return makeIsMinLength(1, 1, annotations);
}
/**
* Schema for non-empty strings. Validates that a string has at least one
* character.
*
* @stability stable
* @category schemas
* @since 3.10.0
*/
const NonEmptyString = /*#__PURE__*/ String$2.check(/*#__PURE__*/ isNonEmpty());
globalThis.RegExp;
globalThis.URL;
globalThis.File;
globalThis.URLSearchParams;
globalThis.Uint8Array;
/**
* Schema for `Option<A>` values.
*
* @stability stable
* @category schemas
* @since 3.10.0
*/
function Option(value) {
	const schema = declareConstructor()([value], ([value]) => (input, ast, options) => {
		if (isOption(input)) {
			if (isNone(input)) return succeedNone;
			return mapBothEager(decodeUnknownEffect(value)(input.value, options), {
				onSuccess: some,
				onFailure: (issue) => makeCompositeAtKey(ast, "value", issue, input, options)
			});
		}
		return fail$3(new InvalidType(ast, input, options));
	}, {
		representation: {
			id: "effect/schema/Option",
			payload: null
		},
		expected: "Option",
		toCodec: ([value]) => link$1()(Union([Struct({
			_tag: Literal("Some"),
			value
		}), Struct({ _tag: Literal("None") })]), transform({
			decode: (e) => e._tag === "None" ? none$1() : some(e.value),
			encode: (o) => isSome(o) ? {
				_tag: "Some",
				value: o.value
			} : { _tag: "None" }
		}))
	});
	return make$6(schema.ast, { value });
}
const semVerStringTransformation = (parse, format) => transformEffect({
	decode: (input, options) => mapErrorEager(fromResult(parse(input)), (error) => new InvalidValue({ message: error.message }, input, options)),
	encode: (value) => succeed$1(format(value))
});
const SemVerCoreArbitrary = /*#__PURE__*/ Struct({
	major: Natural,
	minor: Natural,
	patch: Natural,
	prerelease: /*#__PURE__*/ ArraySchema(/*#__PURE__*/ Union([Natural, /*#__PURE__*/ String$2.check(/*#__PURE__*/ isPattern(/^[0-9]*[A-Za-z-][0-9A-Za-z-]*$/))]))
});
const semVerFromString = /*#__PURE__*/ semVerStringTransformation(parse$1, format);
const SemVerString = /*#__PURE__*/ String$2.annotate({ expected: "a string that will be decoded as a SemVer" });
/**
* Schema for `SemVer` values.
*
* **Details**
*
* The JSON and StringTree codecs encode a version as its canonical string,
* including build metadata.
*
* @see {@link SemVerFromString} for parsing version strings
* @stability unstable
* @category schemas
* @since 4.0.6
*/
const SemVer = /*#__PURE__*/ declare(isSemVer, {
	representation: {
		id: "effect/schema/SemVer",
		payload: null
	},
	expected: "SemVer",
	toCodecArbitrary: () => linkDecoding()(Struct({
		...SemVerCoreArbitrary.fields,
		build: ArraySchema(String$2.check(isPattern(/^[0-9A-Za-z-]+$/)))
	}), transform$1(make$7)),
	toCodecJson: () => link$1()(SemVerString, semVerFromString),
	toFormatter: () => format
});
const immerable = /*#__PURE__*/ globalThis.Symbol.for("immer-draftable");
const payloadToken = {};
function makeClass(Inherited, identifier, struct$1, annotations, proto) {
	const getClassSchema = getClassSchemaFactory(struct$1, identifier, annotations);
	const ClassTypeId = getClassTypeId(identifier);
	const out = class extends Inherited {
		constructor(...[input, options]) {
			const payload = options?.["~payload"];
			const value = payload?.token === payloadToken ? payload.value : struct$1.make(input ?? {}, options);
			super(value, {
				...options,
				disableChecks: true,
				"~payload": {
					token: payloadToken,
					value
				}
			});
		}
		static [TypeId$4] = TypeId$4;
		get [ClassTypeId]() {
			return ClassTypeId;
		}
		static [immerable] = true;
		static identifier = identifier;
		static fields = struct$1.fields;
		static get ast() {
			return getClassSchema(this).ast;
		}
		static pipe() {
			return pipeArguments(this, arguments);
		}
		static rebuild(ast) {
			return getClassSchema(this).rebuild(ast);
		}
		static make(input, options) {
			return makeClassSync(toType(getClassSchema(this).ast), input ?? {}, options, (fields) => makeClassTrusted(this, fields));
		}
		static makeOption(input, options) {
			return makeOption(getClassSchema(this))(input ?? {}, options);
		}
		static makeEffect(input, options) {
			return getClassSchema(this).makeEffect(input ?? {}, options);
		}
		static annotate(annotations) {
			return this.rebuild(annotate(this.ast, annotations));
		}
		static annotateKey(annotations) {
			return this.rebuild(annotateKey$1(this.ast, annotations));
		}
		static check(...checks) {
			return this.rebuild(appendChecks(this.ast, checks));
		}
		static extend(identifier) {
			return (schema, annotations) => {
				const extension = isStruct(schema) ? schema : Struct(schema);
				const fields = {
					...struct$1.fields,
					...extension.fields
				};
				const ast = struct(fields, struct$1.ast.checks, { identifier });
				return makeClass(this, identifier, makeStruct(appendChecks(ast, extension.ast.checks), fields), annotations, proto);
			};
		}
		static mapFields(f, options) {
			return struct$1.mapFields(f, options);
		}
	};
	if (proto !== void 0) Object.assign(out.prototype, proto(identifier));
	return out;
}
/**
* Constructs a class instance from fields that were already validated against
* the class struct, without running the constructor's schema pass.
*
* @internal
*/
function makeClassTrusted(self, fields) {
	return new self(fields, { "~payload": {
		token: payloadToken,
		value: fields
	} });
}
function getClassTransformation(self) {
	return new Transformation(transform$1((input) => makeClassTrusted(self, input)), passthrough$1());
}
function getClassTypeId(identifier) {
	return `~effect/Schema/Class/${identifier}`;
}
function getClassSchemaFactory(from, identifier, annotations) {
	let memo;
	return (self) => {
		if (memo !== void 0) return memo;
		const ClassTypeId = getClassTypeId(identifier);
		const isClassValue = (input) => input instanceof self || hasProperty(input, ClassTypeId);
		const transformation = getClassTransformation(self);
		return memo = decodeTo(make$6(new Declaration([from.ast], () => (input, ast, options) => {
			return isClassValue(input) ? succeed$1(input) : fail$3(new InvalidType(ast, input, options));
		}, {
			identifier,
			[CONSTRUCTOR_ANNOTATION_KEY]: ([from]) => ({
				isConstructed: isClassValue,
				link: new Link(from, transformation)
			}),
			toCodec: ([from]) => new Link(from.ast, transformation),
			toEquivalence: ([from]) => from,
			toFormatter: ([from]) => (t) => `${self.identifier}(${from(t)})`,
			[SENTINELS_ANNOTATION_KEY]: collectSentinels(from.ast),
			...annotations
		})), transformation)(from);
	};
}
function isStruct(schema) {
	return isSchema(schema);
}
/**
* Creates a schema-backed error class that can be used as a typed,
* yieldable error in Effect programs. Combines {@link Class} validation with
* the `YieldableError` interface so instances can be yielded directly inside
* `Effect.gen`.
*
* **Example** (Schema-backed error)
*
* ```ts import.meta.vitest
* import { Effect, Schema } from "effect"
*
* class NotFound extends Schema.Error<NotFound>("NotFound")({
*   id: Schema.Number
* }) {}
*
* const program = Effect.gen(function*() {
*   yield* new NotFound({ id: 1 })
* })
* const error = await Effect.runPromise(Effect.flip(program))
* error.id // => 1
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const Error$1 = (identifier) => (schema, annotations) => {
	const struct = isStruct(schema) ? schema : Struct(schema);
	return makeClass(Error$3, identifier, struct, annotations, (identifier) => ({ name: identifier }));
};
/**
* Defines a schema-backed yieldable error class with an automatically populated
* `_tag` field.
*
* **When to use**
*
* Use to define typed errors that are schema validated, yielded in `Effect.gen`,
* and matched as tagged union members.
*
* **Example** (Defining a tagged error class)
*
* ```ts import.meta.vitest
* import { Effect, Schema } from "effect"
*
* class NotFound extends Schema.TaggedError<NotFound>()("NotFound", {
*   id: Schema.Number
* }) {}
*
* const program = Effect.gen(function*() {
*   yield* new NotFound({ id: 42 })
* })
* const error = await Effect.runPromise(Effect.flip(program))
* error._tag // => "NotFound"
* error.id // => 42
* ```
*
* @stability stable
* @category constructors
* @since 3.10.0
*/
const TaggedError = (identifier) => {
	return (tagValue, schema, annotations) => {
		const struct = isStruct(schema) ? schema.mapFields((fields) => ({
			_tag: tag(tagValue),
			...fields
		}), { unsafePreserveChecks: true }) : TaggedStruct(tagValue, schema);
		return Error$1(identifier ?? tagValue)(struct, annotations);
	};
};
/**
* Converts a schema to the StringTree canonical codec, where every leaf value
* becomes a string while preserving the original structure.
*
* **Details**
*
* Derivation does not run transformations. Annotation links may be asynchronous,
* may fail, and may use optional services; the consuming parser chooses the
* execution and failure handling. Links cannot require services not declared by
* the input schema because hooks do not widen the returned service types.
*
* **Gotchas**
*
* Declarations must provide a structural `toCodecStringTree`, `toCodecJson`, or
* `toCodec` encoding. A callback can return `undefined` when the declaration is
* already in canonical StringTree form.
*
* @stability stable
* @category converting
* @since 4.0.0
*/
const toCodecStringTree = toCodecStringTree$1;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Runtime.js
/**
* Helpers for turning an `Effect` program into a host application's main entry
* point. This module is the low-level layer used by platform adapters to run a
* main effect, observe its fiber, report unhandled failures, and translate the
* resulting `Exit` into an application or process exit code. It provides
* `makeRunMain`, the default teardown behavior, and error markers for custom
* exit codes and already-reported failures. Application code usually calls the
* platform-provided runner instead of using this module directly.
*
* @stability stable
* @since 4.0.0
*/
/**
* Annotation specifying the exit code for an interruption handled by
* {@link defaultTeardown}.
*
* **When to use**
*
* Use when a component finishes a program by interrupting its main fiber on
* purpose, such as a stdio server shutting down after stdin closes, and that
* shutdown should not report the `130` code reserved for external interruption.
*
* **Details**
*
* Pass the annotation through `Fiber.interruptAs`. {@link defaultTeardown}
* reads it from the interrupt reasons of the final `Cause`.
*
* **Gotchas**
*
* The annotation is read from the `Cause`, not from the running effect's
* services, so providing it with `Effect.provideService` has no effect.
*
* **Example** (Exiting with 0 after an intentional interruption)
*
* ```ts import.meta.vitest
* import { Context, Effect, Fiber, Runtime } from "effect"
*
* const program = Effect.gen(function*() {
*   const main = yield* Effect.forkChild(Effect.never)
*   yield* Fiber.interruptAs(main, undefined, Context.make(Runtime.InterruptExitCode, 0))
*   return yield* Fiber.await(main)
* })
*
* const exitCodes: Array<number> = []
* Runtime.defaultTeardown(await Effect.runPromise(program), (code) => exitCodes.push(code))
*
* exitCodes // => [0]
* ```
*
* @see {@link defaultTeardown} for how annotated and unannotated interruptions combine
* @see {@link errorExitCode} for the equivalent marker on failures
*
* @stability stable
* @category annotations
* @since 4.1.3
*/
var InterruptExitCode = class extends (/*#__PURE__*/ Service()("effect/Runtime/InterruptExitCode")) {};
/**
* The default teardown function that determines exit codes from an Effect exit.
*
* **When to use**
*
* Use as the standard teardown for main programs with conventional process
* exit codes and support for {@link errorExitCode}.
*
* **Details**
*
* This teardown follows these exit-code rules:
*
* - `0` for successful completion.
* - The largest {@link InterruptExitCode} when every reason is an annotated interruption.
* - `130` for interruption-only failures with any unannotated reason.
* - The squashed error's {@link errorExitCode} value for other failures when
*   present.
* - `1` for other failures.
*
* **Gotchas**
*
* Interruption codes apply only when the Cause contains nothing but
* interruptions. A Cause that mixes interruptions with errors or defects uses
* the squashed error path instead.
*
* **Example** (Referencing default teardown)
*
* ```ts import.meta.vitest
* import { Exit, Runtime } from "effect"
*
* const exitCodes: Array<number> = []
* const collectExitCode = (exit: Exit.Exit<any, any>) =>
*   Runtime.defaultTeardown(exit, (code) => exitCodes.push(code))
*
* collectExitCode(Exit.succeed(42))
* collectExitCode(Exit.fail("error"))
* collectExitCode(Exit.interrupt(123))
*
* exitCodes // => [0, 1, 130]
* ```
*
* **Example** (Distinguishing completion from external interruption)
*
* ```ts import.meta.vitest
* import { Cause, Context, Exit, Runtime } from "effect"
*
* const completed = Cause.annotate(Cause.interrupt(1), Context.make(Runtime.InterruptExitCode, 0))
* const custom = Cause.annotate(Cause.interrupt(2), Context.make(Runtime.InterruptExitCode, 7))
* const external = Cause.interrupt(3)
* const exitCodes: Array<number> = []
* const collectExitCode = (cause: Cause.Cause<never>) =>
*   Runtime.defaultTeardown(Exit.failCause(cause), (code) => exitCodes.push(code))
*
* collectExitCode(completed)
* collectExitCode(Cause.combine(completed, custom))
* collectExitCode(Cause.combine(custom, completed))
* collectExitCode(Cause.combine(completed, external))
* collectExitCode(Cause.combine(external, completed))
*
* exitCodes // => [0, 7, 7, 130, 130]
* ```
*
* @see {@link errorExitCode} for customizing failure exit codes
*
* @stability stable
* @category running
* @since 4.0.0
*/
const defaultTeardown = (exit, onExit) => {
	if (isSuccess(exit)) return onExit(0);
	if (hasInterruptsOnly(exit.cause)) {
		let code = -1e400;
		for (const reason of exit.cause.reasons) {
			const annotated = getOrUndefined(reasonAnnotations(reason), InterruptExitCode);
			if (annotated === void 0) return onExit(130);
			code = Math.max(code, annotated);
		}
		return onExit(code);
	}
	return onExit(getErrorExitCode(squash(exit.cause)));
};
/**
* Creates a platform-specific main program runner that handles Effect execution lifecycle.
*
* **When to use**
*
* Use when building a runtime adapter for a host platform.
*
* **Details**
*
* The setup function runs before user code and receives the main fiber and a
* teardown callback to install platform-specific signal handlers, observers,
* and exit behavior.
*
* Most applications should use a platform-provided runner, such as
* `NodeRuntime.runMain`, rather than constructing one directly.
*
* `disableErrorReporting` disables the automatic log emitted for unreported
* non-interruption failures. It does not change exit-code calculation or the
* custom teardown callback.
*
* **Gotchas**
*
* The setup function is responsible for observing the fiber and eventually
* invoking teardown. `makeRunMain` also tries to keep the host process alive
* with a long interval while the main fiber is running; if the host blocks
* timers, the runner still starts but cannot use that keep-alive fallback.
*
* **Example** (Creating platform runners)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Runtime } from "effect"
*
* const events: Array<string> = []
* const completed = new Promise<readonly [Exit.Exit<unknown, unknown>, number]>((resolve) => {
* // Create a simple runner for a hypothetical platform
*   const runMain = Runtime.makeRunMain(({ fiber, teardown }) => {
*     // Handle fiber completion
*     fiber.addObserver((exit) => {
*       teardown(exit, (code) => resolve([exit, code]))
*     })
*   })
*
*   // Use the runner
*   const program = Effect.sync(() => {
*     events.push("Starting program", "Program completed")
*     return "success"
*   })
*
*   runMain(program, {
*     teardown: (exit, onExit) => {
*       events.push("Custom teardown logic")
*       Runtime.defaultTeardown(exit, onExit)
*     }
*   })
* })
*
* const result = await completed
* result // => [Exit.succeed("success"), 0]
* events // => ["Starting program", "Program completed", "Custom teardown logic"]
* ```
*
* @stability stable
* @category running
* @since 4.0.0
*/
const makeRunMain = (f) => dual((args) => isEffect(args[0]), (effect, options) => {
	const main = options?.disableErrorReporting === true ? effect : tapCause(effect, (cause) => {
		if (hasInterruptsOnly(cause)) return void_;
		return getErrorReported(squash(cause)) ? logError(cause) : void_;
	});
	const teardown = options?.teardown ?? defaultTeardown;
	runFork(withFiber((fiber) => {
		try {
			const keepAlive = globalThis.setInterval(constVoid, 0x7fffffff);
			fiber.addObserver(() => {
				clearInterval(keepAlive);
			});
		} catch {}
		f({
			fiber,
			teardown
		});
		return main;
	}));
});
/**
* Allows associating an exit code with an error for determining the process
* exit code on failure.
*
* **When to use**
*
* Use when error classes should map failures to a specific process exit code
* when handled by {@link defaultTeardown}.
*
* **Details**
*
* Attach this marker as a readonly property on an error object. When the main
* program fails, {@link defaultTeardown} squashes the Cause and reads the marker
* from the resulting error value.
*
* **Gotchas**
*
* The marker is read from the squashed failure value. If a Cause contains
* multiple failures, the selected squashed error determines the exit code.
*
* **Example** (Setting a process exit code)
*
* ```ts import.meta.vitest
* import { Data, Runtime } from "effect"
*
* class MyError extends Data.TaggedError("MyError") {
*   readonly [Runtime.errorExitCode] = 42
* }
*
* Runtime.getErrorExitCode(new MyError()) // => 42
* ```
*
* @see {@link errorReported} for controlling automatic error logging
* @see {@link defaultTeardown} for the default failure exit-code rules that read this marker
* @see {@link getErrorExitCode} for reading the marker from unknown error values
*
* @stability stable
* @category symbols
* @since 4.0.0
*/
const errorExitCode = "~effect/Runtime/errorExitCode";
/**
* Reads the runtime exit-code marker from an unknown error value.
*
* **When to use**
*
* Use to read a custom failure exit code from an unknown error value, falling
* back to the default failure code.
*
* **Details**
*
* Returns the numeric `[Runtime.errorExitCode]` property when it is present on
* an object. Otherwise returns `1`, the default failure exit code used by
* `defaultTeardown`.
*
* **Gotchas**
*
* Non-object values, missing markers, and non-number marker values all return
* `1`.
*
* @see {@link errorExitCode} for the marker read by this function
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const getErrorExitCode = (u) => {
	if (typeof u === "object" && u !== null && "~effect/Runtime/errorExitCode" in u) {
		const code = u[errorExitCode];
		if (typeof code === "number") return code;
	}
	return 1;
};
/**
* Defines the runtime marker that controls default `runMain` error logging for an error.
*
* **When to use**
*
* Use when you need error classes reported by application code to avoid being
* logged again by the default main runner.
*
* **Details**
*
* Set `[Runtime.errorReported]` to `false` on an error object to suppress the
* runtime log because the error has already been reported. Omitted or
* non-boolean values are treated as `true`, so failures are logged by default.
*
* **Gotchas**
*
* This marker controls only automatic error logging. It does not change the
* failure Cause or the process exit code.
* `makeRunMain` reads the marker from `Cause.squash(cause)`, so for causes
* with multiple failures, the squashed error determines whether default logging
* is suppressed.
*
* **Example** (Suppressing error reporting)
*
* ```ts import.meta.vitest
* import { Data, Runtime } from "effect"
*
* class MyError extends Data.TaggedError("MyError") {
*   readonly [Runtime.errorReported] = false
* }
*
* Runtime.getErrorReported(new MyError()) // => false
* ```
*
* @see {@link errorExitCode} for controlling failure exit codes
* @see {@link getErrorReported} for reading the marker from unknown error values
*
* @stability stable
* @category symbols
* @since 4.0.0
*/
const errorReported = "~effect/Runtime/errorReported";
/**
* Reads the runtime error-reporting marker from an unknown error value.
*
* **When to use**
*
* Use to read whether an unknown error value should be treated as already
* reported by the default main runner.
*
* **Details**
*
* Returns a boolean `[Runtime.errorReported]` property when it is present on an
* object. Otherwise returns `true`, so failures are logged by default.
*
* **Gotchas**
*
* Non-object values, missing markers, and non-boolean marker values all return
* `true`.
*
* @see {@link errorReported} for the marker read by this function
*
* @stability stable
* @category getters
* @since 4.0.0
*/
const getErrorReported = (u) => {
	if (typeof u === "object" && u !== null && "~effect/Runtime/errorReported" in u) {
		const isReported = u[errorReported];
		if (typeof isReported === "boolean") return isReported;
	}
	return true;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Stdio.js
/**
* Service contract for command-line arguments and standard input, output, and
* error output. It lets programs depend on standard I/O through the Effect
* environment instead of reading from or writing to global process handles
* directly.
*
* The service exposes arguments as an `Effect`, stdout and stderr as `Sink`s
* that accept strings or bytes, and stdin as a byte `Stream`. This module also
* provides a constructor for service values and a small test layer with
* overridable defaults.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Runtime identifier stored on `Stdio` service implementations.
*
* **Details**
*
* This marker is part of the runtime representation of `Stdio` service
* implementations.
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const TypeId$3 = "~effect/Stdio";
/**
* Service tag for process standard I/O.
*
* **When to use**
*
* Use when you need command-line arguments or standard I/O streams supplied by
* an effect's environment.
*
* @see {@link make} for constructing a `Stdio` service directly
* @see {@link layerTest} for a test layer with defaults and overrides
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const Stdio = /*#__PURE__*/ Service(TypeId$3);
/**
* Creates a `Stdio` service implementation from the provided fields and
* attaches the `Stdio` type identifier.
*
* **When to use**
*
* Use when you need to assemble a concrete `Stdio` service from command-line
* arguments and standard I/O implementations.
*
* **Details**
*
* The returned service reuses the supplied fields unchanged and adds the
* `Stdio` type identifier. Omitted terminal-detection fields default to
* effects that succeed with `false`.
*
* @see {@link layerTest} for a test layer with default fields that can be overridden
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$5 = (options) => ({
	[TypeId$3]: TypeId$3,
	stdinIsTerminal: succeed$1(false),
	stdoutIsTerminal: succeed$1(false),
	stderrIsTerminal: succeed$1(false),
	...options
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/ConfigProvider.js
/**
* Data sources used by `Config` to load raw configuration values. A
* `ConfigProvider` reads paths from places such as environment variables,
* JavaScript objects, `.env` contents, or directories, and returns a uniform
* `Node` shape that config schemas can decode. The module also includes helpers
* for composing providers, changing paths, and installing providers through
* layers.
*
* @stability stable
* @since 4.0.0
*/
/**
* Creates a `Value` node representing a terminal string leaf.
*
* **When to use**
*
* Use when building nodes inside a custom `ConfigProvider`'s `get`
* callback.
*
* **Details**
*
* The function returns a new plain object.
*
* **Example** (Creating a value node)
*
* ```ts import.meta.vitest
* import { ConfigProvider } from "effect"
*
* ConfigProvider.makeValue("3000") // => { _tag: "Value", value: "3000" }
* ```
*
* @see {@link makeRecord} – for object-like containers
* @see {@link makeArray} – for array-like containers
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function makeValue(value) {
	return {
		_tag: "Value",
		value
	};
}
/**
* Creates a `Record` node representing an object-like container with known
* child keys.
*
* **When to use**
*
* Use when you need to describe a directory or JSON object inside a custom
* provider.
*
* **Details**
*
* The optional `value` allows a node to be both a container and a leaf at the
* same time (for example, an env var `A=x` that also has children `A_FOO` and
* `A_BAR`).
*
* **Example** (Creating a record node)
*
* ```ts import.meta.vitest
* import { ConfigProvider } from "effect"
*
* const node = ConfigProvider.makeRecord(new Set(["host", "port"]))
* node._tag // => "Record"
* if (node._tag === "Record") {
*   node.keys // => new Set(["host", "port"])
*   node.value // => undefined
* }
* ```
*
* @see {@link makeValue} – for terminal leaves
* @see {@link makeArray} – for array-like containers
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function makeRecord(keys, value) {
	return {
		_tag: "Record",
		keys,
		value
	};
}
/**
* Creates an `Array` node representing an indexed container with a known
* length.
*
* **When to use**
*
* Use when you need to describe a JSON array or numerically indexed env vars
* inside a custom provider.
*
* **Details**
*
* The optional `value` allows a node to be both a container and a leaf at the
* same time.
*
* **Example** (Creating an array node)
*
* ```ts import.meta.vitest
* import { ConfigProvider } from "effect"
*
* ConfigProvider.makeArray(3) // => { _tag: "Array", length: 3, value: undefined }
* ```
*
* @see {@link makeValue} – for terminal leaves
* @see {@link makeRecord} – for object-like containers
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function makeArray(length, value) {
	return {
		_tag: "Array",
		length,
		value
	};
}
/**
* Context reference for the active raw configuration provider, registered in the context with a
* default value of `fromEnv()`. Because it is a `Context.Reference`, it is
* available without explicit provision; `Config` schemas automatically resolve
* it.
*
* **When to use**
*
* Use to override the active raw configuration provider for an entire program,
* or retrieve the current provider inside an Effect.
*
* **Example** (Providing a custom provider)
*
* ```ts import.meta.vitest
* import { ConfigProvider, Effect } from "effect"
*
* const provider = ConfigProvider.fromUnknown({ port: 8080 })
*
* const program = Effect.gen(function*() {
*   const current = yield* ConfigProvider.ConfigProvider
*   return current
* }).pipe(
*   Effect.provideService(ConfigProvider.ConfigProvider, provider)
* )
*
* Effect.runSync(program) === provider // => true
* ```
*
* @see {@link layer} – install a provider as a Layer
* @see {@link layerAdd} – add a fallback provider as a Layer
*
* @stability stable
* @category services
* @since 4.0.0
*/
const ConfigProvider = /*#__PURE__*/ Reference("effect/ConfigProvider", { defaultValue: () => fromEnv() });
const Proto$1 = {
	...PipeInspectableProto,
	toJSON() {
		return { _id: "ConfigProvider" };
	}
};
const identityPath = (path) => path;
function makeProvider(load, mapInput) {
	const self = Object.create(Proto$1);
	self.load = load;
	self.mapInput = mapInput;
	return self;
}
function makeSource(get, transform) {
	return makeProvider((path) => get(transform(path)), (f) => makeSource(get, (path) => f(transform(path))));
}
/**
* Creates a `ConfigProvider` from a raw lookup function.
*
* **When to use**
*
* Use when implementing a provider backed by a custom store, such as a
* database, remote API, or in-memory map.
*
* **Details**
*
* The `get` callback receives a `Path` and must return
* `Effect<Node | undefined, SourceError>`. Return `undefined` when the path does
* not exist, a `Node` when it does, and fail with `SourceError` only when the
* source cannot be read.
*
* Providers created by `make` also implement the path-transformation
* capability used by {@link mapInput}, {@link constantCase}, and
* {@link nested}.
*
* **Example** (Creating a simple in-memory provider)
*
* ```ts import.meta.vitest
* import { ConfigProvider, Effect } from "effect"
*
* const data: Record<string, string> = {
*   host: "localhost",
*   port: "5432"
* }
*
* const provider = ConfigProvider.make((path) => {
*   const key = path.join(".")
*   const value = data[key]
*   return Effect.succeed(
*     value !== undefined ? ConfigProvider.makeValue(value) : undefined
*   )
* })
*
* Effect.runSync(provider.load(["host"])) // => ConfigProvider.makeValue("localhost")
* ```
*
* @see {@link fromEnv} – pre-built provider for environment variables
* @see {@link fromUnknown} – pre-built provider for JSON objects
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function make$4(get) {
	return makeSource(get, identityPath);
}
function emptyStringAsMissing(value, preserveEmptyStrings) {
	return value === "" && !preserveEmptyStrings ? void 0 : value;
}
/**
* Creates a `ConfigProvider` backed by an explicit environment record.
*
* **When to use**
*
* Use when a restricted runtime cannot evaluate the automatic environment
* detection performed by {@link fromEnv}, or whenever the environment record
* must be supplied explicitly.
*
* **Details**
*
* `undefined` values are ignored. Path lookup and child discovery otherwise
* use the same environment-variable semantics as {@link fromEnv}.
*
* Environment variable names are captured at construction time to establish
* record keys and array lengths. The supplied record remains live for value
* lookups, so updates to known paths are observed by later loads. Keys added
* after construction can be loaded directly, but do not appear in captured
* parent record keys or array lengths.
*
* Literal empty strings are treated as missing values by default. Pass
* `{ preserveEmptyStrings: true }` to keep empty strings as explicit values.
*
* @see {@link fromEnv} – automatically reads the runtime environment
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
function fromEnvRecord(env, options) {
	const preserveEmptyStrings = options?.preserveEmptyStrings === true;
	const trie = buildEnvTrie(env);
	return make$4((path) => succeed$1(nodeAtEnv(trie, env, path, preserveEmptyStrings)));
}
/**
* Creates a `ConfigProvider` backed by environment variables.
*
* **When to use**
*
* Use to read configuration from `process.env`, which is the default when no
* provider is explicitly set, or pass a custom env record for testing.
*
* **Details**
*
* Path segments are joined with `_` for direct lookup, and env var names are
* also split on `_` to build a trie for child key discovery. This means
* `DATABASE_HOST=localhost` is accessible at both path `["DATABASE_HOST"]`
* and `["DATABASE", "HOST"]`. If all immediate children of a trie node have
* purely numeric names, the node is reported as an `Array`; otherwise as a
* `Record`.
*
* The default environment merges `process.env` and `import.meta.env` (when
* available). Override by passing `{ env: { ... } }`, which behaves like
* {@link fromEnvRecord}.
*
* Literal empty strings are treated as missing values when loaded as values by
* default. Pass `{ preserveEmptyStrings: true }` to keep empty strings as
* explicit values. Child discovery still reflects the environment variable
* names present in the source.
*
* Never fails with `SourceError` — all lookups are synchronous.
*
* **Gotchas**
*
* Without `env`, the environment is read once, when the first lookup effect
* runs, not when the provider is created. Later lookups, including those
* through providers derived with {@link mapInput}, {@link nested}, or
* {@link constantCase}, reuse that snapshot and do not observe later
* environment changes. Use `fromEnvRecord({ ...process.env })` to take the
* snapshot at a chosen moment.
*
* **Example** (Reading from a custom env record)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect } from "effect"
*
* const provider = ConfigProvider.fromEnv({
*   env: {
*     DATABASE_HOST: "localhost",
*     DATABASE_PORT: "5432"
*   }
* })
*
* const host = Config.String("HOST").parse(
*   provider.pipe(ConfigProvider.nested("DATABASE"))
* )
*
* Effect.runSync(host) // => "localhost"
* ```
*
* @see {@link fromUnknown} – for JSON objects
* @see {@link fromEnvRecord} – for explicit records in restricted runtimes
* @see {@link constantCase} – bridge camelCase keys to SCREAMING_SNAKE_CASE
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
function fromEnv(options) {
	if (options?.env !== void 0) return fromEnvRecord(options.env, options);
	let provider;
	return make$4((path) => suspend$2(() => (provider ??= fromEnvRecord({
		...globalThis.process?.env,
		...import.meta.env
	}, options)).load(path)));
}
function buildEnvTrie(env) {
	const trie = {};
	for (const [name, value] of Object.entries(env)) {
		if (value === void 0) continue;
		const segments = name.split("_");
		let node = trie;
		for (const seg of segments) {
			const children = node.children ??= Object.create(null);
			node = children[seg] ??= {};
		}
	}
	return trie;
}
function nodeAtEnv(trie, env, path, preserveEmptyStrings) {
	const key = path.map(String).join("_");
	const leafValue = emptyStringAsMissing(Object.hasOwn(env, key) ? env[key] : void 0, preserveEmptyStrings);
	const trieNode = trieNodeAt(trie, path);
	const children = trieNode?.children ? Object.keys(trieNode.children) : [];
	if (children.length === 0) return leafValue === void 0 ? void 0 : makeValue(leafValue);
	if (children.every(isCanonicalArrayIndex)) return makeArray(Math.max(...children.map((k) => parseInt(k, 10))) + 1, leafValue);
	return makeRecord(new Set(children), leafValue);
}
function trieNodeAt(root, path) {
	if (path.length === 0) return root;
	let node = root;
	for (const seg of path) {
		node = node?.children?.[String(seg)];
		if (!node) return void 0;
	}
	return node;
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Config.js
/**
* Descriptions of configuration values that can be read from a
* `ConfigProvider`. A `Config<T>` explains which keys to read, how to decode
* and validate them, and how to combine defaults, fallbacks, nested paths, and
* multiple settings. Configs are also Effects, so they can be yielded in
* `Effect.gen` after a provider has been supplied.
*
* @stability stable
* @since 4.0.0
*/
const TypeId$2 = "~effect/Config";
/**
* Represents the error type produced when config loading or validation fails.
*
* **When to use**
*
* Use when you need to inspect config loading or validation failures.
*
* **Details**
*
* Wraps either:
* - A `SourceError` — the provider could not read data (I/O failure).
* - A `SchemaError` — the data was found but did not match the schema
*   (wrong type, out of range, missing key, etc.).
*
* @see {@link orElse} – recover from a ConfigError
* @see {@link withDefault} – provide a fallback when relevant input is absent
*
* @stability stable
* @category errors
* @since 4.0.0
*/
var ConfigError = class {
	_tag = "ConfigError";
	name = "ConfigError";
	cause;
	constructor(cause) {
		this.cause = cause;
		Object.defineProperty(this, "message", {
			value: cause.toString(),
			enumerable: false,
			configurable: true
		});
	}
	toString() {
		return `ConfigError(${this.message})`;
	}
};
const Proto = {
	.../*#__PURE__*/ Prototype({
		label: "Config",
		evaluate(fiber) {
			return this.parse(fiber.getRef(ConfigProvider));
		}
	}),
	[TypeId$2]: TypeId$2,
	toJSON() {
		return { _id: "Config" };
	}
};
function make$3(evaluator) {
	const self = Object.create(Proto);
	self.evaluator = evaluator;
	self.parse = (provider) => flatMapEager(evaluator(provider, []), fromResult);
	return self;
}
const evaluateAt = (self, provider, pathPrefix) => self.evaluator(provider, pathPrefix);
/**
* Transforms the parsed value of a config with a pure function.
*
* **When to use**
*
* Use when you need to transform a parsed config value with a function that
* cannot fail.
*
* **Gotchas**
*
* A function that throws, such as a brand constructor with checks, produces a
* defect rather than a `ConfigError`. Validate in the schema passed to
* {@link schema} instead, where `Schema.fromBrand` applies the constructor's
* checks. For other fallible transformations, use {@link mapEffect} and fail
* with a `ConfigError`.
*
* **Example** (Uppercasing a string config)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect } from "effect"
*
* const upper = Config.String("name").pipe(
*   Config.map((s) => s.toUpperCase())
* )
*
* const provider = ConfigProvider.fromUnknown({ name: "alice" })
* Effect.runSync(upper.parse(provider)) // => "ALICE"
* ```
*
* @see {@link mapEffect} – when the transformation can fail
* @see {@link schema} – when a schema can validate the value
*
* @stability stable
* @category mapping
* @since 2.0.0
*/
const map = /*#__PURE__*/ dual(2, (self, f) => {
	return make$3((provider, pathPrefix) => map$3(evaluateAt(self, provider, pathPrefix), map$7(f)));
});
/**
* Combines multiple configs into a single config that parses all of them.
*
* **When to use**
*
* Use when you need to group related configs into a tuple or named struct.
*
* **Details**
*
* Accepts a tuple (preserves positions), an iterable, or a record of configs.
* Returns a config whose parsed value mirrors the input shape.
* Record inputs use own enumerable string and symbol properties.
* Non-enumerable and inherited properties are ignored.
*
* A combined config is absent when any child is absent and no child fails.
* Validation and source errors propagate even when another child is absent.
* An outer {@link withDefault} replaces the entire absent group, while
* {@link option} returns `None`. Apply defaults to individual children to
* preserve the values of other children.
*
* Unlike a `Schema.Struct` passed to {@link schema}, `all` combines independent
* lookups. A struct validates an existing object and fails when required fields
* are missing; `all` can recover missing children through a group default.
*
* **Example** (Defaulting an incomplete config group)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect } from "effect"
*
* const dbConfig = Config.all({
*   host: Config.String("host"),
*   port: Config.Number("port")
* }).pipe(Config.withDefault({ host: "localhost", port: 5432 }))
*
* const provider = ConfigProvider.fromUnknown({ host: "db.internal", port: 6000 })
* await Effect.runPromise(dbConfig.parse(provider)) // => { host: "db.internal", port: 6000 }
*
* const missingPort = ConfigProvider.fromUnknown({ host: "db.internal" })
* await Effect.runPromise(dbConfig.parse(missingPort)) // => { host: "localhost", port: 5432 }
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
function all(arg) {
	const configs = globalThis.Array.isArray(arg) ? arg : Symbol.iterator in arg ? [...arg] : arg;
	return make$3((provider, pathPrefix) => globalThis.Array.isArray(configs) ? mapEager(all$1(configs.map((config) => evaluateAt(config, provider, pathPrefix))), all$3) : mapEager(all$1(Object.fromEntries(ownEnumerableKeys(configs).map((key) => [key, evaluateAt(configs[key], provider, pathPrefix)]))), all$3));
}
/**
* Provides a fallback value when the config is absent.
*
* **When to use**
*
* Use when you need to make a config key optional with a sensible default.
*
* **Gotchas**
*
* Validation and source errors still propagate. For an {@link all} group, any
* absent child causes the default to replace the entire group unless another
* child fails. Apply defaults to individual children to preserve other values.
*
* A schema that successfully decodes absent input keeps its decoded value
* instead of using the default. Schema configs first represent a missing or
* incompatible provider shape as `undefined`; the default is used only when
* the schema rejects that value and no relevant input was found.
*
* **Example** (Defaulting a missing port)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect } from "effect"
*
* const port = Config.Number("port").pipe(Config.withDefault(3000))
*
* const provider = ConfigProvider.fromUnknown({})
* Effect.runSync(port.parse(provider)) // => 3000
* ```
*
* @see {@link option} – returns `Option` instead of a default value
* @see {@link orElse} – catches all errors, not just absent input
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const withDefault = /*#__PURE__*/ dual(2, (self, defaultValue) => {
	return make$3((provider, pathPrefix) => mapEager(evaluateAt(self, provider, pathPrefix), (resolution) => isFailure$1(resolution) ? succeed$5(defaultValue) : resolution));
});
/**
* Makes a config optional: returns `Some(value)` on success and `None` when the
* config is absent.
*
* **When to use**
*
* Use when you need to handle a config key that may or may not be present.
*
* **Gotchas**
*
* Validation and source errors still propagate. For an {@link all} group, any
* absent child produces `None` unless another child fails. Successful values
* are always wrapped in `Some`, including `undefined` when the schema
* explicitly accepts it. Schema configs first represent a missing or
* incompatible provider shape as `undefined`; `None` is returned only when the
* schema rejects that value and no relevant input was found.
*
* **Example** (Reading optional config)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect, Option } from "effect"
*
* const maybePort = Config.option(Config.Number("port"))
*
* const provider = ConfigProvider.fromUnknown({})
* Effect.runSync(maybePort.parse(provider)) // => Option.none()
* ```
*
* @see {@link withDefault} – provide a concrete fallback value instead
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const option = (self) => self.pipe(map(some), withDefault(none$1()));
const isSourceError = (u) => isTagged(u, "SourceError");
const cursorToString = () => "<configuration>";
const mapReasons = (f) => (self) => catchCause(self, (cause) => failCause$2(fromReasons(cause.reasons.map(f))));
const loadCursor = (provider, path) => provider.load(path).pipe(mapReasons((reason) => isFailReason(reason) ? makeDieReason(reason.error).annotate(reasonAnnotations(reason)) : reason), mapEager((node) => ({
	provider,
	path,
	node,
	toString: cursorToString
})));
const loadChildCursor = (cursor, segment) => loadCursor(cursor.provider, [...cursor.path, segment]);
const decodeFromCursor = (ast, decode) => decodeTo$1(unknown, ast, new Transformation(transformEffect$1((input) => decode(input)), passthrough$1()));
const isScalarInput = (ast) => {
	switch (ast._tag) {
		case "Union": return ast.types.every(isScalarInput);
		case "Objects":
		case "Arrays":
		case "Suspend": return false;
		default: return true;
	}
};
const hasProviderInput = (ast, node) => {
	switch (ast._tag) {
		case "Objects": return node?._tag === "Record";
		case "Arrays": return node?._tag === "Array";
		case "Union": return ast.types.some((ast) => hasProviderInput(ast, node));
		case "Suspend": return hasProviderInput(ast.thunk(), node);
		default: return node?.value !== void 0;
	}
};
const toConfigCursorAST = /*#__PURE__*/ memoize((root) => {
	const seen = /* @__PURE__ */ new WeakSet();
	const recur = applyToSelfOrLastLinkEncoding((ast) => {
		seen.add(ast);
		switch (ast._tag) {
			case "Objects": {
				const materialize = fnUntraced(function* (cursor) {
					if (cursor.node?._tag !== "Record") return;
					const node = cursor.node;
					const keys = /* @__PURE__ */ new Set();
					for (const property of ast.propertySignatures) if (typeof property.name === "string") keys.add(property.name);
					if (ast.indexSignatures.length > 0) {
						const input = {};
						for (const key of node.keys) assignProperty(input, key, void 0);
						for (const is of ast.indexSignatures) for (const key of getIndexSignatureKeys(input, is.parameter)) if (typeof key === "string") keys.add(key);
					}
					const out = {};
					for (const key of keys) {
						const child = yield* loadChildCursor(cursor, key);
						if (child.node !== void 0) assignProperty(out, key, child);
					}
					return out;
				});
				return decodeFromCursor(ast.recur(recur, (ast) => ast), materialize);
			}
			case "Arrays": {
				const materialize = fnUntraced(function* (cursor) {
					if (cursor.node?._tag !== "Array") return;
					const out = [];
					for (let i = 0; i < cursor.node.length; i++) out.push(yield* loadChildCursor(cursor, i));
					return out;
				});
				return decodeFromCursor(ast.recur(recur), materialize);
			}
			case "Union":
				for (const member of ast.types) recur(member);
				if (!isScalarInput(ast)) return ast.recur(recur);
				break;
			case "Suspend": {
				const target = ast.thunk();
				if (!seen.has(target)) recur(target);
				return ast.recur(recur);
			}
			case "Declaration":
			case "Any": throw new globalThis.Error("Config.schema does not support opaque StringTree encodings", { cause: ast });
		}
		return decodeFromCursor(ast, (cursor) => succeed$1(cursor.node?.value));
	});
	return recur(root);
});
/**
* Creates a `Config<T>` from a `Schema.Codec`.
*
* **When to use**
*
* Use when you need to read structured or schema-validated configuration.
*
* **Details**
*
* The optional `path` sets the local path segment(s) for the config lookup.
* It is appended to the logical path prefix accumulated from outer
* {@link nested} calls. Pass a single string for a flat key or an array for
* nested paths.
*
* Convenience constructors such as `String`, `Number`, and `Boolean` delegate
* to this API.
*
* The codec is converted to its canonical `StringTree` form. Its encoded shape
* determines how provider data is loaded: scalar schemas read a co-located
* scalar value, object schemas read declared properties and matching record
* keys, and array schemas read indexed children. A mixed-shape union loads each
* member according to that member's shape before applying the union's mode and
* checks.
*
* At the config's lookup path, a missing node or a node that cannot provide the
* representation required by the schema is decoded as `undefined`. Missing
* object properties remain omitted so the schema's property semantics still
* apply. Decoding success always wins, even when no provider input was found.
* For example,
* `Schema.UndefinedOr(Schema.String)` decodes to `undefined` and is not replaced
* by {@link withDefault}. If decoding fails and no relevant representation was
* found, the config is absent. Invalid data in a relevant representation is a
* validation failure. Provider `SourceError`s are always failures.
*
* **Gotchas**
*
* Plain `Schema.Array` and `Schema.Record` schemas use structural provider
* input. Use {@link Array} or {@link Record} when a flat separated string must
* also be accepted.
*
* `Schema.Struct` and {@link all} describe different lookup models. An
* existing object, even an empty one, is validated as a whole by a struct;
* missing required fields cause a validation failure. An `all` group combines
* independent lookups and is absent if any child is absent and none fail.
*
* The canonical `StringTree` encoding must expose a concrete scalar, object,
* array, or union shape. Opaque encodings such as `Schema.Any`,
* `Schema.Unknown`, `Schema.ObjectKeyword`, `Schema.Json`, and
* `Schema.MutableJson` are rejected synchronously when this config is
* constructed, including when they are nested in another schema. Suspended
* recursive schemas remain supported when their eventual shape is concrete.
* Declarations such as `Schema.URL` also remain supported when their canonical
* encoding has a concrete shape. To read arbitrary JSON from one scalar value,
* use `Schema.fromJsonString(Schema.Json)`.
*
* **Example** (Reading a structured config)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect, Schema } from "effect"
*
* const DbConfig = Config.schema(
*   Schema.Struct({
*     host: Schema.String,
*     port: Schema.Int
*   }),
*   "db"
* )
*
* const provider = ConfigProvider.fromUnknown({
*   db: { host: "localhost", port: 5432 }
* })
*
* Effect.runSync(DbConfig.parse(provider)) // => { host: "localhost", port: 5432 }
* ```
*
* @see {@link String} / {@link Number} / {@link Boolean} – shortcuts for
*   single-value configs
*
* @stability stable
* @category schemas
* @since 4.0.0
*/
function schema(codec, path) {
	const codecStringTree = toCodecStringTree(codec);
	const encodedAst = toEncoded(codecStringTree.ast);
	const decodeCursor = decodeUnknownEffect(make$6(toConfigCursorAST(codecStringTree.ast)));
	const localPath = typeof path === "string" ? [path] : path ?? [];
	return make$3((provider, pathPrefix) => {
		const fullPath = [...pathPrefix, ...localPath];
		return loadCursor(provider, fullPath).pipe(flatMapEager((cursor) => decodeCursor(cursor).pipe(mapEager(succeed$5), catchEager((issue) => {
			const error = new ConfigError(new SchemaError(fullPath.length > 0 ? new Pointer(fullPath, issue) : issue));
			return hasProviderInput(encodedAst, cursor.node) ? fail$3(error) : succeed$1(fail$8(error));
		}))), mapReasons((reason) => isDieReason(reason) && isSourceError(reason.defect) ? makeFailReason(new ConfigError(reason.defect)).annotate(reasonAnnotations(reason)) : reason));
	});
}
/**
* Creates a config for a single string value.
*
* **When to use**
*
* Use when reading a single string env var or config key.
*
* **Details**
*
* Shortcut for `Config.schema(Schema.String, name)`.
*
* **Example** (Reading a string config)
*
* ```ts import.meta.vitest
* import { Config, ConfigProvider, Effect } from "effect"
*
* const host = Config.String("HOST")
*
* const provider = ConfigProvider.fromUnknown({ HOST: "localhost" })
* Effect.runSync(host.parse(provider)) // => "localhost"
* ```
*
* @see {@link NonEmptyString} – rejects empty strings
* @see {@link schema} – for more complex types
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
function String$1(name) {
	return schema(String$2, name);
}
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeFileSystem.js
/**
* Shared Node-compatible implementation of Effect's `FileSystem` service.
*
* This module adapts Node's `node:fs`, `node:os`, and `node:path` APIs into a
* `FileSystem` layer for Effect programs running on Node-compatible runtimes.
* Platform packages use it to provide file and directory I/O, permissions,
* links, metadata, temporary files and directories, and file watching through
* the shared `FileSystem` service.
*
* @stability unstable
* @since 4.0.0
*/
const handleBadArgument = (method) => (err) => badArgument({
	module: "FileSystem",
	method,
	description: err.message ?? String(err)
});
const bigintToNumber = (value, field) => {
	const number = Number(value);
	if (!Number.isSafeInteger(number)) throw new RangeError(`${field} exceeds the safe integer range: ${value}`);
	return number;
};
const bigintToNumberOption = (value) => flatMap$4(fromNullishOr(value), toNumber);
const toUint64 = (value) => BigInt.asUintN(64, value);
const toUint64Option = (value) => map$8(fromNullishOr(value), toUint64);
const positionToNumber = (position, method) => try_({
	try: () => bigintToNumber(position, "position"),
	catch: handleBadArgument(method)
});
const access = /*#__PURE__*/ (() => {
	const nodeAccess = /*#__PURE__*/ effectify(NFS.access, /*#__PURE__*/ handleErrnoException("FileSystem", "access"), /*#__PURE__*/ handleBadArgument("access"));
	return (path, options) => {
		let mode = NFS.constants.F_OK;
		if (options?.readable) mode |= NFS.constants.R_OK;
		if (options?.writable) mode |= NFS.constants.W_OK;
		return nodeAccess(path, mode);
	};
})();
const copy = /*#__PURE__*/ (() => {
	const nodeCp = /*#__PURE__*/ effectify(NFS.cp, /*#__PURE__*/ handleErrnoException("FileSystem", "copy"), /*#__PURE__*/ handleBadArgument("copy"));
	return (fromPath, toPath, options) => nodeCp(fromPath, toPath, {
		force: options?.overwrite ?? false,
		preserveTimestamps: options?.preserveTimestamps ?? false,
		verbatimSymlinks: true,
		recursive: true
	});
})();
const copyFile = /*#__PURE__*/ (() => {
	const nodeCopyFile = /*#__PURE__*/ effectify(NFS.copyFile, /*#__PURE__*/ handleErrnoException("FileSystem", "copyFile"), /*#__PURE__*/ handleBadArgument("copyFile"));
	return (fromPath, toPath) => nodeCopyFile(fromPath, toPath);
})();
const chmod = /*#__PURE__*/ (() => {
	const nodeChmod = /*#__PURE__*/ effectify(NFS.chmod, /*#__PURE__*/ handleErrnoException("FileSystem", "chmod"), /*#__PURE__*/ handleBadArgument("chmod"));
	return (path, mode) => nodeChmod(path, mode);
})();
const chown = /*#__PURE__*/ (() => {
	const nodeChown = /*#__PURE__*/ effectify(NFS.chown, /*#__PURE__*/ handleErrnoException("FileSystem", "chown"), /*#__PURE__*/ handleBadArgument("chown"));
	return (path, uid, gid) => nodeChown(path, uid, gid);
})();
const link = /*#__PURE__*/ (() => {
	const nodeLink = /*#__PURE__*/ effectify(NFS.link, /*#__PURE__*/ handleErrnoException("FileSystem", "link"), /*#__PURE__*/ handleBadArgument("link"));
	return (existingPath, newPath) => nodeLink(existingPath, newPath);
})();
const makeDirectory = /*#__PURE__*/ (() => {
	const nodeMkdir = /*#__PURE__*/ effectify(NFS.mkdir, /*#__PURE__*/ handleErrnoException("FileSystem", "makeDirectory"), /*#__PURE__*/ handleBadArgument("makeDirectory"));
	return (path, options) => nodeMkdir(path, {
		recursive: options?.recursive ?? false,
		mode: options?.mode
	});
})();
const makeTempDirectoryFactory = (method) => {
	const nodeMkdtemp = effectify(NFS.mkdtemp, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (options) => suspend$2(() => {
		const prefix = options?.prefix ?? "";
		const directory = typeof options?.directory === "string" ? Path.join(options.directory, ".") : OS.tmpdir();
		return nodeMkdtemp(prefix ? Path.join(directory, prefix) : directory + "/");
	});
};
const makeTempDirectory = /*#__PURE__*/ makeTempDirectoryFactory("makeTempDirectory");
const isEisdir = (error) => error.reason.cause?.code === "ERR_FS_EISDIR";
const removeFactory = (method) => {
	const nodeRm = effectify(NFS.rm, handleErrnoException("FileSystem", method), handleBadArgument(method));
	const nodeRmdir = effectify(NFS.rmdir, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (path, options) => {
		const force = options?.force ?? false;
		const effect = nodeRm(path, {
			recursive: options?.recursive ?? false,
			force
		});
		if (options?.recursive) return effect;
		return catchIf(effect, isEisdir, () => {
			const rmdir = nodeRmdir(path);
			return force ? catchIf(rmdir, (error) => error.reason._tag === "NotFound", () => void_) : rmdir;
		});
	};
};
const remove = /*#__PURE__*/ removeFactory("remove");
const makeTempDirectoryScoped = /*#__PURE__*/ (() => {
	const makeDirectory = /*#__PURE__*/ makeTempDirectoryFactory("makeTempDirectoryScoped");
	const removeDirectory = /*#__PURE__*/ removeFactory("makeTempDirectoryScoped");
	return (options) => acquireRelease(makeDirectory(options), (directory) => orDie(removeDirectory(directory, {
		recursive: true,
		force: true
	})));
})();
const openFlagBits = (flag) => {
	const { O_APPEND, O_CREAT, O_EXCL, O_RDONLY, O_RDWR, O_TRUNC, O_WRONLY } = NFS.constants;
	switch (flag) {
		case "r": return O_RDONLY;
		case "r+": return O_RDWR;
		case "w": return O_TRUNC | O_CREAT | O_WRONLY;
		case "wx": return O_TRUNC | O_CREAT | O_WRONLY | O_EXCL;
		case "w+": return O_TRUNC | O_CREAT | O_RDWR;
		case "wx+": return O_TRUNC | O_CREAT | O_RDWR | O_EXCL;
		case "a": return O_APPEND | O_CREAT | O_WRONLY;
		case "ax": return O_APPEND | O_CREAT | O_WRONLY | O_EXCL;
		case "a+": return O_APPEND | O_CREAT | O_RDWR;
		case "ax+": return O_APPEND | O_CREAT | O_RDWR | O_EXCL;
	}
};
const noFollowFlags = (method, flag) => suspend$2(() => {
	const { O_NOFOLLOW } = NFS.constants;
	if (process.platform === "win32" || typeof O_NOFOLLOW !== "number" || O_NOFOLLOW === 0) return fail$3(badArgument({
		module: "FileSystem",
		method,
		description: "noFollow is not supported on this platform"
	}));
	return succeed$1(openFlagBits(flag) | O_NOFOLLOW);
});
const openFactory = (method) => {
	const nodeOpen = effectify(NFS.open, handleErrnoException("FileSystem", method), handleBadArgument(method));
	const nodeClose = effectify(NFS.close, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (path, options) => pipe(acquireRelease(options?.noFollow === true ? flatMap$1(noFollowFlags(method, options.flag ?? "r"), (flags) => nodeOpen(path, flags, options.mode)) : nodeOpen(path, options?.flag ?? "r", options?.mode), (fd) => orDie(nodeClose(fd))), map$3((fd) => makeFile(fd, options?.flag?.startsWith("a") ?? false)));
};
const open = /*#__PURE__*/ openFactory("open");
const isEspipe = (error) => error.reason.cause?.code === "ESPIPE";
const negativePosition = (method) => badArgument({
	module: "FileSystem",
	method,
	description: "Cannot read before the start of the file"
});
const makeFile = /*#__PURE__*/ (() => {
	const nodeReadFactory = (method) => effectify(NFS.read, handleErrnoException("FileSystem", method), handleBadArgument(method));
	const nodeRead = /*#__PURE__*/ nodeReadFactory("read");
	const nodeReadAlloc = /*#__PURE__*/ nodeReadFactory("readAlloc");
	const nodeStat = /*#__PURE__*/ effectify(NFS.fstat, /*#__PURE__*/ handleErrnoException("FileSystem", "stat"), /*#__PURE__*/ handleBadArgument("stat"));
	const nodeTruncate = /*#__PURE__*/ effectify(NFS.ftruncate, /*#__PURE__*/ handleErrnoException("FileSystem", "truncate"), /*#__PURE__*/ handleBadArgument("truncate"));
	const nodeSync = /*#__PURE__*/ effectify(NFS.fsync, /*#__PURE__*/ handleErrnoException("FileSystem", "sync"), /*#__PURE__*/ handleBadArgument("sync"));
	const nodeWriteFactory = (method) => {
		const write = effectify(NFS.write, handleErrnoException("FileSystem", method), handleBadArgument(method));
		return (fd, buffer, position) => write(fd, buffer, 0, buffer.length, position);
	};
	const nodeWrite = /*#__PURE__*/ nodeWriteFactory("write");
	const nodeWriteAll = /*#__PURE__*/ nodeWriteFactory("writeAll");
	class FileImpl {
		[FileTypeId];
		fd;
		append;
		position = /*#__PURE__*/ BigInt(0);
		sequential = false;
		constructor(fd, append) {
			this[FileTypeId] = FileTypeId;
			this.fd = fd;
			this.append = append;
		}
		get stat() {
			return flatMap$1(nodeStat(this.fd, { bigint: true }), makeFileInfo);
		}
		get sync() {
			return nodeSync(this.fd);
		}
		atCursor(f) {
			return suspend$2(() => {
				if (this.sequential) return f(null);
				const position = this.position;
				return catchIf(map$3(f(position), (bytes) => {
					this.position = position + BigInt(bytes);
					return bytes;
				}), isEspipe, () => {
					this.sequential = true;
					return f(null);
				});
			});
		}
		writeOnce(method, write, buffer) {
			return this.append ? suspend$2(() => write(this.fd, buffer, void 0)) : this.atCursor((position) => position === null ? write(this.fd, buffer, void 0) : flatMap$1(positionToNumber(position, method), (position) => write(this.fd, buffer, position)));
		}
		seek(offset, from) {
			return suspend$2(() => {
				const position = from === "start" ? offset : this.position + offset;
				if (position < BigInt(0)) return fail$3(badArgument({
					module: "FileSystem",
					method: "seek",
					description: "Cannot seek before the start of the file"
				}));
				this.position = position;
				return succeed$1(position);
			});
		}
		read(buffer, options) {
			return suspend$2(() => {
				const explicit = options?.position;
				if (explicit === void 0) return this.atCursor((position) => nodeRead(this.fd, {
					buffer,
					position
				}));
				return explicit < BigInt(0) ? fail$3(negativePosition("read")) : nodeRead(this.fd, {
					buffer,
					position: explicit
				});
			});
		}
		readAlloc(size, options) {
			return suspend$2(() => {
				try {
					if (!Number.isInteger(size) || size < 0) throw new RangeError("size must be a non-negative integer");
					const explicit = options?.position;
					if (explicit !== void 0 && explicit < BigInt(0)) return fail$3(negativePosition("readAlloc"));
					const buffer = Buffer.allocUnsafeSlow(size);
					const read = (position) => nodeReadAlloc(this.fd, {
						buffer,
						position
					});
					return map$3(explicit === void 0 ? this.atCursor(read) : read(explicit), (bytesRead) => {
						if (bytesRead === 0) return none$1();
						if (bytesRead === size) return some(buffer);
						const dst = Buffer.allocUnsafeSlow(bytesRead);
						buffer.copy(dst, 0, 0, bytesRead);
						return some(dst);
					});
				} catch (cause) {
					return fail$3(handleBadArgument("readAlloc")(cause));
				}
			});
		}
		truncate(length) {
			return map$3(nodeTruncate(this.fd, length || void 0), () => {
				if (!this.append) {
					const len = BigInt(length ?? 0);
					if (this.position > len) this.position = len;
				}
			});
		}
		write(buffer) {
			return this.writeOnce("write", nodeWrite, buffer);
		}
		writeAllChunk(buffer) {
			return flatMap$1(this.writeOnce("writeAll", nodeWriteAll, buffer), (bytesWritten) => {
				if (bytesWritten === 0) return fail$3(systemError({
					module: "FileSystem",
					method: "writeAll",
					_tag: "WriteZero",
					pathOrDescriptor: this.fd,
					description: "write returned 0 bytes written"
				}));
				return bytesWritten < buffer.length ? this.writeAllChunk(buffer.subarray(bytesWritten)) : void_;
			});
		}
		writeAll(buffer) {
			return buffer.length === 0 ? void_ : this.writeAllChunk(buffer);
		}
	}
	return (fd, append) => new FileImpl(fd, append);
})();
const makeTempFileFactory = (method) => {
	const makeDirectory = makeTempDirectoryFactory(method);
	return fnUntraced(function* (options) {
		const directory = yield* makeDirectory(options);
		const random = Crypto.randomBytes(6).toString("hex");
		const name = Path.join(directory, options?.suffix ? `${random}${options.suffix}` : random);
		yield* writeFile(name, /* @__PURE__ */ new Uint8Array(0));
		return name;
	});
};
const makeTempFile = /*#__PURE__*/ makeTempFileFactory("makeTempFile");
const makeTempFileScoped = /*#__PURE__*/ (() => {
	const makeFile = /*#__PURE__*/ makeTempFileFactory("makeTempFileScoped");
	const removeDirectory = /*#__PURE__*/ removeFactory("makeTempFileScoped");
	return (options) => acquireRelease(makeFile(options), (file) => orDie(removeDirectory(Path.dirname(file), {
		recursive: true,
		force: true
	})));
})();
const readDirectory = (path, options) => tryPromise({
	try: () => NFS.promises.readdir(path, options),
	catch: (err) => handleErrnoException("FileSystem", "readDirectory")(err, [path])
});
const readDirectoryEntries = (path) => tryPromise({
	try: () => NFS.promises.readdir(path, { withFileTypes: true }),
	catch: (err) => handleErrnoException("FileSystem", "readDirectoryEntries")(err, [path])
}).pipe(map$3((entries) => entries.map((entry) => ({
	name: entry.name,
	type: fileType(entry)
}))));
const readFile = (path) => callback$1((resume, signal) => {
	try {
		NFS.readFile(path, { signal }, (err, data) => {
			if (err) resume(fail$3(handleErrnoException("FileSystem", "readFile")(err, [path])));
			else resume(succeed$1(data));
		});
	} catch (err) {
		resume(fail$3(handleBadArgument("readFile")(err)));
	}
});
const readLink = /*#__PURE__*/ (() => {
	const nodeReadLink = /*#__PURE__*/ effectify(NFS.readlink, /*#__PURE__*/ handleErrnoException("FileSystem", "readLink"), /*#__PURE__*/ handleBadArgument("readLink"));
	return (path) => nodeReadLink(path);
})();
const realPath = /*#__PURE__*/ (() => {
	const nodeRealPath = /*#__PURE__*/ effectify(process.platform === "win32" ? NFS.realpath.native : NFS.realpath, /*#__PURE__*/ handleErrnoException("FileSystem", "realPath"), /*#__PURE__*/ handleBadArgument("realPath"));
	return (path) => nodeRealPath(path);
})();
const rename = /*#__PURE__*/ (() => {
	const nodeRename = /*#__PURE__*/ effectify(NFS.rename, /*#__PURE__*/ handleErrnoException("FileSystem", "rename"), /*#__PURE__*/ handleBadArgument("rename"));
	return (oldPath, newPath) => nodeRename(oldPath, newPath);
})();
const fileType = (stat) => stat.isFile() ? "File" : stat.isDirectory() ? "Directory" : stat.isSymbolicLink() ? "SymbolicLink" : stat.isBlockDevice() ? "BlockDevice" : stat.isCharacterDevice() ? "CharacterDevice" : stat.isFIFO() ? "FIFO" : stat.isSocket() ? "Socket" : "Unknown";
const makeFileInfo = (stat, method = "stat") => try_({
	try: () => ({
		type: fileType(stat),
		mtime: fromNullishOr(stat.mtime),
		atime: fromNullishOr(stat.atime),
		birthtime: fromNullishOr(stat.birthtime),
		dev: toUint64(stat.dev),
		rdev: toUint64Option(stat.rdev),
		ino: toUint64Option(stat.ino),
		mode: bigintToNumber(stat.mode, "mode"),
		nlink: toUint64Option(stat.nlink),
		uid: bigintToNumberOption(stat.uid),
		gid: bigintToNumberOption(stat.gid),
		size: bytes(stat.size),
		blksize: stat.blksize !== void 0 ? some(bytes(stat.blksize)) : none$1(),
		blocks: fromNullishOr(stat.blocks)
	}),
	catch: handleBadArgument(method)
});
const statFactory = (method, nodeStatFn) => {
	const nodeStat = effectify(nodeStatFn, handleErrnoException("FileSystem", method), handleBadArgument(method));
	return (path) => flatMap$1(nodeStat(path, { bigint: true }), (stat) => makeFileInfo(stat, method));
};
const stat = /*#__PURE__*/ statFactory("stat", NFS.stat);
const lstat = /*#__PURE__*/ statFactory("lstat", NFS.lstat);
const symlink = /*#__PURE__*/ (() => {
	const nodeSymlink = /*#__PURE__*/ effectify(NFS.symlink, /*#__PURE__*/ handleErrnoException("FileSystem", "symlink"), /*#__PURE__*/ handleBadArgument("symlink"));
	return (target, path) => nodeSymlink(target, path);
})();
const truncate = /*#__PURE__*/ (() => {
	const nodeTruncate = /*#__PURE__*/ effectify(NFS.truncate, /*#__PURE__*/ handleErrnoException("FileSystem", "truncate"), /*#__PURE__*/ handleBadArgument("truncate"));
	return (path, length) => nodeTruncate(path, length);
})();
const utimes = /*#__PURE__*/ (() => {
	const nodeUtimes = /*#__PURE__*/ effectify(NFS.utimes, /*#__PURE__*/ handleErrnoException("FileSystem", "utime"), /*#__PURE__*/ handleBadArgument("utime"));
	return (path, atime, mtime) => nodeUtimes(path, atime, mtime);
})();
const watchNode = (path, info, options) => callback((queue) => acquireRelease(sync(() => {
	const directory = info.type === "Directory" ? path : Path.dirname(path);
	const watcher = NFS.watch(path, { recursive: options?.recursive ?? false }, (event, path) => {
		if (!path) return;
		switch (event) {
			case "rename":
				runFork(matchEffect(stat(Path.resolve(directory, path)), {
					onSuccess: (_) => offer(queue, {
						_tag: "Create",
						path
					}),
					onFailure: (_) => offer(queue, {
						_tag: "Remove",
						path
					})
				}));
				return;
			case "change":
				offerUnsafe(queue, {
					_tag: "Update",
					path
				});
				return;
		}
	});
	watcher.on("error", (error) => {
		failCauseUnsafe(queue, fail$4(systemError({
			module: "FileSystem",
			_tag: "Unknown",
			method: "watch",
			pathOrDescriptor: path,
			cause: error
		})));
	});
	watcher.on("close", () => {
		endUnsafe(queue);
	});
	return watcher;
}), (watcher) => sync(() => watcher.close())).pipe(tap(() => sync(() => options?.onReady?.()))));
const watch = (backend, path, options) => all$1([stat(path), serviceOption(WatchBackend)]).pipe(map$3(([stat, callerBackend]) => orElse(callerBackend, () => backend).pipe(flatMap$4((_) => _.register(path, stat, options)), getOrElse(() => watchNode(path, stat, options)))), unwrap$3);
const writeFile = (path, data, options) => callback$1((resume, signal) => {
	try {
		NFS.writeFile(path, data, {
			signal,
			flag: options?.flag,
			mode: options?.mode
		}, (err) => {
			if (err) resume(fail$3(handleErrnoException("FileSystem", "writeFile")(err, [path])));
			else resume(void_);
		});
	} catch (err) {
		resume(fail$3(handleBadArgument("writeFile")(err)));
	}
});
const makeFileSystem = /*#__PURE__*/ map$3(/*#__PURE__*/ serviceOption(WatchBackend), (backend) => make$19({
	access,
	chmod,
	chown,
	copy,
	copyFile,
	link,
	lstat,
	makeDirectory,
	makeTempDirectory,
	makeTempDirectoryScoped,
	makeTempFile,
	makeTempFileScoped,
	open,
	readDirectory,
	readDirectoryEntries,
	readFile,
	readLink,
	realPath,
	remove,
	rename,
	stat,
	symlink,
	truncate,
	utimes,
	watch(path, options) {
		return watch(backend, path, options);
	},
	writeFile
}));
// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeFileSystem.js
/**
* Node.js `FileSystem` layer for programs that perform real filesystem I/O.
*
* The exported layer satisfies the platform-independent `FileSystem` service
* with Node-backed operations for files, directories, metadata, permissions,
* links, temporary paths, and path watching. Effects still call the service from
* `effect/FileSystem`; this module only chooses the Node implementation.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Provides the `FileSystem` service backed by Node filesystem APIs.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layer$7 = /* @__PURE__ */ effect(FileSystem)(makeFileSystem);
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodePath.js
/**
* Node-backed provider for Effect's `Path` service.
*
* This module turns Node's `node:path` and `node:url` APIs into `Path` layers.
* `layer` uses the host platform path implementation, while `layerPosix` and
* `layerWin32` provide fixed POSIX and Windows variants. All three layers also
* include helpers for converting between file paths and file URLs.
*
* @stability unstable
* @since 4.0.0
*/
const fileUrlOps = (windows) => ({
	fromFileUrl: (url) => try_({
		try: () => NodeUrl.fileURLToPath(url, { windows }),
		catch: (cause) => new BadArgument({
			module: "Path",
			method: "fromFileUrl",
			cause
		})
	}),
	toFileUrl: (path) => try_({
		try: () => NodeUrl.pathToFileURL(path, { windows }),
		catch: (cause) => new BadArgument({
			module: "Path",
			method: "toFileUrl",
			cause
		})
	})
});
({
	...Path.posix,
	.../*#__PURE__*/ fileUrlOps(false)
});
({
	...Path.win32,
	.../*#__PURE__*/ fileUrlOps(true)
});
// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodePath.js
/**
* Node.js layers for Effect's `Path` service.
*
* This module provides the default, POSIX, and Windows variants of the
* platform-independent `Path` service by reusing the shared Node path
* implementation. The provided path services include Node file URL conversion
* behavior.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Provides the default Node `Path` service using the platform's `node:path`
* implementation.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layer$5 = /* @__PURE__ */ succeed$2(Path$1)(/*#__PURE__*/ make$18({
	...Path,
	.../*#__PURE__*/ fileUrlOps(void 0)
}));
// node_modules/.pnpm/@effect+platform-node-shared@4.2.1_effect@4.2.1/node_modules/@effect/platform-node-shared/dist/NodeStdio.js
/**
* Shared Node.js implementation of the Effect `Stdio` service.
*
* `NodeStdio` provides {@link Stdio.Stdio} from the current Node process. The
* exported {@link layer} reads command-line arguments from `process.argv`,
* consumes input from `process.stdin`, and writes normal and error output to
* `process.stdout` and `process.stderr`. Standard input remains open, and
* standard output and error output are not ended unless requested.
*
* @stability unstable
* @since 4.0.0
*/
const pauseStdin = /*#__PURE__*/ sync(() => {
	process.nextTick(() => {
		if (process.stdin.readableFlowing === null) process.stdin.pause();
	});
});
// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeStdio.js
/**
* Node.js `Stdio` layer for the current process.
*
* The exported layer reuses the shared Node stdio implementation. It satisfies
* the platform-independent `Stdio` service by reading command-line arguments
* from `process.argv`, consuming input from `process.stdin`, and writing output
* streams to `process.stdout` and `process.stderr`.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Provides the `Stdio` service backed by the current process arguments,
* stdin, stdout, and stderr streams.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layer$3 = /* @__PURE__ */ succeed$2(Stdio, /*#__PURE__*/ make$5({
	args: /*#__PURE__*/ sync(() => process.argv.slice(2)),
	stdinIsTerminal: /*#__PURE__*/ sync(() => process.stdin.isTTY === true),
	stdoutIsTerminal: /*#__PURE__*/ sync(() => process.stdout.isTTY === true),
	stderrIsTerminal: /*#__PURE__*/ sync(() => process.stderr.isTTY === true),
	stdout: (options) => fromWritable({
		evaluate: () => process.stdout,
		onError: (cause) => systemError({
			module: "Stdio",
			method: "stdout",
			_tag: "Unknown",
			cause
		}),
		endOnDone: options?.endOnDone ?? false
	}),
	stderr: (options) => fromWritable({
		evaluate: () => process.stderr,
		onError: (cause) => systemError({
			module: "Stdio",
			method: "stderr",
			_tag: "Unknown",
			cause
		}),
		endOnDone: options?.endOnDone ?? false
	}),
	stdin: /*#__PURE__*/ unwrap$3(/*#__PURE__*/ as(/*#__PURE__*/ addFinalizer(() => pauseStdin), /*#__PURE__*/ fromReadable({
		evaluate: () => process.stdin,
		onError: (cause) => systemError({
			module: "Stdio",
			method: "stdin",
			_tag: "Unknown",
			cause
		}),
		closeOnDone: false
	})))
}));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Terminal.js
const TypeId$1 = "~effect/Terminal";
const QuitErrorTypeId = "~effect/Terminal/QuitError";
/**
* Represents an error that occurs when a user attempts to
* quit out of a `Terminal` prompt for input (usually by entering `ctrl`+`c`).
*
* **When to use**
*
* Use when implementing terminal input or prompts that need to signal
* user-requested cancellation through the typed error channel.
*
* @see {@link isQuitError} for checking unknown errors when handling terminal cancellation
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var QuitError = class extends (/*#__PURE__*/ Error$1("QuitError")({ _tag: /*#__PURE__*/ tag("QuitError") })) {
	/**
	* Marks this value as a terminal quit error for runtime guards.
	*
	* @since 4.0.0
	*/
	[QuitErrorTypeId] = QuitErrorTypeId;
};
/**
* Service tag for command-line input and output services.
*
* **When to use**
*
* Use to access or provide platform terminal capabilities such as reading
* input, writing output, and inspecting terminal dimensions.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const Terminal = /*#__PURE__*/ Service("effect/Terminal");
/**
* Creates a `Terminal` service implementation.
*
* **When to use**
*
* Use to construct a custom `Terminal` service implementation from concrete
* terminal capabilities when writing a platform adapter, test implementation,
* or custom runtime service.
*
* **Details**
*
* The implementation object supplies `columns`, `rows`, `size`, `readInput`,
* `readLine`, and `display`; `make` attaches the `Terminal` service marker so
* the result can be provided through the `Terminal` context service.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$2 = (impl) => Terminal.of({
	...impl,
	[TypeId$1]: TypeId$1
});
function defaultShouldQuit(input) {
	const key = input.key;
	return key.name === "escape" || key.ctrl && (key.name === "c" || key.name === "d");
}
// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeServices.js
/**
* Provides the default Node implementations for child process spawning,
* filesystem, path, stdio, and terminal services.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layer = /*#__PURE__*/ provideMerge(layer$9, /*#__PURE__*/ mergeAll$1(layer$7, layer$5, layer$3, /* @__PURE__ */ effect(Terminal, /*#__PURE__*/ (/* @__PURE__ */ fnUntraced(function* (shouldQuit = defaultShouldQuit) {
	const lines = yield* make$22();
	let inputEnded = false;
	let readlineActive = false;
	const onStdinEnd = () => {
		inputEnded = true;
		if (!readlineActive) endUnsafe(lines);
	};
	let stdin;
	const getStdin = () => {
		if (stdin === void 0) {
			stdin = process.stdin;
			if (stdin.readableEnded) onStdinEnd();
			else stdin.once("end", onStdinEnd);
		}
		return stdin;
	};
	yield* addFinalizer(() => sync(() => stdin?.off("end", onStdinEnd)));
	const rlRef = yield* make$20({
		acquire: acquireRelease(sync(() => {
			const stdin = getStdin();
			const rl = readline.createInterface({
				input: stdin,
				escapeCodeTimeout: 50
			});
			const onLine = (line) => offerUnsafe(lines, line);
			const onClose = () => {
				readlineActive = false;
				endUnsafe(lines);
			};
			readlineActive = true;
			readline.emitKeypressEvents(stdin, rl);
			rl.on("line", onLine);
			rl.once("close", onClose);
			return {
				rl,
				onClose,
				onLine
			};
		}), ({ rl, onClose, onLine }) => sync(() => {
			readlineActive = false;
			rl.off("line", onLine);
			rl.off("close", onClose);
			rl.close();
			if (inputEnded) endUnsafe(lines);
		})),
		idleTimeToLive: "10 millis"
	});
	const setRawMode = (enabled) => sync(() => {
		const stdin = getStdin();
		if (stdin.isTTY) stdin.setRawMode(enabled);
	});
	const rawModeRef = yield* make$20({
		acquire: acquireRelease(setRawMode(true), () => setRawMode(false)),
		idleTimeToLive: "10 millis"
	});
	const columns = sync(() => process.stdout.columns ?? 0);
	const rows = sync(() => process.stdout.rows ?? 0);
	const size = gen(function* () {
		const stdout = process.stdout;
		const queue = yield* sliding(1);
		const onResize = () => offerUnsafe(queue, {
			columns: stdout.columns ?? 0,
			rows: stdout.rows ?? 0
		});
		yield* addFinalizer(() => sync(() => {
			stdout.off("resize", onResize);
			endUnsafe(queue);
		}));
		stdout.on("resize", onResize);
		onResize();
		return queue;
	});
	const readInput = gen(function* () {
		const stdin = getStdin();
		const queue = yield* make$22();
		const handleKeypress = (s, k) => {
			const userInput = {
				input: fromUndefinedOr(s),
				key: {
					name: k.name ?? "",
					ctrl: !!k.ctrl,
					meta: !!k.meta,
					shift: !!k.shift
				}
			};
			offerUnsafe(queue, userInput);
			if (shouldQuit(userInput)) endUnsafe(queue);
		};
		const keepAlive = setInterval(() => {}, 0x7fffffff);
		const handleEnd = () => {
			clearInterval(keepAlive);
			endUnsafe(queue);
		};
		yield* addFinalizer(() => sync(() => {
			clearInterval(keepAlive);
			stdin.off("keypress", handleKeypress);
			stdin.off("end", handleEnd);
		}));
		stdin.on("keypress", handleKeypress);
		if (inputEnded) handleEnd();
		else {
			yield* get(rlRef);
			yield* get(rawModeRef);
			stdin.once("end", handleEnd);
		}
		return queue;
	});
	const readLine = suspend$2(() => poll(lines).pipe(flatMap$1(match$6({
		onNone: () => scoped(andThen(get(rlRef), take(lines))),
		onSome: succeed$1
	})), mapError$2(() => new QuitError({}))));
	const display = (prompt) => uninterruptible(callback$1((resume) => {
		process.stdout.write(prompt, (err) => isNullish(err) ? resume(void_) : resume(fail$3(badArgument({
			module: "Terminal",
			method: "display",
			description: "Failed to write prompt to stdout",
			cause: err
		}))));
	}));
	return make$2({
		columns,
		rows,
		size,
		readInput,
		readLine,
		display
	});
}))(defaultShouldQuit))));
// node_modules/.pnpm/@effect+platform-node@4.2.1_effect@4.2.1_redis@6.4.0/node_modules/@effect/platform-node/dist/NodeRuntime.js
/**
* Node.js process runner for Effect programs.
*
* This module exports `runMain`, which runs one Effect as the main process
* fiber in Node.js. It reuses the shared Node runtime runner, including its
* error reporting, `SIGINT` / `SIGTERM` interruption, and optional teardown
* behavior.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Helps you run a main effect with built-in error handling, logging, and signal management.
*
* **When to use**
*
* Use to run a Node.js application's main Effect with structured error
* handling, log management, interrupt support, or advanced teardown
* capabilities.
*
* **Details**
*
* This function launches an Effect as the main entry point, setting exit codes
* based on success or failure, handling interrupts (e.g., Ctrl+C), and optionally
* logging errors. By default, it logs errors and uses a "pretty" format, but both
* behaviors can be turned off. You can also provide custom teardown logic to
* finalize resources or produce different exit codes.
*
* The optional configuration object can include:
* - `disableErrorReporting`: Turn off automatic error logging.
* - `teardown`: Provide custom finalization logic.
*
* @stability unstable
* @category running
* @since 4.0.0
*/
const runMain = /* @__PURE__ */ makeRunMain(({ fiber, teardown }) => {
	let receivedSignal = false;
	fiber.addObserver((exit) => {
		process.removeListener("SIGINT", onSigint);
		process.removeListener("SIGTERM", onSigint);
		teardown(exit, (code) => {
			if (receivedSignal || code !== 0) process.exit(code);
		});
	});
	function onSigint() {
		receivedSignal = true;
		fiber.interruptUnsafe(fiber.id);
	}
	process.on("SIGINT", onSigint);
	process.on("SIGTERM", onSigint);
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Random.js
/**
* Represents a service for generating pseudo-random numbers.
*
* **When to use**
*
* Use to access or provide the random-number generator service used by Effect
* programs.
*
* **Gotchas**
*
* The default implementation is based on `Math.random` and is not
* cryptographically secure. Replace the service with a cryptographically secure
* implementation before using these generators for security-sensitive values.
*
* **Example** (Accessing the random service)
*
* ```ts import.meta.vitest
* import { Effect, Random } from "effect"
*
* const program = Effect.gen(function*() {
*   const float = yield* Random.next
*   const integer = yield* Random.nextInt
*   const inRange = yield* Random.nextIntBetween(1, 100)
*   return [float, integer, inRange] as const
* })
*
* await Effect.runPromise(program.pipe(Random.withSeed("example"))) // => [0.1633802591287037, 3434461687501127, 1]
* ```
*
* @stability stable
* @category services
* @since 2.0.0
*/
const Random = Random$1;
const randomWith = (f) => withFiber((fiber) => succeed$1(f(fiber.getRef(Random))));
/**
* Generates a random integer between `min` and `max`.
*
* **When to use**
*
* Use to generate a pseudo-random integer within a rounded numeric range.
*
* **Details**
*
* The lower bound is rounded up with `Math.ceil` and the upper bound is
* rounded down with `Math.floor`. By default the range is inclusive; set
* `options.halfOpen: true` to exclude the upper bound.
*
* **Example** (Generating a bounded random integer)
*
* ```ts import.meta.vitest
* import { Effect, Random } from "effect"
*
* const program = Effect.gen(function*() {
*   const diceRoll1 = yield* Random.nextIntBetween(1, 6)
*   const diceRoll2 = yield* Random.nextIntBetween(1, 6, {
*     halfOpen: true
*   })
*   const diceRoll3 = yield* Random.nextIntBetween(0, 10)
*   return [diceRoll1, diceRoll2, diceRoll3]
* })
*
* await Effect.runPromise(program.pipe(Random.withSeed("example"))) // => [1, 4, 0]
* ```
*
* @stability stable
* @category generators
* @since 2.0.0
*/
const nextIntBetween = (min, max, options) => {
	const extra = options?.halfOpen === true ? 0 : 1;
	return randomWith((r) => {
		const minInt = Math.ceil(min);
		const maxInt = Math.floor(max);
		return Math.floor(r.nextDoubleUnsafe() * (maxInt - minInt + extra)) + minInt;
	});
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Console.js
/**
* Context reference for the current console service in the Effect system, allowing access to the active console implementation from within the Effect context.
*
* **When to use**
*
* Use when you need an effect to run against a provided console implementation,
* such as tests or alternate runtimes, rather than the default console.
*
* **Details**
*
* When no override is provided, the reference resolves to `globalThis.console`.
*
* **Example** (Accessing the current console)
*
* ```ts import.meta.vitest
* import { Console, Effect } from "effect"
*
* const messages: Array<unknown> = []
* const testConsole: Console.Console = Object.assign(Object.create(console), {
*   log: (...args: ReadonlyArray<unknown>) => messages.push(...args)
* })
* const program = Console.consoleWith((console) =>
*   Effect.sync(() => {
*     console.log("Hello from current console!")
*   })
* )
*
* Effect.runSync(Effect.provideService(program, Console.Console, testConsole))
* messages // => ["Hello from current console!"]
* ```
*
* @see {@link consoleWith} for using the current console service inside an effect
*
* @stability stable
* @category services
* @since 2.0.0
*/
const Console = ConsoleRef;
/**
* Creates an Effect that provides access to the current console service and lets you perform operations with it within an Effect context.
*
* **Example** (Accessing the current console service)
*
* ```ts import.meta.vitest
* import { Console, Effect } from "effect"
*
* const messages: Array<unknown> = []
* const testConsole: Console.Console = Object.assign(Object.create(console), {
*   log: (...args: ReadonlyArray<unknown>) => messages.push(...args),
*   error: (...args: ReadonlyArray<unknown>) => messages.push(...args)
* })
* const program = Console.consoleWith((console) =>
*   Effect.sync(() => {
*     console.log("Hello, world!")
*     console.error("This is an error message")
*   })
* )
*
* Effect.runSync(Effect.provideService(program, Console.Console, testConsole))
* messages // => ["Hello, world!", "This is an error message"]
* ```
*
* @stability stable
* @category constructors
* @since 2.0.0
*/
const consoleWith = (f) => withFiber$1((fiber) => f(fiber.getRef(Console)));
/**
* Logs a general-purpose message to the console.
*
* **Example** (Writing log messages)
*
* ```ts import.meta.vitest
* import { Console, Effect } from "effect"
*
* const messages: Array<ReadonlyArray<unknown>> = []
* const testConsole: Console.Console = Object.assign(Object.create(console), {
*   log: (...args: ReadonlyArray<unknown>) => messages.push(args)
* })
* const program = Effect.gen(function*() {
*   yield* Console.log("Hello, world!")
*   yield* Console.log("User data:", { name: "John", age: 30 })
*   yield* Console.log("Processing", 42, "items")
* })
*
* Effect.runSync(Effect.provideService(program, Console.Console, testConsole))
* const expected = [
*   ["Hello, world!"],
*   ["User data:", { name: "John", age: 30 }],
*   ["Processing", 42, "items"]
* ]
* messages // => expected
* ```
*
* @stability stable
* @category accessors
* @since 2.0.0
*/
const log = (...args) => consoleWith((console) => sync$1(() => {
	console.log(...args);
}));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/Glob.js
/**
* Matches `/`-separated paths without accessing the file system, using the
* same pattern syntax as `FileSystem.glob`.
*
* @stability experimental
* @since 4.0.0
*/
const TypeId = "~effect/Glob";
const GlobProto = {
	[TypeId]: TypeId,
	toJSON() {
		return {
			_id: "Glob",
			pattern: this.pattern,
			dot: this.dot
		};
	},
	toString() {
		return `Glob(${format$2(this.toJSON())})`;
	},
	[NodeInspectSymbol]() {
		return this.toJSON();
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Compiles a glob pattern into a reusable `Glob`.
*
* **Details**
*
* Patterns use `/` as the separator. `*` matches any run of characters within
* one path segment, `?` matches one character, and `[...]` matches one
* character from a set, with `!` or `^` negating it and POSIX classes such as
* `[[:digit:]]` allowed. `{a,b}` expands to each alternative and may nest. A
* segment that is exactly `**` matches zero or more whole segments. A trailing
* `/` matches only directories, and `\` makes the next character literal.
*
* **Gotchas**
*
* Wildcards and `**` skip names that start with `.` unless the pattern segment
* itself starts with `.` or `dot` is `true`; they never match `.` or `..`.
* `x/.` is the same as `x/`, and a `.` or `..` segment after `**` makes the
* pattern match nothing, as does the empty pattern. UNC patterns and paths
* such as `//server/share` are not supported and never match. Braces and
* commas inside `[...]` are class members. Extended glob syntax and leading
* `!` negation are not interpreted, but ordinary wildcards still apply within
* them (for example, `?(a)` matches `x(a)`). Malformed syntax, such as an
* unclosed `[`, matches literally. Braces also stay literal if expansion would
* exceed 10,000 alternatives.
*
* **Example** (Matching source files)
*
* ```ts import.meta.vitest
* import { Glob } from "effect"
*
* const sources = Glob.make("src/**\/*.{ts,tsx}")
*
* Glob.match(sources, "src/index.ts") // => true
* Glob.match(sources, "src/ui/Button.tsx") // => true
* Glob.match(sources, "src/.cache/index.ts") // => false
* Glob.match(sources, "test/index.ts") // => false
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const make = (pattern, options) => {
	const dot = options?.dot ?? false;
	const self = Object.create(GlobProto);
	self.pattern = pattern;
	self.dot = dot;
	self.compiled = compile$1([pattern], dot);
	return self;
};
/**
* Tests whether a `/`-separated path matches a `Glob`.
*
* **Details**
*
* Empty segments and `./` segments in the path are ignored. A trailing `/`
* marks the path as a directory, which a pattern ending in `/` requires.
*
* **Example** (Filtering paths)
*
* ```ts import.meta.vitest
* import { Glob, pipe } from "effect"
*
* const tests = Glob.make("**\/*.test.ts")
* const paths = ["src/a.ts", "src/a.test.ts", "test/b.test.ts"]
*
* paths.filter((path) => Glob.match(tests, path)) // => ["src/a.test.ts", "test/b.test.ts"]
* pipe(tests, Glob.match("./src/a.test.ts")) // => true
* ```
*
* @stability experimental
* @category predicates
* @since 4.0.0
*/
const match = /*#__PURE__*/ dual(2, (self, path) => match$2(self.compiled, path));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/encoding/Yaml.js
/**
* Parses and prints YAML configuration files.
*
* Supports YAML 1.2 block and flow collections, compact nested sequences
* (`- - value`), indentless sequence values, single pairs in flow sequences
* (`[a: 1]`), flow mapping keys without values (`{a, b: 1}`), multiline plain
* and quoted scalars (inside flow collections too), block scalars, anchors
* and aliases on values, YAML 1.1 merge keys (`<<`), document streams, and the
* `%YAML 1.2` directive. Plain scalars resolve with the YAML 1.2 core schema. Parsing
* returns a `Result` that fails with an `EncodingError`.
*
* Unlike YAML 1.2, the closing bracket of a multiline flow collection may sit
* at its parent's indentation.
*
* Resolves core tags `!!str`, `!!int`, `!!float`, `!!bool`, `!!null`, `!!seq`
* and `!!map`; content that does not match its tag fails.
*
* Rejects other tags (local, non-specific, verbatim and YAML 1.1 tags), mapping
* key properties (anchors, tags and aliases), explicit keys (`? key`), other
* directives and YAML versions, and recursive aliases. Nesting is limited to
* 1000 collection levels; merges may copy at most 100,000 keys per document.
* Block sequences cannot start on a mapping key's line (`key: - value`), and
* valueless flow keys cannot contain `:` (`{a:1}`).
*
* Mapping keys are JavaScript strings, read from plain or quoted scalars. Only
* spaces and tabs are YAML white space, so characters such as a no-break space
* (U+00A0) are kept as content. Numbers use JavaScript number semantics, so
* integers beyond `Number.MAX_SAFE_INTEGER` lose precision.
*
* Known limits: reusing an anchor name inside its own node leaves the outer
* binding when that node completes. In `a: &x` / `  b: &x 1` / `c: *x`, `c`
* is `{ b: 1 }`, not the YAML 1.2.2 result `1`. Properties on separate lines
* can also exhaust the runtime stack below 1000 levels, failing with an
* `EncodingError`.
*
* Printing turns JSON-like values into block-style YAML that `parse` reads
* back unchanged. Comments and source formatting are not retained.
*
* @stability unstable
* @since 4.0.0
*/
const hasOwn = Object.prototype.hasOwnProperty;
const setProperty = (record, key, value) => {
	if (!(key in record)) {
		record[key] = value;
		return;
	}
	Object.defineProperty(record, key, {
		configurable: true,
		enumerable: true,
		writable: true,
		value
	});
};
const isMapping = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const maxMergedKeys = 1e5;
var MergeBudget = class {
	remaining = maxMergedKeys;
	spend(keys, fail) {
		this.remaining -= keys;
		if (this.remaining < 0) fail(`YAML merge keys copy more than ${maxMergedKeys} keys in one document`);
	}
};
var MappingBuilder = class {
	output = {};
	merged;
	budget;
	constructor(budget) {
		this.budget = budget;
	}
	set(key, value, fail) {
		if (hasOwn.call(this.output, key) && !this.merged?.delete(key)) fail(`Duplicate key '${key}'`);
		setProperty(this.output, key, value);
	}
	merge(value, fail) {
		if (this.merged !== void 0) fail("Duplicate key '<<'");
		this.merged = /* @__PURE__ */ new Set();
		for (const source of Array.isArray(value) ? value : [value]) {
			if (!isMapping(source)) fail("Merge key values must be mappings");
			const keys = Object.keys(source);
			this.budget.spend(keys.length, fail);
			for (const key of keys) {
				if (hasOwn.call(this.output, key)) continue;
				setProperty(this.output, key, source[key]);
				this.merged.add(key);
			}
		}
	}
};
const isWhiteCode = (code) => code === 32 || code === 9;
const isSeparationCode = (code) => code === 32 || code === 9 || code === 10;
const isFlowIndicatorCode = (code) => code === 44 || code === 91 || code === 93 || code === 123 || code === 125;
const whiteEnd = (text, end = text.length) => {
	while (end > 0 && isWhiteCode(text.charCodeAt(end - 1))) end--;
	return end;
};
const trimWhiteStart = (text) => {
	let start = 0;
	while (start < text.length && isWhiteCode(text.charCodeAt(start))) start++;
	return start === 0 ? text : text.slice(start);
};
const trimWhiteEnd = (text) => {
	const end = whiteEnd(text);
	return end === text.length ? text : text.slice(0, end);
};
const trimWhite = (text) => {
	let start = 0;
	let end = text.length;
	while (start < end && isSeparationCode(text.charCodeAt(start))) start++;
	while (end > start && isSeparationCode(text.charCodeAt(end - 1))) end--;
	return start === 0 && end === text.length ? text : text.slice(start, end);
};
const isSeparationOnly = (text) => {
	for (let index = 0; index < text.length; index++) if (!isSeparationCode(text.charCodeAt(index))) return false;
	return true;
};
const closingQuote = (input, quote, start) => {
	const quoteCode = quote.charCodeAt(0);
	const double = quoteCode === 34;
	for (let index = start; index < input.length; index++) {
		const code = input.charCodeAt(index);
		if (double && code === 92) index++;
		else if (code === quoteCode) {
			if (!double && input.charCodeAt(index + 1) === quoteCode) index++;
			else return index;
		}
	}
	return -1;
};
const findIndicator = (input, indicator, depth = 0, found, tokenStart = true, afterJsonNode = false) => {
	const length = input.length;
	for (let index = 0; index < length; index++) {
		const code = input.charCodeAt(index);
		const jsonKeyEnd = afterJsonNode;
		if (!isWhiteCode(code)) afterJsonNode = false;
		if (tokenStart && (code === 39 || code === 34)) {
			index = closingQuote(input, code === 39 ? "'" : "\"", index + 1);
			if (index === -1) return -1;
			tokenStart = false;
			afterJsonNode = true;
		} else if (tokenStart && (code === 38 || code === 42 || code === 33)) while (index + 1 < length) {
			const next = input.charCodeAt(index + 1);
			if (isWhiteCode(next) || isFlowIndicatorCode(next)) break;
			index++;
		}
		else if (code === 35 && (index === 0 || isWhiteCode(input.charCodeAt(index - 1)))) return indicator === "#" ? index : -1;
		else if (tokenStart && (code === 91 || code === 123)) depth++;
		else if (depth > 0 && (code === 93 || code === 125)) {
			depth--;
			tokenStart = false;
			afterJsonNode = true;
		} else if (depth > 0 && code === 44) tokenStart = true;
		else if (code === 58 && (depth > 0 || index + 1 === length || isWhiteCode(input.charCodeAt(index + 1)))) {
			if (depth === 0) {
				if (indicator === ":") return index;
				if (found !== void 0 && found.separator === -1) found.separator = index;
			}
			const next = input.charCodeAt(index + 1);
			tokenStart = depth === 0 || jsonKeyEnd || index + 1 === length || isWhiteCode(next) || isFlowIndicatorCode(next);
		} else if (tokenStart && code === 45 && isWhiteCode(input.charCodeAt(index + 1))) continue;
		else if (!isWhiteCode(code)) tokenStart = false;
	}
	return -1;
};
const mappingSeparator = (input) => findIndicator(input, ":");
const isSequenceEntry = (text) => text.charCodeAt(0) === 45 && (text.length === 1 || isWhiteCode(text.charCodeAt(1)));
const isDocumentMarker = (line) => line.indent === 0 && (line.raw.length === 3 || isWhiteCode(line.raw.charCodeAt(3))) && (line.raw.startsWith("---") || line.raw.startsWith("..."));
const isDocumentStart = (line) => isDocumentMarker(line) && line.raw.startsWith("---");
const directiveIndicatorError = "Plain scalars cannot start with '%'";
const coreTags = /*#__PURE__*/ new Set([
	"!!str",
	"!!int",
	"!!float",
	"!!bool",
	"!!null",
	"!!seq",
	"!!map"
]);
const readTag = (text, fail) => {
	const tag = /^!(?:<[^>]*>?|[^ \t\n,[\]{}]*)/.exec(text)[0];
	if (!coreTags.has(tag)) fail(`Unsupported YAML tag '${tag}', only the core tags ${[...coreTags].join(", ")} are supported`);
	return tag;
};
const coreSchema = {
	null: /^(?:null|Null|NULL|~)$/,
	true: /^(?:true|True|TRUE)$/,
	false: /^(?:false|False|FALSE)$/,
	int: /^[-+]?[0-9]+$/,
	octal: /^0o[0-7]+$/,
	hex: /^0x[0-9a-fA-F]+$/,
	float: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)(?:[eE][-+]?[0-9]+)?$/,
	infinity: /^[-+]?\.(?:inf|Inf|INF)$/,
	nan: /^\.(?:nan|NaN|NAN)$/
};
const coreInt = (text) => {
	if (coreSchema.int.test(text)) return Number(text);
	if (coreSchema.octal.test(text)) return Number.parseInt(text.slice(2), 8);
	if (coreSchema.hex.test(text)) return Number.parseInt(text.slice(2), 16);
};
const coreFloat = (text) => {
	if (coreSchema.float.test(text)) return Number(text);
	if (coreSchema.infinity.test(text)) return text.startsWith("-") ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
	if (coreSchema.nan.test(text)) return NaN;
};
const mayBeCoreNonString = (code) => {
	switch (code) {
		case 126:
		case 110:
		case 78:
		case 116:
		case 84:
		case 102:
		case 70:
		case 43:
		case 45:
		case 46: return true;
		default: return code >= 48 && code <= 57;
	}
};
const resolvePlain = (text) => {
	if (text === "") return null;
	if (!mayBeCoreNonString(text.charCodeAt(0))) return text;
	if (coreSchema.null.test(text)) return null;
	if (coreSchema.true.test(text)) return true;
	if (coreSchema.false.test(text)) return false;
	return coreInt(text) ?? coreFloat(text) ?? text;
};
const resolveScalarTag = (tag, text, fail) => {
	switch (tag) {
		case "!!str": return text;
		case "!!null":
			if (text === "" || coreSchema.null.test(text)) return null;
			break;
		case "!!bool":
			if (coreSchema.true.test(text)) return true;
			if (coreSchema.false.test(text)) return false;
			break;
		case "!!int": {
			const value = coreInt(text);
			if (value !== void 0) return value;
			break;
		}
		case "!!float": {
			const value = coreFloat(text);
			if (value !== void 0) return value;
			break;
		}
	}
	return fail(`Scalar '${text}' does not match the YAML tag ${tag}`);
};
const resolveTag = (tag, value, plain, fail) => {
	const collection = typeof value === "object" && value !== null;
	if (tag === "!!seq" || tag === "!!map") {
		if (!collection || Array.isArray(value) !== (tag === "!!seq")) fail(`Node does not match the YAML tag ${tag}`);
		return value;
	}
	if (collection) fail(`A collection does not match the YAML tag ${tag}`);
	return resolveScalarTag(tag, plain ?? (typeof value === "string" ? value : ""), fail);
};
const isExplicitKey = (text) => text.charCodeAt(0) === 63 && (text.length === 1 || isWhiteCode(text.charCodeAt(1)));
const explicitKeyError = "YAML explicit keys (`?`) are not supported";
const maxDepth = 1e3;
const depthError = `YAML collections exceed the maximum nesting depth of ${maxDepth}`;
const keyPropertyError = "Mapping keys cannot carry an anchor, tag or alias";
const isPropertyIndicatorCode = (code) => code === 38 || code === 33 || code === 42;
const isMergeKey = (text) => text === "<<";
const foldLineBreak = (blankLines) => blankLines === 0 ? " " : "\n".repeat(blankLines);
const foldFlowLines = (input) => {
	if (!input.includes("\n")) return input;
	const lines = input.split("\n");
	let output = trimWhiteEnd(lines[0]);
	let blankLines = 0;
	for (let index = 1; index < lines.length; index++) {
		const last = index === lines.length - 1;
		const line = last ? trimWhiteStart(lines[index]) : trimWhiteEnd(trimWhiteStart(lines[index]));
		if (!last && line.length === 0) {
			blankLines++;
			continue;
		}
		output += foldLineBreak(blankLines) + line;
		blankLines = 0;
	}
	return output;
};
const endsWithEscape = (text, end = text.length) => {
	let start = end;
	while (start > 0 && text[start - 1] === "\\") start--;
	return (end - start) % 2 === 1;
};
const trimFoldedEnd = (line, quote) => {
	const end = whiteEnd(line);
	if (end === line.length) return line;
	const escaped = quote === "\"" && endsWithEscape(line, end);
	return line.slice(0, end + (escaped ? 1 : 0));
};
const foldQuotedLines = (raw) => {
	const lines = raw.split("\n");
	if (lines.length === 1) return raw;
	const quote = raw[0];
	let output = "";
	let line = lines[0];
	let index = 1;
	while (index < lines.length) {
		if (quote === "\"" && endsWithEscape(line)) output += line.slice(0, -1);
		else {
			let blankLines = 0;
			while (index < lines.length - 1 && trimWhiteStart(lines[index]).length === 0) {
				blankLines++;
				index++;
			}
			output += trimFoldedEnd(line, quote) + foldLineBreak(blankLines);
		}
		line = trimWhiteStart(lines[index++]);
	}
	return output + line;
};
const parseDoubleQuoted = (input) => {
	if (!input.endsWith("\"") || input.length < 2) throw new SyntaxError("Unterminated double-quoted YAML string");
	let output = "";
	for (let index = 1; index < input.length - 1; index++) {
		const character = input[index];
		if (character !== "\\") {
			output += character;
			continue;
		}
		const escape = input[++index];
		const escapes = {
			"0": "\0",
			a: "\x07",
			b: "\b",
			t: "	",
			n: "\n",
			v: "\v",
			f: "\f",
			r: "\r",
			e: "\x1B",
			"	": "	",
			" ": " ",
			"\"": "\"",
			"/": "/",
			"\\": "\\",
			N: "",
			_: "\xA0",
			L: "\u2028",
			P: "\u2029"
		};
		if (hasOwn.call(escapes, escape)) {
			output += escapes[escape];
			continue;
		}
		if (escape === "x" || escape === "u" || escape === "U") {
			const length = escape === "x" ? 2 : escape === "u" ? 4 : 8;
			const hex = input.slice(index + 1, index + 1 + length);
			if (!new RegExp(`^[0-9A-Fa-f]{${length}}$`).test(hex)) throw new SyntaxError("Invalid unicode escape in YAML string");
			output += String.fromCodePoint(Number.parseInt(hex, 16));
			index += length;
			continue;
		}
		throw new SyntaxError(`Invalid YAML escape '\\${escape}'`);
	}
	return output;
};
const parseScalar = (input) => {
	const value = trimWhite(input);
	if (value.length === 0) return null;
	if (value.startsWith("\"") && value.endsWith("\"")) return parseDoubleQuoted(value);
	if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
	return resolvePlain(value);
};
const parseKey = (input) => {
	const value = parseScalar(input);
	return value === null || value === void 0 ? "" : String(value);
};
const isFlowNameEnd = (code) => isSeparationCode(code) || isFlowIndicatorCode(code);
const isFlowAliasEnd = (code) => isSeparationCode(code) || code === 44 || code === 93 || code === 125;
const isFlowPlainEnd = (code) => code === 44 || code === 93 || code === 125;
const isVerbatimTagEnd = (code) => code === 62;
const flowDashError = "A flow plain scalar cannot start with '-' followed by white space or a flow indicator";
var FlowParser = class {
	line;
	offset = 0;
	anchors;
	merges;
	nextLine;
	comment;
	afterJsonNode = false;
	blockDepth;
	index = 0;
	depth = 0;
	plainText;
	constructor(input, anchors, merges, nextLine, blockDepth, comment) {
		this.line = input;
		this.anchors = anchors;
		this.merges = merges;
		this.nextLine = nextLine;
		this.blockDepth = blockDepth;
		this.comment = comment;
	}
	parse() {
		const value = this.parseValue();
		this.skipWhitespace();
		if (this.index !== this.line.length) this.fail("Unexpected flow collection content");
		return value;
	}
	parseValue() {
		this.skipWhitespace();
		const character = this.peek();
		if (character === "[" || character === "{") {
			if (this.blockDepth + ++this.depth > maxDepth) this.fail(depthError);
			const collection = character === "[" ? this.parseSequence() : this.parseMapping();
			this.depth--;
			this.afterJsonNode = true;
			return collection;
		}
		if (character === "\"" || character === "'") return parseScalar(this.readQuoted(character));
		if (character === "*") {
			this.index++;
			const name = this.readUntil(isFlowAliasEnd);
			if (!this.anchors.has(name)) this.fail(`Unknown alias '*${name}'`);
			return this.anchors.get(name);
		}
		if (character === "&") {
			this.index++;
			const name = this.readUntil(isFlowNameEnd);
			const next = this.peek();
			if (name === "" || next === "[" || next === "{") this.fail("Invalid anchor");
			this.skipWhitespace();
			if (this.peek() === "&") this.fail("Multiple anchors on one node");
			if (this.peek() === "*") this.fail("An alias cannot have an anchor");
			const value = this.peek() === "!" ? this.parseTaggedValue(true) : this.parseValue();
			this.anchors.set(name, value);
			return value;
		}
		if (character === "!") return this.parseTaggedValue(false);
		const text = this.readPlain(isFlowPlainEnd);
		this.plainText = text;
		return parseScalar(text);
	}
	parseTaggedValue(anchored) {
		const fail = (message) => this.fail(message);
		const tag = this.readFlowTag(fail);
		this.skipWhitespace();
		let anchor;
		if (this.peek() === "&") {
			if (anchored) this.fail("Multiple anchors on one node");
			this.index++;
			anchor = this.readUntil(isFlowNameEnd);
			if (anchor === "") this.fail("Invalid anchor");
			this.skipWhitespace();
		}
		if (this.peek() === "&") this.fail("Multiple anchors on one node");
		if (this.peek() === "!") this.fail("Multiple tags on one node");
		if (this.peek() === "*") this.fail("An alias cannot have a tag");
		this.plainText = void 0;
		const node = this.parseValue();
		const value = resolveTag(tag, node, this.plainText, fail);
		if (anchor !== void 0) this.anchors.set(anchor, value);
		return value;
	}
	readPlain(stop) {
		if (this.peek() === "-") {
			const next = this.line.charCodeAt(this.index + 1);
			if (this.index + 1 >= this.line.length || isWhiteCode(next) || isFlowIndicatorCode(next)) this.fail(flowDashError);
		}
		const start = this.offset + this.index;
		const raw = this.readUntil(stop, true);
		const text = trimWhite(foldFlowLines(raw));
		if (text.startsWith("%")) this.fail(directiveIndicatorError);
		if (isExplicitKey(text) && !(raw === "?" && this.peek() === ":")) this.fail(explicitKeyError);
		if (/[[{]/.test(text)) throw new SyntaxError(`A flow plain scalar cannot contain '[' or '{' at flow offset ${start}`);
		return text;
	}
	parseSequence() {
		this.expect("[");
		const output = [];
		this.skipWhitespace();
		if (this.peek() === "]") {
			this.index++;
			return output;
		}
		while (true) {
			output.push(this.parseSequenceEntry());
			this.skipWhitespace();
			if (this.peek() === "]") {
				this.index++;
				return output;
			}
			this.expect(",");
			this.skipWhitespace();
			if (this.peek() === "]") {
				this.index++;
				return output;
			}
		}
	}
	parseSequenceEntry() {
		const start = this.index;
		const offset = this.offset;
		const collection = this.peek() === "[" || this.peek() === "{";
		const value = this.parseValue();
		this.skipWhitespace();
		if (this.peek() !== ":") return value;
		if (collection) this.fail("A flow collection cannot be a mapping key");
		if (this.offset !== offset) this.fail("A flow sequence pair must start on the line of its key");
		this.index = start;
		if (this.blockDepth + ++this.depth > maxDepth) this.fail(depthError);
		const mapping = new MappingBuilder(this.merges);
		this.parseMappingEntry(mapping);
		this.depth--;
		return mapping.output;
	}
	parseMapping() {
		this.expect("{");
		const mapping = new MappingBuilder(this.merges);
		this.skipWhitespace();
		if (this.peek() === "}") {
			this.index++;
			return mapping.output;
		}
		while (true) {
			this.skipWhitespace();
			this.parseMappingEntry(mapping);
			this.skipWhitespace();
			if (this.peek() === "}") {
				this.index++;
				return mapping.output;
			}
			this.expect(",");
			this.skipWhitespace();
			if (this.peek() === "}") {
				this.index++;
				return mapping.output;
			}
		}
	}
	parseMappingEntry(mapping) {
		const fail = (message) => this.fail(message);
		const text = this.parseKey();
		this.skipWhitespace();
		let value = null;
		if (!isFlowPlainEnd(this.peek().charCodeAt(0))) {
			this.expect(":");
			value = this.parseValue();
		}
		if (isMergeKey(text)) mapping.merge(value, fail);
		else mapping.set(parseKey(text), value, fail);
	}
	parseKey() {
		this.skipWhitespace();
		const character = this.peek();
		if (isPropertyIndicatorCode(character.charCodeAt(0))) this.fail(keyPropertyError);
		if (character === "\"" || character === "'") return this.readQuoted(character);
		const text = this.readPlain(isFlowPlainEnd);
		this.skipWhitespace();
		if (this.peek() !== ":") {
			if (text === "") this.expect(":");
			if (text.includes(":")) this.fail(`Flow mapping key '${text}' has no value, add a space after ':' or quote the key`);
		}
		return text;
	}
	readQuoted(quote) {
		const startOffset = this.offset + this.index;
		const pieces = [];
		let start = this.index;
		let from = start + 1;
		while (true) {
			const end = closingQuote(this.line, quote, from);
			if (end !== -1) {
				this.index = end + 1;
				pieces.push(this.line.slice(start, this.index));
				this.afterJsonNode = true;
				if (pieces.length > 1) {
					const rest = this.line.slice(this.index);
					if (!rest.startsWith("#")) this.line = this.line.slice(0, this.index) + this.stripComment(rest, false);
				}
				return foldQuotedLines(pieces.join(""));
			}
			pieces.push(this.line.slice(start));
			const skipped = quote === "\"" && endsWithEscape(this.line) ? 1 : 0;
			if (!this.nextChunk("quoted")) throw new SyntaxError(`Unterminated quoted scalar at flow offset ${startOffset}`);
			start = 0;
			from = skipped;
		}
	}
	readFlowTag(fail) {
		const tag = readTag(this.readTagToken(), fail);
		if (this.index < this.line.length && !isFlowAliasEnd(this.line.charCodeAt(this.index))) this.fail(`Expected white space after the YAML tag ${tag}`);
		return tag;
	}
	readTagToken() {
		if (this.line[this.index + 1] !== "<") return this.readUntil(isFlowNameEnd);
		const token = this.readUntil(isVerbatimTagEnd);
		if (this.peek() !== ">") return token;
		this.index++;
		return `${token}>`;
	}
	readUntil(stop, plain = false) {
		this.afterJsonNode = false;
		let pieces;
		let start = this.index;
		while (true) {
			if (this.index === this.line.length) {
				const piece = this.line.slice(start);
				if (this.depth === 0 || plain && this.comment || !this.nextChunk(plain ? "plain" : "token")) return pieces === void 0 ? piece : pieces.join("") + piece;
				(pieces ??= []).push(piece);
				start = 0;
			}
			const code = this.line.charCodeAt(this.index);
			if (stop(code) || plain && code === 58 && this.isValueSeparator()) break;
			this.index++;
		}
		const piece = this.line.slice(start, this.index);
		return pieces === void 0 ? piece : pieces.join("") + piece;
	}
	isValueSeparator() {
		const next = this.line.charCodeAt(this.index + 1);
		return this.index + 1 >= this.line.length || isWhiteCode(next) || isFlowIndicatorCode(next);
	}
	nextChunk(mode) {
		const next = this.nextLine(mode === "quoted");
		if (next === void 0) return false;
		this.offset += this.line.length;
		this.comment = false;
		this.line = `\n${mode === "quoted" ? next : this.stripComment(next, mode === "plain")}`;
		this.index = 0;
		return true;
	}
	stripComment(text, plain) {
		const index = findIndicator(text, "#", this.depth, void 0, !plain, !plain && this.afterJsonNode);
		if (index === -1) return text;
		this.comment = true;
		return trimWhiteEnd(text.slice(0, index));
	}
	skipWhitespace() {
		while (true) {
			if (this.index === this.line.length && (this.depth === 0 || !this.nextChunk("token"))) return;
			if (!isSeparationCode(this.line.charCodeAt(this.index))) return;
			this.index++;
		}
	}
	expect(character) {
		if (this.peek() !== character) this.fail(`Expected '${character}'`);
		this.index++;
		this.afterJsonNode = false;
	}
	peek() {
		if (this.index === this.line.length && this.depth > 0) this.nextChunk("token");
		return this.line[this.index] ?? "";
	}
	fail(message) {
		throw new SyntaxError(`${message} at flow offset ${this.offset + this.index}`);
	}
};
const makeLine = (raw, number) => {
	let indentation = 0;
	while (raw.charCodeAt(indentation) === 32) indentation++;
	const found = { separator: -1 };
	const comment = findIndicator(raw, "#", 0, found);
	return {
		raw,
		text: comment === -1 ? raw.slice(indentation) : raw.slice(indentation, Math.max(indentation, whiteEnd(raw, comment))),
		indent: indentation,
		number,
		tabIndent: raw.charCodeAt(indentation) === 9,
		comment: comment !== -1,
		separator: found.separator === -1 ? -1 : found.separator - indentation
	};
};
const boundaryContent = (raw) => {
	const index = findIndicator(raw, "#");
	return trimWhiteEnd(index === -1 ? raw : raw.slice(0, index));
};
const nodeProperties = (text, fail) => {
	const first = text.charCodeAt(0);
	if (first !== 38 && first !== 33) return {
		anchor: void 0,
		tag: void 0,
		rest: text
	};
	let anchor;
	let tag;
	let rest = text;
	while (true) {
		const property = anchor === void 0 ? /^&([^ \t,[\]{}]+)(?:[ \t]+|$)/s.exec(rest) : null;
		if (property !== null) {
			anchor = property[1];
			rest = rest.slice(property[0].length);
		} else if (tag === void 0 && rest.startsWith("!")) {
			tag = readTag(rest, fail);
			rest = rest.slice(tag.length);
			if (rest.length > 0 && !isWhiteCode(rest.charCodeAt(0))) fail(`Expected white space after the YAML tag ${tag}`);
			rest = trimWhiteStart(rest);
		} else {
			if (tag !== void 0 && rest.startsWith("!")) fail("Multiple tags on one node");
			if (anchor !== void 0 && /^&[^ \t,[\]{}]/.test(rest)) fail("Multiple anchors on one node");
			if (rest.startsWith("&")) fail("Invalid anchor");
			return {
				anchor,
				tag,
				rest
			};
		}
	}
};
const throwSyntaxError = (message) => {
	throw new SyntaxError(message);
};
var YamlParser = class {
	lines;
	index = 0;
	documentEnd;
	anchors = /*#__PURE__*/ new Map();
	merges = /*#__PURE__*/ new MergeBudget();
	depth = 0;
	plainText;
	constructor(lines) {
		this.lines = lines;
		this.documentEnd = lines.length;
	}
	lineAt(index) {
		return index < this.documentEnd ? this.lines[index] : void 0;
	}
	parseStream(limit = Number.POSITIVE_INFINITY) {
		const documents = [];
		let prefix = true;
		while (true) {
			this.skipIgnored();
			const line = this.lines[this.index];
			if (line === void 0) return documents;
			if (prefix && line.raw.startsWith("﻿")) {
				this.lines[this.index] = makeLine(line.raw.slice(1), line.number);
				continue;
			}
			if (isDocumentMarker(line) && !isDocumentStart(line)) {
				if (boundaryContent(line.raw) !== "...") this.fail(line, "Unexpected content after document end marker");
				this.index++;
				prefix = true;
				continue;
			}
			if (!prefix && !isDocumentStart(line)) this.fail(line, "Unexpected content");
			if (documents.length >= limit) this.fail(line, "Expected a single YAML document, use parseAll to parse a document stream");
			if (prefix && line.indent === 0 && line.text.startsWith("%")) this.parseDirectives();
			this.anchors = /* @__PURE__ */ new Map();
			this.merges = new MergeBudget();
			documents.push(this.parseDocument());
			prefix = false;
		}
	}
	parseDirectives() {
		let version = false;
		while (true) {
			this.skipIgnored();
			const line = this.lines[this.index];
			if (line === void 0 || line.indent !== 0 || !line.text.startsWith("%")) break;
			const [name, ...parameters] = boundaryContent(line.raw.slice(1)).split(/[ \t]+/);
			if (name === "YAML") {
				if (version) this.fail(line, "Duplicate %YAML directive");
				if (parameters.length !== 1 || parameters[0] !== "1.2") this.fail(line, `Unsupported YAML version '${parameters.join(" ")}', only 1.2 is supported`);
				version = true;
			} else this.fail(line, `Unsupported YAML directive '%${name}'`);
			this.index++;
		}
		const next = this.lines[this.index];
		if (next === void 0 || !isDocumentStart(next)) this.fail(next ?? this.lines[this.index - 1], "Expected '---' after YAML directives");
	}
	parseDocument() {
		const start = this.lines[this.index];
		if (isDocumentStart(start)) this.index++;
		let end = this.index;
		while (end < this.lines.length && !isDocumentMarker(this.lines[end])) end++;
		this.documentEnd = end;
		const value = this.parseDocumentContent(start);
		this.documentEnd = this.lines.length;
		return value;
	}
	parseDocumentContent(start) {
		if (isDocumentStart(start)) {
			const rest = start.raw.slice(3).replace(/^[ \t]+/, "");
			const comment = findIndicator(rest, "#");
			const content = comment === -1 ? rest : trimWhiteEnd(rest.slice(0, comment));
			if (content.length > 0) {
				this.lines[this.index - 1] = {
					...start,
					comment: comment !== -1
				};
				if (isSequenceEntry(content) || mappingSeparator(content) !== -1) this.fail(start, "Block collections cannot start on the document start line");
				return this.parseNodeValue(content, -1);
			}
		}
		this.skipIgnored();
		const line = this.lineAt(this.index);
		if (line === void 0) return null;
		return this.parseNode(line.indent);
	}
	parseNode(indent, parentIndent = indent - 1, allowIndentless = false) {
		this.skipIgnored();
		const line = this.lineAt(this.index);
		if (line === void 0) return null;
		if (line.indent !== indent) this.fail(line, `Expected indentation of ${indent} spaces`);
		if (isExplicitKey(line.text)) this.fail(line, explicitKeyError);
		if (isSequenceEntry(line.text)) return this.parseSequence(indent);
		if (line.separator !== -1) return this.parseMapping(indent);
		this.index++;
		return this.parseNodeValue(line.text, parentIndent, allowIndentless);
	}
	parseMapping(indent, first) {
		this.enterCollection();
		const mapping = new MappingBuilder(this.merges);
		if (first !== void 0) this.parseMappingEntry(mapping, first.text, first.separator, indent, first.line);
		while (true) {
			this.skipIgnored();
			const line = this.lineAt(this.index);
			if (line === void 0 || line.indent < indent) break;
			if (line.indent > indent) this.fail(line, `Unexpected indentation of ${line.indent} spaces`);
			if (isExplicitKey(line.text)) this.fail(line, explicitKeyError);
			const separator = line.separator;
			if (separator === -1) break;
			this.index++;
			this.parseMappingEntry(mapping, line.text, separator, indent, line);
		}
		this.depth--;
		return mapping.output;
	}
	parseMappingEntry(mapping, text, separator, indent, line) {
		const fail = (message) => this.fail(line, message);
		const key = this.parseBlockKey(text.slice(0, separator), fail);
		const rawValue = trimWhiteStart(text.slice(separator + 1));
		const value = rawValue.length === 0 ? this.parseBlockValue(indent, true) : this.parseNodeValue(rawValue, indent, true);
		if (isMergeKey(key)) mapping.merge(value, fail);
		else mapping.set(parseKey(key), value, fail);
	}
	parseBlockKey(raw, fail) {
		const text = trimWhite(raw);
		if (isPropertyIndicatorCode(text.charCodeAt(0))) fail(keyPropertyError);
		if (text.startsWith("%")) fail(directiveIndicatorError);
		if (isExplicitKey(text) && !(text === "?" && raw.endsWith("?"))) fail(explicitKeyError);
		const quote = text[0];
		if ((quote === "\"" || quote === "'") && closingQuote(text, quote, 1) !== text.length - 1) fail("Unexpected content after quoted YAML key");
		return text;
	}
	parseSequence(indent, first) {
		this.enterCollection();
		const output = [];
		if (first !== void 0) output.push(this.parseSequenceEntry(first.text, first.separator, indent, first.line));
		while (true) {
			this.skipIgnored();
			const line = this.lineAt(this.index);
			if (line === void 0 || line.indent < indent) break;
			if (line.indent > indent) this.fail(line, `Unexpected indentation of ${line.indent} spaces`);
			if (!isSequenceEntry(line.text)) break;
			this.index++;
			output.push(this.parseSequenceEntry(line.text, line.separator, indent, line));
		}
		this.depth--;
		return output;
	}
	parseSequenceEntry(entry, separator, indent, line) {
		const item = trimWhiteStart(entry.slice(1));
		if (isExplicitKey(item)) this.fail(line, explicitKeyError);
		const offset = entry.length - item.length;
		const itemSeparator = separator === -1 ? -1 : separator - offset;
		const nested = isSequenceEntry(item);
		if (!nested && itemSeparator === -1) return item.length === 0 ? this.parseBlockValue(indent, false) : this.parseNodeValue(item, indent);
		if (entry.slice(1, offset).includes("	")) this.fail(line, "Tabs cannot be used for YAML indentation");
		return nested ? this.parseSequence(indent + offset, {
			text: item,
			separator: itemSeparator,
			line
		}) : this.parseMapping(indent + offset, {
			text: item,
			separator: itemSeparator,
			line
		});
	}
	enterCollection() {
		if (++this.depth > maxDepth) throw new SyntaxError(depthError);
	}
	parseNodeValue(rawValue, parentIndent, allowIndentless = false, outer) {
		const fail = throwSyntaxError;
		const own = nodeProperties(rawValue, fail);
		if (outer?.anchor !== void 0 && own.anchor !== void 0) fail("Multiple anchors on one node");
		if (outer?.tag !== void 0 && own.tag !== void 0) fail("Multiple tags on one node");
		const anchor = outer?.anchor ?? own.anchor;
		const tag = outer?.tag ?? own.tag;
		const rest = own.rest;
		if (anchor === void 0 && tag === void 0) return this.parseValue(rest, parentIndent, allowIndentless);
		if (rest.startsWith("*")) fail(tag === void 0 ? "An alias cannot have an anchor" : "An alias cannot have a tag");
		const empty = isSeparationOnly(rest);
		if (empty) {
			const next = this.scalarContinuation(parentIndent);
			if (next !== void 0) {
				this.index++;
				return this.parseNodeValue(next.text, parentIndent, allowIndentless, {
					anchor,
					tag
				});
			}
		}
		if (tag !== void 0) this.plainText = void 0;
		const node = empty ? this.parseBlockValue(parentIndent, allowIndentless) : this.parseValue(rest, parentIndent, allowIndentless);
		const value = tag === void 0 ? node : resolveTag(tag, node, this.plainText, fail);
		if (anchor !== void 0) this.anchors.set(anchor, value);
		return value;
	}
	scalarContinuation(parentIndent) {
		this.skipIgnored();
		const next = this.lineAt(this.index);
		if (next === void 0 || next.indent <= parentIndent) return void 0;
		if (isExplicitKey(next.text) || isSequenceEntry(next.text) || next.separator !== -1) return void 0;
		return next;
	}
	parseValue(value, parentIndent, allowIndentless) {
		const text = trimWhiteEnd(value);
		if (text.length === 0) return this.parseBlockValue(parentIndent, allowIndentless);
		if (text.startsWith("!")) throw new SyntaxError("Multiple tags on one node");
		if (isExplicitKey(text)) throw new SyntaxError(explicitKeyError);
		if (isSequenceEntry(text)) throw new SyntaxError("A block sequence cannot start on the same line as a mapping key or anchor");
		const first = text.charCodeAt(0);
		if ((first === 124 || first === 62) && /^[|>](?:[1-9]?[+-]?|[+-]?[1-9]?)$/.test(text)) return this.parseBlockScalar(text, parentIndent);
		if (value.startsWith("\"") || value.startsWith("'")) return this.parseQuotedValue(value, parentIndent);
		if (text.startsWith("*")) {
			const name = trimWhite(text.slice(1));
			if (!this.anchors.has(name)) throw new SyntaxError(`Unknown YAML alias '*${name}'`);
			return this.anchors.get(name);
		}
		if (text.startsWith("[") || text.startsWith("{")) return this.parseFlowValue(value, parentIndent);
		return this.parsePlainValue(text, parentIndent);
	}
	parseBlockValue(parentIndent, allowIndentless) {
		this.skipIgnored();
		const next = this.lineAt(this.index);
		if (next === void 0) return null;
		if (next.indent > parentIndent) return this.parseNode(next.indent, parentIndent, allowIndentless);
		if (allowIndentless && next.indent === parentIndent && isSequenceEntry(next.text)) return this.parseSequence(parentIndent);
		return null;
	}
	parseFlowValue(text, parentIndent) {
		return new FlowParser(text, this.anchors, this.merges, (quoted) => {
			const next = this.lineAt(this.index);
			if (next === void 0) return void 0;
			if (quoted) {
				if (!isSeparationOnly(next.raw) && next.indent <= parentIndent) return void 0;
			} else {
				const content = !isSeparationOnly(next.text);
				if (content && next.indent < parentIndent) return void 0;
				if (content && next.indent === parentIndent && !/^[\]}]/.test(next.text)) return void 0;
			}
			this.index++;
			return next.raw.slice(next.indent);
		}, this.depth, this.lines[this.index - 1].comment).parse();
	}
	parsePlainValue(value, parentIndent) {
		const first = this.lines[this.index - 1];
		if (/:(?:[ \t]|$)/.test(value)) this.fail(first, "Invalid colon in plain scalar");
		if (value.startsWith("%")) this.fail(first, directiveIndicatorError);
		let output = value;
		let terminated = first.comment;
		while (!terminated) {
			const blankLines = this.skipBlankLines();
			const next = this.lineAt(this.index);
			if (next === void 0 || next.indent <= parentIndent) break;
			this.rejectTabIndent(next);
			const content = next.raw.slice(next.indent);
			const comment = content.search(/(?:^|[ \t])#/);
			const text = trimWhiteEnd(comment === -1 ? content : content.slice(0, comment));
			if (text.length === 0) break;
			if (/:(?:[ \t]|$)/.test(text)) this.fail(next, "Invalid colon in plain scalar");
			this.rejectTabIndentedBlankLines(blankLines, parentIndent);
			output += foldLineBreak(blankLines) + text;
			this.index++;
			terminated = comment !== -1;
		}
		this.plainText = output;
		return parseScalar(output);
	}
	parseQuotedValue(value, parentIndent) {
		const quote = value[0];
		let output = quote;
		let line = value.slice(1);
		while (true) {
			const end = closingQuote(line, quote, 0);
			if (end !== -1) {
				const rest = line.slice(end + 1);
				if (!isSeparationOnly(rest) && !/^[ \t]+#/.test(rest)) throw new SyntaxError("Unexpected content after quoted YAML scalar");
				return parseScalar(output + line.slice(0, end + 1));
			}
			if (quote === "\"" && endsWithEscape(line)) output += line.slice(0, -1);
			else {
				const blankLines = this.skipBlankLines();
				this.rejectTabIndentedBlankLines(blankLines, parentIndent);
				output += trimFoldedEnd(line, quote) + foldLineBreak(blankLines);
			}
			const next = this.lineAt(this.index++);
			if (next === void 0) throw new SyntaxError("Unterminated quoted YAML scalar");
			this.rejectTabIndent(next);
			if (!isSeparationOnly(next.raw) && next.indent <= parentIndent) this.fail(next, "Invalid quoted scalar indentation");
			line = trimWhiteStart(next.raw);
		}
	}
	parseBlockScalar(indicator, parentIndent) {
		const style = indicator[0];
		const chomp = indicator.includes("-") ? "strip" : indicator.includes("+") ? "keep" : "clip";
		const explicitIndent = Number.parseInt(indicator.replace(/[^1-9]/g, ""), 10);
		const start = this.index;
		let end = start;
		let contentIndent = Number.isNaN(explicitIndent) ? void 0 : parentIndent + explicitIndent;
		let hasContent = false;
		while (end < this.documentEnd) {
			const line = this.lines[end];
			if (/[^ ]/.test(line.raw)) {
				if (contentIndent === void 0 && line.indent > parentIndent) {
					const deeper = this.lines.slice(start, end).find((empty) => empty.indent > line.indent);
					if (deeper !== void 0) this.fail(deeper, "Leading empty lines cannot be more indented than the block scalar content");
					contentIndent = line.indent;
				}
				if (contentIndent !== void 0 && line.indent >= contentIndent) hasContent = true;
				else {
					this.rejectTabIndent(line);
					if (line.indent <= parentIndent || line.text.length === 0) break;
					this.fail(line, `Expected block scalar indentation of ${contentIndent} spaces`);
				}
			}
			end++;
		}
		const content = this.lines.slice(start, end).map((line) => hasContent ? line.raw.slice(contentIndent) : "");
		this.index = end;
		let contentEnd = content.length;
		while (contentEnd > 0 && content[contentEnd - 1].length === 0) contentEnd--;
		const trailingBreaks = Math.max(0, content.length - contentEnd - (end === this.lines.length ? 1 : 0)) + (contentEnd > 0 && start + contentEnd < this.lines.length ? 1 : 0);
		content.length = contentEnd;
		let output = "";
		if (style === "|") output = content.join("\n");
		else {
			let blankLines = 0;
			let previousMoreIndented;
			for (const line of content) if (line.length === 0) blankLines++;
			else {
				const moreIndented = line.startsWith(" ") || line.startsWith("	");
				const hardBreak = moreIndented || previousMoreIndented === true;
				if (previousMoreIndented === void 0) output += "\n".repeat(blankLines);
				else if (blankLines === 0) output += hardBreak ? "\n" : " ";
				else output += "\n".repeat(blankLines + (hardBreak ? 1 : 0));
				output += line;
				blankLines = 0;
				previousMoreIndented = moreIndented;
			}
		}
		if (chomp === "keep") return output + "\n".repeat(trailingBreaks);
		return chomp === "clip" && contentEnd > 0 && trailingBreaks > 0 ? `${output}\n` : output;
	}
	rejectTabIndent(line) {
		if (line.tabIndent) this.fail(line, "Tabs cannot be used for YAML indentation");
	}
	rejectTabIndentedBlankLines(count, parentIndent) {
		for (let index = this.index - count; index < this.index; index++) {
			const line = this.lines[index];
			if (line.indent <= parentIndent) this.rejectTabIndent(line);
		}
	}
	isBlank(line) {
		return line !== void 0 && isSeparationOnly(line.raw);
	}
	skipBlankLines() {
		const start = this.index;
		while (this.isBlank(this.lineAt(this.index))) this.index++;
		return this.index - start;
	}
	skipIgnored() {
		while (this.index < this.documentEnd) {
			const line = this.lines[this.index];
			if (isSeparationOnly(line.text)) this.index++;
			else {
				this.rejectTabIndent(line);
				return;
			}
		}
	}
	fail(line, message) {
		throw new SyntaxError(`${message} at line ${line.number}`);
	}
};
const decode = (input, f) => {
	try {
		const raws = (input.includes("\r") ? input.replace(/\r\n?/g, "\n") : input).split("\n");
		const lines = new Array(raws.length);
		for (let index = 0; index < raws.length; index++) lines[index] = makeLine(raws[index], index + 1);
		return succeed$5(f(new YamlParser(lines)));
	} catch (e) {
		return fail$8(new EncodingError({
			module: "Yaml",
			kind: "Decode",
			input,
			message: e instanceof Error ? e.message : "Invalid input"
		}));
	}
};
/**
* Parses a single YAML document into JavaScript values.
*
* **Details**
*
* Returns the parsed value in a `Result`, or fails with an `EncodingError`
* for invalid or unsupported input. Empty or comment-only input parses to
* `null`. Multiple documents fail; use {@link parseAll} for streams.
*
* Plain scalars resolve with the YAML 1.2 core schema, so booleans, nulls, and
* numbers are decoded while date-like values remain strings. Only the core
* spellings count: `true`, `True` and `TRUE` are booleans but `tRuE` is a
* string, `012` is the number `12`, and `1_000` and `0X1F` are strings.
* Numbers use JavaScript number semantics, so integers beyond
* `Number.MAX_SAFE_INTEGER` lose precision; quote such values to keep them
* exact as strings.
*
* The core schema's shorthand tags resolve against the scalar as written, so
* `!!str 0x10` is the string `"0x10"` and `!!int "42"` is the number `42`.
* Other tags, including verbatim and non-specific tags, fail, as do explicit
* keys (`? key`), anchors, tags and aliases on mapping keys, and collections
* nested more than 1000 levels deep.
*
* YAML 1.1 merge keys are always enabled. An unquoted `<<` key merges a
* mapping, or a sequence of mappings, into the enclosing mapping. Explicit
* keys take precedence over merged keys, earlier merge sources over later
* ones, and a mapping may contain only one merge key. Quote the key (`"<<"`)
* to keep it as an ordinary key. Merges in one document may copy at most
* 100,000 keys, since a chain of merges grows the result quadratically.
*
* **Example** (Parsing a YAML document)
*
* ```ts import.meta.vitest
* import { Result } from "effect"
* import { Yaml } from "effect/encoding"
*
* Yaml.parse("port: 8080") // => Result.succeed({ port: 8080 })
* Result.isFailure(Yaml.parse("port: [8080")) // => true
* Result.isFailure(Yaml.parse("a: 1\n---\nb: 2")) // => true
* Yaml.parse("port: !!str 8080") // => Result.succeed({ port: "8080" })
* Result.isFailure(Yaml.parse("port: !custom 8080")) // => true
* ```
*
* @see {@link parseAll} for parsing a stream of documents
*
* @stability unstable
* @category decoding
* @since 4.0.0
*/
const parse = (input) => decode(input, (parser) => parser.parseStream(1)[0] ?? null);
// src/core/commits.ts
const SUBJECT = /^(?<type>[A-Za-z][\w-]*)(?:\([^()\r\n]*\))?(?<bang>!)?: \S/;
const BREAKING_FOOTER = /^BREAKING[ -]CHANGE: /m;
const REVERTS = /^This reverts commit (?<sha>[0-9a-f]{7,40})\b/gm;
function parseCommit(commit) {
	const subject = commit.message.split(/\r?\n/, 1)[0] ?? "";
	const match = SUBJECT.exec(subject);
	return {
		sha: commit.sha,
		type: fromNullishOr(match?.groups?.type?.toLowerCase()),
		breaking: match?.groups?.bang !== void 0 || BREAKING_FOOTER.test(commit.message),
		reverts: fromNullishOr([...commit.message.matchAll(REVERTS)].at(-1)?.groups?.sha)
	};
}
// src/core/bump.ts
const DEFAULT_BUMP_RULES = {
	fix: "patch",
	feat: "minor"
};
/** The default bump rules, with the configured ones on top. */
function withDefaultBumpRules(configured) {
	const rules = { ...DEFAULT_BUMP_RULES };
	for (const [type, bump] of Object.entries(configured)) rules[type.toLowerCase()] = bump;
	return rules;
}
const ORDER = {
	none: 0,
	patch: 1,
	minor: 2,
	major: 3
};
function largerBump(first, second) {
	return ORDER[first] >= ORDER[second] ? first : second;
}
function startBump(rules) {
	return {
		rules,
		contributions: [],
		unmatchedReverts: /* @__PURE__ */ new Map()
	};
}
/**
* Adds the next commit to a release's bump. Commits must come newest first,
* as `git log` lists them, so a revert is always seen before its target.
*
* - A breaking change is a major, whatever the rules say.
* - A revert of a commit in the same release cancels that commit's bump.
*   Reverting the revert brings it back.
* - A revert of a commit outside the release (already promoted) is a patch.
*   That's only known at the end, so {@link finishBump} decides it.
* - Other commits bump what the rules say for their type.
*/
function addCommit(progress, commit) {
	const parsed = parseCommit({
		...commit,
		sha: flatCopy(commit.sha)
	});
	const add = (bump, reason) => progress.contributions.push({
		sha: parsed.sha,
		bump,
		reason
	});
	const revert = takeRevertOf(progress, parsed.sha);
	if (isSome(revert)) {
		progress.contributions[revert.value.index] = {
			sha: revert.value.sha,
			bump: "none",
			reason: `reverts ${short(parsed.sha)} in this release`
		};
		add("none", `reverted by ${short(revert.value.sha)}`);
	} else if (isSome(parsed.reverts)) {
		progress.unmatchedReverts.set(flatCopy(parsed.reverts.value), {
			sha: parsed.sha,
			index: progress.contributions.length
		});
		add("none", `reverts ${short(parsed.reverts.value)}`);
	} else if (parsed.breaking) add("major", "breaking change");
	else if (isNone(parsed.type)) add("none", "no type");
	else {
		const type = parsed.type.value;
		add((Object.hasOwn(progress.rules, type) ? progress.rules[type] : void 0) ?? "none", `type ${type}`);
	}
	return progress;
}
/**
* The release's bump, once every commit is added. Reverts whose target never
* turned up revert a promoted commit, so they're patches. A release with no
* bumping commits is a patch.
*/
function finishBump(progress) {
	const contributions = [...progress.contributions];
	for (const [target, revert] of progress.unmatchedReverts) contributions[revert.index] = {
		sha: revert.sha,
		bump: "patch",
		reason: `reverts ${short(target)}, already promoted`
	};
	const largest = contributions.reduce((bump, contribution) => largerBump(bump, contribution.bump), "none");
	return {
		bump: largest === "none" ? "patch" : largest,
		contributions
	};
}
/** Finds and removes the unmatched revert of the commit with this SHA, if there is one. */
function takeRevertOf(progress, sha) {
	for (const [target, revert] of progress.unmatchedReverts) if (sha.startsWith(target)) {
		progress.unmatchedReverts.delete(target);
		return some(revert);
	}
	return none$1();
}
/**
* A copy of a string that doesn't share memory with the one it was cut from.
* JavaScript engines may keep a substring as a view of the whole original
* string, so keeping a SHA cut out of `git log`'s output would keep that
* output in memory too, however long the history.
*/
function flatCopy(text) {
	return [...text].join("");
}
function short(sha) {
	return sha.slice(0, 7);
}
// src/core/version.ts
/** Parses exactly MAJOR.MINOR.PATCH, with no prefix or suffix. */
function parsePlainVersion(value) {
	return getSuccess(parse$1(value)).pipe(filter((version) => !isPrerelease(version) && !hasBuild(version)));
}
/**
* Reads a tag as a promoted version: the prefix, then a plain
* MAJOR.MINOR.PATCH. Tags with prerelease or build suffixes are valid
* SemVer, but aren't promoted versions, so they're none, as tags in any
* other format are.
*/
function promotedVersion(tag, prefix) {
	return tag.startsWith(prefix) ? parsePlainVersion(tag.slice(prefix.length)) : none$1();
}
function tagFor(version, prefix) {
	return `${prefix}${format(version)}`;
}
/** The highest of the given versions, by SemVer precedence, if there are any. */
function highestVersion(versions) {
	let highest = none$1();
	for (const version of versions) if (isNone(highest) || isGreaterThan$1(version, highest.value)) highest = some(version);
	return highest;
}
const ZERO = make$7({
	major: 0,
	minor: 0,
	patch: 0
});
/**
* The base version: the highest promoted version across all origins, or the
* initial version if that's higher (or there's nothing promoted yet), or 0.0.0.
*/
function baseVersion(promoted, initialVersion) {
	return highestVersion([...promoted, getOrElse(initialVersion, () => ZERO)]).pipe(getOrElse(() => ZERO));
}
/** Applies a bump to the base version. While the major version is 0, a major bump is a minor. */
function applyBump(base, bump$1) {
	return bump(base, bump$1 === "major" && base.major === 0 ? "minor" : bump$1);
}
var ConfigurationError = class extends TaggedError()("ConfigurationError", { message: String$2 }) {};
const branchMessage = "must be a branch name or pattern, such as `main` or `hotfix/*`";
const OriginSettings = Struct({ branch: NonEmptyString.annotate({ message: branchMessage }).pipe(annotateKey({ messageMissingKey: branchMessage })) }).annotate({
	message: "must be a mapping with a `branch`",
	messageUnexpectedKey: "isn't an origin setting. An origin has a `branch`"
});
const commitTypeMessage = "isn't a Conventional Commits type";
const CommitType = String$2.check(isPattern(/^[A-Za-z][\w-]*$/, { message: commitTypeMessage }));
const RuleBump = Literals([
	"major",
	"minor",
	"patch",
	"none"
]).annotate({ message: "must be one of `major`, `minor`, `patch` or `none`" });
const versionMessage = "must be a version such as `1.4.0` (quoted if YAML reads it as a number, like \"1.4\")";
/** A plain MAJOR.MINOR.PATCH, decoded to a `SemVer`. */
const PlainVersion = String$2.annotate({ message: versionMessage }).pipe(decodeTo(SemVer, transformEffect({
	decode: (text, options) => {
		const version = parsePlainVersion(text);
		return isSome(version) ? succeed$1(version.value) : fail$3(new InvalidValue({ message: versionMessage }, text, options));
	},
	encode: (version) => succeed$1(format(version))
})));
/** The file's shape. Unknown settings are refused, to catch typos. */
const Settings = Struct({
	origins: optionalKey(Record(String$2, OriginSettings)),
	"bump-rules": optionalKey(Record(CommitType, RuleBump).annotate({ messageUnexpectedKey: commitTypeMessage })),
	"tag-prefix": optionalKey(String$2.annotate({ message: "must be a string, such as `v` or `\"\"`" })),
	"initial-version": optionalKey(PlainVersion),
	environments: optionalKey(Unknown),
	backends: optionalKey(Unknown)
}).annotate({
	message: "must be a mapping of settings",
	messageUnexpectedKey: "isn't a setting Narazu knows"
});
/** The parts of `.github/narazu.yaml` Narazu reads so far, with defaults for what the file leaves out. */
const Configuration = Struct({
	origins: ArraySchema(Struct({
		name: String$2,
		/** A branch name, or a glob pattern such as `hotfix/*`. */
		branch: String$2
	})),
	/** The default rules, with the file's rules on top. */
	bumpRules: Record(String$2, RuleBump),
	tagPrefix: String$2,
	initialVersion: Option(SemVer)
});
const DEFAULT_CONFIGURATION = {
	origins: [],
	bumpRules: DEFAULT_BUMP_RULES,
	tagPrefix: "v",
	initialVersion: none$1()
};
/** Narazu reads its configuration file, and never writes it, so nothing encodes back to YAML. */
const neverWritten = () => forbidden(() => "Narazu reads its configuration file, but never writes it");
/** A YAML document, parsed: like `Schema.fromJsonString`, for YAML. */
const YamlDocument = String$2.pipe(decodeTo(Unknown, makeTransformation({
	decode: transformEffect$1((text, options) => {
		const document = parse(text);
		return isSuccess$1(document) ? succeed$1(document.success) : fail$3(new InvalidValue({ message: `isn't valid YAML: ${document.failure.message}` }, text, options));
	}),
	encode: neverWritten()
})));
/**
* YAML reads an empty file, and a setting left empty (`origins:` with
* nothing under it), as null. Both mean "not set", so this drops them before
* `Settings` checks the shape. (`Schema.NullOr` would do it per setting, but
* its errors read "Expected string | null", in place of the messages above.)
*/
const withoutEmptySettings = makeTransformation({
	decode: transform$1((document) => {
		if (document === null || document === void 0) return {};
		if (!isObject(document) || Array.isArray(document)) return document;
		return Object.fromEntries(Object.entries(document).filter(([, value]) => value !== null));
	}),
	encode: neverWritten()
});
const decodeConfiguration = decodeUnknownResult(YamlDocument.pipe(decodeTo(Unknown, withoutEmptySettings), decodeTo(Settings), decodeTo(Configuration, makeTransformation({
	decode: transform$1((settings) => ({
		origins: Object.entries(settings.origins ?? {}).map(([name, origin]) => ({
			name,
			branch: origin.branch
		})),
		bumpRules: withDefaultBumpRules(settings["bump-rules"] ?? {}),
		tagPrefix: settings["tag-prefix"] ?? DEFAULT_CONFIGURATION.tagPrefix,
		initialVersion: fromUndefinedOr(settings["initial-version"])
	})),
	encode: neverWritten()
}))));
const formatIssue = makeFormatterStandardSchemaV1();
/** One line per problem, each starting with the setting it's about, such as `origins.main.branch`. */
function describeIssue(issue) {
	return formatIssue(issue).issues.map((problem) => {
		const path = (problem.path ?? []).map(String).join(".");
		return path === "" ? problem.message : `\`${path}\` ${problem.message}`;
	}).join("\n");
}
/** Parses and checks the configuration file. `source` names it in error messages. */
function parseConfiguration(text, source) {
	return mapError$4(decodeConfiguration(text, {
		onExcessProperty: "error",
		errors: "all"
	}), (error) => new ConfigurationError({ message: `${source}: ${describeIssue(error.issue)}` }));
}
/**
* Reads and parses the configuration file at `path`, relative to `workspace`.
* None if there's no such file.
*/
const loadConfiguration = fn("loadConfiguration")(function* (workspace, path) {
	const fileSystem = yield* FileSystem;
	const fullPath = (yield* Path$1).resolve(workspace, path);
	const cannotRead = (cause) => new ConfigurationError({ message: `${path}: couldn't be read (${String(cause)})` });
	if (!(yield* fileSystem.exists(fullPath).pipe(mapError$2(cannotRead)))) return none$1();
	const text = yield* fileSystem.readFileString(fullPath).pipe(mapError$2(cannotRead));
	return some(yield* fromResult(parseConfiguration(text, path)));
});
// src/runner.ts
/**
* An action's input, as the runner passes it: the `INPUT_<NAME>`
* environment variable, trimmed, or "" if it isn't set.
*/
const input = (name) => String$1(`INPUT_${name.replaceAll(" ", "_").toUpperCase()}`).pipe(withDefault(""), map((value) => value.trim()));
/** What the runner says about the workflow run. */
const workflowRun = all({
	/** Where the repository is checked out. */
	workspace: String$1("GITHUB_WORKSPACE").pipe(withDefault(".")),
	/** The ref the run is on, such as `refs/heads/main`. */
	reference: String$1("GITHUB_REF").pipe(withDefault("")),
	/** A pull request's head branch, or "" outside pull requests. */
	pullRequestHead: String$1("GITHUB_HEAD_REF").pipe(withDefault(""))
});
var RunnerError = class extends TaggedError()("RunnerError", { message: String$2 }) {};
/** Escapes a message for a workflow command such as `::notice::`. */
function escapeCommandMessage(message) {
	return message.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");
}
/** What `Runner.layerTest` recorded. */
var RunnerRecord = class RunnerRecord extends Service()("narazu/RunnerRecord") {
	static layer = effect(RunnerRecord, make$12({
		outputs: {},
		logs: [],
		notices: [],
		errors: []
	}));
};
/**
* A delimiter for a multiline output: `ghadelimiter_` and 32 random hex
* digits, like the runner's own. It comes from Effect's `Random`, so tests
* can fix it with `Random.withSeed`. That isn't cryptographically random,
* which is fine: the delimiter only has to differ from the value, and
* `output` refuses a value that contains it.
*/
const outputDelimiter = map$3(all$1(Array.from({ length: 4 }, () => nextIntBetween(0, 0xffffffff))), (parts) => `ghadelimiter_${parts.map((part) => part.toString(16).padStart(8, "0")).join("")}`);
/** What an action tells the GitHub Actions runner. */
var Runner = class Runner extends Service()("narazu/Runner") {
	/** Writes outputs to the `GITHUB_OUTPUT` file, and workflow commands to standard output. */
	static layer = effect(Runner, gen(function* () {
		const fileSystem = yield* FileSystem;
		const outputFile = yield* String$1("GITHUB_OUTPUT").pipe(option);
		const output = fn("Runner.output")(function* (name, value) {
			if (isNone(outputFile)) return yield* new RunnerError({ message: "GITHUB_OUTPUT isn't set, so the action can't set outputs. Is it running in GitHub Actions?" });
			const delimiter = yield* outputDelimiter;
			if (value.includes(delimiter)) return yield* new RunnerError({ message: `The value of the output ${name} contains its delimiter, so it can't be set.` });
			yield* fileSystem.writeFileString(outputFile.value, `${name}<<${delimiter}\n${value}\n${delimiter}\n`, { flag: "a" }).pipe(mapError$2((cause) => new RunnerError({ message: `Couldn't set the output ${name}: ${String(cause)}` })));
		});
		return Runner.of({
			output,
			info: (message) => log(message),
			notice: (message) => log(`::notice::${escapeCommandMessage(message)}`),
			error: (message) => log(`::error::${escapeCommandMessage(message)}`)
		});
	}));
	/** Records everything, for tests to inspect with {@link RunnerRecord}. */
	static layerTest = effect(Runner, gen(function* () {
		const record = yield* RunnerRecord;
		const append = (key, message) => update(record, (current) => ({
			...current,
			[key]: [...current[key], message]
		}));
		return Runner.of({
			output: (name, value) => update(record, (current) => ({
				...current,
				outputs: {
					...current.outputs,
					[name]: value
				}
			})),
			info: (message) => append("logs", message),
			notice: (message) => append("notices", message),
			error: (message) => append("errors", message)
		});
	})).pipe(provideMerge(RunnerRecord.layer));
};
// src/git.ts
var GitError = class extends TaggedError()("GitError", { message: String$2 }) {};
/** What Narazu needs from Git. Tests use a real repository, so there's only the live layer. */
var Git = class Git extends Service()("narazu/Git") {
	/** Runs `git` in the workspace. */
	static layer = effect(Git, gen(function* () {
		const spawner = yield* ChildProcessSpawner;
		const { workspace } = yield* workflowRun;
		/** `git`'s standard output, as it arrives. Fails if `git` exits with an error. */
		const output = (gitArguments) => {
			const command = `git ${gitArguments.join(" ")}`;
			const failure = (cause) => new GitError({ message: `\`${command}\` couldn't run: ${String(cause)}` });
			return gen(function* () {
				const handle = yield* spawner.spawn(make$13("git", gitArguments, { cwd: workspace }));
				const errorOutput = yield* handle.stderr.pipe(decodeText(), mkString, forkScoped);
				const checkExitCode = gen(function* () {
					const exitCode = yield* handle.exitCode;
					if (Number(exitCode) !== 0) {
						const message = (yield* join$1(errorOutput)).trim();
						return yield* new GitError({ message: `\`${command}\` failed with exit code ${exitCode}: ${message}` });
					}
				});
				return handle.stdout.pipe(decodeText(), concat(fromEffectDrain(checkExitCode)));
			}).pipe(unwrap$3, mapError((cause) => cause instanceof GitError ? cause : failure(cause)));
		};
		const text = (gitArguments) => mkString(output(gitArguments));
		const lines = (gitArguments) => map$3(text(gitArguments), (all) => all.split("\n").filter((line) => line !== ""));
		return Git.of({
			isShallow: map$3(text(["rev-parse", "--is-shallow-repository"]), (all) => all.trim() === "true"),
			head: map$3(text(["rev-parse", "HEAD"]), (all) => all.trim()),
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
			commits: (fromTag, to) => output([
				"log",
				"-z",
				"--format=%H%n%B",
				match$6(fromTag, {
					onNone: () => to,
					onSome: (tag) => `refs/tags/${tag}..${to}`
				}),
				"--"
			]).pipe(splitOn("\0"), map$1(parseLogRecord))
		});
	}));
};
/** Splits a stream of text into the pieces between separators, however the text is chunked. */
function splitOn(separator) {
	return (self) => mapAccum(self, () => "", (pending, chunk) => {
		const pieces = (pending + chunk).split(separator);
		return [pieces.pop() ?? "", pieces];
	}, { onHalt: (rest) => rest === "" ? [] : [rest] });
}
/** One commit from `git log -z --format=%H%n%B`: its SHA on the first line, then its message. */
function parseLogRecord(record) {
	const newline = record.indexOf("\n");
	const sha = newline === -1 ? record : record.slice(0, newline);
	const message = newline === -1 ? "" : record.slice(newline + 1);
	return {
		sha: sha.trim(),
		message: message.trimEnd()
	};
}
// src/origin.ts
var OriginError = class extends TaggedError()("OriginError", { message: String$2 }) {};
const quoted = (origins) => origins.map((origin) => `\`${origin.name}\``).join(", ");
/**
* The origin whose branch or pattern matches the branch, if one does. A
* branch that matches none isn't an error: it just has no origin.
*/
function matchOrigin(origins, branch) {
	const matches = origins.filter((origin) => match(make(origin.branch, { dot: true }), branch));
	if (matches.length > 1) return fail$8(new OriginError({ message: `The branch \`${branch}\` matches more than one origin (${quoted(matches)}). A branch belongs to one origin at most.` }));
	return succeed$5(fromNullishOr(matches[0]));
}
/** The origin with the given name, as an `origin` input names it. */
function originByName(origins, name) {
	const origin = origins.find((candidate) => candidate.name === name);
	if (origin !== void 0) return succeed$5(origin);
	const known = origins.length === 0 ? "No origins are configured." : `The origins are ${quoted(origins)}.`;
	return fail$8(new OriginError({ message: `There's no origin called \`${name}\`. ${known}` }));
}
/**
* The branch a workflow run is on: the pull request's head branch, or the
* pushed branch. None for runs on a tag or anything else that isn't a branch.
*/
function branchOf(reference, pullRequestHead) {
	if (pullRequestHead !== "") return some(pullRequestHead);
	return reference.startsWith("refs/heads/") ? some(reference.slice(11)) : none$1();
}
// src/actions/version.ts
var ShallowCloneError = class extends TaggedError()("ShallowCloneError", { message: String$2 }) {};
/**
* `narazu/action/version`: prints the projected version of the checked-out
* commit. It writes nothing.
*/
const version = fn("version")(function* () {
	const runner = yield* Runner;
	const git = yield* Git;
	const run = yield* workflowRun;
	const configurationPath = (yield* input("config")) || ".github/narazu.yaml";
	const configuration = yield* loadConfiguration(run.workspace, configurationPath);
	if (isNone(configuration)) yield* runner.notice(`There's no ${configurationPath}, so Narazu uses its defaults: no origins, tag prefix \`v\`, and the default bump rules.`);
	const settings = getOrElse(configuration, () => DEFAULT_CONFIGURATION);
	const origin = yield* resolveOrigin(settings, run.reference, run.pullRequestHead);
	if (yield* git.isShallow) return yield* new ShallowCloneError({ message: "The repository is a shallow clone, which hides the commits and tags Narazu needs. Check it out with `fetch-depth: 0` (in `actions/checkout`)." });
	const head = yield* git.head;
	const promotedTags = (tags) => tags.flatMap((tag) => match$6(promotedVersion(tag, settings.tagPrefix), {
		onNone: () => [],
		onSome: (version) => [{
			tag,
			version
		}]
	}));
	const onHead = highestVersion(promotedTags(yield* git.tagsPointingAt(head)).map((tag) => tag.version));
	if (isSome(onHead)) return yield* report({
		version: format(onHead.value),
		tag: tagFor(onHead.value, settings.tagPrefix),
		bump: "none",
		baseVersion: none$1(),
		origin,
		promoted: true
	});
	const allPromoted = promotedTags(yield* git.tags);
	const ancestors = promotedTags(yield* git.tagsMergedInto(head));
	const nearestTag = highestVersion(ancestors.map((tag) => tag.version)).pipe(flatMap$4((nearest) => fromUndefinedOr(ancestors.find((tag) => tag.version === nearest))), map$8((nearest) => nearest.tag));
	const { bump, contributions } = finishBump(yield* runFold(git.commits(nearestTag, head), () => startBump(settings.bumpRules), addCommit));
	const base = baseVersion(allPromoted.map((tag) => tag.version), settings.initialVersion);
	const projected = applyBump(base, bump);
	yield* runner.info(`${contributions.length} commit(s) since ${getOrElse(nearestTag, () => "the start of history")}:`);
	for (const contribution of contributions) yield* runner.info(`  ${contribution.sha.slice(0, 7)} ${contribution.bump.padEnd(5)} (${contribution.reason})`);
	return yield* report({
		version: format(projected),
		tag: tagFor(projected, settings.tagPrefix),
		bump,
		baseVersion: some(format(base)),
		origin,
		promoted: false
	});
});
/** The origin, from the `origin` input or the branch. The version doesn't depend on it. */
const resolveOrigin = fnUntraced(function* (configuration, reference, pullRequestHead) {
	const runner = yield* Runner;
	const named = yield* input("origin");
	if (named !== "") {
		const origin = yield* fromResult(originByName(configuration.origins, named));
		return some(origin.name);
	}
	const branch = branchOf(reference, pullRequestHead);
	if (isNone(branch)) {
		yield* runner.notice("This run isn't on a branch, so it has no origin. The projected version doesn't depend on it.");
		return none$1();
	}
	const origin = yield* fromResult(matchOrigin(configuration.origins, branch.value));
	if (isNone(origin)) yield* runner.notice(`The branch \`${branch.value}\` matches no origin. The projected version doesn't depend on it, but \`narazu/action/deploy\` would refuse it.`);
	return map$8(origin, (match) => match.name);
});
const report = fnUntraced(function* (result) {
	const runner = yield* Runner;
	const orEmpty = (value) => getOrElse(value, () => "");
	yield* runner.output("version", result.version);
	yield* runner.output("tag", result.tag);
	yield* runner.output("bump", result.bump);
	yield* runner.output("base-version", orEmpty(result.baseVersion));
	yield* runner.output("origin", orEmpty(result.origin));
	yield* runner.output("promoted", String(result.promoted));
	yield* runner.info(result.promoted ? `This commit is already promoted, as ${result.version}.` : `Projected version: ${result.version} (${result.bump} on ${orEmpty(result.baseVersion)}).`);
	return result;
});
// src/entries/version.ts
const live = mergeAll$1(Git.layer, Runner.layer).pipe(provideMerge(layer));
version().pipe(tapCause((cause) => gen(function* () {
	const runner = yield* Runner;
	const failure = findErrorOption(cause);
	yield* runner.error(failure._tag === "Some" && hasProperty(failure.value, "message") ? String(failure.value.message) : pretty(cause));
})), provide(live), runMain({ disableErrorReporting: true }));
export {};
