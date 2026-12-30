import { $ as TaggedError$1, $a as zero, $i as append, $n as contextWith, $r as yieldNow, $t as stringOrRedacted, A as ArraySchema, Aa as get$4, Ai as findError, An as takeWhile, Ao as format, Ar as request$1, At as empty$3, B as Literals, Ba as mapError$2, Bi as addFinalizer, Bn as acquireRelease, Bo as constant, Br as suspend, Bt as fromRecordUnsafe, Ca as some$1, Ci as toUpperCase, Cn as provideContext$1, Co as Number$2, Cr as onError, Ct as tag, D as String$2, Di as clockWith$1, Dn as runHead, Do as BaseProto, Dr as provideContext, Dt as omit, Ei as Clock, Eo as setStackTraceLimit, Et as format$1, F as DurationFromMillis, Fa as fail$4, Fn as offerUnsafe, Fo as isTagged, Fr as scoped, Ft as stripSearchAndHash, Ga as fromInputUnsafe, Gi as fail$3, Gn as asVoid, Gr as try_$1, Gt as remove, H as Null, Ha as succeed$1, Hi as _await, Hn as andThen, Ho as flow, Hr as tapError, Ht as isRedactedName, I as Error$1, Ii as mergeAll, In as unbounded, Io as or, Ir as service, It as unwrap, J as Record, Ja as max, Ji as DisablePropagation, Jr as useSpan, Jt as setAll, K as Option, Ka as isLessThanOrEqualTo, Ki as TracerEnabled$1, Kn as cached, Kr as uninterruptibleMask, Kt as retryAfterDelay$1, L as Finite, La as getOrThrow, Li as provide$1, Ln as makeUnsafe, Lo as constFalse, Lr as sleep, Lt as CurrentRedactedNames$1, M as DateTimeUtc, Ma as map$3, Mi as isFailReason, Mn as unwrap$1, Mo as redact, Mr as retry, Mt as redactUrl, N as DateTimeUtcFromString, Na as toEntries, Ni as isTimeoutError, Nn as endUnsafe, No as hasProperty, Nr as runSync, Nt as setAll$1, Oi as done, On as succeed$3, Oo as Class, Or as provideService, Ot as CurrentRedactedNames, P as Defect, Pa as all$1, Pi as effect, Pn as failCauseUnsafe, Po as isNotUndefined, Pr as scope, Pt as fromBody, Q as StructWithRest, Qa as seconds, Qi as TaggedError, Qn as context, Qt as value, R as Int, Ra as isFailure, Rn as interrupt$1, Ro as constTrue, Rr as succeed, Rt as empty$4, Sn as paginate, So as some, Sr as never, St as refine, Tn as runCollect, To as getStackTraceLimit, Tr as orElseSucceed, Tt as withDecodingDefaultKey, U as NullOr, Ua as try_, Ui as doneUnsafe, Un as as, Uo as identity, Ur as timeoutOrElse, Ut as merge$2, V as NonEmptyArray, Vi as provide, Vn as all, Vo as dual, Vr as sync, Vt as isHeaders, W as Number$1, Wa as normalizeNonEmpty, Wi as makeUnsafe$1, Wn as asSome, Wo as pipeArguments, Wr as tryPromise, Wt as parseRetryAfter$2, X as String$1, Xa as min, Xi as Error$2, Xn as catch_, Xr as withFiber, Y as SemVerFromString, Ya as millis, Yi as ParentSpan, Yn as catchTag, Yr as void_, Yt as fromSetCookie, Z as Struct, Za as minutes, Zi as TaggedClass, Zn as clockWith, Zr as withParentSpan, Zt as make$8, _a as isReadonlyArrayNonEmpty, _i as matchAll, _o as isSome, _r as interrupt, _t as isMinCodePoints, aa as empty$7, ai as get$2, an as decodeText, ao as getOrUndefined$1, ar as failCause, at as decodeEffect, b as tagFor, ba as map$1, bi as replace, bn as mkArrayBuffer, bo as match, br as mapError, bt as optional, c as describeIssue, ca as findFirst, ci as forever, cn as ensuring, cr as fnUntraced, ct as decodeTo, da as fromIterable, di as modifyDelay, dn as flattenIterable, do as fromNullishOr, dr as forkIn, dt as encodeResult, ea as appendAll$1, ei as zip, eo as Reference, er as delay, et as TaggedStruct, f as repository, fa as get$3, fi as setInputType, fo as fromUndefinedOr, ft as fromJsonString, gi as match$1, go as isNone, gr as ignore, gt as isMaxCodePoints, hn as interruptWhen, ho as getOrUndefined, hr as gen, ht as isInt, ii as empty$6, in as concat$1, io as get$1, ir as fail, it as declare, j as Boolean, ji as hasInterrupts, jn as toReadableStreamEffect, jt as fromInput, k as withDefault, ka as fromEntries, ki as fail$2, kn as suspend$1, ko as NodeInspectSymbol, kr as repeat, kt as appendAll, la as flatMap$1, li as fromStep, ln as fail$1, lr as forEach, lt as decodeUnknownEffect, ma as head, mi as while_, mn as fromReadableStream, mo as getOrThrow$1, mr as fromResult, na as dedupe, ni as equalBatchKeys, nn as transform, no as add, nr as ensuring$1, nt as Union, oa as filter, oi as set$1, on as die, oo as getUnsafe, or as flatMap, pa as getSomes, pi as toStep, pn as fromQueue, po as getOrElse, pr as fromOption, q as OptionFromOptionalKey, qa as isZero, qi as TracerTimingEnabled$1, qn as callback, qr as updateContext, qt as set, ra as dedupeWith, ri as of, rn as now, ro as empty$2, rr as exit, rt as Unknown, s as YamlDocument, si as exponential, sn as empty$5, so as merge$1, st as decodeResult, ta as contains, ti as zipWith, tn as transform$1, to as Service$1, tr as die$1, u as input, ua as flatten, ui as isSchedule, un as filter$1, uo as flatMap$2, ur as forever$1, ut as encodeEffect, va as join, vn as mapEffect, vr as isEffect, vt as isSchema, wa as sort, wn as retry$1, wo as mapInput, wr as onInterrupt, wt as toCodecJson, xa as reduce, xi as slice, xo as none, xr as matchCauseEffect, xt as optionalKey, ya as lastNonEmpty, yi as repeat$1, yn as mapError$1, yo as map$2, yr as map, yt as makeFilter, z as Json, za as isSuccess, zi as succeed$2, zo as constVoid, zr as succeedNone, zt as fromInput$1 } from "./origin.mjs";
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/References.js
/**
* Context reference for controlling whether tracing is enabled globally. When set to false,
* spans will not be registered with the tracer and tracing overhead is minimized.
*
* **When to use**
*
* Use to disable or re-enable span registration in the current context.
*
* **Example** (Toggling tracing)
*
* ```ts import.meta.vitest
* import { Effect, References } from "effect"
*
* const tracingControl = Effect.gen(function*() {
*   // Check if tracing is enabled (default is true)
*   const current = yield* References.TracerEnabled
*
*   // Disable tracing globally
*   const disabled = yield* Effect.provideService(
*     References.TracerEnabled,
*     References.TracerEnabled,
*     false
*   )
*
*   // Re-enable tracing
*   const enabled = yield* Effect.provideService(
*     References.TracerEnabled,
*     References.TracerEnabled,
*     true
*   )
*
*   return [current, disabled, enabled]
* })
*
* await Effect.runPromise(tracingControl) // => [true, false, true]
* ```
*
* @stability stable
* @category references
* @since 4.0.0
*/
const TracerEnabled = TracerEnabled$1;
/**
* Context reference for controlling whether trace timing is enabled globally. When set
* to false, spans will not contain timing information (trace time will always
* be set to zero).
*
* **When to use**
*
* Use to disable or re-enable timing capture for spans in the current context.
*
* **Example** (Toggling trace timing)
*
* ```ts import.meta.vitest
* import { Effect, References } from "effect"
*
* const tracingControl = Effect.gen(function*() {
*   // Check if trace timing is enabled (default is true)
*   const current = yield* References.TracerTimingEnabled
*
*   // Disable trace timing globally
*   const disabled = yield* Effect.provideService(
*     References.TracerTimingEnabled,
*     References.TracerTimingEnabled,
*     false
*   )
*
*   // Re-enable trace timing
*   const enabled = yield* Effect.provideService(
*     References.TracerTimingEnabled,
*     References.TracerTimingEnabled,
*     true
*   )
*
*   return [current, disabled, enabled]
* })
*
* await Effect.runPromise(tracingControl) // => [true, false, true]
* ```
*
* @stability stable
* @category references
* @since 4.0.0
*/
const TracerTimingEnabled = TracerTimingEnabled$1;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/crypto/WebCrypto.js
/**
* The WebCrypto `Crypto` object that the `effect/crypto` modules run on.
*
* The `layerWebCrypto` layers of the family modules, such as
* `Digest.layerWebCrypto`, and key functions that touch
* `crypto.subtle`, such as `Mac.toBytes`, read the {@link WebCrypto}
* reference. It defaults to `globalThis.crypto`. Provide {@link layer} to run
* them on a polyfill, a worker's object, or a test double.
*
* **Gotchas**
*
* Browsers expose `crypto.subtle` only in secure contexts. Elsewhere, every
* operation that needs it dies with "crypto.subtle is unavailable". Layers
* still build, and `SecureRandom` and the pure TypeScript algorithms, such as
* MD5, keep working.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Reference to the WebCrypto `Crypto` object, defaulting to
* `globalThis.crypto`.
*
* @see {@link layer} for replacing it
*
* @stability unstable
* @category references
* @since 4.0.0
*/
const WebCrypto = /*#__PURE__*/ Reference("effect/crypto/WebCrypto", { defaultValue: () => globalThis.crypto });
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/ulid.js
const maxTimestamp = 2 ** 48 - 1;
const base32Chars = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
/** @internal */
const ulidString = (timestampMillis, bytes) => {
	if (bytes.length !== 10) throw new Error(`ULID randomness must be exactly 10 bytes, received ${bytes.length}`);
	const timestamp = Math.min(Math.max(0, Math.trunc(timestampMillis)), maxTimestamp);
	let out = "";
	for (let shift = 45; shift >= 0; shift -= 5) out += base32Chars[Math.floor(timestamp / 2 ** shift) & 31];
	let accumulator = 0;
	let bits = 0;
	for (const byte of bytes) {
		accumulator = accumulator << 8 | byte;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			out += base32Chars[accumulator >>> bits & 31];
		}
		accumulator &= (1 << bits) - 1;
	}
	return out;
};
/**
* Makes a ULID generator in the ULID spec's monotonic mode: within a
* millisecond, or when the clock moves back, the 80-bit random part of the last
* ULID is incremented. The ordering ends at the maximum timestamp, 2^48 − 1 ms,
* which overflow cannot advance. `randomBytes` is only called for fresh
* randomness.
*
* @internal
*/
const makeMonotonic = () => {
	let lastTimestamp = -1;
	const random = /* @__PURE__ */ new Uint8Array(10);
	return (timestampMillis, randomBytes) => {
		const timestamp = timestampMillis >= 0 ? Math.min(Math.trunc(timestampMillis), maxTimestamp) : 0;
		if (timestamp > lastTimestamp) {
			lastTimestamp = timestamp;
			random.set(randomBytes());
		} else if (!increment(random)) {
			lastTimestamp = Math.min(lastTimestamp + 1, maxTimestamp);
			random.set(randomBytes());
		}
		return ulidString(lastTimestamp, random);
	};
};
const increment = (bytes) => {
	for (let i = bytes.length - 1; i >= 0; i--) {
		if (bytes[i] !== 255) {
			bytes[i]++;
			return true;
		}
		bytes[i] = 0;
	}
	return false;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/uuid.js
const hex = /*#__PURE__*/ Array.from({ length: 256 }, (_, byte) => byte.toString(16).padStart(2, "0"));
/** @internal */
const stringify = (bytes) => {
	if (bytes.length < 16) return [
		bytes.subarray(0, 4),
		bytes.subarray(4, 6),
		bytes.subarray(6, 8),
		bytes.subarray(8, 10),
		bytes.subarray(10, 16)
	].map((segment) => Array.from(segment, (byte) => hex[byte]).join("")).join("-");
	return hex[bytes[0]] + hex[bytes[1]] + hex[bytes[2]] + hex[bytes[3]] + "-" + hex[bytes[4]] + hex[bytes[5]] + "-" + hex[bytes[6]] + hex[bytes[7]] + "-" + hex[bytes[8]] + hex[bytes[9]] + "-" + hex[bytes[10]] + hex[bytes[11]] + hex[bytes[12]] + hex[bytes[13]] + hex[bytes[14]] + hex[bytes[15]];
};
/** @internal */
const v4Bytes = (bytes) => {
	bytes[6] = bytes[6] & 15 | 64;
	bytes[8] = bytes[8] & 63 | 128;
	return bytes;
};
const maxV7Timestamp = 2 ** 48 - 1;
/** @internal */
const v7Bytes = (timestampMillis, bytes) => {
	const timestamp = Math.min(Math.max(0, Math.trunc(timestampMillis)), maxV7Timestamp);
	bytes[0] = Math.floor(timestamp / 2 ** 40);
	bytes[1] = Math.floor(timestamp / 2 ** 32) & 255;
	bytes[2] = Math.floor(timestamp / 2 ** 24) & 255;
	bytes[3] = Math.floor(timestamp / 2 ** 16) & 255;
	bytes[4] = Math.floor(timestamp / 256) & 255;
	bytes[5] = timestamp & 255;
	bytes[6] = bytes[6] & 15 | 112;
	bytes[8] = bytes[8] & 63 | 128;
	return bytes;
};
const clampV7Timestamp = (timestampMillis) => timestampMillis >= 0 ? Math.min(Math.trunc(timestampMillis), maxV7Timestamp) : 0;
const maxV7Counter = 2 ** 42 - 1;
/**
* Makes a UUIDv7 generator that orders the UUIDs it returns, following RFC
* 9562 §6.2 Method 1. A 42-bit counter fills the 12 bits of `rand_a` and the
* top 30 bits of `rand_b`; the last 32 bits stay random. The ordering ends at
* the maximum timestamp, 2^48 − 1 ms, which counter overflow cannot advance.
*
* @internal
*/
const makeV7Monotonic = () => {
	let lastTimestamp = -1;
	let counter = 0;
	return (timestampMillis, bytes) => {
		const timestamp = clampV7Timestamp(timestampMillis);
		if (timestamp > lastTimestamp) {
			lastTimestamp = timestamp;
			counter = seedV7Counter(bytes);
		} else if (counter < maxV7Counter) counter++;
		else {
			lastTimestamp = Math.min(lastTimestamp + 1, maxV7Timestamp);
			counter = seedV7Counter(bytes);
		}
		v7Bytes(lastTimestamp, bytes);
		const high = Math.floor(counter / 2 ** 30);
		const low = counter - high * 2 ** 30;
		bytes[6] = 112 | high >>> 8;
		bytes[7] = high & 255;
		bytes[8] = 128 | low >>> 24;
		bytes[9] = low >>> 16 & 255;
		bytes[10] = low >>> 8 & 255;
		bytes[11] = low & 255;
		return bytes;
	};
};
const seedV7Counter = (bytes) => ((bytes[6] & 7) << 8 | bytes[7]) * 2 ** 30 + ((bytes[8] & 63) << 24 | bytes[9] << 16 | bytes[10] << 8 | bytes[11]);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/crypto/SecureRandom.js
/**
* Cryptographically secure randomness: random bytes, uniform integers,
* shuffles, UUIDv4, UUIDv7, and ULIDs.
*
* The {@link SecureRandom} service is built from one `randomBytes` primitive
* with {@link make}. {@link layerWebCrypto} draws from `getRandomValues` on
* the `WebCrypto` reference. The `*Unsafe` functions draw synchronously from
* `globalThis.crypto` for code that cannot use a service, such as constructors
* and model defaults.
*
* Every operation has a `never` error channel. A bad size or an empty range is
* a defect.
*
* **Gotchas**
*
* There are no float, boolean, or full-range integer helpers. Insecure random
* numbers belong to `effect/Random`, and a secure bit is `randomBytes(1)`.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Service that generates cryptographically secure random values.
*
* **Details**
*
* Every operation is derived from `randomBytes`. See {@link make}.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
var SecureRandom = class extends (/*#__PURE__*/ Service$1()("effect/crypto/SecureRandom")) {};
const checkSize = (size) => {
	if (!Number.isSafeInteger(size) || size < 0) throw new RangeError("size must be a non-negative safe integer");
};
const readUint53 = (bytes) => (bytes[0] & 31) * 2 ** 48 + bytes[1] * 2 ** 40 + bytes[2] * 2 ** 32 + bytes[3] * 2 ** 24 + bytes[4] * 2 ** 16 + bytes[5] * 256 + bytes[6];
const intBetweenUnsafe = (min, max, halfOpen, draw) => {
	const minInt = Math.ceil(min);
	const maxInt = Math.floor(max);
	if (!Number.isSafeInteger(minInt) || !Number.isSafeInteger(maxInt)) throw new RangeError("bounds must round to safe integers");
	if (maxInt - minInt < Number.MAX_SAFE_INTEGER) {
		const count = maxInt - minInt + (halfOpen ? 0 : 1);
		if (count <= 0) throw new RangeError("range must contain at least one integer");
		if (count === 1) return minInt + 0;
		const bucketSize = (2 ** 53 - 2 ** 53 % count) / count;
		const limit = bucketSize * count;
		while (true) {
			const value = readUint53(draw());
			if (value < limit) return minInt + (value - value % bucketSize) / bucketSize;
		}
	}
	const lower = BigInt(minInt);
	const count = BigInt(maxInt) - lower + (halfOpen ? BigInt(0) : BigInt(1));
	const wide = count > BigInt(1) << BigInt(53);
	const bucketSize = (wide ? BigInt(1) << BigInt(54) : BigInt(1) << BigInt(53)) / count;
	const limit = bucketSize * count;
	while (true) {
		const bytes = draw();
		const value = BigInt(readUint53(bytes)) + (wide && (bytes[0] & 32) !== 0 ? BigInt(1) << BigInt(53) : BigInt(0));
		if (value < limit) return Number(lower + value / bucketSize);
	}
};
const makeUuid = (bytes, randomBytes, format) => {
	const uuid = bytes(randomBytes(16));
	return format === "bytes" ? uuid : stringify(uuid);
};
/**
* Creates a `SecureRandom` service from a secure byte source.
*
* **When to use**
*
* Use to build the service for a platform integration, a custom runtime, or a
* seeded test double.
*
* **Details**
*
* Every operation is derived from `randomBytes`. Sizes are checked before it
* is called, and an exception it throws is a defect. Each service orders its
* own UUIDv7s and ULIDs, independently of other services and of the
* `*Unsafe` functions.
*
* **Gotchas**
*
* `randomBytes` must return a fresh array of exactly `size` secure random
* bytes. UUID formatting mutates the returned array.
*
* **Example** (Creating a SecureRandom service)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* import { SecureRandom } from "effect/crypto"
*
* const random = SecureRandom.make((size) => globalThis.crypto.getRandomValues(new Uint8Array(size)))
*
* const bytes = await Effect.runPromise(random.randomBytes(4))
* bytes.length // => 4
* ```
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$7 = (randomBytes) => {
	const randomBytesChecked = (size) => {
		checkSize(size);
		return randomBytes(size);
	};
	const draw = () => randomBytes(7);
	const uuidV7 = makeV7Monotonic();
	const ulid = makeMonotonic();
	const ulidRandomBytes = () => randomBytes(10);
	return {
		randomBytes: (size) => sync(() => randomBytesChecked(size)),
		intBetween: (min, max, options) => sync(() => intBetweenUnsafe(min, max, options?.halfOpen ?? false, draw)),
		shuffle: (elements) => sync(() => {
			const buffer = Array.from(elements);
			for (let i = buffer.length - 1; i >= 1; i--) {
				const index = intBetweenUnsafe(0, i, false, draw);
				const value = buffer[i];
				buffer[i] = buffer[index];
				buffer[index] = value;
			}
			return buffer;
		}),
		uuidV4: (options) => sync(() => makeUuid(v4Bytes, randomBytes, options?.format)),
		uuidV7: (options) => clockWith((clock) => sync(() => makeUuid((bytes) => uuidV7(clock.currentTimeMillisUnsafe(), bytes), randomBytes, options?.format))),
		ulid: clockWith((clock) => sync(() => ulid(clock.currentTimeMillisUnsafe(), ulidRandomBytes)))
	};
};
const fillRandom = (crypto, size) => {
	const bytes = new Uint8Array(size);
	for (let offset = 0; offset < size; offset += 65536) crypto.getRandomValues(bytes.subarray(offset, offset + 65536));
	return bytes;
};
/**
* Layer that provides `SecureRandom` from `getRandomValues` on the `WebCrypto`
* reference.
*
* **Details**
*
* Requests above the 65,536-byte `getRandomValues` limit are filled in chunks.
* Only `getRandomValues` is needed, so the layer also works in insecure browser
* contexts, which have no `crypto.subtle`.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layerWebCrypto = /*#__PURE__*/ effect(SecureRandom, /*#__PURE__*/ WebCrypto.use((crypto) => succeed(make$7((size) => fillRandom(crypto, size)))));
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpBody.js
const TypeId$11 = "~effect/http/HttpBody";
var Proto$4 = class {
	[TypeId$11];
	constructor() {
		this[TypeId$11] = TypeId$11;
	}
	[NodeInspectSymbol]() {
		return this.toJSON();
	}
	toString() {
		return format(this, { ignoreToString: true });
	}
};
/**
* HTTP body variant representing the absence of request content.
*
* @stability unstable
* @category models
* @since 4.0.0
*/
var Empty = class extends Proto$4 {
	_tag = "Empty";
	toJSON() {
		return {
			_id: "effect/HttpBody",
			_tag: "Empty"
		};
	}
};
/**
* Provides the singleton empty HTTP body.
*
* **When to use**
*
* Use when you need an HTTP body value that represents no body content.
*
* @stability unstable
* @category constants
* @since 4.0.0
*/
const empty$1 = /*#__PURE__*/ new Empty();
/**
* HTTP body variant backed by a `Uint8Array`.
*
* **Details**
*
* It stores the bytes, content type, and byte length.
*
* @stability unstable
* @category models
* @since 4.0.0
*/
var Uint8Array$1 = class extends Proto$4 {
	_tag = "Uint8Array";
	contentType;
	contentLength;
	/** Original text retained for adapters that can skip encoding. */
	text;
	_body;
	constructor(body, contentType, contentLength, text) {
		super();
		this._body = body;
		this.text = text;
		this.contentType = contentType;
		this.contentLength = contentLength;
	}
	get body() {
		return this._body ??= encodeText(this.text);
	}
	toJSON() {
		return {
			_id: "effect/HttpBody",
			_tag: "Uint8Array",
			body: this.contentType.startsWith("text/") || this.contentType.endsWith("json") ? new TextDecoder().decode(this.body) : `Uint8Array(${this.body.length})`,
			contentType: this.contentType,
			contentLength: this.contentLength
		};
	}
};
const encoder$1 = /*#__PURE__*/ new TextEncoder();
const buffer = globalThis.Buffer;
const encodeText = buffer !== void 0 ? (body) => buffer.from(body, "utf8") : (body) => encoder$1.encode(body);
/**
* Creates a UTF-8 encoded text HTTP body.
*
* **Details**
*
* The content type defaults to `text/plain`. Text bodies are encoded lazily.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const text = (body, contentType) => {
	if (typeof body !== "string") body = body === void 0 ? "" : String(body);
	if (buffer !== void 0) return new Uint8Array$1(void 0, contentType ?? "text/plain", buffer.byteLength(body, "utf8"), body);
	const bytes = encoder$1.encode(body);
	return new Uint8Array$1(bytes, contentType ?? "text/plain", bytes.length, body);
};
/**
* Creates a JSON HTTP body using `JSON.stringify`, throwing if serialization fails.
*
* **Details**
*
* The content type defaults to `application/json`.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const jsonUnsafe = (body, contentType) => text(JSON.stringify(body), contentType ?? "application/json");
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/internal/clientPath.js
/** @internal */
const CurrentClientPath = /*#__PURE__*/ Reference("effect/http/internal/clientPath/CurrentClientPath", { defaultValue: () => void 0 });
/** @internal */
const currentClientPath = () => get$1(globalThis["~effect/Fiber/currentFiber"]?.context ?? empty$2(), CurrentClientPath);
/**
* Replaces the path of a URL with its redacted form. A pathname that does not
* match the expected sent pathname is replaced by `/REDACTED`.
*
* @internal
*/
const redactClientPath = (url, path) => {
	if (path.redacted === void 0) return url;
	const head = stripSearchAndHash(url);
	const origin = /^[a-z][a-z\d+.-]*:\/\/[^/]*/i.exec(head)?.[0] ?? "";
	const pathname = head.slice(origin.length);
	if (pathname === path.redacted) return url;
	const tail = url.slice(head.length);
	return origin + (pathname === path.sent ? path.redacted : "/REDACTED") + tail;
};
/**
* The declared path of a request, while its URL still ends with the path the
* client built. Base URL prefixes keep it, path rewrites drop it.
*
* @internal
*/
const urlTemplate = (url, path) => path?.template !== void 0 && stripSearchAndHash(url).endsWith(path.path) ? path.template : void 0;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpClientError.js
/**
* Typed failure model for Effect HTTP client operations.
*
* HTTP clients wrap request construction, transport, status-code validation, and
* response decoding failures in `HttpClientError`. The wrapper keeps the failed
* request and the specific failure reason together, so callers can handle client
* failures uniformly while still matching on the reason `_tag` for retry
* policy, logging, metrics, and user-facing messages.
*
* @stability unstable
* @since 4.0.0
*/
const TypeId$10 = "~effect/http/HttpClientError";
/**
* Returns `true` when a value is an `HttpClientError`.
*
* @stability unstable
* @category guards
* @since 4.0.0
*/
const isHttpClientError = (u) => hasProperty(u, TypeId$10);
/**
* Error wrapper for HTTP client failures, exposing the failed request and the optional response through its `reason`.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var HttpClientError = class extends (/*#__PURE__*/ TaggedError("HttpClientError")) {
	constructor(props) {
		if ("cause" in props.reason) super({
			...props,
			cause: props.reason.cause
		});
		else super(props);
	}
	/**
	* Marks this value as an HTTP client error for runtime guards.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	[TypeId$10] = TypeId$10;
	/**
	* HTTP request associated with the client failure.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get request() {
		return this.reason.request;
	}
	/**
	* HTTP response associated with the client failure, when one was received.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get response() {
		return "response" in this.reason ? this.reason.response : void 0;
	}
	get message() {
		return this.reason.message;
	}
	toJSON() {
		const json = super.toJSON();
		if (this.reason._tag === "InvalidUrlError") delete json.cause;
		return json;
	}
};
const formatReason = (tag) => tag.endsWith("Error") ? tag.slice(0, -5) : tag;
const formatMessage = (reason, description, info) => description ? `${reason}: ${description} (${info})` : `${reason} error (${info})`;
const responseRedactedNames = /*#__PURE__*/ new WeakMap();
const responseRedactedPaths = /*#__PURE__*/ new WeakMap();
const redactedUrls = /*#__PURE__*/ new WeakMap();
const addRedactedNames = (reason, names, paths) => {
	let url = redactedUrls.get(reason);
	if (url === void 0) return;
	if (names !== void 0) url = redactUrl(url, names);
	for (const path of paths ?? []) url = redactClientPath(url, path);
	redactedUrls.set(reason, url);
};
/** @internal */
const addResponseRedactedNames = (response, names, path) => {
	const existing = responseRedactedNames.get(response);
	responseRedactedNames.set(response, existing === void 0 ? names : [...existing, ...names]);
	if (path?.redacted !== void 0) responseRedactedPaths.set(response, [...responseRedactedPaths.get(response) ?? [], path]);
};
/**
* Adds the names of the executing fiber to the errors a runner failed with,
* once the failure is back on that fiber.
*
* @internal
*/
const addFailureRedactedNames = (cause, names, path) => {
	for (const reason of cause.reasons) if (isFailReason(reason) && isHttpClientError(reason.error)) addRedactedNames(reason.error.reason, names, path && [path]);
};
const ReasonError = (tag) => {
	class Base extends TaggedError(tag) {
		constructor(props) {
			super(props);
			const url = redactUrl(props.request.url);
			const path = currentClientPath();
			redactedUrls.set(this, path === void 0 ? url : redactClientPath(url, path));
			if (props.response !== void 0) addRedactedNames(this, responseRedactedNames.get(props.response), responseRedactedPaths.get(props.response));
		}
	}
	return Base;
};
const redactedUrl = (reason) => redactUrl(redactedUrls.get(reason) ?? reason.request.url);
const formatMethodAndUrl = (reason) => `${reason.request.method} ${redactedUrl(reason)}`;
const reasonToJSON = (reason, json) => ({
	...json,
	request: {
		_id: "HttpClientRequest",
		method: reason.request.method,
		url: redactedUrl(reason)
	},
	..."response" in reason ? { response: {
		_id: "HttpClientResponse",
		status: reason.response.status
	} } : void 0
});
/**
* Error describing transport-level failures that occur while sending an HTTP request.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var TransportError$1 = class extends (/*#__PURE__*/ ReasonError("TransportError")) {
	/**
	* Formats the request method and URL for transport error messages.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	/**
	* Builds the transport error message from the optional description and request details.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
/**
* Error describing failures while encoding an HTTP request body.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var EncodeError$1 = class extends (/*#__PURE__*/ ReasonError("EncodeError")) {
	/**
	* Formats the request method and URL for request encoding error messages.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	/**
	* Builds the request encoding error message from the optional description and request details.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
/**
* Error describing failures while constructing a URL from an HTTP client request.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var InvalidUrlError = class extends (/*#__PURE__*/ ReasonError("InvalidUrlError")) {
	/**
	* Formats the request method and URL for invalid URL error messages.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	/**
	* Builds the invalid URL error message from the optional description and request details.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		return formatMessage(formatReason(this._tag), this.description, this.methodAndUrl);
	}
	toJSON() {
		const { cause: _, ...rest } = reasonToJSON(this, super.toJSON());
		return rest;
	}
};
/**
* Response error for HTTP responses rejected because of their status code.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var StatusCodeError = class extends (/*#__PURE__*/ ReasonError("StatusCodeError")) {
	/**
	* Formats the request method and URL for status code error messages.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	/**
	* Builds the status code error message from the response status, optional description, and request details.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		const info = `${this.response.status} ${this.methodAndUrl}`;
		return formatMessage(formatReason(this._tag), this.description, info);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
/**
* Response error for failures while decoding an HTTP response, including a
* response with an undeclared status.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var DecodeError$1 = class extends (/*#__PURE__*/ ReasonError("DecodeError")) {
	/**
	* Formats the request method and URL for response decoding error messages.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	/**
	* Builds the response decoding error message from the response status, optional description, and request details.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		const info = `${this.response.status} ${this.methodAndUrl}`;
		return formatMessage(formatReason(this._tag), this.description, info);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
/**
* Response error for operations that expected a response body but received an empty body.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var EmptyBodyError = class extends (/*#__PURE__*/ ReasonError("EmptyBodyError")) {
	/**
	* Formats the request method and URL for empty response body error messages.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get methodAndUrl() {
		return formatMethodAndUrl(this);
	}
	/**
	* Builds the empty body error message from the response status, optional description, and request details.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		const info = `${this.response.status} ${this.methodAndUrl}`;
		return formatMessage(formatReason(this._tag), this.description, info);
	}
	toJSON() {
		return reasonToJSON(this, super.toJSON());
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpMethod.js
/**
* Provides tuples mapping each supported HTTP method to its short
* request-constructor name.
*
* **When to use**
*
* Use when you need the mapping from supported HTTP method literals to their
* short request-constructor names.
*
* @stability unstable
* @category constants
* @since 4.0.0
*/
const allShort = [
	["GET", "get"],
	["POST", "post"],
	["PUT", "put"],
	["DELETE", "del"],
	["PATCH", "patch"],
	["HEAD", "head"],
	["OPTIONS", "options"],
	["TRACE", "trace"],
	["QUERY", "query"]
];
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/internal/httpBody.js
/**
* @internal
*/
const updateHeaders = (headers, body) => {
	if (body._tag === "Empty" || body._tag === "FormData") return remove(remove(headers, "content-type"), "content-length");
	headers = body.contentType === void 0 ? remove(headers, "content-type") : set(headers, "content-type", body.contentType);
	return updateContentLength(headers, body);
};
/**
* @internal
*/
const updateContentLength = (headers, body) => {
	const contentLength = body._tag === "Empty" || body._tag === "FormData" ? void 0 : body.contentLength;
	return contentLength === void 0 ? remove(headers, "content-length") : set(headers, "content-length", contentLength.toString());
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/Url.js
/**
* Error returned when constructing a `URL` fails.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var UrlError = class extends (/*#__PURE__*/ TaggedError("UrlError")) {};
/**
* Creates a `URL` safely by appending `UrlParams` and an optional hash to a URL string.
*
* **Details**
*
* Returns a `Result` that fails with `UrlError` if the URL cannot be constructed.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$6 = (url, params, hash) => try_({
	try: () => {
		const urlInstance = new URL(url, baseUrl());
		for (let i = 0; i < params.params.length; i++) {
			const [key, value] = params.params[i];
			if (value !== void 0) urlInstance.searchParams.append(key, unwrap(value));
		}
		if (hash !== void 0) urlInstance.hash = hash;
		return urlInstance;
	},
	catch: (cause) => new UrlError({ cause })
});
const baseUrl = () => {
	if ("location" in globalThis && globalThis.location !== void 0 && globalThis.location.origin !== void 0 && globalThis.location.pathname !== void 0) {
		const base = location.origin + location.pathname;
		try {
			return new URL(base).href;
		} catch {
			return;
		}
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpClientRequest.js
const TypeId$9 = "~effect/http/HttpClientRequest";
const Proto$3 = {
	[TypeId$9]: TypeId$9,
	...BaseProto,
	toJSON() {
		return {
			_id: "HttpClientRequest",
			method: this.method,
			url: redactUrl(this.url),
			urlParams: this.urlParams,
			hash: this.hash,
			headers: redact(this.headers),
			body: this.body.toJSON()
		};
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Constructs an `HttpClientRequest` from fully normalized request components.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
function makeWith$2(method, url, urlParams, hash, headers, body) {
	const self = Object.create(Proto$3);
	self.method = method;
	self.url = url;
	self.urlParams = urlParams;
	self.hash = hash;
	self.headers = headers;
	self.body = body;
	return self;
}
/**
* An empty `GET` request with no URL, query parameters, hash, headers, or body.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const empty = /*#__PURE__*/ makeWith$2("GET", "", empty$3, /*#__PURE__*/ none(), empty$4, empty$1);
/**
* Creates a request constructor for the specified HTTP method.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$5 = (method) => (url, options) => modify(empty, {
	method,
	url,
	...options ?? void 0
});
/**
* Creates a `GET` request for the specified URL.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const get = /*#__PURE__*/ make$5("GET");
/**
* Creates a `POST` request for the specified URL.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const post = /*#__PURE__*/ make$5("POST");
/**
* Applies request options to an `HttpClientRequest`, returning a new request.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const modify = /*#__PURE__*/ dual(2, (self, options) => {
	let result = self;
	if (options.method) result = setMethod(result, options.method);
	if (options.url) result = setUrl(result, options.url);
	if (options.headers) result = setHeaders(result, options.headers);
	if (options.urlParams) result = setUrlParams(result, options.urlParams);
	if (options.hash) result = setHash(result, options.hash);
	if (options.body) result = setBody(result, options.body);
	if (options.accept) result = accept(result, options.accept);
	if (options.acceptJson) result = acceptJson(result);
	return result;
});
/**
* Sets the HTTP method on a request, returning a new request.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setMethod = /*#__PURE__*/ dual(2, (self, method) => makeWith$2(method, self.url, self.urlParams, self.hash, self.headers, self.body));
/**
* Sets a single request header, replacing any existing value for that header.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setHeader = /*#__PURE__*/ dual(3, (self, key, value) => makeWith$2(self.method, self.url, self.urlParams, self.hash, set(self.headers, key, value), self.body));
/**
* Sets multiple request headers from an input collection, replacing existing values with matching names.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setHeaders = /*#__PURE__*/ dual(2, (self, input) => makeWith$2(self.method, self.url, self.urlParams, self.hash, setAll(self.headers, input), self.body));
/**
* Sets the `Authorization` header using a bearer token.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const bearerToken = /*#__PURE__*/ dual(2, (self, token) => setHeader(self, "Authorization", `Bearer ${stringOrRedacted(token)}`));
/**
* Sets the `Accept` header to the specified media type.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const accept = /*#__PURE__*/ dual(2, (self, mediaType) => setHeader(self, "Accept", mediaType));
/**
* Sets the `Accept` header to `application/json`.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const acceptJson = /*#__PURE__*/ accept("application/json");
/**
* Sets the request URL. When given a `URL`, its search parameters and hash are extracted into the request's structured fields.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setUrl = /*#__PURE__*/ dual(2, (self, url) => {
	if (typeof url === "string") return makeWith$2(self.method, url, self.urlParams, self.hash, self.headers, self.body);
	const clone = new URL(url.toString());
	const urlParams = fromInput(clone.searchParams);
	const hash = fromNullishOr(clone.hash === "" ? void 0 : clone.hash.slice(1));
	clone.search = "";
	clone.hash = "";
	return makeWith$2(self.method, clone.toString(), urlParams, hash, self.headers, self.body);
});
/**
* Prepends a URL segment to the request URL, inserting or trimming one slash as needed.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const prependUrl = /*#__PURE__*/ dual(2, (self, path) => {
	if (path === "") return self;
	return makeWith$2(self.method, joinSegments(path, self.url), self.urlParams, self.hash, self.headers, self.body);
});
const joinSegments = (first, second) => {
	const endsWithSlash = first.endsWith("/");
	const startsWithSlash = second.startsWith("/");
	return endsWithSlash && startsWithSlash ? first + second.slice(1) : !endsWithSlash && !startsWithSlash ? first + "/" + second : first + second;
};
/**
* Sets query parameters from an input collection, replacing existing values for matching names.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setUrlParams = /*#__PURE__*/ dual(2, (self, input) => makeWith$2(self.method, self.url, setAll$1(self.urlParams, input), self.hash, self.headers, self.body));
/**
* Appends query parameters from an input collection without removing existing values for matching names.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const appendUrlParams = /*#__PURE__*/ dual(2, (self, input) => makeWith$2(self.method, self.url, appendAll(self.urlParams, input), self.hash, self.headers, self.body));
/**
* Sets the URL fragment on a request without the leading `#`.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setHash = /*#__PURE__*/ dual(2, (self, hash) => makeWith$2(self.method, self.url, self.urlParams, some(hash), self.headers, self.body));
/**
* Sets the request body and updates `Content-Type` and `Content-Length` headers from the body metadata when available.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const setBody = /*#__PURE__*/ dual(2, (self, body) => {
	return makeWith$2(self.method, self.url, self.urlParams, self.hash, updateHeaders(self.headers, body), body);
});
/**
* Sets a JSON request body using unsafe JSON encoding.
*
* **When to use**
*
* Use when the request body is known to be JSON-serializable and a synchronous
* `HttpClientRequest` result is needed.
*
* **Gotchas**
*
* JSON encoding may throw instead of failing in the Effect error channel.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
const bodyJsonUnsafe = /*#__PURE__*/ dual(2, (self, body) => setBody(self, jsonUnsafe(body)));
/**
* Builds a `URL` from the request URL, query parameters, and hash, returning `Option.none()` if the URL is invalid.
*
* @stability unstable
* @category combinators
* @since 4.0.0
*/
function toUrl(self) {
	const r = make$6(self.url, self.urlParams, getOrUndefined(self.hash));
	if (isSuccess(r)) return some(r.success);
	return none();
}
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpIncomingMessage.js
/**
* Type identifier for `HttpIncomingMessage` values.
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const TypeId$8 = "~effect/http/HttpIncomingMessage";
/**
* Creates a decoder that reads an incoming message's JSON body and decodes it with the supplied schema.
*
* @stability unstable
* @category schemas
* @since 4.0.0
*/
const schemaBodyJson = (schema, options) => {
	const decode = decodeEffect(toCodecJson(schema));
	const decodeJson = options?.reviver === void 0 ? void 0 : decodeEffect(fromJsonString(toCodecJson(schema), options));
	return (self) => decodeJson === void 0 ? flatMap(self.json, (u) => decode(u, options)) : flatMap(self.text, (body) => body === "" ? flatMap(self.json, (u) => decode(u, options)) : decodeJson(body, options));
};
/**
* Builds an inspectable object for an incoming message and redacts headers.
* The body is left unread.
*
* @stability unstable
* @category converting
* @since 4.0.0
*/
const inspect = (self, that) => {
	return {
		...that,
		headers: redact(self.headers),
		remoteAddress: self.remoteAddress
	};
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/internal/webResponse.js
/**
* Returns the original Web `Response` of a fetch-backed client response.
* Wrappers forward it to the response they wrap.
*
* @internal
*/
const WebSourceSymbol = "~effect/http/HttpClientResponse/WebSource";
/**
* @internal
*/
const getWebSource = (self) => self[WebSourceSymbol]?.();
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpClientResponse.js
/**
* Represents responses returned by the Effect HTTP client.
*
* An `HttpClientResponse` keeps the original request together with the response
* status, headers, cookies, and body accessors from the shared incoming-message
* model. This module includes constructors, schema-based decoders, helpers for
* streaming response bodies, and utilities for matching or filtering by HTTP
* status.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Type identifier for `HttpClientResponse` values.
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const TypeId$7 = "~effect/http/HttpClientResponse";
/**
* Wraps a Web `Response` and its original `HttpClientRequest` as an `HttpClientResponse`.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromWeb = (request, source) => new WebHttpClientResponse(request, source);
/**
* Pattern matches on a response status, checking exact status handlers before status-class handlers and `orElse`.
*
* @stability unstable
* @category pattern matching
* @since 4.0.0
*/
const matchStatus = /*#__PURE__*/ dual(2, (self, cases) => {
	const status = self.status;
	if (cases[status]) return cases[status](self);
	else if (status >= 200 && status < 300 && cases["2xx"]) return cases["2xx"](self);
	else if (status >= 300 && status < 400 && cases["3xx"]) return cases["3xx"](self);
	else if (status >= 400 && status < 500 && cases["4xx"]) return cases["4xx"](self);
	else if (status >= 500 && status < 600 && cases["5xx"]) return cases["5xx"](self);
	return cases.orElse(self);
});
/**
* Succeeds with the response only when its status is in the 2xx range, otherwise fails with `HttpClientError`.
*
* @stability unstable
* @category filtering
* @since 4.0.0
*/
const filterStatusOk = (self) => self.status >= 200 && self.status < 300 ? succeed(self) : fail(new HttpClientError({ reason: new StatusCodeError({
	response: self,
	request: self.request,
	description: "non 2xx status code"
}) }));
var WebHttpClientResponse = class extends Class {
	[TypeId$8];
	[TypeId$7];
	request;
	source;
	constructor(request, source) {
		super();
		this.request = request;
		this.source = source;
		this[TypeId$8] = TypeId$8;
		this[TypeId$7] = TypeId$7;
	}
	toJSON() {
		return inspect(this, {
			_id: "HttpClientResponse",
			request: this.request.toJSON(),
			status: this.status
		});
	}
	get status() {
		return this.source.status;
	}
	get url() {
		if (this.source.url) return this.source.url.split("#")[0];
		const url = toUrl(this.request);
		if (isNone(url)) return "";
		url.value.hash = "";
		return url.value.href;
	}
	cachedHeaders;
	get headers() {
		return this.cachedHeaders ??= fromInput$1(this.source.headers);
	}
	cachedCookies;
	get cookies() {
		if (this.cachedCookies) return this.cachedCookies;
		return this.cachedCookies = fromSetCookie(this.source.headers.getSetCookie?.() ?? []);
	}
	get remoteAddress() {
		return none();
	}
	[WebSourceSymbol]() {
		return this.source;
	}
	get stream() {
		return this.source.body ? fromReadableStream({
			evaluate: () => this.source.body,
			onError: (cause) => new HttpClientError({ reason: new DecodeError$1({
				request: this.request,
				response: this,
				cause
			}) })
		}) : fail$1(new HttpClientError({ reason: new EmptyBodyError({
			request: this.request,
			response: this,
			description: "can not create stream from empty body"
		}) }));
	}
	get json() {
		return flatMap(this.text, (text) => try_$1({
			try: () => text === "" ? null : JSON.parse(text),
			catch: (cause) => new HttpClientError({ reason: new DecodeError$1({
				request: this.request,
				response: this,
				cause
			}) })
		}));
	}
	textBody;
	get text() {
		return this.textBody ??= map(this.arrayBuffer, (_) => new TextDecoder().decode(_));
	}
	get urlParamsBody() {
		return flatMap(this.arrayBuffer, (bytes) => try_$1({
			try: () => fromInput(fromBody(bytes)),
			catch: (cause) => new HttpClientError({ reason: new DecodeError$1({
				request: this.request,
				response: this,
				cause
			}) })
		}));
	}
	formDataBody;
	get formData() {
		return this.formDataBody ??= tryPromise({
			try: () => this.source.formData(),
			catch: (cause) => new HttpClientError({ reason: new DecodeError$1({
				request: this.request,
				response: this,
				cause
			}) })
		}).pipe(cached, runSync);
	}
	arrayBufferBody;
	get arrayBuffer() {
		if (this.arrayBufferBody) return this.arrayBufferBody;
		this.arrayBufferBody = tryPromise({
			try: () => this.source.arrayBuffer(),
			catch: (cause) => new HttpClientError({ reason: new DecodeError$1({
				request: this.request,
				response: this,
				cause
			}) })
		}).pipe(cached, runSync);
		return this.arrayBufferBody;
	}
	get upgrade() {
		return fail(new HttpClientError({ reason: new StatusCodeError({
			request: this.request,
			response: this,
			description: "fetch cannot hand over the connection of an HTTP upgrade"
		}) }));
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpTraceContext.js
/**
* Encodes a span into HTTP trace propagation headers.
*
* **Details**
*
* The generated headers include both compact B3 (`b3`) and W3C `traceparent`
* formats.
*
* @stability unstable
* @category encoding
* @since 4.0.0
*/
const toHeaders = (span) => fromRecordUnsafe({
	b3: `${span.traceId}-${span.spanId}-${span.sampled ? "1" : "0"}${match(span.parent, {
		onNone: () => "",
		onSome: (parent) => `-${parent.spanId}`
	})}`,
	traceparent: `00-${span.traceId.padStart(32, "0")}-${span.spanId}-${span.sampled ? "01" : "00"}`
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/internal/tracing.js
const defaultPorts = {
	"http:": 80,
	"https:": 443,
	"ws:": 80,
	"wss:": 443
};
/**
* Records `url.*` and `server.*` attributes with URL redaction.
*
* @internal
*/
const addUrlAttributes = (span, url, redactedNames, path) => {
	const redactPath = (url) => path === void 0 ? url : redactClientPath(url, path);
	const query = redactUrl(url.search, redactedNames).slice(1);
	span.attribute("url.full", redactPath(redactUrl(url.href, redactedNames)));
	span.attribute("url.path", redactPath(url.pathname));
	if (query !== "") span.attribute("url.query", query);
	span.attribute("url.scheme", url.protocol.slice(0, -1));
	if (url.hostname !== "") {
		span.attribute("server.address", url.hostname.startsWith("[") ? url.hostname.slice(1, -1) : url.hostname);
		const port = url.port === "" ? defaultPorts[url.protocol] : Number(url.port);
		if (port !== void 0) span.attribute("server.port", port);
	}
};
/**
* Adds the names of `Redacted` parameters to the redacted names.
*
* @internal
*/
const redactedNames = (urlParams, redactedNames) => {
	const keys = urlParams.params.filter(([, value]) => typeof value !== "string").map(([key]) => key);
	return keys.length === 0 ? redactedNames : [...redactedNames, ...new URLSearchParams(keys.map((key) => [key, ""])).keys()];
};
/** @internal */
const addHeaderAttributes = (span, phase, headers, filter, redactedNames) => {
	for (const name in headers) {
		if (!filter(name, phase)) continue;
		span.attribute(`http.${phase}.header.${name}`, isRedactedName(name, redactedNames) ? "<redacted>" : headers[name]);
	}
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/HttpClient.js
const TypeId$6 = "~effect/http/HttpClient";
/**
* Service tag for the default outgoing HTTP client service.
*
* **When to use**
*
* Use to provide the default outgoing HTTP client service used by request
* accessors such as `execute`, `get`, and `post`.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const HttpClient = /*#__PURE__*/ Service$1("effect/HttpClient");
/**
* Transforms a client by applying an effectful transformation to each response effect.
*
* @stability unstable
* @category mapping
* @since 4.0.0
*/
const transformResponse = /*#__PURE__*/ dual(2, (self, f) => makeWith$1((request) => f(self.postprocess(request)), self.preprocess));
/**
* Constructs an `HttpClient.With` from a preprocessing function and a postprocessing function.
*
* **Details**
*
* `execute` applies preprocessing to the request and then passes the resulting request effect to postprocessing.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const makeWith$1 = (postprocess, preprocess) => {
	const self = Object.create(Proto$2);
	self.preprocess = preprocess;
	self.postprocess = postprocess;
	self.execute = function(request) {
		return postprocess(preprocess(request));
	};
	return self;
};
const Proto$2 = {
	[TypeId$6]: TypeId$6,
	pipe() {
		return pipeArguments(this, arguments);
	},
	...BaseProto,
	toJSON() {
		return { _id: "effect/HttpClient" };
	},
	.../*#__PURE__*/ Object.fromEntries(/*#__PURE__*/ allShort.map(([fullMethod, method]) => [method, function(url, options) {
		return this.execute(make$5(fullMethod)(url, options));
	}]))
};
/**
* Constructs an `HttpClient` from a low-level request runner.
*
* **Details**
*
* The runner receives the request, resolved URL, abort signal, and current fiber. The client wrapper handles URL construction failures, tracing and propagation, header redaction, aborting the signal when the request is interrupted before a response arrives, and attaching each request to the scope of an enclosing `withScope`.
*
* `HttpClientError` reasons redact their URL with the `UrlParams.CurrentRedactedNames` of the fiber that executed the request, even when a callback outside that fiber creates them. The client adds those names to the errors the runner fails with and to errors built later from the response. Rendering an error then adds the names of the rendering fiber. A runner that returns one response object to several executions gives its errors the names of all of them.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$4 = (f) => makeWith$1((effect) => flatMap(effect, (request) => withFiber((fiber) => {
	const scope = fiber.getRef(RequestScope);
	const controller = new AbortController();
	const urlParamsRedactedNames = fiber.getRef(CurrentRedactedNames);
	const redactedPath = fiber.getRef(CurrentClientPath);
	const urlResult = make$6(request.url, request.urlParams, getOrUndefined(request.hash));
	if (isFailure(urlResult)) {
		const cause = fail$2(new HttpClientError({ reason: new InvalidUrlError({
			request,
			cause: urlResult.failure
		}) }));
		addFailureRedactedNames(cause, urlParamsRedactedNames, redactedPath);
		return failCause(cause);
	}
	const url = urlResult.success;
	const send = (request) => scope === void 0 ? f(request, url, controller.signal, fiber) : flatMap(addFinalizer(scope, sync(() => controller.abort())), () => f(request, url, controller.signal, fiber));
	const exchange = (request, onResponse) => uninterruptibleMask((restore) => matchCauseEffect(restore(send(request)), {
		onSuccess: (response) => {
			response = trackResponse(response, controller, scope !== void 0, urlParamsRedactedNames, redactedPath);
			onResponse?.(response);
			return succeed(response);
		},
		onFailure: (cause) => {
			if (hasInterrupts(cause)) controller.abort();
			addFailureRedactedNames(cause, urlParamsRedactedNames, redactedPath);
			return failCause(cause);
		}
	}));
	if (!fiber.getRef(TracerEnabled) || fiber.getRef(DisablePropagation) || fiber.getRef(TracerDisabledWhen)(request)) return exchange(request);
	const template = urlTemplate(request.url, redactedPath);
	return useSpan(fiber.getRef(SpanNameGenerator)(request, { template }), { kind: "client" }, (span) => {
		span.attribute("http.request.method", request.method);
		if (template !== void 0) span.attribute("url.template", template);
		const redactedHeaderNames = fiber.getRef(CurrentRedactedNames$1);
		addUrlAttributes(span, url, redactedNames(request.urlParams, urlParamsRedactedNames), redactedPath);
		const headerFilter = fiber.getRef(TracerHeaderFilter);
		addHeaderAttributes(span, "request", request.headers, headerFilter, redactedHeaderNames);
		request = fiber.getRef(TracerPropagationEnabled) ? setHeaders(request, toHeaders(span)) : request;
		return withParentSpan(exchange(request, (response) => {
			span.attribute("http.response.status_code", response.status);
			addHeaderAttributes(span, "response", response.headers, headerFilter, redactedHeaderNames);
			if (response.status >= 400 && response.status < 600) {
				span.attribute("error.type", String(response.status));
				endSpanWithStatusError(fiber, span, request, response);
			}
		}), span, { captureStackTrace: false });
	});
})), succeed);
const endSpanWithStatusError = (fiber, span, request, response) => {
	const stackTraceLimit = getStackTraceLimit();
	setStackTraceLimit(0);
	let exit;
	try {
		exit = fail$3(new HttpClientError({ reason: new StatusCodeError({
			request,
			response
		}) }));
	} finally {
		setStackTraceLimit(stackTraceLimit);
	}
	span.end(fiber.getRef(TracerTimingEnabled) ? fiber.getRef(Clock).currentTimeNanosUnsafe() : BigInt(0), exit);
};
/**
* Appends a transformation of the request object before sending it.
*
* @stability unstable
* @category mapping
* @since 4.0.0
*/
const mapRequest$1 = /*#__PURE__*/ dual(2, (self, f) => makeWith$1(self.postprocess, (request) => map(self.preprocess(request), f)));
/**
* Retries common transient errors, such as rate limiting, timeouts or network issues.
*
* **When to use**
*
* Use to focus on retrying errors, transient responses, or both.
*
* **Details**
*
* Specifying a `while` predicate allows you to consider other errors as
* transient, and is ignored in "response-only" mode.
*
* A `Retry-After` header on a transient response, or on the response of a
* status code error, sets the minimum delay before the next attempt. `times`
* does not bound that wait; add `Schedule.while(retryAfterAtMost(max))` to the
* `schedule` to stop when the server requests a delay greater than `max`.
*
* @see {@link retryAfterAtMost} for rejecting long server-requested delays
* @stability unstable
* @category error handling
* @since 4.0.0
*/
const retryTransient = /*#__PURE__*/ dual(2, (self, options) => {
	const isOnlySchedule = isSchedule(options);
	const retryOn = isOnlySchedule ? "errors-and-responses" : options.retryOn ?? "errors-and-responses";
	const schedule = withRetryAfter(isOnlySchedule ? options : options.schedule ?? forever);
	const times = isOnlySchedule ? void 0 : options.times;
	return transformResponse(self, flow(retryOn === "errors-only" ? identity : repeat({
		schedule,
		times,
		while: isTransientResponse
	}), retryOn === "response-only" ? identity : retry({
		while: isOnlySchedule || options.while === void 0 ? isTransientError : or(isTransientError, options.while),
		schedule,
		times
	})));
});
const retryAfterDelay = (nowMillis, value) => {
	if (value === void 0) return;
	const retryAfter = parseRetryAfter$2(value);
	return isSuccess(retryAfter) ? retryAfterDelay$1(retryAfter.success, nowMillis) : void 0;
};
const parseRetryAfter$1 = (nowMillis, value) => {
	const delay = retryAfterDelay(nowMillis, value);
	return delay === void 0 ? void 0 : max(delay, millis(1));
};
/**
* Context reference for a predicate that disables client-side tracing for matching outgoing requests.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const TracerDisabledWhen = /*#__PURE__*/ Reference("effect/http/HttpClient/TracerDisabledWhen", { defaultValue: () => constFalse });
/**
* Context reference for filtering request and response headers added to client spans.
*
* **Details**
*
* Header capture is opt-in: the default filter records no headers. Captured
* headers listed in `Headers.CurrentRedactedNames` are recorded as `<redacted>`.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const TracerHeaderFilter = /*#__PURE__*/ Reference("effect/http/HttpClient/TracerHeaderFilter", { defaultValue: () => constFalse });
/**
* Context reference that controls whether outgoing client spans are propagated to request headers.
*
* **Details**
*
* When this is `true`, the client writes the compact B3 `b3` header and the
* W3C `traceparent` header. The default is on. The client span is still
* created when this is `false`.
*
* **Gotchas**
*
* A browser preflight fails when the target does not list `b3` and
* `traceparent` in `Access-Control-Allow-Headers`. Set this to `false` for
* those requests.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const TracerPropagationEnabled = /*#__PURE__*/ Reference("effect/http/HttpClient/TracerPropagationEnabled", { defaultValue: constTrue });
/**
* Context reference for generating the span name used for outgoing client request spans.
*
* **Details**
*
* The second argument carries the request's `template`, the declared path of
* an `HttpApiClient` endpoint request such as `/users/:id`, or `undefined`
* for other requests. The default returns `GET /users/:id` when there is a
* template and the method otherwise. Provide `(request) => request.method` to
* use method-only names.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const SpanNameGenerator = /*#__PURE__*/ Reference("effect/http/HttpClient/SpanNameGenerator", { defaultValue: () => (request, { template }) => template === void 0 ? request.method : `${request.method} ${template}` });
/**
* Creates an `HttpClient` layer and merges the layer construction context into client response effects.
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layerMergedContext = (effect$1) => effect(HttpClient)(contextWith((context) => map(effect$1, (client) => transformResponse(client, updateContext((input) => merge$1(context, input))))));
const responseRegistry = /*#__PURE__*/ (() => {
	if ("FinalizationRegistry" in globalThis && globalThis.FinalizationRegistry) {
		const registry = /*#__PURE__*/ new FinalizationRegistry((controller) => {
			try {
				controller.abort();
			} catch {}
		});
		return {
			register(response, controller) {
				registry.register(response, controller, response);
			},
			unregister(response) {
				registry.unregister(response);
			}
		};
	}
	const timers = /*#__PURE__*/ new WeakMap();
	return {
		register(response, controller) {
			timers.set(response, setTimeout(() => controller.abort(), 5e3));
		},
		unregister(response) {
			const timer = timers.get(response);
			if (timer === void 0) return;
			clearTimeout(timer);
			timers.delete(response);
		}
	};
})();
const RequestScope = /*#__PURE__*/ Reference("effect/http/HttpClient/RequestScope", { defaultValue: () => void 0 });
const responseControllers = /*#__PURE__*/ new WeakMap();
const trackResponse = (response, controller, scoped, urlParamsRedactedNames, redactedPath) => {
	addResponseRedactedNames(response, urlParamsRedactedNames, redactedPath);
	if (!scoped) {
		responseRegistry.register(response, controller);
		response = new InterruptibleResponse(response, controller);
		addResponseRedactedNames(response, urlParamsRedactedNames, redactedPath);
	}
	responseControllers.set(response, controller);
	return response;
};
var InterruptibleResponse = class {
	original;
	controller;
	constructor(original, controller) {
		this.original = original;
		this.controller = controller;
	}
	[TypeId$7] = TypeId$7;
	[TypeId$8] = TypeId$8;
	applyInterrupt(effect) {
		return suspend(() => {
			responseRegistry.unregister(this.original);
			return onInterrupt(effect, () => sync(() => {
				this.controller.abort();
			}));
		});
	}
	get request() {
		return this.original.request;
	}
	get url() {
		return this.original.url;
	}
	get status() {
		return this.original.status;
	}
	get headers() {
		return this.original.headers;
	}
	get cookies() {
		return this.original.cookies;
	}
	get remoteAddress() {
		return this.original.remoteAddress;
	}
	get formData() {
		return this.applyInterrupt(this.original.formData);
	}
	get text() {
		return this.applyInterrupt(this.original.text);
	}
	get json() {
		return this.applyInterrupt(this.original.json);
	}
	get urlParamsBody() {
		return this.applyInterrupt(this.original.urlParamsBody);
	}
	get arrayBuffer() {
		return this.applyInterrupt(this.original.arrayBuffer);
	}
	get upgrade() {
		return this.applyInterrupt(this.original.upgrade);
	}
	[WebSourceSymbol]() {
		const source = getWebSource(this.original);
		if (source !== void 0) responseRegistry.unregister(this.original);
		return source;
	}
	get stream() {
		return suspend$1(() => {
			responseRegistry.unregister(this.original);
			return ensuring(this.original.stream, sync(() => {
				this.controller.abort();
			}));
		});
	}
	toJSON() {
		return this.original.toJSON();
	}
	[NodeInspectSymbol]() {
		return this.original[NodeInspectSymbol]();
	}
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Returns `true` for an error that `retryTransient` retries by default: a
* timeout, a transport error, or a status code error with a transient response.
*
* **When to use**
*
* Use to classify failures the same way `retryTransient` does, for example in a
* custom retry policy or a circuit breaker.
*
* **Example** (Classifying client errors)
*
* ```ts import.meta.vitest
* import { Cause } from "effect"
* import { HttpClient, HttpClientError, HttpClientRequest } from "effect/http"
*
* const request = HttpClientRequest.get("https://example.com")
* const transportError = new HttpClientError.HttpClientError({
*   reason: new HttpClientError.TransportError({ request })
* })
*
* HttpClient.isTransientError(transportError) // => true
* HttpClient.isTransientError(new Cause.TimeoutError()) // => true
* HttpClient.isTransientError(new Error("boom")) // => false
* ```
*
* @see {@link isTransientResponse} for the response statuses it accepts
* @see {@link retryTransient} for the retry policy that uses it
* @stability unstable
* @category predicates
* @since 4.1.0
*/
const isTransientError = (error) => isTimeoutError(error) || isTransientHttpError(error);
const isTransientHttpError = (error) => isHttpClientError(error) && (error.reason._tag === "TransportError" || error.reason._tag === "StatusCodeError" && isTransientResponse(error.reason.response));
const retryAfterHeaderOf = (input) => {
	return (isHttpClientError(input) ? input.response : hasProperty(input, "~effect/http/HttpClientResponse") ? input : void 0)?.headers["retry-after"];
};
const retryAfterOf = (input, nowMillis) => parseRetryAfter$1(nowMillis, retryAfterHeaderOf(input));
/**
* Creates a predicate for `Schedule.while` that returns `false` when the
* server requests a `Retry-After` delay greater than `max`.
*
* **When to use**
*
* Use with `retryTransient` to stop retries before a long `Retry-After` sleep.
*
* **Details**
*
* Reads the header from an `HttpClientResponse` or the response of an
* `HttpClientError`. Returns `true` for delays at or below `max` and for inputs
* without a valid header, including application errors. HTTP dates are compared
* with the schedule's `now`.
*
* When the predicate returns `false`, `Schedule.while` stops before sleeping.
* `retryTransient` then returns the last response or fails with the original error.
*
* **Gotchas**
*
* `max` limits the delay requested by the server, not the schedule's delay or
* total retry time. `retryTransient` honors the header's delay automatically;
* with `HttpClient.retry` or `Effect.retry`, the schedule supplies the delay.
*
* **Example** (Giving up on a long Retry-After)
*
* ```ts
* import { Effect, Schedule } from "effect"
* import { HttpClient } from "effect/http"
*
* const program = Effect.gen(function*() {
*   const client = (yield* HttpClient.HttpClient).pipe(
*     HttpClient.retryTransient({
*       times: 3,
*       schedule: Schedule.exponential("100 millis").pipe(
*         Schedule.while(HttpClient.retryAfterAtMost("30 seconds"))
*       )
*     })
*   )
*   return yield* client.get("https://example.com")
* })
* ```
*
* @see {@link retryTransient} for the retry policy that honors `Retry-After`
* @stability unstable
* @category predicates
* @since 4.1.8
*/
const retryAfterAtMost = (max) => {
	const limit = fromInputUnsafe(max);
	return ({ input, now }) => {
		const delay = retryAfterDelay(now, retryAfterHeaderOf(input));
		return delay === void 0 || isLessThanOrEqualTo(delay, limit);
	};
};
const withRetryAfter = (schedule) => fromStep(map(toStep(schedule), (step) => (now, input) => {
	const retryAfter = retryAfterOf(input, now);
	if (retryAfter === void 0) return step(now, input);
	return map(step(now, input), ([output, delay]) => [output, max(delay, retryAfter)]);
}));
/**
* Returns `true` for a response whose status `retryTransient` retries by
* default: 408, 429, 500, 502, 503 or 504.
*
* **When to use**
*
* Use to retry the same responses as `retryTransient` in a custom retry policy.
*
* @see {@link isTransientError} for the matching error predicate
* @see {@link retryTransient} for the retry policy that uses it
* @stability unstable
* @category predicates
* @since 4.1.0
*/
const isTransientResponse = (response) => response.status === 408 || response.status === 429 || response.status === 500 || response.status === 502 || response.status === 503 || response.status === 504;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/socket/Socket.js
/**
* Runtime type identifier attached to `Socket` services.
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const TypeId$5 = "~effect/socket/Socket";
/**
* Service tag for bidirectional socket transports.
*
* **When to use**
*
* Use to access or provide the socket implementation used by programs that
* read and write frames through the Effect environment.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const Socket = /*#__PURE__*/ Service$1("effect/socket/Socket");
/**
* Constructs a `Socket` from a reader acquisition and a scoped writer.
*
* **Details**
*
* The reader must fail a suspended pull when its acquisition scope closes; see
* `Socket` for why. A reader that leaves a pull blocked forever will hang any
* consumer that shuts the socket down by closing that scope.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const make$3 = (options) => Socket.of({
	[TypeId$5]: TypeId$5,
	reader: options.reader,
	writer: options.writer
});
const encoder = /*#__PURE__*/ new TextEncoder();
const CloseEventTypeId = "~effect/socket/Socket/CloseEvent";
/**
* Represents a socket close event value carrying a close code and optional
* reason.
*
* @stability unstable
* @category models
* @since 4.0.0
*/
var CloseEvent = class {
	/**
	* Marks this value as a socket close event for runtime guards.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	[CloseEventTypeId];
	code;
	reason;
	constructor(code = 1e3, reason) {
		this[CloseEventTypeId] = CloseEventTypeId;
		this.code = code;
		this.reason = reason;
	}
	/**
	* Formats the close code and optional reason for display.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	toString() {
		return this.reason ? `${this.code}: ${this.reason}` : `${this.code}`;
	}
};
/**
* Returns `true` when a value is a `CloseEvent`.
*
* @stability unstable
* @category guards
* @since 4.0.0
*/
const isCloseEvent = (u) => hasProperty(u, CloseEventTypeId);
/**
* Runtime type identifier attached to `SocketError` values.
*
* @stability unstable
* @category type IDs
* @since 4.0.0
*/
const SocketErrorTypeId = "~effect/socket/Socket/SocketError";
/**
* Returns `true` when a value is a `SocketError`.
*
* @stability unstable
* @category guards
* @since 4.0.0
*/
const isSocketError = (u) => hasProperty(u, SocketErrorTypeId);
/**
* Typed error for failures that occur while reading from a socket.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SocketReadError = class extends (/*#__PURE__*/ Error$1("effect/socket/Socket/SocketReadError")({
	_tag: /*#__PURE__*/ tag("SocketReadError"),
	cause: /*#__PURE__*/ Defect()
})) {
	/**
	* Default message used for socket read failures.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	message = `An error occurred during Read`;
};
/**
* Typed error for failures that occur while writing to a socket.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SocketWriteError = class extends (/*#__PURE__*/ Error$1("effect/socket/Socket/SocketWriteError")({
	_tag: /*#__PURE__*/ tag("SocketWriteError"),
	cause: /*#__PURE__*/ Defect()
})) {
	/**
	* Default message used for socket write failures.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	message = `An error occurred during Write`;
};
/**
* Typed error for failures that occur while opening a socket, including
* unknown open failures and open timeouts.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SocketOpenError = class extends (/*#__PURE__*/ Error$1("effect/socket/Socket/SocketOpenError")({
	_tag: /*#__PURE__*/ tag("SocketOpenError"),
	kind: /*#__PURE__*/ Literals(["Unknown", "Timeout"]),
	cause: /*#__PURE__*/ Defect()
})) {
	/**
	* Formats timeout and unknown open failures for display.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		return this.kind === "Timeout" ? `timeout waiting for "open"` : `An error occurred during Open`;
	}
};
/**
* Typed error for an unsupported or failed in-place TLS upgrade.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SocketUpgradeError = class SocketUpgradeError extends (/*#__PURE__*/ Error$1("effect/socket/Socket/SocketUpgradeError")({
	_tag: /*#__PURE__*/ tag("SocketUpgradeError"),
	cause: /*#__PURE__*/ optional(/*#__PURE__*/ Defect())
})) {
	/**
	* An upgrade implementation for transports that cannot wrap the connection
	* with TLS.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	static unsupported = () => fail(new SocketError({ reason: new SocketUpgradeError({}) }));
	get message() {
		return this.cause === void 0 ? `Socket does not support TLS upgrade` : `An error occurred during TLS upgrade`;
	}
};
/**
* Typed error for a socket close, carrying the close code and optional close
* reason.
*
* **Details**
*
* Sockets never classify closes: any close, whatever the code, fails the
* reader with a `SocketError` wrapping this reason. Consumers that treat a
* close as normal catch it.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SocketCloseError = class extends (/*#__PURE__*/ Error$1("effect/socket/Socket/SocketCloseError")({
	_tag: /*#__PURE__*/ tag("SocketCloseError"),
	code: Int,
	closeReason: /*#__PURE__*/ optional(String$1)
})) {
	get message() {
		if (this.closeReason) return `${this.code}: ${this.closeReason}`;
		return `${this.code}`;
	}
};
/**
* Schema for all socket-specific error reasons.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
const SocketErrorReason = /*#__PURE__*/ Union([
	SocketReadError,
	SocketWriteError,
	SocketOpenError,
	SocketUpgradeError,
	SocketCloseError
]);
/**
* Tagged error that wraps socket read, write, open, upgrade, and close failures
* while preserving the underlying reason.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SocketError = class extends (/*#__PURE__*/ TaggedError$1(SocketErrorTypeId)("SocketError", {
	_tag: /*#__PURE__*/ tag("SocketError"),
	reason: SocketErrorReason
})) {
	constructor(props) {
		if ("cause" in props.reason) super({
			...props,
			cause: props.reason.cause
		});
		else super(props);
	}
	/**
	* Marks this value as a socket error wrapper for runtime guards.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	[SocketErrorTypeId] = SocketErrorTypeId;
	/**
	* Returns `true` when the value is a `SocketError`.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	static is(u) {
		return isSocketError(u);
	}
	message = this.reason.message;
};
const closeError = (code, closeReason) => new SocketError({ reason: new SocketCloseError({
	code,
	closeReason
}) });
/**
* Context service for constructing `WebSocket` instances from a URL and
* optional protocols or platform-specific options.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
var WebSocketConstructor = class extends (/*#__PURE__*/ Service$1()("@effect/platform/Socket/WebSocketConstructor")) {};
/**
* Creates a `Socket` backed by a `WebSocketConstructor`, dialing the
* WebSocket for each reader acquisition.
* Optional handshake headers require a Node or Bun constructor; without
* headers, protocols are passed directly for browser compatibility.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const makeWebSocket$1 = (url, options) => WebSocketConstructor.use((makeWs) => fromWebSocket(acquireRelease((typeof url === "string" ? succeed(url) : url).pipe(map((url) => makeWs(url, options?.headers === void 0 ? options?.protocols : {
	protocols: options.protocols,
	headers: options.headers
}))), (ws) => sync(() => ws.close(1e3))), options));
const isPausable = (ws) => "pause" in ws && typeof ws.pause === "function";
/**
* Builds a `Socket` from a scoped WebSocket acquisition effect.
*
* **Details**
*
* Reader acquisition runs `acquire`, attaches event listeners, then waits for
* the socket to open. `highWaterMark` counts the bytes of frames waiting for
* a pull, with every frame counting as at least one byte. Implementations
* exposing `pause`/`resume` (the `ws` package) remain flowing until buffered
* frames reach the `highWaterMark` (64 KiB by default), and draining the
* buffer resumes the transport. Incoming frames that arrive in the same tick
* are coalesced into one batch. Message boundaries survive: each pulled batch
* contains one element per frame.
*
* Implementations without pause (browsers) buffer incoming frames without
* limit by default. With a `highWaterMark`, a frame that takes the buffered
* bytes above it fails the socket: the reader receives the buffered frames,
* including that one, then fails with a `SocketReadError`. Every later frame
* is discarded, and the WebSocket is closed with code 1008, or without a code
* where the runtime rejects 1008.
*
* **Gotchas**
*
* The buffer can hold the `highWaterMark` plus one frame, so pair the limit
* with the transport's maximum payload size.
*
* @stability unstable
* @category constructors
* @since 4.0.0
*/
const fromWebSocket = (acquire, options) => withFiber((fiber) => {
	let currentWS;
	let terminalError;
	const latch = makeUnsafe(false);
	const acquireContext = fiber.context;
	const disableReconnects = options?.disableReconnects === true;
	const terminate = disableReconnects ? (error) => {
		terminalError ??= error;
		latch.openUnsafe();
	} : () => latch.closeUnsafe();
	const connect = gen(function* () {
		const scope$2 = yield* scope;
		const ws = yield* provide(acquire, scope$2);
		if ("binaryType" in ws) ws.binaryType = "arraybuffer";
		const pausable = isPausable(ws);
		const highWaterMark = options?.highWaterMark ?? (pausable ? defaultHighWaterMark : void 0);
		let open = ws.readyState === 1;
		let paused = pausable && "isPaused" in ws && ws.isPaused === true;
		let buffer = [];
		let bufferSize = 0;
		let overflowed = false;
		let error;
		let waiter;
		let openWaiter;
		function pauseWebSocket() {
			if (!pausable || paused) return;
			ws.pause();
			paused = true;
		}
		function resumeWebSocket() {
			if (!pausable || !paused) return;
			ws.resume();
			paused = false;
		}
		function takeBuffer() {
			const chunk = buffer;
			buffer = [];
			bufferSize = 0;
			if (error === void 0) resumeWebSocket();
			return chunk;
		}
		function deliver() {
			if (waiter === void 0 || buffer.length === 0) return;
			const resume = waiter;
			waiter = void 0;
			resume(succeed(takeBuffer()));
		}
		function push(data) {
			if (overflowed) return;
			buffer.push(data);
			if (highWaterMark !== void 0) bufferSize += (typeof data === "string" ? encoder.encode(data).byteLength : data.byteLength) || 1;
			if (waiter !== void 0) deliver();
			if (pausable && bufferSize >= highWaterMark) pauseWebSocket();
			else if (!pausable && bufferSize > highWaterMark) overflow();
		}
		function overflow() {
			overflowed = true;
			fail$7(new SocketError({ reason: new SocketReadError({ cause: /* @__PURE__ */ new Error(`Socket highWaterMark of ${highWaterMark} bytes exceeded`) }) }));
			try {
				ws.close(1008, "Inbound message buffer limit exceeded");
			} catch {
				ws.close();
			}
		}
		function fail$7(err) {
			if (error === void 0) error = err;
			if (openWaiter !== void 0) {
				const { cleanup, resume } = openWaiter;
				openWaiter = void 0;
				cleanup();
				resume(fail(error));
			}
			if (waiter !== void 0) {
				const resume = waiter;
				waiter = void 0;
				resume(buffer.length > 0 ? succeed(takeBuffer()) : fail(error));
			}
		}
		function onMessage(event) {
			const data = event.data;
			if (typeof Blob !== "undefined" && data instanceof Blob) {
				data.arrayBuffer().then((buf) => push(new Uint8Array(buf)), (cause) => {
					fail$7(new SocketError({ reason: new SocketReadError({ cause }) }));
				});
				return;
			}
			push(data instanceof ArrayBuffer ? new Uint8Array(data) : data);
		}
		function onError(event) {
			fail$7(new SocketError({ reason: open ? new SocketReadError({ cause: event }) : new SocketOpenError({
				kind: "Unknown",
				cause: event
			}) }));
		}
		function onClose(event) {
			fail$7(closeError(typeof event.code === "number" ? event.code : 1006, event.reason));
		}
		ws.addEventListener("message", onMessage);
		ws.addEventListener("error", onError, { once: true });
		ws.addEventListener("close", onClose, { once: true });
		yield* addFinalizer(scope$2, sync(() => {
			fail$7(closeError(1006));
			ws.removeEventListener("message", onMessage);
			ws.addEventListener("error", constVoid);
			ws.removeEventListener("error", onError);
			ws.removeEventListener("close", onClose);
			if (pausable) try {
				resumeWebSocket();
			} catch {}
			currentWS = void 0;
			terminate(error);
		}));
		if (terminalError !== void 0) return yield* fail(terminalError);
		if (ws.readyState >= 2) return yield* fail(error ?? closeError(1006));
		if (!open) {
			yield* callback((resume) => {
				const onOpen = () => {
					if (openWaiter?.resume !== resume) return;
					openWaiter = void 0;
					ws.removeEventListener("open", onOpen);
					resume(void_);
				};
				const cleanup = () => ws.removeEventListener("open", onOpen);
				openWaiter = {
					resume,
					cleanup
				};
				ws.addEventListener("open", onOpen, { once: true });
				return sync(() => {
					if (openWaiter?.resume === resume) openWaiter = void 0;
					cleanup();
				});
			}).pipe(timeoutOrElse({
				duration: options?.openTimeout ?? 1e4,
				orElse: () => fail(new SocketError({ reason: new SocketOpenError({
					kind: "Timeout",
					cause: /* @__PURE__ */ new Error("timeout waiting for \"open\"")
				}) }))
			}));
			open = true;
		}
		if (terminalError !== void 0) return yield* fail(terminalError);
		if (error === void 0 && bufferSize < highWaterMark) resumeWebSocket();
		currentWS = ws;
		latch.openUnsafe();
		return {
			pull: callback((resume) => {
				if (buffer.length > 0) return resume(succeed(takeBuffer()));
				if (error !== void 0) return resume(fail(error));
				waiter = resume;
				return sync(() => {
					if (waiter === resume) waiter = void 0;
				});
			}),
			upgrade: SocketUpgradeError.unsupported
		};
	}).pipe(updateContext((input) => merge$1(acquireContext, input)));
	const reader = disableReconnects ? suspend(() => terminalError !== void 0 ? fail(terminalError) : tapError(connect, (error) => sync(() => terminate(error)))) : connect;
	const write = (chunk) => suspend(() => {
		if (terminalError !== void 0) return fail(terminalError);
		const ws = currentWS;
		if (ws === void 0) return latch.whenOpen(write(chunk));
		try {
			if (isCloseEvent(chunk)) ws.close(chunk.code, chunk.reason);
			else ws.send(chunk);
			return void_;
		} catch (cause) {
			return fail(new SocketError({ reason: new SocketWriteError({ cause }) }));
		}
	});
	const writeAll = (chunks) => suspend(() => {
		if (terminalError !== void 0) return fail(terminalError);
		const ws = currentWS;
		if (ws === void 0) return latch.whenOpen(writeAll(chunks));
		try {
			for (let i = 0; i < chunks.length; i++) ws.send(chunks[i]);
			return void_;
		} catch (cause) {
			return fail(new SocketError({ reason: new SocketWriteError({ cause }) }));
		}
	});
	const writer = succeed({
		write,
		writeAll
	});
	return succeed(make$3({
		reader,
		writer
	}));
});
const defaultHighWaterMark = 65536;
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/http/FetchHttpClient.js
/**
* Fetch-based implementation of the Effect HTTP client service.
*
* This module provides an `HttpClient` layer that executes requests through a
* Web Fetch API implementation. It is the transport to use in browsers, edge
* runtimes, and Node.js environments where `globalThis.fetch` is available, or
* anywhere a compatible fetch function can be supplied.
*
* Requests with an `Upgrade` header fail with `TransportError` before anything
* is sent because fetch cannot hand over the connection.
*
* @stability unstable
* @since 4.0.0
*/
/**
* Context reference for the `fetch` implementation used by the fetch-based HTTP client.
*
* **Details**
*
* Defaults to `globalThis.fetch`. When not explicitly provided in context,
* `FetchHttpClient` uses the current `globalThis.fetch` on each request.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const Fetch = /*#__PURE__*/ Reference("effect/http/FetchHttpClient/Fetch", { defaultValue: () => globalThis.fetch });
/**
* Context reference controlling stream bodies when the runtime does not support streaming requests.
*
* **Details**
*
* Defaults to `"error"`, which fails with an `EncodeError` without sending the
* request. Set to `"buffer"` to collect the entire stream in memory and send it
* as a single body instead. Runtimes with streaming support always send the stream.
*
* **Gotchas**
*
* Buffering keeps the entire upload in memory and can exhaust memory for large
* or unbounded uploads. Support is detected once, on the first stream body sent,
* using the global `Request` implementation even when a custom `Fetch` is provided.
*
* @stability unstable
* @category services
* @since 4.0.0
*/
const StreamBodyFallback = /*#__PURE__*/ Reference("effect/http/FetchHttpClient/StreamBodyFallback", { defaultValue: () => "error" });
/**
* Service that contains default fetch options for the fetch-based HTTP client.
*
* **When to use**
*
* Use to provide default credentials, cache, redirect, integrity, or other
* fetch options for outgoing HTTP requests.
*
* **Details**
*
* Request-specific method, headers, body, and abort signal are supplied by the client when a request is executed.
*
* @see {@link HttpClient.followRedirects} for following redirects in the client, which needs `{ redirect: "manual" }` here
*
* @stability unstable
* @category services
* @since 4.0.0
*/
var RequestInit = class extends (/*#__PURE__*/ Service$1()("effect/http/FetchHttpClient/RequestInit")) {};
let supportsStreamBody;
const detectStreamBodySupport = () => {
	try {
		let duplexAccessed = false;
		const body = new ReadableStream();
		const request = new Request("https://example.com", {
			method: "POST",
			body,
			get duplex() {
				duplexAccessed = true;
				return "half";
			}
		});
		return (duplexAccessed || request.body === body) && !request.headers.has("Content-Type");
	} catch {
		return false;
	}
};
/**
* Layer that provides an `HttpClient` implementation backed by the configured
* `Fetch` function.
*
* **When to use**
*
* Use when an Effect program should execute `HttpClient` requests through the
* platform `fetch` implementation, especially in browser, edge, or Node.js
* runtimes with `globalThis.fetch`.
*
* **Details**
*
* The layer uses the current `Fetch` reference and optional `RequestInit`
* service for each request. Request-specific method, headers, body, and abort
* signal are supplied by the client and override matching `RequestInit` fields.
*
* **Gotchas**
*
* Fetch behavior comes from the runtime's implementation, so CORS, cookies,
* redirects, abort handling, and streaming support can vary by platform.
* `fetch` follows redirects itself by default, so `HttpClient.followRedirects`
* has no effect unless `RequestInit` sets `redirect: "manual"`. Trace
* propagation is on by default, and a browser preflight fails unless the
* target allows `b3` and `traceparent`. Stream request bodies are sent as Web
* streams with `duplex: "half"` when the runtime supports it; see
* `StreamBodyFallback` for the unsupported case. Any `content-length` header is
* removed before calling `fetch`. Chrome passes the support check but rejects
* streaming uploads over HTTP/1.1, which surfaces as a `TransportError`, and
* browsers only deliver the response after the entire request body has been sent.
*
* @see {@link Fetch} for supplying the fetch implementation used by this layer
* @see {@link RequestInit} for default `RequestInit` options applied before request-specific fields
* @see {@link StreamBodyFallback} for opting into buffering on unsupported runtimes
* @see {@link HttpClient.TracerPropagationEnabled} for leaving `b3` and `traceparent` off a browser request
*
* @stability unstable
* @category layers
* @since 4.0.0
*/
const layer = /*#__PURE__*/ layerMergedContext(/*#__PURE__*/ succeed(/* @__PURE__ */ make$4((request, url, signal, fiber) => {
	if (request.headers.upgrade !== void 0) return fail(new HttpClientError({ reason: new TransportError$1({
		request,
		description: "fetch cannot send an HTTP upgrade request"
	}) }));
	const fetch = getOrUndefined$1(fiber.context, Fetch);
	const options = getOrUndefined$1(fiber.context, RequestInit) ?? {};
	let headers = options.headers ? merge$2(fromInput$1(options.headers), request.headers) : request.headers;
	if (headers["content-length"]) headers = remove(headers, "content-length");
	let uploadController;
	const stopUpload = sync(() => uploadController?.abort());
	const send = (body) => map(tryPromise({
		try: () => {
			const init = {
				...options,
				method: request.method,
				headers,
				body,
				duplex: typeof ReadableStream !== "undefined" && body instanceof ReadableStream ? "half" : void 0,
				signal: uploadController ? AbortSignal.any([signal, uploadController.signal]) : signal
			};
			return fetch ? fetch(url, init) : globalThis.fetch(url, init);
		},
		catch: (cause) => new HttpClientError({ reason: new TransportError$1({
			request,
			cause
		}) })
	}), (response) => {
		const original = fromWeb(request, response);
		if (!uploadController) return original;
		if (response.body === null) uploadController.abort();
		return Object.create(original, {
			...Object.fromEntries([
				"arrayBuffer",
				"text",
				"json",
				"formData",
				"urlParamsBody"
			].map((key) => [key, { get: () => ensuring$1(original[key], stopUpload) }])),
			stream: { get: () => ensuring(original.stream, stopUpload) }
		});
	}).pipe(onError(() => stopUpload));
	switch (request.body._tag) {
		case "Raw":
		case "Uint8Array": return send(request.body.body);
		case "FormData": return send(request.body.formData);
		case "Stream":
			supportsStreamBody ??= detectStreamBodySupport();
			if (supportsStreamBody) {
				uploadController = new AbortController();
				const uploadSignal = AbortSignal.any([signal, uploadController.signal]);
				const stopped = callback((resume) => {
					const onAbort = () => resume(interrupt);
					if (uploadSignal.aborted) {
						onAbort();
						return;
					}
					uploadSignal.addEventListener("abort", onAbort, { once: true });
					return sync(() => uploadSignal.removeEventListener("abort", onAbort));
				});
				return flatMap(toReadableStreamEffect(interruptWhen(request.body.stream, stopped)), send);
			}
			if (fiber.getRef(StreamBodyFallback) === "error") return fail(new HttpClientError({ reason: new EncodeError$1({
				request,
				description: "Streaming request bodies are not supported in this runtime"
			}) }));
			return mkArrayBuffer(request.body.stream).pipe(mapError((cause) => new HttpClientError({ reason: new EncodeError$1({
				request,
				cause
			}) })), flatMap(send));
	}
	return send(void 0);
})));
const RequestResolverProto = {
	["~effect/RequestResolver"]: {
		_A: identity,
		_R: identity
	},
	pipe() {
		return pipeArguments(this, arguments);
	}
};
/**
* Creates a request resolver with fine-grained
* control over its behavior.
*
* **When to use**
*
* Use when you need to supply the resolver batching primitives directly,
* including the batch key, optional pre-check, delay effect, collection cutoff,
* and batch runner.
*
* **Details**
*
* `batchKey` groups request entries, `delay` schedules batch execution,
* `collectWhile` can end collection early, and `runAll` receives a non-empty
* batch for one key. The batch runs with the context of the caller that created
* it, even when a later caller ends collection. Each entry retains its own
* caller context in `entry.context`.
*
* **Gotchas**
*
* Accepted entries must be completed. If `runAll` succeeds with incomplete
* entries, waiting requests fail. If `preCheck` returns `false`, the entry is
* not batched, so it must be completed or linked to another completion path.
*
* @see {@link make} for constructing a resolver from a batch runner
* @see {@link makeGrouped} for constructing a resolver that groups requests by key
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeWith = (options) => {
	const self = Object.create(RequestResolverProto);
	self.batchKey = options.batchKey;
	self.preCheck = options.preCheck;
	self.delay = options.delay;
	self.collectWhile = options.collectWhile;
	self.runAll = options.runAll;
	return self;
};
/**
* Constructs a request resolver with the requests grouped by a calculated key.
*
* **Details**
*
* The key can use the Equal trait to determine if two keys are equal.
* Each batch runs with the context of the caller that created that batch,
* whether collection ends after the delay or at a `collectWhile` cutoff.
*
* **Gotchas**
*
* Caller services that are not included in the key do not split batches. Include
* tenant or authorization settings in the key when they affect the backend
* operation, or read each caller's services from `entry.context`.
*
* **Example** (Grouping requests by key)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Request, RequestResolver } from "effect"
*
* interface GetUserByRole extends Request.Request<string, Error> {
*   readonly _tag: "GetUserByRole"
*   readonly role: string
*   readonly id: number
* }
* const GetUserByRole = Request.tagged<GetUserByRole>("GetUserByRole")
*
* const batches: Array<[role: string, size: number]> = []
*
* // Group requests by role for efficient batch processing
* const UserByRoleResolver = RequestResolver.makeGrouped<GetUserByRole, string>({
*   key: ({ request }) => request.role,
*   resolver: (entries, role) =>
*     Effect.sync(() => {
*       batches.push([role, entries.length])
*       for (const entry of entries) {
*         entry.completeUnsafe(
*           Exit.succeed(`User ${entry.request.id} with role ${role}`)
*         )
*       }
*     })
* })
*
* const program = Effect.all([
*   Effect.request<GetUserByRole>(GetUserByRole({ role: "admin", id: 1 }), UserByRoleResolver),
*   Effect.request<GetUserByRole>(GetUserByRole({ role: "admin", id: 2 }), UserByRoleResolver)
* ] as const, { concurrency: "unbounded" })
* const result = await Effect.runPromise(program)
*
* batches // => [["admin", 2]]
* result // => ["User 1 with role admin", "User 2 with role admin"]
* ```
*
* @stability stable
* @category constructors
* @since 4.0.0
*/
const makeGrouped = (options) => makeWith({
	batchKey: hashGroupKey(options.key),
	delay: yieldNow,
	collectWhile: constTrue,
	runAll: options.resolver
});
const hashGroupKey = (get) => {
	const batchKey = (entry) => get(entry);
	equalBatchKeys.add(batchKey);
	return batchKey;
};
/**
* Returns a request resolver that collects at most `n` requests into each
* batch.
*
* **Details**
*
* When more than `n` requests are waiting for the same resolver and batch key,
* the current batch is run and additional requests are collected into later
* batches. Finite fractional values of `n` are rounded down. `NaN` and
* non-positive values are treated as `1` so that every batch remains non-empty.
*
* **Example** (Limiting parallel request batches)
*
* ```ts import.meta.vitest
* import { Effect, Exit, Request, RequestResolver } from "effect"
*
* interface GetDataRequest extends Request.Request<string> {
*   readonly _tag: "GetDataRequest"
*   readonly id: number
* }
* const GetDataRequest = Request.tagged<GetDataRequest>("GetDataRequest")
*
* const batchSizes: Array<number> = []
*
* const resolver = RequestResolver.make<GetDataRequest>((entries) =>
*   Effect.sync(() => {
*     batchSizes.push(entries.length)
*     for (const entry of entries) {
*       entry.completeUnsafe(Exit.succeed(`data-${entry.request.id}`))
*     }
*   })
* )
*
* // Limit batches to maximum 5 requests
* const limitedResolver = RequestResolver.batchN(resolver, 5)
*
* // When more than 5 requests are made, they'll be split into multiple batches
* const requests = Array.from(
*   { length: 12 },
*   (_, i) => Effect.request(GetDataRequest({ id: i }), limitedResolver)
* )
*
* const result = await Effect.runPromise(Effect.all(requests, { concurrency: "unbounded" }))
* batchSizes // => [5, 5, 2]
*
* result.length // => 12
*
* Array.of(result[0], result[11]) // => ["data-0", "data-11"]
* ```
*
* @stability stable
* @category combinators
* @since 2.0.0
*/
const batchN = /*#__PURE__*/ dual(2, (self, n) => {
	const size = normalizeNonEmpty(n);
	return makeWith({
		...self,
		collectWhile: (requests) => requests.size < size
	});
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/encoding/Sse.js
const SseErrorTypeId = "~effect/encoding/Sse/SseError";
/**
* Error reason raised when pending Server-Sent Events state exceeds the
* configured maximum size.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var EventTooLarge = class extends (/*#__PURE__*/ TaggedError("EventTooLarge")) {
	get message() {
		return `Pending SSE event exceeded the maximum size of ${this.maxEventSize}`;
	}
};
/**
* Error raised when decoding a Server-Sent Events stream fails.
*
* @stability unstable
* @category errors
* @since 4.0.0
*/
var SseError = class extends (/*#__PURE__*/ TaggedError("SseError")) {
	/**
	* Marks this value as an SSE decoding error.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	[SseErrorTypeId] = SseErrorTypeId;
	/**
	* Delegates the public message to the underlying SSE error reason.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	get message() {
		return this.reason.message;
	}
};
const defaultMaxEventSize = 0xa00000;
/**
* Creates a stateful Server-Sent Events parser.
*
* **Details**
*
* Call `feed` with text chunks to parse `Event` and `Retry` values through the
* callback, and call `reset` to clear any buffered event state. `feed` returns
* an `SseError` if the pending event exceeds `maxEventSize`.
*
* @stability unstable
* @category decoding
* @since 4.0.0
*/
function makeParser(onParse, options) {
	const maxEventSize = options?.maxEventSize ?? defaultMaxEventSize;
	const dispatchEmptyNamedEvents = options?.dispatchEmptyNamedEvents === true;
	let isFirstChunk;
	let pending;
	let pendingLength;
	let discardTrailingNewline;
	let generation = 0;
	let lastEventId;
	let eventName;
	let data;
	reset();
	return {
		feed,
		reset
	};
	function reset() {
		generation++;
		isFirstChunk = true;
		pending = [];
		pendingLength = 0;
		discardTrailingNewline = false;
		lastEventId = void 0;
		eventName = void 0;
		data = "";
	}
	function feed(chunk) {
		if (chunk.length === 0) return;
		if (isFirstChunk && chunk.startsWith(BOM)) chunk = chunk.slice(BOM.length);
		isFirstChunk = false;
		const length = chunk.length;
		const currentGeneration = generation;
		let position = 0;
		while (position < length) {
			if (discardTrailingNewline) {
				discardTrailingNewline = false;
				if (chunk.charCodeAt(position) === LF) {
					++position;
					continue;
				}
			}
			let lineEnd = position;
			while (lineEnd < length) {
				const code = chunk.charCodeAt(lineEnd);
				if (code === CR || code === LF) break;
				++lineEnd;
			}
			if (lineEnd === length) {
				pending.push(chunk.slice(position));
				pendingLength += length - position;
				break;
			}
			discardTrailingNewline = chunk.charCodeAt(lineEnd) === CR;
			let line = chunk.slice(position, lineEnd);
			if (pending.length > 0) {
				pending.push(line);
				line = pending.join("");
				pending = [];
				pendingLength = 0;
			}
			parseLine(line);
			if (generation !== currentGeneration) return;
			position = lineEnd + 1;
		}
		if (pendingLength + data.length > maxEventSize) {
			const error = new SseError({ reason: new EventTooLarge({ maxEventSize }) });
			reset();
			return error;
		}
	}
	function parseLine(line) {
		if (line.length === 0) {
			const named = eventName !== void 0 && eventName !== "";
			const event = eventName || "message";
			const eventData = data;
			eventName = void 0;
			data = "";
			if (eventData.length > 0 || dispatchEmptyNamedEvents && named) onParse({
				_tag: "Event",
				id: lastEventId,
				event,
				data: eventData.slice(0, -1)
			});
			return;
		}
		const colon = line.indexOf(":");
		let field = line;
		let value = "";
		if (colon >= 0) {
			field = line.slice(0, colon);
			value = line.slice(line.charCodeAt(colon + 1) === SPACE ? colon + 2 : colon + 1);
		}
		if (field === "data") data += value + "\n";
		else if (field === "event") eventName = value;
		else if (field === "id" && !value.includes("\0")) lastEventId = value;
		else if (field === "retry" && /^\d+$/.test(value)) onParse(new Retry({
			duration: millis(parseInt(value, 10)),
			lastEventId
		}));
	}
}
const BOM = "﻿";
const LF = 10;
const CR = 13;
const SPACE = 32;
const RetryTypeId = "~effect/encoding/Sse/Retry";
/**
* Represents a Server-Sent Events retry directive.
*
* **Details**
*
* Decoders surface this value as a failure to request reconnection after
* `duration`; encoders serialize an upstream `Retry` failure as a `retry:` line.
*
* @stability unstable
* @category models
* @since 4.0.0
*/
var Retry = class Retry extends (/*#__PURE__*/ TaggedClass("Retry")) {
	/**
	* Marks this value as an SSE retry directive for runtime guards.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	[RetryTypeId] = RetryTypeId;
	/**
	* Returns `true` when the value is an SSE retry directive.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	static is(u) {
		return hasProperty(u, RetryTypeId);
	}
	/**
	* Separates SSE retry directives from regular event values.
	*
	* @stability unstable
	* @since 4.0.0
	*/
	static filter(u) {
		return Retry.is(u) ? succeed$1(u) : fail$4(u);
	}
};
// src/github/api-version.ts
/**
* The REST API version Narazu calls, which GitHub Enterprise Server supports
* too. `scripts/github-openapi.ts` downloads GitHub's description of this
* version, the client is generated from it, and it asks for it.
*/
const GITHUB_API_VERSION = "2026-03-10";
// src/github/client.openapi.ts
const Git_ref = StructWithRest(Struct({
	"node_id": String$1,
	"object": StructWithRest(Struct({
		"sha": String$1.annotate({ "description": "SHA for the reference" }).check(isMinCodePoints(40).annotate({ "expected": "a string with at least 40 code points" })).check(isMaxCodePoints(40).annotate({ "expected": "a string with at most 40 code points" })),
		"type": String$1,
		"url": String$1.annotate({ "format": "uri" })
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]),
	"ref": String$1,
	"url": String$1.annotate({ "format": "uri" })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Git Reference",
	"description": "Git references within a repository",
	"identifier": "git-ref"
});
const Basic_error = StructWithRest(Struct({
	"documentation_url": optionalKey(String$1),
	"message": optionalKey(String$1),
	"status": optionalKey(String$1),
	"url": optionalKey(String$1)
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Basic Error",
	"description": "Basic Error",
	"identifier": "basic-error"
});
const Validation_error = StructWithRest(Struct({
	"documentation_url": String$1,
	"errors": optionalKey(ArraySchema(StructWithRest(Struct({
		"code": String$1,
		"field": optionalKey(String$1),
		"index": optionalKey(Int),
		"message": optionalKey(String$1),
		"resource": optionalKey(String$1),
		"value": optionalKey(Union([
			Union([String$1, Null]),
			Union([Int, Null]),
			Union([ArraySchema(String$1), Null])
		], { mode: "oneOf" }))
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]))),
	"message": String$1
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Validation Error",
	"description": "Validation Error",
	"identifier": "validation-error"
});
const Verification = StructWithRest(Struct({
	"payload": Union([String$1, Null]),
	"reason": String$1,
	"signature": Union([String$1, Null]),
	"verified": Boolean,
	"verified_at": Union([String$1, Null])
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Verification",
	"identifier": "verification"
});
const Git_tag = StructWithRest(Struct({
	"message": String$1.annotate({ "description": "Message describing the purpose of the tag" }),
	"node_id": String$1,
	"object": StructWithRest(Struct({
		"sha": String$1,
		"type": String$1,
		"url": String$1.annotate({ "format": "uri" })
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]),
	"sha": String$1,
	"tag": String$1.annotate({ "description": "Name of the tag" }),
	"tagger": StructWithRest(Struct({
		"date": String$1,
		"email": String$1,
		"name": String$1
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]),
	"url": String$1.annotate({
		"description": "URL for the tag",
		"format": "uri"
	}),
	"verification": optionalKey(Verification)
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Git Tag",
	"description": "Metadata for a Git tag",
	"identifier": "git-tag"
});
const Nullable_simple_user = Union([StructWithRest(Struct({
	"avatar_url": String$1.annotate({ "format": "uri" }),
	"email": optionalKey(Union([String$1, Null])),
	"events_url": String$1,
	"followers_url": String$1.annotate({ "format": "uri" }),
	"following_url": String$1,
	"gists_url": String$1,
	"gravatar_id": Union([String$1, Null]),
	"html_url": String$1.annotate({ "format": "uri" }),
	"id": Number$1.annotate({ "format": "int64" }).check(isInt().annotate({ "expected": "an integer" })),
	"login": String$1,
	"name": optionalKey(Union([String$1, Null])),
	"node_id": String$1,
	"organizations_url": String$1.annotate({ "format": "uri" }),
	"received_events_url": String$1.annotate({ "format": "uri" }),
	"repos_url": String$1.annotate({ "format": "uri" }),
	"site_admin": Boolean,
	"starred_at": optionalKey(String$1),
	"starred_url": String$1,
	"subscriptions_url": String$1.annotate({ "format": "uri" }),
	"type": String$1,
	"url": String$1.annotate({ "format": "uri" }),
	"user_view_type": optionalKey(String$1)
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]), Null]).annotate({
	"title": "Simple User",
	"description": "A GitHub user.",
	"identifier": "nullable-simple-user"
});
const Release_asset = StructWithRest(Struct({
	"browser_download_url": String$1.annotate({ "format": "uri" }),
	"content_type": String$1,
	"created_at": String$1.annotate({ "format": "date-time" }),
	"digest": Union([String$1, Null]),
	"download_count": Int,
	"id": Int,
	"label": Union([String$1, Null]),
	"name": String$1.annotate({ "description": "The file name of the asset." }),
	"node_id": String$1,
	"size": Int,
	"state": Literals(["uploaded", "open"]).annotate({ "description": "State of the release asset." }),
	"updated_at": String$1.annotate({ "format": "date-time" }),
	"uploader": Nullable_simple_user,
	"url": String$1.annotate({ "format": "uri" })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Release Asset",
	"description": "Data related to a release.",
	"identifier": "release-asset"
});
const Simple_user = StructWithRest(Struct({
	"avatar_url": String$1.annotate({ "format": "uri" }),
	"email": optionalKey(Union([String$1, Null])),
	"events_url": String$1,
	"followers_url": String$1.annotate({ "format": "uri" }),
	"following_url": String$1,
	"gists_url": String$1,
	"gravatar_id": Union([String$1, Null]),
	"html_url": String$1.annotate({ "format": "uri" }),
	"id": Number$1.annotate({ "format": "int64" }).check(isInt().annotate({ "expected": "an integer" })),
	"login": String$1,
	"name": optionalKey(Union([String$1, Null])),
	"node_id": String$1,
	"organizations_url": String$1.annotate({ "format": "uri" }),
	"received_events_url": String$1.annotate({ "format": "uri" }),
	"repos_url": String$1.annotate({ "format": "uri" }),
	"site_admin": Boolean,
	"starred_at": optionalKey(String$1),
	"starred_url": String$1,
	"subscriptions_url": String$1.annotate({ "format": "uri" }),
	"type": String$1,
	"url": String$1.annotate({ "format": "uri" }),
	"user_view_type": optionalKey(String$1)
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Simple User",
	"description": "A GitHub user.",
	"identifier": "simple-user"
});
const Reaction_rollup = StructWithRest(Struct({
	"+1": Int,
	"-1": Int,
	"confused": Int,
	"eyes": Int,
	"heart": Int,
	"hooray": Int,
	"laugh": Int,
	"rocket": Int,
	"total_count": Int,
	"url": String$1.annotate({ "format": "uri" })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Reaction Rollup",
	"identifier": "reaction-rollup"
});
const Release$1 = StructWithRest(Struct({
	"assets": ArraySchema(Release_asset),
	"assets_url": String$1.annotate({ "format": "uri" }),
	"author": Simple_user,
	"body": optionalKey(Union([String$1, Null])),
	"body_html": optionalKey(String$1),
	"body_text": optionalKey(String$1),
	"created_at": String$1.annotate({ "format": "date-time" }),
	"discussion_url": optionalKey(String$1.annotate({
		"description": "The URL of the release discussion.",
		"format": "uri"
	})),
	"draft": Boolean.annotate({ "description": "true to create a draft (unpublished) release, false to create a published one." }),
	"html_url": String$1.annotate({ "format": "uri" }),
	"id": Int,
	"immutable": optionalKey(Boolean.annotate({ "description": "Whether or not the release is immutable." })),
	"mentions_count": optionalKey(Int),
	"name": Union([String$1, Null]),
	"node_id": String$1,
	"prerelease": Boolean.annotate({ "description": "Whether to identify the release as a prerelease or a full release." }),
	"published_at": Union([String$1, Null]).annotate({ "format": "date-time" }),
	"reactions": optionalKey(Reaction_rollup),
	"tag_name": String$1.annotate({ "description": "The name of the tag." }),
	"tarball_url": Union([String$1, Null]).annotate({ "format": "uri" }),
	"target_commitish": String$1.annotate({ "description": "Specifies the commitish value that determines where the Git tag is created from." }),
	"updated_at": optionalKey(Union([String$1, Null]).annotate({ "format": "date-time" })),
	"upload_url": String$1,
	"url": String$1.annotate({ "format": "uri" }),
	"zipball_url": Union([String$1, Null]).annotate({ "format": "uri" })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Release",
	"description": "A release.",
	"identifier": "release"
});
const Release_notes_content = StructWithRest(Struct({
	"body": String$1.annotate({ "description": "The generated body describing the contents of the release supporting markdown formatting" }),
	"name": String$1.annotate({ "description": "The generated name of the release" })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({
	"title": "Generated Release Notes Content",
	"description": "Generated name and body describing a release",
	"identifier": "release-notes-content"
});
Struct({
	"owner": String$1,
	"repo": String$1,
	"ref": String$1
});
const GitGetRef200 = Git_ref;
const GitGetRef404 = Basic_error;
const GitGetRef409 = Basic_error;
Struct({
	"owner": String$1,
	"repo": String$1
});
StructWithRest(Struct({
	"ref": String$1.annotate({ "description": "The name of the fully qualified reference (ie: `refs/heads/master`). If it doesn't start with 'refs' and have at least two slashes, it will be rejected." }),
	"sha": String$1.annotate({ "description": "The SHA1 value for this reference." })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]);
const GitCreateRef201 = Git_ref;
const GitCreateRef409 = Basic_error;
const GitCreateRef422 = Validation_error;
Struct({
	"owner": String$1,
	"repo": String$1
});
StructWithRest(Struct({
	"message": String$1.annotate({ "description": "The tag message." }),
	"object": String$1.annotate({ "description": "The SHA of the git object this is tagging." }),
	"tag": String$1.annotate({ "description": "The tag's name. This is typically a version (e.g., \"v0.0.1\")." }),
	"tagger": optionalKey(StructWithRest(Struct({
		"date": optionalKey(String$1.annotate({
			"description": "When this object was tagged. This is a timestamp in [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) format: `YYYY-MM-DDTHH:MM:SSZ`.",
			"format": "date-time"
		})),
		"email": String$1.annotate({ "description": "The email of the author of the tag" }),
		"name": String$1.annotate({ "description": "The name of the author of the tag" })
	}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]).annotate({ "description": "An object with information about the individual creating the tag." })),
	"type": Literals([
		"commit",
		"tree",
		"blob"
	]).annotate({ "description": "The type of the object we're tagging. Normally this is a `commit` but it can also be a `tree` or a `blob`." })
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]);
const GitCreateTag201 = Git_tag;
const GitCreateTag409 = Basic_error;
const GitCreateTag422 = Validation_error;
Struct({
	"owner": String$1,
	"repo": String$1,
	"tag_sha": String$1
});
const GitGetTag200 = Git_tag;
const GitGetTag404 = Basic_error;
const GitGetTag409 = Basic_error;
Struct({
	"owner": String$1,
	"repo": String$1
});
StructWithRest(Struct({
	"body": optionalKey(String$1.annotate({ "description": "Text describing the contents of the tag." })),
	"discussion_category_name": optionalKey(String$1.annotate({ "description": "If specified, a discussion of the specified category is created and linked to the release. The value must be a category that already exists in the repository. For more information, see \"[Managing categories for discussions in your repository](https://docs.github.com/discussions/managing-discussions-for-your-community/managing-categories-for-discussions-in-your-repository).\"" })),
	"draft": optionalKey(Boolean.annotate({
		"description": "`true` to create a draft (unpublished) release, `false` to create a published one.",
		"default": false
	})),
	"generate_release_notes": optionalKey(Boolean.annotate({
		"description": "Whether to automatically generate the name and body for this release. If `name` is specified, the specified name will be used; otherwise, a name will be automatically generated. If `body` is specified, the body will be pre-pended to the automatically generated notes.",
		"default": false
	})),
	"make_latest": optionalKey(Literals([
		"true",
		"false",
		"legacy"
	]).annotate({
		"description": "Specifies whether this release should be set as the latest release for the repository. Drafts and prereleases cannot be set as latest. Defaults to `true` for newly published releases. `legacy` specifies that the latest release should be determined based on the release creation date and higher semantic version.",
		"default": "true"
	})),
	"name": optionalKey(String$1.annotate({ "description": "The name of the release." })),
	"prerelease": optionalKey(Boolean.annotate({
		"description": "`true` to identify the release as a prerelease. `false` to identify the release as a full release.",
		"default": false
	})),
	"tag_name": String$1.annotate({ "description": "The name of the tag." }),
	"target_commitish": optionalKey(String$1.annotate({ "description": "Specifies the commitish value that determines where the Git tag is created from. Can be any branch or commit SHA. Unused if the Git tag already exists. Default: the repository's default branch." }))
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]);
const ReposCreateRelease201 = Release$1;
const ReposCreateRelease404 = Basic_error;
const ReposCreateRelease422 = Validation_error;
Struct({
	"owner": String$1,
	"repo": String$1
});
StructWithRest(Struct({
	"configuration_file_path": optionalKey(String$1.annotate({ "description": "Specifies a path to a file in the repository containing configuration settings used for generating the release notes. If unspecified, the configuration file located in the repository at '.github/release.yml' or '.github/release.yaml' will be used. If that is not present, the default configuration will be used." })),
	"previous_tag_name": optionalKey(String$1.annotate({ "description": "The name of the previous tag to use as the starting point for the release notes. Use to manually specify the range for the set of changes considered as part this release." })),
	"tag_name": String$1.annotate({ "description": "The tag name for the release. This can be an existing tag or a new one." }),
	"target_commitish": optionalKey(String$1.annotate({ "description": "Specifies the commitish value that will be the target for the release's tag. Required if the supplied tag_name does not reference an existing tag. Ignored if the tag_name already exists." }))
}), [Record(String$1, Json.annotate({ "expected": "JSON value" }))]);
const ReposGenerateReleaseNotes200 = Release_notes_content;
const ReposGenerateReleaseNotes404 = Basic_error;
Struct({
	"owner": String$1,
	"repo": String$1,
	"tag": String$1
});
const ReposGetReleaseByTag200 = Release$1;
const ReposGetReleaseByTag404 = Basic_error;
const make$2 = (httpClient, options = {}) => {
	const unexpectedStatus = (response) => flatMap(orElseSucceed(response.json, () => "Unexpected status code"), (description) => fail(new HttpClientError({ reason: new StatusCodeError({
		request: response.request,
		response,
		description: typeof description === "string" ? description : JSON.stringify(description)
	}) })));
	const withResponse = (config) => (f) => {
		const withOptionalResponse = config?.includeResponse ? (response) => map(f(response), (a) => [a, response]) : (response) => f(response);
		return options?.transformClient ? (request) => flatMap(flatMap(options.transformClient(httpClient), (client) => client.execute(request)), withOptionalResponse) : (request) => flatMap(httpClient.execute(request), withOptionalResponse);
	};
	const __encodePathParam = (name, value, style, explode) => {
		const encode = (value) => {
			if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") throw new TypeError("Path parameters must be scalars or arrays of scalars");
			return encodeURIComponent(String(value)).replace(/[!'()*]/g, (char) => "%" + char.charCodeAt(0).toString(16).toUpperCase());
		};
		const values = Array.isArray(value) ? value.map(encode) : [encode(value)];
		if (values.length === 0) throw new TypeError("Path parameter arrays must be non-empty");
		switch (style) {
			case "simple": {
				const result = values.join(",");
				if (result === "") throw new TypeError("Path parameters must be non-empty");
				return result;
			}
			case "label": return "." + values.join(explode ? "." : ",");
			case "matrix": {
				const prefix = ";" + encode(name);
				return explode ? values.map((value) => prefix + (value === "" ? "" : "=" + value)).join("") : prefix + "=" + values.join(",");
			}
		}
	};
	const __makePathRequest = (method, parameters, getPath) => suspend(() => {
		const fail$6 = (description, cause) => fail(new HttpClientError({ reason: new InvalidUrlError({
			request: method(""),
			cause,
			description
		}) }));
		if (parameters.some((value) => typeof value === "string" && (value === "" || /^(?:\.|%2e){1,2}$/i.test(value)))) return fail$6("Path parameters must be non-empty and cannot be dot segments");
		let path;
		try {
			path = getPath();
		} catch (cause) {
			return fail$6("Failed to encode path parameter", cause);
		}
		if (path.split("/").some((segment) => /^(?:\.|%2e){1,2}$/i.test(segment))) return fail$6("Request paths cannot contain dot segments");
		return succeed(method(path));
	});
	const decodeSuccess = (schema) => (response) => schemaBodyJson(schema)(response);
	const decodeError = (tag, schema) => (response) => flatMap(schemaBodyJson(schema)(response), (cause) => fail(GitHubClientError(tag, cause, response)));
	return {
		httpClient,
		"gitGetRef": (owner, repo, ref, options) => __makePathRequest(get, [
			owner,
			repo,
			ref
		], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/ref/" + __encodePathParam("ref", ref, "simple", false)).pipe(flatMap((request) => request.pipe(withResponse(options?.config)(matchStatus({
			"2xx": decodeSuccess(GitGetRef200),
			"404": decodeError("GitGetRef404", GitGetRef404),
			"409": decodeError("GitGetRef409", GitGetRef409),
			orElse: unexpectedStatus
		}))))),
		"gitCreateRef": (owner, repo, options) => __makePathRequest(post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/refs").pipe(flatMap((request) => request.pipe(bodyJsonUnsafe(options.payload), withResponse(options.config)(matchStatus({
			"2xx": decodeSuccess(GitCreateRef201),
			"409": decodeError("GitCreateRef409", GitCreateRef409),
			"422": decodeError("GitCreateRef422", GitCreateRef422),
			orElse: unexpectedStatus
		}))))),
		"gitCreateTag": (owner, repo, options) => __makePathRequest(post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/tags").pipe(flatMap((request) => request.pipe(bodyJsonUnsafe(options.payload), withResponse(options.config)(matchStatus({
			"2xx": decodeSuccess(GitCreateTag201),
			"409": decodeError("GitCreateTag409", GitCreateTag409),
			"422": decodeError("GitCreateTag422", GitCreateTag422),
			orElse: unexpectedStatus
		}))))),
		"gitGetTag": (owner, repo, tagSha, options) => __makePathRequest(get, [
			owner,
			repo,
			tagSha
		], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/git/tags/" + __encodePathParam("tag_sha", tagSha, "simple", false)).pipe(flatMap((request) => request.pipe(withResponse(options?.config)(matchStatus({
			"2xx": decodeSuccess(GitGetTag200),
			"404": decodeError("GitGetTag404", GitGetTag404),
			"409": decodeError("GitGetTag409", GitGetTag409),
			orElse: unexpectedStatus
		}))))),
		"reposCreateRelease": (owner, repo, options) => __makePathRequest(post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases").pipe(flatMap((request) => request.pipe(bodyJsonUnsafe(options.payload), withResponse(options.config)(matchStatus({
			"2xx": decodeSuccess(ReposCreateRelease201),
			"404": decodeError("ReposCreateRelease404", ReposCreateRelease404),
			"422": decodeError("ReposCreateRelease422", ReposCreateRelease422),
			orElse: unexpectedStatus
		}))))),
		"reposGenerateReleaseNotes": (owner, repo, options) => __makePathRequest(post, [owner, repo], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases/generate-notes").pipe(flatMap((request) => request.pipe(bodyJsonUnsafe(options.payload), withResponse(options.config)(matchStatus({
			"2xx": decodeSuccess(ReposGenerateReleaseNotes200),
			"404": decodeError("ReposGenerateReleaseNotes404", ReposGenerateReleaseNotes404),
			orElse: unexpectedStatus
		}))))),
		"reposGetReleaseByTag": (owner, repo, tag, options) => __makePathRequest(get, [
			owner,
			repo,
			tag
		], () => "/repos/" + __encodePathParam("owner", owner, "simple", false) + "/" + __encodePathParam("repo", repo, "simple", false) + "/releases/tags/" + __encodePathParam("tag", tag, "simple", false)).pipe(flatMap((request) => request.pipe(withResponse(options?.config)(matchStatus({
			"2xx": decodeSuccess(ReposGetReleaseByTag200),
			"404": decodeError("ReposGetReleaseByTag404", ReposGetReleaseByTag404),
			orElse: unexpectedStatus
		})))))
	};
};
var GitHubClientErrorImpl = class extends Error$2 {};
const GitHubClientError = (tag, cause, response) => new GitHubClientErrorImpl({
	_tag: tag,
	cause,
	response,
	request: response.request
});
// src/github/client.ts
/** Waits a second, then twice as long each time. If GitHub asks for over a minute, the action fails. */
const retrySchedule$1 = exponential("1 second").pipe(while_(retryAfterAtMost("1 minute")));
/**
* Sends a read again when GitHub is briefly unreachable, or limits how many
* requests it takes. A write isn't sent again, since it may have worked:
* running `narazu/action/promote` again picks up after it.
*/
const retryingReads = (client) => {
	const retrying = retryTransient(client, {
		schedule: retrySchedule$1,
		times: 4
	});
	return make$4((request) => request.method === "GET" ? retrying.execute(request) : client.execute(request));
};
/**
* GitHub's REST API, with one method per operation Narazu calls. The client
* is generated from GitHub's description by `pnpm generate`.
*/
var GitHubClient = class GitHubClient extends Service$1()("narazu/github/GitHubClient") {
	/**
	* Sends the requests with the `HttpClient` in context, to the API of the
	* GitHub the workflow runs on (`GITHUB_API_URL`), with the `token` input.
	*/
	static layerWithoutHttp = effect(GitHubClient, gen(function* () {
		const token = make$8(yield* input("token"));
		const apiUrl = yield* String$2("GITHUB_API_URL").pipe(withDefault("https://api.github.com"));
		const client = mapRequest$1(retryingReads(yield* HttpClient), (request) => request.pipe(prependUrl(apiUrl), bearerToken(token), setHeaders({
			accept: "application/vnd.github+json",
			"x-github-api-version": GITHUB_API_VERSION,
			"user-agent": "narazu"
		})));
		return make$2(client);
	}));
	static layer = GitHubClient.layerWithoutHttp.pipe(provide$1(layer));
};
// src/github/errors.ts
/** GitHub answered 401 or 403: the token can't do what Narazu asked. */
var GitHubNotAllowed = class extends TaggedError$1()("GitHubNotAllowed", { status: Int }) {
	get message() {
		return `GitHub answered ${this.status}: the \`token\` input isn't allowed to. Give the job \`contents: write\`, or pass a token that can.`;
	}
};
/** GitHub answered another status, with its own explanation when it gave one. */
var GitHubAnswered = class extends TaggedError$1()("GitHubAnswered", {
	status: Int,
	explanation: Option(String$1),
	/** Each field's problem, for a request GitHub found invalid. */
	problems: ArraySchema(String$1)
}) {
	get message() {
		const explanation = match(this.explanation, {
			onNone: () => "",
			onSome: (explanation) => `: ${replace(explanation, /\.$/, "")}`
		});
		const problems = isReadonlyArrayNonEmpty(this.problems) ? `: ${join(this.problems, "; ")}` : "";
		return `GitHub answered ${this.status}${explanation}${problems}.`;
	}
};
/** GitHub's answer isn't what its API description says. */
var GitHubUnreadable = class extends TaggedError$1()("GitHubUnreadable", {
	problem: String$1,
	cause: Defect()
}) {
	get message() {
		return `GitHub answered something Narazu can't read: ${this.problem}`;
	}
};
/** The request didn't reach GitHub, or no answer came back. */
var GitHubUnreachable = class extends TaggedError$1()("GitHubUnreachable", {
	problem: String$1,
	cause: Defect()
}) {
	get message() {
		return `Narazu couldn't reach GitHub (${this.problem}).`;
	}
};
/** GitHub answered 404: the repository isn't there, or the `token` input can't see it. */
var GitHubRepositoryNotFound = class extends TaggedError$1()("GitHubRepositoryNotFound", { repository: String$1 }) {
	get message() {
		return `GitHub can't find the repository ${this.repository}, or the \`token\` input can't see it.`;
	}
};
/** Why a request to GitHub failed. */
const GitHubFailure = Union([
	GitHubNotAllowed,
	GitHubAnswered,
	GitHubUnreadable,
	GitHubUnreachable
]);
/**
* Why a request with the generated client failed: an answer the operation
* documents, another status, an answer Narazu can't read, or no answer.
*/
const githubFailure = (error) => {
	if (isTagged(error, "SchemaError")) return new GitHubUnreadable({
		problem: error.message,
		cause: error
	});
	if (!isTagged(error, "HttpClientError")) return answered(error.response.status, error.cause);
	if (error.reason._tag !== "StatusCodeError") return new GitHubUnreachable({
		problem: error.message,
		cause: error
	});
	return answered(error.reason.response.status, {});
};
const answered = (status, refusal) => status === 401 || status === 403 ? new GitHubNotAllowed({ status }) : new GitHubAnswered({
	status,
	explanation: fromUndefinedOr(refusal.message),
	problems: map$1(refusal.errors ?? [], (problem) => getOrElse(fromUndefinedOr(problem.message), () => join(filter([problem.field, problem.code], isNotUndefined), " ")))
});
// src/publisher.ts
/**
* Narazu couldn't check whether the publisher has the release already, so
* it didn't write it, to write each release once.
*/
var ExistingReleaseUnreadable = class extends TaggedError$1()("ExistingReleaseUnreadable", { reason: GitHubFailure }) {
	get message() {
		return `It looks for an earlier run's release of the tag first, and couldn't: ${this.reason.message}`;
	}
};
/**
* A publisher couldn't write the release. The reason says why. Its message,
* which says what to do about it, is kept in the ledger as the publication's
* problem.
*/
var PublishError = class extends TaggedError$1()("PublishError", {
	/** The release's Git tag, which the publisher shows it by. */
	tag: String$1,
	reason: Union([
		...GitHubFailure.members,
		GitHubRepositoryNotFound,
		ExistingReleaseUnreadable
	])
}) {
	get message() {
		return `Narazu couldn't create the release ${this.tag}. ${this.reason.message}`;
	}
};
/**
* The publishers: every backend under `backends` other than the ledger,
* among those that can publish. In the order they're configured.
*/
var Publishers = class Publishers extends Service$1()("narazu/Publishers") {
	/** When the configuration has no publishers. */
	static none = succeed$2(Publishers, []);
};
// src/backends/github/publisher.ts
/**
* GitHub Releases as a publisher: each promoted release becomes a GitHub
* release on its tag, in the repository the workflow runs in, with notes
* GitHub writes: its pull requests, and a link that compares it with the
* release it's based on.
*/
const GITHUB_RELEASES = "GitHub Releases";
/**
* The GitHub Releases publisher, for the repository the workflow runs in
* (`GITHUB_REPOSITORY`), whose versions' tags start with `tagPrefix`. A
* release is found by its tag, so one that's there already, from an earlier
* run, isn't written again.
*/
const githubPublisher = (tagPrefix) => gen(function* () {
	const client = yield* GitHubClient;
	const { owner, name } = yield* repository;
	/**
	* The release couldn't be written, because of the request's failure. An
	* answer with the `notFound` tag means the repository isn't there.
	*/
	const failed = (tag, notFound) => (error) => new PublishError({
		tag,
		reason: isTagged(error, notFound) ? new GitHubRepositoryNotFound({ repository: `${owner}/${name}` }) : githubFailure(error)
	});
	const existing = (tag) => client.reposGetReleaseByTag(owner, name, tag, void 0).pipe(asSome, catchTag("ReposGetReleaseByTag404", () => succeedNone), mapError((error) => new PublishError({
		tag,
		reason: new ExistingReleaseUnreadable({ reason: githubFailure(error) })
	})));
	/**
	* The tag of the version the release is based on, if the repository has
	* it. The first release's base, the initial version, has none.
	*/
	const baseTag = (snapshot) => {
		const tag = tagFor(snapshot.versions.base, tagPrefix);
		return client.gitGetRef(owner, name, `tags/${tag}`, void 0).pipe(as(some(tag)), catchTag("GitGetRef404", () => succeedNone), mapError((error) => new PublishError({
			tag: snapshot.promotion.tag,
			reason: githubFailure(error)
		})));
	};
	/**
	* GitHub's notes for the release, from the base's tag. Without one,
	* GitHub compares with its own latest release, or lists everything.
	*/
	const notes = (snapshot) => gen(function* () {
		const previous = yield* baseTag(snapshot);
		return (yield* client.reposGenerateReleaseNotes(owner, name, { payload: match(previous, {
			onNone: () => ({ tag_name: snapshot.promotion.tag }),
			onSome: (tag) => ({
				tag_name: snapshot.promotion.tag,
				previous_tag_name: tag
			})
		}) }).pipe(mapError(failed(snapshot.promotion.tag, "ReposGenerateReleaseNotes404")))).body;
	});
	const create = (snapshot) => gen(function* () {
		const body = yield* notes(snapshot);
		return yield* client.reposCreateRelease(owner, name, { payload: {
			tag_name: snapshot.promotion.tag,
			name: snapshot.promotion.tag,
			body,
			make_latest: "legacy"
		} }).pipe(mapError(failed(snapshot.promotion.tag, "ReposCreateRelease404")));
	});
	return {
		name: "github",
		title: GITHUB_RELEASES,
		publish: (snapshot) => gen(function* () {
			const found = yield* existing(snapshot.promotion.tag);
			if (isSome(found)) return found.value.html_url;
			return (yield* create(snapshot)).html_url;
		})
	};
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/graphqlHeaders.js
const HeadersSchema = /*#__PURE__*/ Record(String$1, String$1).pipe(/*#__PURE__*/ decodeTo(/*#__PURE__*/ declare(isHeaders), {
	decode: /*#__PURE__*/ transform(fromInput$1),
	encode: /*#__PURE__*/ transform((headers) => ({ ...headers }))
}));
/**
* Parses a `Retry-After` header value, either whole seconds or an HTTP date,
* into a `Duration` measured from `now` (epoch milliseconds). Anything else,
* such as `1.5` or `-1`, yields `undefined`.
*/
const parseRetryAfter = (value, now) => {
	if (value === void 0) return void 0;
	const retryAfter = parseRetryAfter$2(value);
	return isSuccess(retryAfter) ? retryAfterDelay$1(retryAfter.success, now) : void 0;
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQLClientError.js
const TypeId$3 = "~effect/graphql/GraphQLClientError";
/**
* One entry of a GraphQL response's `errors` array, as described by the
* GraphQL specification.
*
* **Details**
*
* `path[0]` is the response key the error belongs to, which is the alias when
* the document used one, so callers can match an error to the field it hit.
* Unknown top-level fields are preserved as JSON values, including GitHub's
* `type` field.
*
* **Example** (Finding which alias an error belongs to)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
* import { GraphQLClientError } from "effect/graphql"
*
* const error = Schema.decodeUnknownSync(GraphQLClientError.GraphQLError)({
*   message: "Could not resolve to a Repository",
*   path: ["missing", "issues"],
*   type: "NOT_FOUND"
* })
*
* error.path?.[0] // => "missing"
* ```
*
* @stability experimental
* @category schemas
* @since 4.0.0
*/
const GraphQLError = /*#__PURE__*/ StructWithRest(/*#__PURE__*/ Struct({
	message: String$1,
	locations: /*#__PURE__*/ optional(/*#__PURE__*/ ArraySchema(/*#__PURE__*/ Struct({
		line: Number$1,
		column: Number$1
	}))),
	path: /*#__PURE__*/ optional(/*#__PURE__*/ ArraySchema(/*#__PURE__*/ Union([String$1, Number$1]))),
	extensions: /*#__PURE__*/ optional(/*#__PURE__*/ Record(String$1, Json))
}), [/*#__PURE__*/ Record(String$1, Json)]);
/**
* The server answered with a non-empty `errors` array.
*
* **Details**
*
* Queries and mutations fail even when partial `data` is present, since a
* field error's `null` cannot be distinguished from a genuine `null`. Use
* `{ partial: true }` to receive decoded `{ data, errors }` instead.
*
* On this error, `data` is raw. `GraphQLError.path[0]` identifies the response
* key (or alias). Non-2xx HTTP responses with a GraphQL body and `errors`
* also use this reason rather than `TransportError`, even when they carry
* `data` and the call used `{ partial: true }`.
*
* `status` and `headers` are the HTTP status and response headers, as the
* transport reported them and middleware left them. Headers use
* `Headers.Headers` at runtime and encode as a plain string record.
* Decoding restores the normalized header collection. Both are unset over
* graphql-ws, and `status` is unset for graphql-sse events. `retryAfter`
* parses the `Retry-After` response header as whole seconds or an HTTP date,
* measured from `Date.now()` when the error is constructed. `isRetryable` is
* true for HTTP status `429` or `500`–`599`, and for any response with a
* valid `Retry-After`, whatever its status. It is false otherwise, including
* when there is no status.
*
* For queries and mutations, callers opt into retries with `Effect.retry`,
* and should wait for `retryAfter` when it is set. With
* `GraphQLClient.pages`, retry each page's call, not the stream:
* `Stream.retry` starts again from the first page. Subscriptions retry a
* retryable `ResponseError` on their own, by resubscribing. graphql-sse events
* carry the stream response's headers, so an event with `errors` is retried
* when that response had a valid `Retry-After`, and ends the stream
* otherwise.
*
* **Example** (Inspecting the errors of a failed call)
*
* ```ts import.meta.vitest
* import { GraphQLClientError } from "effect/graphql"
*
* const reason = new GraphQLClientError.ResponseError({
*   errors: [{ message: "Not found", path: ["repository"] }],
*   data: { repository: null },
*   status: 200
* })
*
* reason.isRetryable // => false
* reason.status // => 200
* reason.errors.map((error) => error.path?.[0]) // => ["repository"]
* ```
*
* **Example** (Retrying a call on retryable errors)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* import { GraphQLClientError } from "effect/graphql"
*
* const call = Effect.fail(new GraphQLClientError.GraphQLClientError({
*   operation: "Viewer",
*   reason: new GraphQLClientError.ResponseError({
*     errors: [{ message: "Query timed out" }],
*     status: 502
*   })
* }))
*
* const retried = Effect.retry(call, {
*   while: (error) => error.reason.isRetryable,
*   times: 3
* })
* ```
*
* @stability experimental
* @category errors
* @since 4.0.0
*/
var ResponseError = class extends (/*#__PURE__*/ TaggedError$1("effect/graphql/GraphQLClientError/ResponseError")("ResponseError", {
	errors: /*#__PURE__*/ NonEmptyArray(GraphQLError),
	data: /*#__PURE__*/ optional(Json),
	extensions: /*#__PURE__*/ optional(/*#__PURE__*/ Record(String$1, Json)),
	status: /*#__PURE__*/ optional(Int),
	headers: /*#__PURE__*/ optional(HeadersSchema)
})) {
	/**
	* `true` for HTTP status `429` or `500`–`599`, or when the response has a
	* `Retry-After` header that parses, at any status, including a graphql-sse
	* event whose stream response had one; `false` otherwise, including when
	* there is no status and no `Retry-After`. Use this as the `while` predicate
	* of `Effect.retry` on the call, and {@link retryAfter} as the delay when it
	* is set. Subscriptions resubscribe on it.
	*
	* @since 4.0.0
	*/
	get isRetryable() {
		if (this.retryAfter !== void 0) return true;
		return this.status !== void 0 && isRetryableStatus(this.status);
	}
	#retryAfter = /*#__PURE__*/ parseRetryAfter(this.headers?.["retry-after"], /*#__PURE__*/ Date.now());
	/**
	* The `Retry-After` response header parsed as whole seconds or an HTTP
	* date. An HTTP date is measured from `Date.now()` when the error is
	* constructed, so every read returns the same delay. Missing or invalid
	* values yield `undefined`. `Effect.retry` does not apply this delay
	* automatically.
	*
	* @since 4.0.0
	*/
	get retryAfter() {
		return this.#retryAfter;
	}
	get message() {
		return this.errors.map((error) => error.message).join("; ");
	}
};
const retryableStandardCloseCodes = /*#__PURE__*/ new Set([
	1e3,
	1001,
	1005,
	1006,
	1012,
	1013,
	1014
]);
const fatalGraphQLWsCloseCodes = /*#__PURE__*/ new Set([
	4400,
	4401,
	4403,
	4406,
	4409,
	4429,
	4500
]);
/**
* Tests whether a WebSocket close code is fatal, meaning a `TransportError`
* carrying it is not retryable.
*
* **Details**
*
* Fatal codes are every standard `1xxx` code except `1000`, `1001`, `1005`,
* `1006`, `1012`, `1013` and `1014`, plus the graphql-ws codes `4400` (bad
* request), `4401` (unauthorized), `4403` (forbidden), `4406` (subprotocol
* not acceptable), `4409` (subscriber already exists), `4429` (too many
* initialisation requests) and `4500` (internal server error). Any other code
* is retryable.
*
* `4403` is fatal because reconnecting with the same credentials is refused
* again.
*
* **Example** (Checking close codes)
*
* ```ts import.meta.vitest
* import { GraphQLClientError } from "effect/graphql"
*
* GraphQLClientError.isFatalCloseCode(1006) // => false
* GraphQLClientError.isFatalCloseCode(1011) // => true
* GraphQLClientError.isFatalCloseCode(4401) // => true
* ```
*
* @stability experimental
* @category predicates
* @since 4.0.0
*/
const isFatalCloseCode = (code) => code >= 1e3 && code < 2e3 ? !retryableStandardCloseCodes.has(code) : fatalGraphQLWsCloseCodes.has(code);
const isRetryableStatus = (status) => status === 429 || status >= 500 && status < 600;
/**
* The client could not get a GraphQL response from the server: a network
* failure, an HTTP response that is not a GraphQL response, a non-2xx HTTP
* response whose GraphQL body has no `errors`, or a closed WebSocket
* connection.
*
* **Details**
*
* - `status` and `headers` are only set for an HTTP response that is not a
*   GraphQL response, or a non-2xx GraphQL response without `errors`.
*   Headers use `Headers.Headers` at runtime and encode as a plain string
*   record; decoding restores the header collection.
* - `retryAfter` comes from the `Retry-After` header (whole seconds or an
*   HTTP date) and is encoded as milliseconds. When it is set, the error is
*   retryable at any status, unless the close code is fatal.
* - `closeCode` is set when a WebSocket connection closed. See
*   {@link isFatalCloseCode} for the codes that are not retryable.
* - `fatal: true` marks a failure that retrying cannot fix, such as an
*   operation on a graphql-ws transport whose scope has closed.
* - `cause` holds the original error, such as the `HttpClientError`. Once
*   encoded it shrinks to `{ name, message }`, the standard `Schema.Defect`
*   behaviour.
*
* **Example** (Retryability of transport failures)
*
* ```ts import.meta.vitest
* import { GraphQLClientError } from "effect/graphql"
*
* new GraphQLClientError.TransportError({ description: "ECONNREFUSED" }).isRetryable // => true
* new GraphQLClientError.TransportError({ description: "503", status: 503 }).isRetryable // => true
* new GraphQLClientError.TransportError({ description: "404", status: 404 }).isRetryable // => false
* new GraphQLClientError.TransportError({ description: "closed", closeCode: 4401 }).isRetryable // => false
* new GraphQLClientError.TransportError({ description: "shut down", fatal: true }).isRetryable // => false
* ```
*
* @stability experimental
* @category errors
* @since 4.0.0
*/
var TransportError = class TransportError extends (/*#__PURE__*/ TaggedError$1("effect/graphql/GraphQLClientError/TransportError")("TransportError", {
	description: String$1,
	status: /*#__PURE__*/ optional(Int),
	headers: /*#__PURE__*/ optional(HeadersSchema),
	retryAfter: /*#__PURE__*/ optional(DurationFromMillis),
	closeCode: /*#__PURE__*/ optional(Int),
	fatal: /*#__PURE__*/ optional(Boolean),
	cause: /*#__PURE__*/ optional(/*#__PURE__*/ Defect())
})) {
	/**
	* `true` for a network failure (no `status`), a `429` or `500`–`599`
	* status, a `retryAfter` at any status, and any close code that is not
	* fatal (see {@link isFatalCloseCode}). An error marked `fatal` or with a
	* fatal close code is never retryable. When retrying, wait for
	* `retryAfter` when it is set.
	*
	* @since 4.0.0
	*/
	get isRetryable() {
		if (this.fatal === true) return false;
		if (this.closeCode !== void 0 && isFatalCloseCode(this.closeCode)) return false;
		if (this.retryAfter !== void 0) return true;
		return this.status === void 0 || isRetryableStatus(this.status);
	}
	get message() {
		return this.description;
	}
	/**
	* Converts an `HttpClientError` into a `TransportError`, reading `status`,
	* `headers` (as `Headers.Headers`) and `Retry-After` from the response
	* when there is one.
	*
	* **Details**
	*
	* `Retry-After` is read as whole seconds or an HTTP date; any other value
	* is ignored. An HTTP date is measured from `options.now` (epoch
	* milliseconds), which defaults to `Date.now()`. Transports pass the Effect
	* clock's time when the response arrives.
	*
	* @since 4.0.0
	*/
	static fromHttpClientError(error, options) {
		const response = error.response;
		return new TransportError({
			description: error.message,
			status: response?.status,
			headers: response?.headers,
			retryAfter: parseRetryAfter(response?.headers["retry-after"], options?.now ?? Date.now()),
			cause: error
		});
	}
};
/**
* The variables Schema rejected the input, so nothing was sent.
*
* @stability experimental
* @category errors
* @since 4.0.0
*/
var EncodeError = class extends (/*#__PURE__*/ TaggedError$1("effect/graphql/GraphQLClientError/EncodeError")("EncodeError", { description: String$1 })) {
	/**
	* An `EncodeError` is never retryable.
	*
	* @since 4.0.0
	*/
	get isRetryable() {
		return false;
	}
	get message() {
		return this.description;
	}
};
/**
* The response was not a GraphQL response, or `data` did not match the result
* Schema.
*
* **Details**
*
* `data: null` without `errors` also produces a `DecodeError` for a 2xx
* response or a result without an HTTP status, since `ResponseError`
* requires a non-empty errors array. On a non-2xx response it is a
* `TransportError`.
*
* @stability experimental
* @category errors
* @since 4.0.0
*/
var DecodeError = class extends (/*#__PURE__*/ TaggedError$1("effect/graphql/GraphQLClientError/DecodeError")("DecodeError", { description: String$1 })) {
	/**
	* A `DecodeError` is never retryable.
	*
	* @since 4.0.0
	*/
	get isRetryable() {
		return false;
	}
	get message() {
		return this.description;
	}
};
/**
* Cursor paging could not continue. Only `GraphQLClient.pages` and
* `GraphQLClient.items` raise it, when a connection becomes `null` on a page
* after the first, or when `hasNextPage` is `true` but `endCursor` is `null`
* or did not advance.
*
* **Details**
*
* `cursor` is the last cursor that was sent, `null` on the first page.
*
* @stability experimental
* @category errors
* @since 4.0.0
*/
var PaginationError = class extends (/*#__PURE__*/ TaggedError$1("effect/graphql/GraphQLClientError/PaginationError")("PaginationError", {
	description: String$1,
	cursor: /*#__PURE__*/ NullOr(String$1)
})) {
	/**
	* A `PaginationError` is never retryable.
	*
	* @since 4.0.0
	*/
	get isRetryable() {
		return false;
	}
	get message() {
		return this.description;
	}
};
const httpReason = (reason) => reason._tag === "ResponseError" || reason._tag === "TransportError" ? reason : void 0;
/**
* The error every `GraphQLClient` method fails with. It names the operation
* and carries one of the five reasons; `cause` is the reason itself.
*
* **Example** (Retrying only what is retryable)
*
* ```ts import.meta.vitest
* import { Duration, Schema } from "effect"
* import { GraphQLClientError } from "effect/graphql"
*
* const error = new GraphQLClientError.GraphQLClientError({
*   operation: "Viewer",
*   reason: new GraphQLClientError.TransportError({
*     description: "503 Service Unavailable",
*     status: 503,
*     retryAfter: Duration.seconds(30)
*   })
* })
*
* error.isRetryable // => true
* error.retryAfter // => Duration.seconds(30)
*
* // Errors round-trip through their Schema
* const encoded = Schema.encodeSync(GraphQLClientError.GraphQLClientError)(error)
* Schema.decodeUnknownSync(GraphQLClientError.GraphQLClientError)(encoded).reason._tag // => "TransportError"
* ```
*
* @stability experimental
* @category errors
* @since 4.0.0
*/
var GraphQLClientError = class extends (/*#__PURE__*/ TaggedError$1(TypeId$3)("GraphQLClientError", {
	operation: String$1,
	reason: /*#__PURE__*/ Union([
		ResponseError,
		TransportError,
		EncodeError,
		DecodeError,
		PaginationError
	])
})) {
	/**
	* Marks this value as a GraphQL client error for runtime guards.
	*
	* @stability experimental
	* @since 4.0.0
	*/
	[TypeId$3] = TypeId$3;
	/**
	* The reason, exposed as the error's cause.
	*
	* @since 4.0.0
	*/
	cause = this.reason;
	/**
	* Delegates to the reason's `isRetryable`.
	*
	* @since 4.0.0
	*/
	get isRetryable() {
		return this.reason.isRetryable;
	}
	/**
	* The `Retry-After` hint of a `ResponseError` or `TransportError` reason,
	* if any. Use it as the delay when retrying on {@link isRetryable}.
	*
	* @since 4.0.0
	*/
	get retryAfter() {
		return httpReason(this.reason)?.retryAfter;
	}
	/**
	* The HTTP status of a `ResponseError` or `TransportError` reason, if any.
	*
	* @since 4.0.0
	*/
	get status() {
		return httpReason(this.reason)?.status;
	}
	/**
	* The response headers of a `ResponseError` or `TransportError` reason, if
	* any.
	*
	* @since 4.0.0
	*/
	get headers() {
		return httpReason(this.reason)?.headers;
	}
	get message() {
		return `${this.operation}: ${this.reason._tag}: ${this.reason.message}`;
	}
};
/**
* Tests whether a value is a {@link GraphQLClientError}.
*
* @stability experimental
* @category guards
* @since 4.0.0
*/
const isGraphQLClientError = (u) => hasProperty(u, TypeId$3);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/internal/graphql.js
/**
* Builds a response error with raw data and transport metadata.
*
* @internal
*/
const responseError = (result, errors) => new ResponseError({
	errors,
	...result?.data === void 0 ? {} : { data: result.data },
	...result?.extensions === void 0 ? {} : { extensions: result.extensions },
	...result?.status === void 0 ? {} : { status: result.status },
	...result?.headers === void 0 ? {} : { headers: result.headers }
});
/** A result without an HTTP status, such as a graphql-ws event, counts as 2xx. */
const isStatusOk = (result) => result.status === void 0 || result.status >= 200 && result.status < 300;
/**
* Raw responses for partial results, used by resolvers to preserve error
* metadata. Mock client results have no entry.
*
* @internal
*/
const partialResponses = /*#__PURE__*/ new WeakMap();
/**
* Joins two printed pieces, adding a space only where two non-punctuators
* would otherwise touch. This is the generator printer's rule, so joining a
* generated template reproduces the printed document exactly.
*/
const concat = (left, right) => /[\w"-]$/.test(left) && /^[\w"-]/.test(right) ? `${left} ${right}` : left + right;
const concatAll = (pieces) => pieces.reduce(concat, "");
/** Renders template parts, prefixing every name (the odd entries). */
const renderParts = (parts, prefix) => parts.map((part, i) => i % 2 === 1 ? prefix + part : part).join("");
const isShared = (fragment) => fragment.body.length <= 1;
/**
* Renders the template once per prefix. The empty prefix renders it as
* written; any other prefix renames variables and per-slice fragments and
* aliases root fields to the prefixed response key.
*/
const render = (kind, name, template, prefixes) => concatAll([
	kind,
	name,
	template.variables.length === 0 ? "" : `(${concatAll(prefixes.flatMap((prefix) => template.variables.map((variable) => `$${prefix}${variable.name}:${variable.body}`)))})`,
	template.directives === void 0 ? "" : renderParts(template.directives, ""),
	`{${concatAll(prefixes.flatMap((prefix) => template.selections.map((selection) => {
		const key = prefix === "" ? selection.alias : `${prefix}${selection.alias ?? selection.name}`;
		return `${key === void 0 ? "" : `${key}:`}${selection.name ?? ""}${renderParts(selection.body, prefix)}`;
	})))}}`,
	...template.fragments.flatMap((fragment) => (isShared(fragment) ? [""] : prefixes).map((prefix) => concatAll([
		"fragment",
		prefix + fragment.name,
		renderParts(fragment.body, prefix)
	])))
]);
/**
* Joins a template into the document it was split from.
*
* @internal
*/
const joinTemplate = (kind, name, template) => render(kind, name, template, [""]);
/**
* Why the template can't be sliced for any prefixes, if it can't: an operation
* directive references a variable, or a root selection is a fragment spread or
* inline fragment.
*
* @internal
*/
const templateUnsliceableReason = (template) => {
	if (template.directives !== void 0 && template.directives.length > 1) return "its operation directives reference variables";
	if (template.selections.some((selection) => selection.name === void 0)) return "it has a fragment spread or inline fragment at the root";
};
/**
* Renders one operation that repeats the template once per prefix. Each
* slice's variables, root response keys and per-slice fragments are renamed
* with its prefix; operation directives and shared fragments appear once.
* Prefixes must start a GraphQL name, and none may be a prefix of another.
*
* Throws rather than producing an invalid document when the template is
* unsliceable (see {@link templateUnsliceableReason}) or a renamed fragment
* would take a shared fragment's name.
*
* @internal
*/
const renderSlices = (kind, name, template, prefixes) => {
	const shared = new Set(template.fragments.filter(isShared).map((fragment) => fragment.name));
	const collision = template.fragments.flatMap((fragment) => isShared(fragment) ? [] : prefixes.map((prefix) => prefix + fragment.name)).find((renamed) => shared.has(renamed));
	const reason = templateUnsliceableReason(template) ?? (collision === void 0 ? void 0 : `fragment ${collision} would collide with a shared fragment`);
	if (reason !== void 0) throw new Error(`Cannot render slices of operation ${name}: ${reason}`);
	return render(kind, name, template, prefixes);
};
/**
* Forces POST for alias batches to avoid GET URL length limits.
*
* @internal
*/
const ForcePost = /*#__PURE__*/ Reference("effect/graphql/ForcePost", { defaultValue: () => false });
/**
* Carries a {@link ResolvedUrl} from a resolver batch to the transport. The
* client clears it while middleware run, so calls they make resolve their
* own URL.
*
* @internal
*/
const ResolvedUrl = /*#__PURE__*/ Reference("effect/graphql/ResolvedUrl", { defaultValue: () => void 0 });
/**
* JSON with object keys sorted, so equal JSON values give equal strings.
*
* @internal
*/
const canonicalJson = (value) => JSON.stringify(value, (_, value) => value !== null && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]])) : value);
/**
* Shared variable encoding, result decoding and client error mapping.
*
* @internal
*/
const makeCodec = (operation) => {
	const fail$5 = (reason) => new GraphQLClientError({
		operation: operation.name,
		reason
	});
	const schemaFail = (make) => (error) => fail(fail$5(make(error.message)));
	const encode = encodeEffect(operation.variables);
	const decode = decodeUnknownEffect(operation.result);
	const encodeVariables = (variables) => catch_(encode(variables ?? {}), schemaFail((description) => new EncodeError({ description })));
	const decodeData = (data) => catch_(decode(data), schemaFail((description) => new DecodeError({ description })));
	const failResponse = (result) => {
		const errors = result.errors ?? [];
		if (isReadonlyArrayNonEmpty(errors)) return fail(fail$5(responseError(result, errors)));
		if (isStatusOk(result)) return fail(fail$5(new DecodeError({ description: "data is null or missing without errors" })));
		return clockWith$1((clock) => fail(fail$5(new TransportError({
			description: `HTTP ${result.status} response without GraphQL errors`,
			status: result.status,
			headers: result.headers,
			retryAfter: parseRetryAfter(result.headers?.["retry-after"], clock.currentTimeMillisUnsafe())
		}))));
	};
	const decodeStrict = (result) => !isStatusOk(result) || isReadonlyArrayNonEmpty(result.errors ?? []) || result.data === null || result.data === void 0 ? failResponse(result) : decodeData(result.data);
	const decodePartial = (result) => {
		if (!isStatusOk(result) || result.data === null || result.data === void 0) return failResponse(result);
		return map(decodeData(result.data), (data) => {
			const partial = {
				data,
				errors: result.errors ?? []
			};
			partialResponses.set(partial, result);
			return partial;
		});
	};
	return {
		fail: fail$5,
		schemaFail,
		encodeVariables,
		failResponse,
		decodeStrict,
		decodePartial
	};
};
/**
* Client batch runners (middleware and protocol, using POST) and URLs for
* resolver grouping. Mock and custom methods are not registered.
*
* @internal
*/
const rawExecutors = /*#__PURE__*/ new WeakMap();
/**
* Splits a batched response, removing prefixes from root keys and error paths.
* Returns undefined if an error matches no slice or data is null or missing.
*
* @internal
*/
const splitSlices = (result, template, prefixes) => {
	const sliceErrors = prefixes.map(() => []);
	for (const error of result.errors ?? []) {
		const key = error.path?.[0];
		const index = typeof key === "string" ? prefixes.findIndex((prefix) => key.startsWith(prefix)) : -1;
		if (index === -1) return void 0;
		sliceErrors[index].push({
			...error,
			path: [key.slice(prefixes[index].length), ...error.path.slice(1)]
		});
	}
	if (result.data === null || result.data === void 0) return void 0;
	const data = result.data;
	return prefixes.map((prefix, i) => {
		const sliceData = {};
		for (const selection of template.selections) {
			const key = selection.alias ?? selection.name;
			if (Object.hasOwn(data, prefix + key)) sliceData[key] = data[prefix + key];
		}
		return {
			...result,
			data: sliceData,
			errors: sliceErrors[i]
		};
	});
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQL.js
/**
* Typed GraphQL operations for `GraphQLGroup` and `GraphQLClient.make`,
* written by hand or generated by `@effect/graphql-generator`.
*
* Includes the generator's lenient decoders, {@link otherTypename} and
* {@link enumLiterals}.
*
* @stability experimental
* @since 4.0.0
*/
const TypeId$2 = "~effect/graphql/GraphQL";
const Proto$1 = {
	[TypeId$2]: TypeId$2,
	pipe() {
		return pipeArguments(this, arguments);
	},
	middleware(middleware) {
		return makeProto$1({
			...this,
			middlewares: [...this.middlewares, middleware]
		});
	}
};
const makeProto$1 = (fields) => Object.assign(Object.create(Proto$1), fields);
const makeOperation = (kind) => (name, options) => makeProto$1({
	kind,
	name,
	document: typeof options.document === "string" ? options.document : joinTemplate(kind, name, options.document),
	template: typeof options.document === "string" ? void 0 : options.document,
	variables: options.variables === void 0 ? Struct({}) : isSchema(options.variables) ? options.variables : Struct(options.variables),
	result: options.result,
	middlewares: []
});
/**
* Defines a query. The client accepts decoded variables and encodes them
* through their Schema, including custom scalar codecs. `variables` accepts
* struct fields or a Schema; omit it for an operation without variables.
* `document` accepts printed text or a {@link DocumentTemplate}, joined once
* when the operation is defined.
*
* **Example** (A query with variables)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
* import { GraphQL } from "effect/graphql"
*
* const RepoIssues = GraphQL.query("RepoIssues", {
*   document: "query RepoIssues($owner:String!,$name:String!){repository(owner:$owner,name:$name){issues(first:10){nodes{number title}}}}",
*   variables: { owner: Schema.String, name: Schema.String },
*   result: Schema.Struct({
*     repository: Schema.NullOr(Schema.Struct({
*       issues: Schema.Struct({
*         nodes: Schema.NullOr(Schema.Array(Schema.NullOr(Schema.Struct({ number: Schema.Int, title: Schema.String }))))
*       })
*     }))
*   })
* })
*
* RepoIssues.kind // => "query"
* RepoIssues.name // => "RepoIssues"
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const query = /*#__PURE__*/ makeOperation("query");
/**
* Defines a mutation. Same shape as {@link query}.
*
* **Example** (A mutation)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
* import { GraphQL } from "effect/graphql"
*
* const AddComment = GraphQL.mutation("AddComment", {
*   document: "mutation AddComment($subjectId:ID!,$body:String!){addComment(input:{subjectId:$subjectId,body:$body}){clientMutationId}}",
*   variables: { subjectId: Schema.String, body: Schema.String },
*   result: Schema.Struct({ addComment: Schema.NullOr(Schema.Struct({ clientMutationId: Schema.NullOr(Schema.String) })) })
* })
*
* AddComment.kind // => "mutation"
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const mutation = /*#__PURE__*/ makeOperation("mutation");
/**
* The Schema for a GraphQL enum in a result position.
*
* **Details**
*
* It is typed as the declared literals but decodes any string, so a value the
* server adds later does not fail the whole query. Inputs stay strict: the
* generator uses `Schema.Literals` for enums in variables and input objects.
*
* **Example** (An enum that tolerates new values)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
* import { GraphQL } from "effect/graphql"
*
* const IssueState = GraphQL.enumLiterals(["OPEN", "CLOSED"])
*
* Schema.decodeUnknownSync(IssueState)("OPEN") // => "OPEN"
* Schema.decodeUnknownSync(IssueState)("MERGED") // => "MERGED"
* Schema.is(IssueState)(42) // => false
* ```
*
* @stability experimental
* @category schemas
* @since 4.0.0
*/
const enumLiterals = (literals) => refine((_) => true)(String$1).annotate({
	title: `enum(${literals.join(" | ")})`,
	description: `One of ${literals.map((l) => `"${l}"`).join(", ")}, or any string the server adds later`
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQLProtocol.js
/**
* Transports for `GraphQLClient`. They accept encoded requests and return raw
* response bodies with available HTTP status and headers, without schema
* decoding or middleware.
*
* - {@link layerHttp} uses HTTP POST (or GET for queries) and graphql-sse
*   subscriptions, with an optional graphql-ws subscription transport.
* - {@link layerWebSocket} multiplexes all operations over graphql-ws.
*
* {@link makeHttp} and {@link makeWebSocket} construct the same transports as effects.
*
* @stability experimental
* @since 4.0.0
*/
/**
* A raw GraphQL result before schema decoding. Middleware receive it from
* `next` and can read response `extensions`, such as rate-limit costs.
*
* **Details**
*
* `status` and `headers` are transport metadata, not part of the GraphQL
* response body: the client decodes the body without them and then copies
* what the transport reported. Middleware may read or rewrite them, and a
* failed call's `ResponseError` carries the final values. Headers use
* `Headers.Headers` at runtime and encode as a plain string record.
*
* @stability experimental
* @category schemas
* @since 4.0.0
*/
const ExecutionResult = /*#__PURE__*/ Struct({
	data: /*#__PURE__*/ optional(Unknown),
	errors: /*#__PURE__*/ optional(/*#__PURE__*/ ArraySchema(GraphQLError)),
	extensions: /*#__PURE__*/ optional(/*#__PURE__*/ Record(String$1, Json)),
	status: /*#__PURE__*/ optional(Int),
	headers: /*#__PURE__*/ optional(HeadersSchema)
});
/**
* The transport service. `execute` answers a query or mutation with the raw
* JSON body, and `subscribe` turns a subscription into a stream of raw events.
* Both fail only with `TransportError`; GraphQL `errors` are left in the body
* for the client to interpret.
*
* **Details**
*
* Each answer is `{ body, status?, headers? }`. The HTTP transport sets
* `headers` on every answer, including graphql-sse events, and `status` on
* all but graphql-sse events. Headers are `Headers.Headers` values.
* graphql-ws leaves both unset.
*
* **Example** (A scripted transport for tests)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: () => Effect.succeed({ body: { data: { viewer: { login: "tim" } } } }),
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Viewer))
*   return yield* client.Viewer()
* })
*
* await Effect.runPromise(program.pipe(Effect.provide(Scripted))) // => { viewer: { login: "tim" } }
* ```
*
* @stability experimental
* @category services
* @since 4.0.0
*/
var GraphQLProtocol = class extends (/*#__PURE__*/ Service$1()("effect/graphql/GraphQLProtocol")) {};
const graphqlResponseContentType = "application/graphql-response+json";
const jsonContentType = "application/json";
const eventStreamContentType = "text/event-stream";
const isObject = (u) => typeof u === "object" && u !== null && !Array.isArray(u);
const isGraphQLBody = (body) => isObject(body) && ("data" in body || "errors" in body) && (!("errors" in body) || Array.isArray(body.errors)) && (!("data" in body) || body.data === null || isObject(body.data));
const requestBody = (request) => ({
	query: request.query,
	operationName: request.operationName,
	variables: request.variables,
	extensions: request.extensions
});
const postRequest = (url, request, accept) => post(url).pipe(setHeaders(request.headers), setHeader("accept", accept), appendUrlParams(request.urlParams), bodyJsonUnsafe(requestBody(request)));
const graphqlGetParams = /*#__PURE__*/ new Set([
	"query",
	"operationName",
	"variables",
	"extensions"
]);
const getRequest = (url, request, accept) => {
	const hashIndex = url.indexOf("#");
	const hash = hashIndex === -1 ? "" : url.slice(hashIndex);
	const withoutHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
	const queryIndex = withoutHash.indexOf("?");
	const baseUrl = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex);
	const urlParams = [...fromInput(new URLSearchParams(queryIndex === -1 ? "" : withoutHash.slice(queryIndex + 1))), ...request.urlParams].filter(([key]) => !graphqlGetParams.has(key));
	const params = {
		query: request.query,
		operationName: request.operationName
	};
	if (request.variables !== void 0) params.variables = JSON.stringify(request.variables);
	if (request.extensions !== void 0) params.extensions = JSON.stringify(request.extensions);
	return get(baseUrl + hash).pipe(setHeaders(request.headers), setHeader("accept", accept), appendUrlParams(urlParams), setUrlParams(params));
};
const fromHttpClientError = (clock) => (effect) => catch_(effect, (error) => fail(isHttpClientError(error) ? TransportError.fromHttpClientError(error, { now: clock.currentTimeMillisUnsafe() }) : error));
const contentTypeOf = (response) => (response.headers["content-type"] ?? "").toLowerCase();
const readResponse = (response) => {
	const contentType = contentTypeOf(response);
	if (contentType.includes(graphqlResponseContentType)) return response.json;
	if (contentType.includes(jsonContentType)) return flatMap(response.json, (body) => isGraphQLBody(body) ? succeed(body) : as(filterStatusOk(response), body));
	return flatMap(filterStatusOk(response), () => fail(new TransportError({
		description: `Expected a GraphQL response, received ${contentType === "" ? "no Content-Type" : `Content-Type ${contentType}`}`,
		status: response.status,
		headers: response.headers
	})));
};
const readAnswer = (response) => map(readResponse(response), (body) => ({
	body,
	status: response.status,
	headers: response.headers
}));
const errorMessage = (cause) => cause instanceof Error ? cause.message : String(cause);
const sseEvents = (response) => suspend$1(() => {
	const headers = response.headers;
	let retryAfter;
	let complete = false;
	let events = [];
	const parser = makeParser((event) => {
		if (event._tag === "Retry") retryAfter = event.duration;
		else events.push(event);
	}, { dispatchEmptyNamedEvents: true });
	return response.stream.pipe(decodeText(), mapError$1((cause) => new TransportError({
		description: `The graphql-sse stream failed: ${cause.message}`,
		retryAfter,
		cause
	})), mapEffect((text) => {
		const error = parser.feed(text);
		if (error !== void 0) return fail(new TransportError({
			description: error.message,
			cause: error
		}));
		const batch = events;
		events = [];
		return succeed(batch);
	}), flattenIterable, takeWhile((event) => {
		if (event.event === "complete") complete = true;
		return !complete;
	}), filter$1((event) => event.event === "next"), mapEffect((event) => try_$1({
		try: () => ({
			body: JSON.parse(event.data),
			headers
		}),
		catch: (cause) => new TransportError({
			description: `Invalid graphql-sse next event: ${errorMessage(cause)}`,
			cause
		})
	})), concat$1(suspend$1(() => complete ? empty$5 : fail$1(new TransportError({
		description: "The graphql-sse stream ended without a complete event",
		retryAfter
	})))));
});
const makeHttpWith = (options) => {
	const resolve = urlResolver(options.url);
	const urlOf = (request) => ResolvedUrl.use((resolved) => resolved?.resolve === resolve ? succeed(resolved.url) : resolve(request));
	const http = clockWith$1((clock) => HttpClient.useSync((client) => {
		const execute = (request) => flatMap(zip(service(ForcePost), urlOf(request)), ([forcePost, url]) => {
			const toRequest = options.queryMethod === "GET" && request.kind === "query" && !forcePost ? getRequest : postRequest;
			return client.execute(toRequest(url, request, `${graphqlResponseContentType}, ${jsonContentType}`)).pipe(flatMap(readAnswer), fromHttpClientError(clock));
		});
		const subscribe = (request) => unwrap$1(flatMap(urlOf(request), (url) => client.execute(postRequest(url, request, eventStreamContentType)).pipe(flatMap((response) => {
			if (contentTypeOf(response).includes(eventStreamContentType) && response.status >= 200 && response.status < 300) return succeed(sseEvents(response));
			return map(readAnswer(response), succeed$3);
		}), fromHttpClientError(clock))));
		return GraphQLProtocol.of({
			execute,
			subscribe,
			url: resolve
		});
	}));
	const webSocket = options.subscriptions?.webSocket;
	return webSocket === void 0 ? http : zipWith(http, makeWebSocket(webSocket), (http, ws) => GraphQLProtocol.of({
		execute: http.execute,
		subscribe: ws.subscribe,
		url: http.url
	}));
};
const urlResolver = (url) => {
	if (typeof url === "string") return constant(succeed(url));
	if (isEffect(url)) return constant(url);
	return ({ kind, operationName }) => contextWith((context) => succeed(url({
		context,
		kind,
		operationName
	})));
};
/**
* The HTTP transport: queries and mutations are sent as `POST` with a JSON
* body to `url`, using the `HttpClient` in context. Subscriptions use
* graphql-sse distinct mode on the same URL, or graphql-ws when
* `subscriptions.webSocket` is set.
*
* **Details**
*
* With `queryMethod: "GET"` (default `"POST"`), queries are sent as `GET`
* with no body: `query` and `operationName` become URL params, plus
* `variables` and `extensions` as JSON when set. Mutations are always
* `POST`, and so are `GraphQLResolver.aliased` batches. A long query is not
* retried as `POST`.
*
* A request's `headers` and `urlParams`, from the call options or from
* middleware, are applied to every HTTP request. A query string already on
* `url` is kept. On `GET`, the request's `urlParams` come before the GraphQL
* params, which replace any caller param with the same name.
*
* Every response's HTTP `status` is passed to the client as
* `ExecutionResult.status`, and a call that fails with GraphQL `errors`
* reports it as `ResponseError.status`. Response headers are passed the
* same way, as `ExecutionResult.headers` and `ResponseError.headers`.
*
* A response is a GraphQL response when its `Content-Type` is
* `application/graphql-response+json`, whatever the status, or when it is
* `application/json` and the body has a list of `errors` or a `data` object
* (or `null`). Media types match case-insensitively. Anything else
* is a `TransportError` with the response `status` and `headers`, and a
* `Retry-After` header (whole seconds or an HTTP date, measured from when the
* response arrived) becomes `retryAfter`. A non-2xx GraphQL response is passed
* to the client, which never treats it as a success: it fails with a
* `ResponseError` when the body has `errors`, and with a `TransportError`
* carrying the same metadata otherwise.
*
* A subscription is a `POST` with `Accept: text/event-stream`. Each `next`
* event is emitted with the response headers but no status, and the stream
* ends on a `complete` event, with or without a `data:` line. A body that
* fails, or ends without a `complete` event, is a retryable `TransportError`
* with a server `retry:` line as its `retryAfter`, so the client's
* `subscriptionRetry` resubscribes. A non-stream answer, such as a `400` with
* `errors`, is read like a query's response. Interrupting the stream aborts
* the request.
*
* With `subscriptions: { webSocket }`, subscriptions go over graphql-ws as in
* {@link layerWebSocket}, and the layer needs a `Socket.WebSocketConstructor`.
*
* To route each query, mutation and graphql-sse subscription, `url` can be a
* function of the calling fiber's context (including the call's `context`
* option), `kind` and `operationName`, or an `Effect<string>` with no errors
* or requirements that runs in that context. Use a defaulted
* `Context.Reference` to select the server. Reading a missing service with
* `Context.get` is a defect, not a `TransportError`. Neither form can be
* combined with `subscriptions.webSocket`: the socket URL is fixed at
* connection time.
*
* **Gotchas**
*
* `GraphQLResolver` resolves each lookup's URL once, in the calling fiber,
* before middleware run and before the batched request exists, then sends
* each batch to the URL it was grouped by. A single call resolves it in the
* transport, after middleware.
* So the URL must depend only on the context and the operation, and
* middleware must not change `kind` or `operationName` or provide services
* the URL reads.
*
* `RequestResolver.withCache` and `RequestResolver.persisted` key on the lookup,
* not the URL, so results can leak across servers. For caching, use a separate
* client and resolver per server, for example with `LayerMap`.
*
* **Example** (Building a client over HTTP)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
* import { HttpClient, HttpClientResponse } from "effect/http"
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* // A stand-in for a real HttpClient layer such as FetchHttpClient.layer
* const FakeServer = Layer.succeed(
*   HttpClient.HttpClient,
*   HttpClient.make((request) =>
*     Effect.succeed(HttpClientResponse.fromWeb(
*       request,
*       new Response(JSON.stringify({ data: { viewer: { login: "tim" } } }), {
*         headers: { "content-type": "application/graphql-response+json" }
*       })
*     ))
*   )
* )
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Viewer))
*   return yield* client.Viewer()
* }).pipe(
*   Effect.provide(GraphQLProtocol.layerHttp({ url: "https://api.github.com/graphql" })),
*   Effect.provide(FakeServer)
* )
*
* await Effect.runPromise(program) // => { viewer: { login: "tim" } }
* ```
*
* **Example** (Queries over GET with a per-call URL param)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
* import { HttpClient, HttpClientResponse } from "effect/http"
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* // A stand-in server that answers with the method and the `preview` param
* const FakeServer = Layer.succeed(
*   HttpClient.HttpClient,
*   HttpClient.make((request, url) =>
*     Effect.succeed(HttpClientResponse.fromWeb(
*       request,
*       new Response(
*         JSON.stringify({ data: { viewer: { login: `${request.method} ${url.searchParams.get("preview")}` } } }),
*         { headers: { "content-type": "application/graphql-response+json" } }
*       )
*     ))
*   )
* )
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Viewer))
*   return yield* client.Viewer(undefined, { urlParams: { preview: "draft-token" } })
* }).pipe(
*   Effect.provide(GraphQLProtocol.layerHttp({ url: "https://cms.example.com/graphql", queryMethod: "GET" })),
*   Effect.provide(FakeServer)
* )
*
* await Effect.runPromise(program) // => { viewer: { login: "GET draft-token" } }
* ```
*
* **Example** (One client for github.com, GHE.com and GitHub Enterprise Server)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer, Schema } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
* import { HttpClient, HttpClientResponse } from "effect/http"
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* const GitHubHost = Context.Reference<string>("GitHubHost", { defaultValue: () => "github.com" })
*
* const Protocol = GraphQLProtocol.layerHttp({
*   url: ({ context }) => {
*     const host = Context.get(context, GitHubHost)
*     if (host === "github.com") return "https://api.github.com/graphql"
*     if (host.endsWith(".ghe.com")) return `https://api.${host}/graphql`
*     return `https://${host}/api/graphql`
*   }
* })
*
* // Echo the request URL instead of calling GitHub.
* const FakeServer = Layer.succeed(
*   HttpClient.HttpClient,
*   HttpClient.make((request, url) =>
*     Effect.succeed(HttpClientResponse.fromWeb(
*       request,
*       new Response(JSON.stringify({ data: { viewer: { login: url.href } } }), {
*         headers: { "content-type": "application/graphql-response+json" }
*       })
*     ))
*   )
* )
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Viewer))
*   const dotcom = yield* client.Viewer()
*   const cloud = yield* client.Viewer().pipe(Effect.provideService(GitHubHost, "acme.ghe.com"))
*   const server = yield* client.Viewer(undefined, { context: Context.make(GitHubHost, "github.example.com") })
*   return [dotcom, cloud, server].map((result) => result.viewer.login)
* }).pipe(
*   Effect.provide(Protocol),
*   Effect.provide(FakeServer)
* )
*
* await Effect.runPromise(program) // => ["https://api.github.com/graphql", "https://api.acme.ghe.com/graphql", "https://github.example.com/api/graphql"]
* ```
*
* **Example** (Subscriptions over graphql-ws, everything else over POST)
*
* ```ts import.meta.vitest
* import { Effect } from "effect"
* import { GraphQLProtocol } from "effect/graphql"
*
* const token = Effect.succeed("secret")
*
* // Provide an HttpClient and a Socket.WebSocketConstructor, such as
* // FetchHttpClient.layer and NodeSocket.layerWebSocketConstructor
* export const Protocol = GraphQLProtocol.layerHttp({
*   url: "https://example.com/graphql",
*   subscriptions: {
*     webSocket: {
*       url: "wss://example.com/graphql",
*       connectionParams: Effect.map(token, (token) => ({ authorization: `Bearer ${token}` }))
*     }
*   }
* })
* ```
*
* @stability experimental
* @category layers
* @since 4.0.0
*/
const layerHttp = (options) => effect(GraphQLProtocol, makeHttpWith(options));
const textDecoder = /*#__PURE__*/ new TextDecoder();
const isFormattedErrors = (u) => Array.isArray(u) && u.length > 0 && u.every((error) => isObject(error) && "message" in error);
const connectionError = (cause) => {
	const found = findError(cause);
	if (isFailure(found)) return new TransportError({ description: "The graphql-ws connection was closed" });
	const error = found.success;
	if (error instanceof TransportError) return error;
	if (isSocketError(error) && error.reason._tag === "SocketCloseError") return new TransportError({
		description: `The graphql-ws connection closed with ${error.reason.message}`,
		closeCode: error.reason.code,
		cause: error
	});
	return new TransportError({
		description: `The graphql-ws connection failed: ${errorMessage(error)}`,
		cause: error
	});
};
/**
* Builds the graphql-ws transport as an effect, for composing transports by
* hand. Most code uses {@link layerWebSocket}, which describes the options.
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const makeWebSocket = (options) => gen(function* () {
	const socket = yield* makeWebSocket$1(options.url, {
		protocols: "graphql-transport-ws",
		headers: options.headers === void 0 ? void 0 : fromInput$1(options.headers)
	});
	const writer = yield* socket.writer;
	const scope$1 = yield* scope;
	const context$2 = yield* context();
	const connectionParams = options.connectionParams === void 0 ? succeed(void 0) : options.connectionParams.pipe(provideContext(context$2), mapError((cause) => new TransportError({
		description: `graphql-ws connectionParams failed: ${errorMessage(cause)}`,
		cause
	})));
	const ackTimeout = options.connectionAckTimeout ?? seconds(10);
	const keepAlive = options.keepAlive ?? seconds(10);
	const idleTimeout = fromInputUnsafe(options.idleTimeout ?? 0);
	const operations = /* @__PURE__ */ new Map();
	let connection;
	let nextId = 0;
	let active = 0;
	let idleGeneration = 0;
	const send = (message) => writer.write(JSON.stringify(message)).pipe(mapError((cause) => connectionError(fail$2(cause))));
	const lose = (conn, error) => {
		if (conn.error !== void 0) return;
		conn.error = error;
		if (connection === conn) connection = void 0;
		doneUnsafe(conn.ack, fail(error));
		for (const [id, operation] of operations) {
			if (operation.connection !== conn) continue;
			operations.delete(id);
			failCauseUnsafe(operation.queue, fail$2(error));
		}
	};
	const invalid = (reason, cause) => andThen(ignore(writer.write(new CloseEvent(4400, "Invalid message"))), fail(new TransportError({
		description: `Invalid graphql-ws message: ${reason}`,
		closeCode: 4400,
		cause
	})));
	const handle = (conn, frame) => {
		conn.receivedFrame = true;
		let message;
		try {
			message = JSON.parse(typeof frame === "string" ? frame : textDecoder.decode(frame));
		} catch (cause) {
			return invalid(errorMessage(cause), cause);
		}
		if (!isObject(message)) return invalid("expected an object");
		switch (message.type) {
			case "connection_ack":
			case "ping":
			case "pong":
				if (message.payload != null && !isObject(message.payload)) return invalid(`${message.type} with a payload that is not an object`);
				if (message.type === "connection_ack") doneUnsafe(conn.ack, void_);
				return message.type === "ping" ? send({ type: "pong" }) : void_;
			case "next":
			case "error":
			case "complete": {
				const id = message.id;
				if (typeof id !== "string" || id === "") return invalid(`${message.type} without an id`);
				if (message.type === "next" && !isObject(message.payload)) return invalid("next with a payload that is not an object");
				if (message.type === "error" && !isFormattedErrors(message.payload)) return invalid("error with a payload that is not a list of GraphQL errors");
				const operation = operations.get(id);
				if (operation === void 0 || operation.connection !== conn) return void_;
				if (message.type === "next") {
					offerUnsafe(operation.queue, { body: message.payload });
					return void_;
				}
				operations.delete(id);
				if (message.type === "error") offerUnsafe(operation.queue, { body: { errors: message.payload } });
				endUnsafe(operation.queue);
				return void_;
			}
			default: return invalid(`unknown type ${JSON.stringify(message.type)}`);
		}
	};
	const pinger = fnUntraced(function* (conn) {
		if (keepAlive === false) return yield* never;
		while (true) {
			yield* sleep(keepAlive);
			if (!conn.receivedFrame) return yield* fail(new TransportError({ description: "The graphql-ws server did not answer the keep-alive ping" }));
			conn.receivedFrame = false;
			yield* send({ type: "ping" });
		}
	});
	const run = fnUntraced(function* (conn) {
		const { pull } = yield* socket.reader;
		const init = flatMap(connectionParams, (payload) => send({
			type: "connection_init",
			payload
		}));
		const read = forever$1(flatMap(pull, (frames) => forEach(frames, (frame) => handle(conn, frame), { discard: true })));
		const acknowledged = _await(conn.ack).pipe(timeoutOrElse({
			duration: ackTimeout,
			orElse: () => fail(new TransportError({ description: "The graphql-ws server did not send connection_ack" }))
		}));
		yield* all([read, init.pipe(andThen(acknowledged), andThen(pinger(conn)))], {
			concurrency: 2,
			discard: true
		});
	}, (effect, conn) => onError(effect, (cause) => sync(() => lose(conn, connectionError(cause)))), (effect) => ignore(scoped(effect)));
	const close = (conn) => {
		lose(conn, new TransportError({ description: "The graphql-ws connection was closed" }));
		return conn.fiber === void 0 ? void_ : interrupt$1(conn.fiber);
	};
	const acquireConnection = suspend(() => {
		if (connection !== void 0) return succeed(connection);
		const conn = {
			ack: makeUnsafe$1(),
			error: void 0,
			receivedFrame: true,
			fiber: void 0
		};
		connection = conn;
		return forkIn(run(conn), scope$1).pipe(map((fiber) => {
			conn.fiber = fiber;
			return conn;
		}));
	});
	const register = suspend(() => {
		if (scope$1.state._tag === "Closed") return fail(new TransportError({
			description: "The graphql-ws transport's scope is closed",
			fatal: true
		}));
		active++;
		idleGeneration++;
		return map(acquireConnection, (conn) => [String(++nextId), conn]);
	});
	const closeIfIdle = suspend(() => {
		if (--active > 0 || connection === void 0) return void_;
		const conn = connection;
		if (isZero(idleTimeout)) return close(conn);
		const generation = ++idleGeneration;
		const closeIfStillIdle = suspend(() => generation === idleGeneration && connection === conn ? close(conn) : void_);
		return asVoid(forkIn(delay(closeIfStillIdle, idleTimeout), scope$1));
	});
	const release = (id, conn) => suspend(() => andThen(operations.delete(id) && conn.error === void 0 ? ignore(send({
		id,
		type: "complete"
	})) : void_, closeIfIdle));
	const operation = (request) => unwrap$1(gen(function* () {
		const [id, conn] = yield* acquireRelease(register, ([id, conn]) => release(id, conn));
		yield* _await(conn.ack);
		if (conn.error !== void 0) return yield* fail(conn.error);
		const queue = yield* unbounded();
		operations.set(id, {
			queue,
			connection: conn
		});
		yield* send({
			id,
			type: "subscribe",
			payload: requestBody(request)
		});
		return fromQueue(queue);
	}));
	const execute = (request) => flatMap(runHead(operation(request)), (result) => result._tag === "Some" ? succeed(result.value) : fail(new TransportError({ description: "The graphql-ws operation completed without a result" })));
	return GraphQLProtocol.of({
		execute,
		subscribe: operation
	});
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQLClient.js
/**
* A typed client with one method per operation in a `GraphQLGroup`. Queries
* and mutations return an `Effect`; subscriptions return a `Stream`. The
* client encodes variables, runs middleware, calls the `GraphQLProtocol` in
* context and decodes results.
*
* Retryable subscription failures restart the middleware chain on the
* `subscriptionRetry` schedule. {@link pages} and {@link items} provide
* cursor pagination. {@link makeTest} builds a mock client for tests, and
* {@link layerTest} provides it as a service layer. See `GraphQLProtocol`
* for transport options.
*
* @stability experimental
* @since 4.0.0
*/
/**
* The default subscription retry schedule: exponential from 500 milliseconds
* with factor 1.5, capped at 5 seconds, and never shorter than the server's
* `retryAfter`.
*
* @stability experimental
* @category constants
* @since 4.0.0
*/
const defaultSubscriptionRetry = /*#__PURE__*/ exponential("500 millis", 1.5).pipe(/*#__PURE__*/ setInputType(), /*#__PURE__*/ modifyDelay(({ duration, input }) => {
	const capped = min(duration, seconds(5));
	return succeed(input.retryAfter === void 0 ? capped : max(capped, input.retryAfter));
}));
/**
* Builds a client from a group, requiring `GraphQLProtocol` and every
* middleware service attached to the group or its operations.
*
* **Details**
*
* Group middleware runs outside operation middleware. Within each level,
* middleware run in the order attached.
*
* `subscriptionRetry` decides how a subscription is retried after it fails
* with a retryable error: usually a `TransportError`, but also a
* `ResponseError` whose response carried a valid `Retry-After`, including an
* event with `errors` on a graphql-sse stream whose response had that header.
* It defaults to {@link defaultSubscriptionRetry}. Fatal errors are never
* retried, whatever the schedule. A retry starts a new subscription, so the
* server may send events again that the stream already emitted.
*
* **Example** (A client as a service)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
*
* // What the generator emits for viewer.graphql
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
* const ViewerGraphQLGroup = GraphQLGroup.make(Viewer)
*
* class GitHub extends Context.Service<GitHub>()("app/GitHub", {
*   make: GraphQLClient.make(ViewerGraphQLGroup)
* }) {}
*
* // A scripted transport; use GraphQLProtocol.layerHttp({ url }) for a real server
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: () => Effect.succeed({ body: { data: { viewer: { login: "tim" } } } }),
*   subscribe: () => Stream.empty
* })
*
* const program = GitHub.use((github) => github.Viewer()).pipe(
*   Effect.provide(Layer.effect(GitHub, GitHub.make).pipe(Layer.provide(Scripted)))
* )
*
* await Effect.runPromise(program) // => { viewer: { login: "tim" } }
* ```
*
* **Example** (Partial results)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
*
* const Repos = GraphQL.query("Repos", {
*   document: "query Repos{a:repository(owner:\"x\",name:\"a\"){name} b:repository(owner:\"x\",name:\"b\"){name}}",
*   result: Schema.Struct({
*     a: Schema.NullOr(Schema.Struct({ name: Schema.String })),
*     b: Schema.NullOr(Schema.Struct({ name: Schema.String }))
*   })
* })
*
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: () =>
*     Effect.succeed({
*       body: {
*         data: { a: { name: "a" }, b: null },
*         errors: [{ message: "Could not resolve to a Repository", path: ["b"] }]
*       }
*     }),
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Repos))
*   // The default call fails with a ResponseError because `errors` is non-empty
*   const failed = yield* Effect.flip(client.Repos())
*   // With partial: true the decoded data comes back together with the errors
*   const { data, errors } = yield* client.Repos(undefined, { partial: true })
*   return [failed.reason._tag, data.a?.name, errors[0].path?.[0]]
* })
*
* await Effect.runPromise(program.pipe(Effect.provide(Scripted))) // => ["ResponseError", "a", "b"]
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const make$1 = (group, options) => gen(function* () {
	const protocol = yield* GraphQLProtocol;
	const context$1 = yield* context();
	const retryPolicy = retryableOnly(options?.subscriptionRetry ?? defaultSubscriptionRetry);
	return fromGroup(group, (operation) => makeMethod(operation, middlewareChain(context$1, group, operation), protocol, retryPolicy));
});
const fromGroup = (group, f) => Object.fromEntries(group.operations.map((operation) => [operation.name, f(operation)]));
const middlewareChain = (context, group, operation) => [...group.middlewares, ...operation.middlewares].map((tag) => getUnsafe(context, tag));
const retryableOnly = (schedule) => fromStep(map(toStep(schedule), (step) => (now, input) => isGraphQLClientError(input) && input.isRetryable ? step(now, input) : done(void 0)));
const decodeExecutionResult = /*#__PURE__*/ decodeUnknownEffect(/*#__PURE__*/ ExecutionResult.mapFields(/*#__PURE__*/ omit(["status", "headers"])));
const callContext = (options) => options?.context ?? empty$2();
const makeMethod = (operation, chain, protocol, retryPolicy) => {
	const { decodePartial, decodeStrict, encodeVariables, fail, schemaFail } = makeCodec(operation);
	const notGraphQL = schemaFail((description) => new DecodeError({ description: `Not a GraphQL response: ${description}` }));
	const buildRequest = (variables, options) => encodeVariables(variables).pipe(map((encoded) => ({
		kind: operation.kind,
		query: operation.document,
		operationName: operation.name,
		variables: encoded,
		headers: fromInput$1(options?.headers),
		urlParams: options?.urlParams === void 0 ? empty$3 : fromInput(options.urlParams)
	})));
	const decodeResponse = ({ body, ...metadata }) => decodeExecutionResult(body).pipe(map((result) => ({
		...result,
		...metadata
	})), catch_(notGraphQL));
	const execute = (index, request, forcePost, resolvedUrl) => index === chain.length ? protocol.execute(request).pipe(forcePost ? provideService(ForcePost, true) : identity, resolvedUrl === void 0 ? identity : provideService(ResolvedUrl, resolvedUrl), mapError(fail), flatMap(decodeResponse)) : chain[index].execute({
		operation,
		request,
		next: (request) => execute(index + 1, request, forcePost, resolvedUrl)
	});
	const run = (request, forcePost) => ResolvedUrl.use((resolved) => resolved === void 0 ? execute(0, request, forcePost, void 0) : execute(0, request, forcePost, resolved).pipe(provideService(ResolvedUrl, void 0)));
	const subscribe = (index, request) => index === chain.length ? protocol.subscribe(request).pipe(mapError$1(fail), mapEffect(decodeResponse)) : chain[index].subscribe({
		operation,
		request,
		next: (request) => subscribe(index + 1, request)
	});
	if (operation.kind === "subscription") {
		const subscriptionMethod = (...[variables, options]) => unwrap$1(map(buildRequest(variables, options), (request) => subscribe(0, request))).pipe(mapEffect(decodeStrict), retry$1(retryPolicy), provideContext$1(callContext(options)));
		return Object.assign(subscriptionMethod, { operation });
	}
	function method(variables, options) {
		return buildRequest(variables, options).pipe(flatMap((request) => run(request, false)), flatMap((result) => options?.partial === true ? decodePartial(result) : decodeStrict(result)), provideContext(callContext(options)));
	}
	rawExecutors.set(method, {
		execute: (request) => run(request, true),
		url: protocol.url
	});
	return Object.assign(method, { operation });
};
/**
* Pages forward through a cursor connection, emitting one connection per
* page.
*
* **Details**
*
* Requires an optional string `$after` variable (see {@link PagingVariables}).
* The first request omits `after`; subsequent requests use the previous
* `endCursor`. Pages are fetched only when pulled, so `Stream.take` stops
* further requests. Middleware runs on each page.
*
* `connection` extracts the connection from each result. `options` is
* forwarded to every call but cannot include `partial`: errors fail the stream.
* Its `headers` accept `Headers.Input`, just as for operation calls.
*
* The stream ends after a page whose `hasNextPage` is `false`. A `null`
* connection on the first page gives an empty stream; on a later page it
* fails with a `PaginationError`, as does `hasNextPage: true` with a `null`
* or unchanged `endCursor`.
*
* Root fields that come with every page, such as GitHub's `rateLimit`, are for
* middleware to read from the raw `ExecutionResult`.
*
* **Example** (Paging issues, two per page)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol } from "effect/graphql"
*
* const RepoIssues = GraphQL.query("RepoIssues", {
*   document: "query RepoIssues($owner:String!,$name:String!,$after:String){repository(owner:$owner,name:$name){issues(first:2,after:$after){pageInfo{hasNextPage endCursor}nodes{number}}}}",
*   variables: { owner: Schema.String, name: Schema.String, after: Schema.optional(Schema.NullOr(Schema.String)) },
*   result: Schema.Struct({
*     repository: Schema.NullOr(Schema.Struct({
*       issues: Schema.Struct({
*         pageInfo: Schema.Struct({ hasNextPage: Schema.Boolean, endCursor: Schema.NullOr(Schema.String) }),
*         nodes: Schema.NullOr(Schema.Array(Schema.NullOr(Schema.Struct({ number: Schema.Int }))))
*       })
*     }))
*   })
* })
*
* // A scripted server with two pages
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: (request) => {
*     const after = (request.variables as { after?: string }).after
*     const page = after === undefined
*       ? { pageInfo: { hasNextPage: true, endCursor: "c1" }, nodes: [{ number: 1 }, { number: 2 }] }
*       : { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [{ number: 3 }] }
*     return Effect.succeed({ body: { data: { repository: { issues: page } } } })
*   },
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(RepoIssues))
*   const pages = GraphQLClient.pages(client.RepoIssues, {
*     variables: { owner: "Effect-TS", name: "effect" },
*     connection: (result) => result.repository?.issues
*   })
*   return yield* Stream.runCollect(Stream.map(pages, (page) => page.pageInfo.endCursor))
* })
*
* await Effect.runPromise(program.pipe(Effect.provide(Scripted))) // => ["c1", null]
* ```
*
* @stability experimental
* @category paging
* @since 4.0.0
*/
const pages = (method, options) => {
	const call = method;
	return paginate(void 0, (after) => flatMap(call(after === void 0 ? options.variables : {
		...options.variables,
		after
	}, options.options), (result) => {
		const paginationError = (description) => fail(new GraphQLClientError({
			operation: method.operation.name,
			reason: new PaginationError({
				description,
				cursor: after ?? null
			})
		}));
		const connection = options.connection(result);
		if (connection === null || connection === void 0) return after === void 0 ? succeed([[], none()]) : paginationError("The connection was null on a page after the first");
		const { endCursor, hasNextPage } = connection.pageInfo;
		if (!hasNextPage) return succeed([[connection], none()]);
		if (endCursor === null) return paginationError("hasNextPage is true but endCursor is null");
		if (endCursor === after) return paginationError(`endCursor "${endCursor}" did not advance`);
		return succeed([[connection], some(endCursor)]);
	}));
};
/**
* Builds a client for tests that answers each operation from a handler,
* without a protocol.
*
* **Details**
*
* Handlers receive the caller's `variables` and options unchanged and return
* values in their decoded form. Nothing is encoded, decoded or validated, and
* no middleware runs. Called with `{ partial: true }`, a method returns
* `{ data, errors: [] }`. Subscriptions are not retried. Every method carries
* `.operation`, so {@link pages} and {@link items} work on it.
*
* Calling an operation without a handler dies with an `UnimplementedError`
* defect, so `catchTag` in the code under test cannot swallow a missing stub.
*
* Methods keep the real client's types, including middleware service
* requirements. Tests must provide those services even though mocks do not
* use them.
*
* To test partial data together with `errors`, or the encode and decode path,
* provide a scripted `GraphQLProtocol` layer to {@link make} instead.
*
* **Example** (Replacing a client service in tests)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer, Schema } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup } from "effect/graphql"
*
* const RepoIssues = GraphQL.query("RepoIssues", {
*   document: "query RepoIssues($owner:String!,$name:String!){repository(owner:$owner,name:$name){issues{totalCount}}}",
*   variables: { owner: Schema.String, name: Schema.String },
*   result: Schema.Struct({
*     repository: Schema.NullOr(Schema.Struct({ issues: Schema.Struct({ totalCount: Schema.Int }) }))
*   })
* })
* const GitHubGraphQLGroup = GraphQLGroup.make(RepoIssues)
*
* class GitHub extends Context.Service<GitHub>()("app/GitHub", {
*   make: GraphQLClient.make(GitHubGraphQLGroup)
* }) {}
*
* const GitHubTest = Layer.succeed(
*   GitHub,
*   GraphQLClient.makeTest(GitHubGraphQLGroup)({
*     RepoIssues: ({ name }) => Effect.succeed({ repository: { issues: { totalCount: name.length } } })
*   })
* )
*
* const program = GitHub.use((github) => github.RepoIssues({ owner: "Effect-TS", name: "effect" }))
*
* await Effect.runPromise(program.pipe(Effect.provide(GitHubTest))) // => { repository: { issues: { totalCount: 6 } } }
* ```
*
* @stability experimental
* @category testing
* @since 4.0.0
*/
const makeTest = (group) => (handlers) => {
	const byName = handlers;
	return fromGroup(group, (operation) => makeTestMethod(operation, Object.hasOwn(byName, operation.name) ? byName[operation.name] : void 0));
};
/**
* Builds a mock layer for a client service using {@link makeTest}. Bind the
* service and group once to expose a `layerTest(handlers)` helper on the service.
* The group fixes the operation types before the handlers are checked.
*
* **Example** (Binding a mock layer to a client service)
*
* ```ts import.meta.vitest
* import { Context, Effect, Schema } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup } from "effect/graphql"
*
* const RepoIssues = GraphQL.query("RepoIssues", {
*   document: "query RepoIssues($owner:String!,$name:String!){repository(owner:$owner,name:$name){issues{totalCount}}}",
*   variables: { owner: Schema.String, name: Schema.String },
*   result: Schema.Struct({
*     repository: Schema.NullOr(Schema.Struct({ issues: Schema.Struct({ totalCount: Schema.Int }) }))
*   })
* })
* const GitHubGraphQLGroup = GraphQLGroup.make(RepoIssues)
*
* class GitHub extends Context.Service<GitHub>()("app/GitHub", {
*   make: GraphQLClient.make(GitHubGraphQLGroup)
* }) {
*   static readonly layerTest = GraphQLClient.layerTest(GitHub, GitHubGraphQLGroup)
* }
*
* const program = GitHub.use((github) => github.RepoIssues({ owner: "Effect-TS", name: "effect" }))
*
* await Effect.runPromise(program.pipe(Effect.provide(GitHub.layerTest({
*   RepoIssues: ({ name }) => Effect.succeed({ repository: { issues: { totalCount: name.length } } })
* })))) // => { repository: { issues: { totalCount: 6 } } }
* ```
*
* @see {@link makeTest} for mock behavior and the middleware-services limitation.
* @stability experimental
* @category testing
* @since 4.0.0
*/
const layerTest = (service, group) => (handlers) => succeed$2(service, makeTest(group)(handlers));
const makeTestMethod = (operation, handler) => {
	const subscription = operation.kind === "subscription";
	if (handler === void 0) {
		const unimplemented = () => {
			const prevLimit = getStackTraceLimit();
			setStackTraceLimit(2);
			const error = /* @__PURE__ */ new Error(`GraphQLClient: Unimplemented operation "${operation.name}"`);
			setStackTraceLimit(prevLimit);
			error.name = "UnimplementedError";
			return subscription ? die(error) : die$1(error);
		};
		return Object.assign(unimplemented, { operation });
	}
	const call = (variables, options) => {
		const run = () => handler(variables === void 0 ? {} : variables, options ?? {});
		if (subscription) return suspend$1(run);
		const result = suspend(run);
		return options?.partial === true ? map(result, (data) => ({
			data,
			errors: []
		})) : result;
	};
	return Object.assign(call, { operation });
};
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQLGroup.js
/**
* Groups of GraphQL operations, merged to build a client. Group middleware
* runs outside operation middleware. `@effect/graphql-generator` emits one
* group per document file.
*
* @stability experimental
* @since 4.0.0
*/
const TypeId$1 = "~effect/graphql/GraphQLGroup";
const Proto = {
	[TypeId$1]: TypeId$1,
	pipe() {
		return pipeArguments(this, arguments);
	},
	middleware(middleware) {
		return makeProto(this.operations, [...this.middlewares, middleware]);
	}
};
const makeProto = (operations, middlewares) => {
	const byName = /* @__PURE__ */ new Map();
	for (const operation of operations) {
		const existing = byName.get(operation.name);
		if (existing !== void 0 && existing !== operation) throw new Error(`GraphQLGroup: duplicate operation name "${operation.name}"`);
		byName.set(operation.name, operation);
	}
	return Object.assign(Object.create(Proto), {
		operations: Array.from(byName.values()),
		middlewares
	});
};
/**
* Builds a group from operations. Operation names must be unique within a
* group, because they become the client's method names.
*
* **Example** (One group per `.graphql` file)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
* import { GraphQL, GraphQLGroup } from "effect/graphql"
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* const ViewerGraphQLGroup = GraphQLGroup.make(Viewer)
*
* ViewerGraphQLGroup.operations.map((op) => op.name) // => ["Viewer"]
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const make = (...operations) => makeProto(operations, []);
/**
* Merges groups into one. Middleware attached to a source group stays
* attached to that group's operations; middleware attached to the merged
* group afterwards runs outside all of it.
*
* **Example** (Auth on one file, logging on everything)
*
* ```ts import.meta.vitest
* import { Schema } from "effect"
* import { GraphQL, GraphQLGroup, GraphQLMiddleware } from "effect/graphql"
*
* class Auth extends GraphQLMiddleware.Service<Auth>()("app/Auth") {}
* class Logging extends GraphQLMiddleware.Service<Logging>()("app/Logging") {}
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
* const Rate = GraphQL.query("Rate", {
*   document: "query Rate{rateLimit{remaining}}",
*   result: Schema.Struct({ rateLimit: Schema.Struct({ remaining: Schema.Int }) })
* })
*
* const all = GraphQLGroup.merge(GraphQLGroup.make(Viewer).middleware(Auth), GraphQLGroup.make(Rate))
*   .middleware(Logging)
*
* all.operations.map((op) => op.name) // => ["Viewer", "Rate"]
* all.middlewares.map((m) => m.key) // => ["app/Logging"]
* all.operations[0].middlewares.map((m) => m.key) // => ["app/Auth"]
* ```
*
* @stability experimental
* @category combinators
* @since 4.0.0
*/
const merge = (...groups) => makeProto(groups.flatMap((group) => group.middlewares.length === 0 ? group.operations : group.operations.map((operation) => Object.assign(Object.create(Object.getPrototypeOf(operation)), operation, { middlewares: [...group.middlewares, ...operation.middlewares] }))), []);
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQLMiddleware.js
/**
* GraphQL-level middleware provided as `Context.Service` implementations.
* Middleware can rewrite requests and inspect raw results, including response
* extensions and HTTP headers. Provide implementations with `Layer.succeed`
* or `Layer.effect`.
*
* @stability experimental
* @since 4.0.0
*/
const TypeId = "~effect/graphql/GraphQLMiddleware";
/**
* Declares a middleware tag. `requires` are services the implementation needs
* on every call, and `error` is what it can fail with; both show up on the
* requirements and error type of every client method the middleware is
* attached to.
*
* **Example** (An auth middleware that needs the current user)
*
* ```ts import.meta.vitest
* import { Context, Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLMiddleware, GraphQLProtocol } from "effect/graphql"
* import { Headers } from "effect/http"
*
* class CurrentUser extends Context.Service<CurrentUser, { readonly token: string }>()("CurrentUser") {}
* class TokenExpired extends Schema.TaggedError<TokenExpired>()("TokenExpired", {}) {}
*
* class Auth extends GraphQLMiddleware.Service<Auth, {
*   requires: CurrentUser
*   error: TokenExpired
* }>()("app/Auth") {}
*
* const AuthLive = Layer.succeed(
*   Auth,
*   GraphQLMiddleware.mapRequest(Effect.fnUntraced(function*(request) {
*     const user = yield* CurrentUser
*     if (user.token === "") return yield* new TokenExpired()
*     return { ...request, headers: Headers.set(request.headers, "authorization", `Bearer ${user.token}`) }
*   }))
* )
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: (request) => Effect.succeed({ body: { data: { viewer: { login: request.headers.authorization } } } }),
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Viewer).middleware(Auth))
*   // CurrentUser is required by the method because Auth is attached
*   return yield* client.Viewer().pipe(Effect.provideService(CurrentUser, { token: "abc" }))
* })
*
* await Effect.runPromise(program.pipe(Effect.provide([Scripted, AuthLive]))) // => { viewer: { login: "Bearer abc" } }
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const Service = () => (key) => {
	function ServiceClass() {}
	Object.setPrototypeOf(ServiceClass, Object.getPrototypeOf(Service$1(key)));
	return Object.assign(ServiceClass, {
		key,
		[TypeId]: TypeId
	});
};
/**
* Builds an {@link Implementation} that transforms requests for queries,
* mutations and subscriptions. Use it to set headers, auth or extensions.
*
* **Example** (Adding a header to every request)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLMiddleware, GraphQLProtocol } from "effect/graphql"
* import { Headers } from "effect/http"
*
* class RequestId extends GraphQLMiddleware.Service<RequestId>()("app/RequestId") {}
*
* const RequestIdLive = Layer.succeed(
*   RequestId,
*   GraphQLMiddleware.mapRequest((request) =>
*     Effect.succeed({ ...request, headers: Headers.set(request.headers, "x-request-id", "abc") })
*   )
* )
*
* const Viewer = GraphQL.query("Viewer", {
*   document: "query Viewer{viewer{login}}",
*   result: Schema.Struct({ viewer: Schema.Struct({ login: Schema.String }) })
* })
*
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: (request) =>
*     Effect.succeed({ body: { data: { viewer: { login: request.headers["x-request-id"] } } } }),
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(Viewer).middleware(RequestId))
*   return yield* client.Viewer()
* })
*
* await Effect.runPromise(program.pipe(Effect.provide([Scripted, RequestIdLive]))) // => { viewer: { login: "abc" } }
* ```
*
* @stability experimental
* @category constructors
* @since 4.0.0
*/
const mapRequest = (f) => ({
	execute: ({ next, operation, request }) => flatMap(f(request, operation), next),
	subscribe: ({ next, operation, request }) => unwrap$1(map(f(request, operation), next))
});
// node_modules/.pnpm/effect@4.2.1/node_modules/effect/dist/graphql/GraphQLResolver.js
/**
* Batch lookups through a GraphQL client method with `RequestResolver`.
* {@link ordered} matches results by position; {@link findById} matches by
* key; {@link aliased} repeats an operation under aliases in one request.
* {@link request} turns any of them into `(key) => Effect`.
*
* Client middleware still run. When a method needs services, such as a
* middleware's `requires`, `batchKey` keeps lookups with different services
* in separate batches. Compose `RequestResolver.setDelay` and
* `RequestResolver.batchN` with `.pipe` to control batching.
*
* Lookups with different protocol URLs are batched separately, and
* `RequestResolver.batchN` limits each URL's batches. See
* `GraphQLProtocol.layerHttp` for middleware and caching constraints.
*
* @stability experimental
* @since 4.0.0
*/
const makeRequest = (key, url) => of()({
	key,
	url
});
/**
* Looks up a key with an {@link ordered}, {@link findById} or {@link aliased}
* resolver, using `request(resolver)(key)` or `request(key, resolver)`.
*
* **Details**
*
* Concurrent lookups are batched. Keys equal under `Equal` and `Hash`
* are sent once per batch and share the result.
*
* **Example** (Looking up repositories by id)
*
* ```ts import.meta.vitest
* import { Effect, Layer, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol, GraphQLResolver } from "effect/graphql"
*
* const RepoNodes = GraphQL.query("RepoNodes", {
*   document: "query RepoNodes($ids:[ID!]!){nodes(ids:$ids){... on Repository{name}}}",
*   variables: { ids: Schema.Array(Schema.String) },
*   result: Schema.Struct({ nodes: Schema.Array(Schema.NullOr(Schema.Struct({ name: Schema.String }))) })
* })
*
* let calls = 0
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: (request) => {
*     calls++
*     const { ids } = request.variables as { ids: Array<string> }
*     return Effect.succeed({ body: { data: { nodes: ids.map((id) => ({ name: `repo-${id}` })) } } })
*   },
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const client = yield* GraphQLClient.make(GraphQLGroup.make(RepoNodes))
*   const getRepo = GraphQLResolver.request(GraphQLResolver.ordered(client.RepoNodes, {
*     variables: (ids: ReadonlyArray<string>) => ({ ids }),
*     path: ["nodes"]
*   }))
*   const repos = yield* Effect.forEach(["1", "2", "1"], getRepo, { concurrency: "unbounded" })
*   return [repos.map((repo) => repo.name), calls]
* })
*
* await Effect.runPromise(program.pipe(Effect.provide(Scripted))) // => [["repo-1", "repo-2", "repo-1"], 1]
* ```
*
* @stability experimental
* @category running
* @since 4.0.0
*/
const request = /*#__PURE__*/ dual(2, (key, resolver) => {
	const resolveUrl = urlResolvers.get(resolver.batchKey);
	return resolveUrl === void 0 ? queue(makeRequest(key, void 0), resolver) : flatMap(resolveUrl, (url) => queue(makeRequest(key, url), resolver));
});
/**
* Batches calls to a generated query or mutation by repeating the operation
* under aliases in one request.
*
* **When to use**
*
* Use when the API has no list-key field, such as GitHub's pull requests by
* repository and number. Otherwise, {@link ordered} or {@link findById} send
* a smaller query.
*
* **Details**
*
* Use {@link request} to get `(variables) => Effect`. Variables that encode
* to the same JSON share a slice; each slice uses the operation's result Schema.
* Throws when the resolver is built if the operation has no document
* template, if an operation directive references a variable, or if a root
* selection is a fragment spread or inline fragment, since none of these can
* be repeated under aliases.
*
* Batches use `POST` even with `queryMethod: "GET"`. The default batch size
* is 10; change it with `RequestResolver.batchN`. Middleware run once per
* batch, and `batchKey` works as in {@link ordered}. Mock and custom methods
* are called once per slice instead.
*
* Errors with a matching `path[0]` fail only that slice, with the alias prefix
* removed from the error path. Errors without a matching path, transport errors
* and middleware failures fail the batch.
*
* **Gotchas**
*
* An error under a non-null root field can null the entire response, failing
* every slice. GitHub's `repository` and `pullRequest` are nullable.
*
* Middleware that hash queries must use `request.query`, not
* `operation.document`. Trusted-document allowlists don't support batching;
* query hashing does, since the same operation and slice count produce the
* same document.
*
* Mutations are allowed, but the caller cannot control root-field order.
*
* **Example** (Looking up pull requests by number)
*
* ```ts import.meta.vitest
* import { Effect, Layer, RequestResolver, Schema, Stream } from "effect"
* import { GraphQL, GraphQLClient, GraphQLGroup, GraphQLProtocol, GraphQLResolver } from "effect/graphql"
*
* // Generated from:
* //   query PullRequest($owner: String!, $name: String!, $number: Int!) {
* //     repository(owner: $owner, name: $name) { pullRequest(number: $number) { title } }
* //   }
* const PullRequest = GraphQL.query("PullRequest", {
*   document: {
*     variables: [
*       { name: "owner", body: "String!" },
*       { name: "name", body: "String!" },
*       { name: "number", body: "Int!" }
*     ],
*     selections: [{
*       name: "repository",
*       body: ["(owner:$", "owner", ",name:$", "name", "){pullRequest(number:$", "number", "){title}}"]
*     }],
*     fragments: []
*   },
*   variables: { owner: Schema.String, name: Schema.String, number: Schema.Int },
*   result: Schema.Struct({
*     repository: Schema.NullOr(Schema.Struct({
*       pullRequest: Schema.NullOr(Schema.Struct({ title: Schema.String }))
*     }))
*   })
* })
*
* // A stand-in server that answers every aliased slice
* const queries: Array<string> = []
* const Scripted = Layer.succeed(GraphQLProtocol.GraphQLProtocol, {
*   execute: (request) => {
*     queries.push(request.query)
*     const data: Record<string, unknown> = {}
*     for (const [key, number] of Object.entries(request.variables as Record<string, unknown>)) {
*       const prefix = /^(_\d+_)number$/.exec(key)?.[1]
*       if (prefix !== undefined) data[`${prefix}repository`] = { pullRequest: { title: `PR ${number}` } }
*     }
*     return Effect.succeed({ body: { data } })
*   },
*   subscribe: () => Stream.empty
* })
*
* const program = Effect.gen(function*() {
*   const github = yield* GraphQLClient.make(GraphQLGroup.make(PullRequest))
*   const PullRequests = GraphQLResolver.aliased(github.PullRequest).pipe(RequestResolver.batchN(20))
*   const getPullRequest = GraphQLResolver.request(PullRequests)
*   const results = yield* Effect.forEach(
*     [1, 2, 3],
*     (number) => getPullRequest({ owner: "Effect-TS", name: "effect", number }),
*     { concurrency: "unbounded" }
*   )
*   return [results.map((result) => result.repository?.pullRequest?.title), queries.length]
* })
*
* await Effect.runPromise(program.pipe(Effect.provide(Scripted))) // => [["PR 1", "PR 2", "PR 3"], 1]
* ```
*
* @stability experimental
* @category resolvers
* @since 4.0.0
*/
const aliased = (method, ...[options]) => {
	const operation = method.operation;
	const template = operation.template;
	if (template === void 0) throw new Error(`GraphQLResolver.aliased: operation ${operation.name} has no document template`);
	const unsliceable = templateUnsliceableReason(template);
	if (unsliceable !== void 0) throw new Error(`GraphQLResolver.aliased: cannot batch operation ${operation.name}: ${unsliceable}`);
	const codec = makeCodec(operation);
	const execute = rawExecutors.get(method)?.execute;
	const call = method;
	return makeResolver(method, options?.batchKey, (entries) => flatMap(forEach(entries, (entry) => exit(codec.encodeVariables(entry.request.key))), (encoded) => {
		const slices = [];
		const byJson = /* @__PURE__ */ new Map();
		for (let i = 0; i < entries.length; i++) {
			const exit = encoded[i];
			if (exit._tag === "Failure") {
				entries[i].completeUnsafe(exit);
				continue;
			}
			const json = canonicalJson(exit.value);
			const slice = byJson.get(json);
			if (slice !== void 0) {
				slice.entries.push(entries[i]);
				continue;
			}
			const created = {
				variables: entries[i].request.key,
				encoded: exit.value,
				entries: [entries[i]]
			};
			byJson.set(json, created);
			slices.push(created);
		}
		const complete = (slice, effect) => map(exit(effect), (exit) => {
			for (const entry of slice.entries) entry.completeUnsafe(exit);
		});
		if (execute === void 0) return forEach(slices, (slice) => complete(slice, call(slice.variables)), { discard: true });
		if (!isReadonlyArrayNonEmpty(slices)) return void_;
		const prefixes = map$1(slices, (_, i) => `_${i}_`);
		return execute({
			kind: operation.kind,
			query: renderSlices(operation.kind, operation.name, template, prefixes),
			operationName: operation.name,
			variables: Object.fromEntries(slices.flatMap((slice, i) => Object.entries(slice.encoded ?? {}).map(([name, value]) => [prefixes[i] + name, value]))),
			headers: empty$4,
			urlParams: empty$3
		}).pipe(flatMap((result) => {
			const results = splitSlices(result, template, prefixes);
			return results === void 0 ? codec.failResponse(result) : forEach(slices, (slice, i) => complete(slice, codec.decodeStrict(results[i])), { discard: true });
		}));
	})).pipe(batchN(10));
};
/**
* URL resolvers by resolver `batchKey`, which `RequestResolver.batchN` and
* `setDelay` keep, so {@link request} can resolve a lookup's URL before it is
* queued.
*/
const urlResolvers = /*#__PURE__*/ new WeakMap();
/**
* Groups pending entries by URL and `batchKey`, so collection limits apply to
* each group. A URL that `request` couldn't resolve, for example after
* `RequestResolver.grouped` replaced the key, is resolved here in the entry's
* context, and the batch is split again. Each batch runs in its first entry's
* context, under any span opened around the batch, carrying the URL it was
* grouped by, so the transport doesn't resolve it again.
*/
const makeResolver = (method, batchKey, runAll) => {
	const resolve = rawExecutors.get(method)?.url;
	const resolveUrl = resolve?.({
		kind: method.operation.kind,
		operationName: method.operation.name
	});
	const keyOf = (entry, url) => [url, batchKey?.(entry.context)];
	const urlOf = (entry) => entry.request.url !== void 0 || resolveUrl === void 0 ? succeed(entry.request.url) : runIn(resolveUrl, entry.context);
	const resolver = makeGrouped({
		key: (entry) => keyOf(entry, entry.request.url),
		resolver: (entries) => contextWith((current) => {
			const span = batchSpan(current);
			return flatMap(forEach(entries, urlOf, { concurrency: "unbounded" }), (urls) => {
				const batches = empty$6();
				entries.forEach((entry, i) => {
					const key = keyOf(entry, urls[i]);
					const batch = get$2(batches, key);
					if (batch._tag === "Some") batch.value.push(entry);
					else set$1(batches, key, [entry]);
				});
				return forEach(batches, ([[url], entries]) => {
					let context = entries[0].context;
					if (url !== void 0) context = add(context, ResolvedUrl, {
						resolve,
						url
					});
					if (span !== void 0) context = add(context, ParentSpan, span);
					return runIn(runAll(entries), context);
				}, {
					concurrency: "unbounded",
					discard: true
				});
			});
		})
	});
	if (resolveUrl !== void 0) urlResolvers.set(resolver.batchKey, resolveUrl);
	return resolver;
};
const runIn = (effect, context) => updateContext(effect, (_) => context);
const QueuedSpan = /*#__PURE__*/ Reference("effect/graphql/GraphQLResolver/QueuedSpan", { defaultValue: () => void 0 });
const queue = (request, resolver) => contextWith((context) => provideService(request$1(request, resolver), QueuedSpan, getOrUndefined$1(context, ParentSpan)));
const batchSpan = (context) => {
	const span = getOrUndefined$1(context, ParentSpan);
	return span === get$1(context, QueuedSpan) ? void 0 : span;
};
// src/backends/linear/failures.ts
/**
* Why a call to Linear, or the Linear ledger, failed, as reasons for the
* ledger's and the issue tracker's errors. Nothing here depends on those
* services, so they can name these reasons.
*/
/** Linear refused the API key: it's missing, wrong, or can't do what Narazu asked. */
var LinearNotAllowed = class extends TaggedError$1()("LinearNotAllowed", {
	/** What Narazu was doing, such as `reading the release X`. */
	doing: String$1,
	/** Linear's own explanations. */
	messages: ArraySchema(String$1)
}) {
	get message() {
		return `Linear failed while ${this.doing}: ${join(this.messages, "; ")}. Check the \`linear-api-key\` input: it must be a Linear API key that can read issues, and read and write releases. Keep the key in a repository secret, and set the input from it in your workflow, such as \`linear-api-key: \${{ secrets.LINEAR_API_KEY }}\`.`;
	}
};
/** Linear answered with errors of its own. */
var LinearAnswered = class extends TaggedError$1()("LinearAnswered", {
	doing: String$1,
	messages: ArraySchema(String$1)
}) {
	get message() {
		return `Linear failed while ${this.doing}: ${join(this.messages, "; ")}`;
	}
};
/** Linear's answer isn't what Narazu's operations expect. */
var LinearUnreadable = class extends TaggedError$1()("LinearUnreadable", {
	doing: String$1,
	problem: String$1,
	cause: Defect()
}) {
	get message() {
		return `Linear failed while ${this.doing}: Linear's answer isn't what Narazu expects (${this.problem}). Linear may have changed its API.`;
	}
};
/** The request didn't reach Linear, or no answer came back. */
var LinearUnreachable = class extends TaggedError$1()("LinearUnreachable", {
	doing: String$1,
	problem: String$1,
	cause: Defect()
}) {
	get message() {
		return `Linear failed while ${this.doing}: ${this.problem}`;
	}
};
/** Linear answered a change with `success: false`, which it does without an error. */
var LinearRefused = class extends TaggedError$1()("LinearRefused", { doing: String$1 }) {
	get message() {
		return `Linear refused ${this.doing}, without saying why.`;
	}
};
/** Why a call to Linear failed. */
const LinearFailure = Union([
	LinearNotAllowed,
	LinearAnswered,
	LinearUnreadable,
	LinearUnreachable,
	LinearRefused
]);
/** Why the call failed, while Narazu was `doing` something, from the GraphQL client's error. */
const linearFailure = (doing, error) => {
	const reason = error.reason;
	if (reason._tag === "ResponseError") {
		const messages = map$1(reason.errors, (graphQLError) => graphQLError.message);
		return some$1(reason.errors, (graphQLError) => graphQLError.extensions?.["code"] === "AUTHENTICATION_ERROR") ? new LinearNotAllowed({
			doing,
			messages
		}) : new LinearAnswered({
			doing,
			messages
		});
	}
	if (reason._tag === "DecodeError") return new LinearUnreadable({
		doing,
		problem: reason.message,
		cause: error
	});
	return new LinearUnreachable({
		doing,
		problem: reason.message,
		cause: error
	});
};
/** The origin has no pipeline under `backends.linear.pipelines`. */
var OriginWithoutPipeline = class extends TaggedError$1()("OriginWithoutPipeline", { origin: String$1 }) {
	get message() {
		return `The origin \`${this.origin}\` has no pipeline under \`backends.linear.pipelines\`.`;
	}
};
/** The environment has no stage under `backends.linear.environments`. */
var EnvironmentWithoutStage = class extends TaggedError$1()("EnvironmentWithoutStage", { environment: String$1 }) {
	get message() {
		return `The environment \`${this.environment}\` has no stage under \`backends.linear.environments\`.`;
	}
};
/** The origin's release pipeline lacks what Narazu needs, such as its stages. */
var PipelineNotSetUp = class extends TaggedError$1()("PipelineNotSetUp", {
	/** The pipeline's name. */
	pipeline: String$1,
	url: String$1,
	origin: String$1,
	/** What's missing, each a sentence. */
	problems: ArraySchema(String$1)
}) {
	get message() {
		return `The Linear release pipeline \`${this.pipeline}\` (${this.url}), for the origin \`${this.origin}\`, isn't set up for Narazu:\n${join(map$1(this.problems, (problem) => `- ${problem}`), "\n")}`;
	}
};
/** A document Narazu writes on a release can't be read back. */
var DocumentUnreadable = class extends TaggedError$1()("DocumentUnreadable", {
	/** The document's title, such as `Narazu snapshot`. */
	title: String$1,
	/** The release's URL. */
	release: String$1,
	problem: String$1
}) {
	get message() {
		return `Narazu can't read the ${this.title} document of the release ${this.release}: ${this.problem}. Narazu writes it, so it may have been edited by hand.`;
	}
};
/** Several open releases in one pipeline have Narazu's state, though an origin has one tip. */
var SeveralTips = class extends TaggedError$1()("SeveralTips", {
	pipeline: String$1,
	/** Their URLs. */
	releases: ArraySchema(String$1)
}) {
	get message() {
		return `Several open releases in the pipeline \`${this.pipeline}\` have Narazu's state: ${join(this.releases, ", ")}. An origin has one tip at most, so all but one were opened outside Narazu, or by an older run. Move the others out of their started stage.`;
	}
};
/** The release is in another origin's pipeline. */
var ReleaseInOtherPipeline = class extends TaggedError$1()("ReleaseInOtherPipeline", {
	release: String$1,
	origin: String$1
}) {
	get message() {
		return `The release ${this.release} isn't in the pipeline of the origin \`${this.origin}\`.`;
	}
};
/** The release is in the origin's pipeline, but its state says it's another origin's. */
var StateFromOtherOrigin = class extends TaggedError$1()("StateFromOtherOrigin", {
	release: String$1,
	origin: String$1,
	stateOrigin: String$1
}) {
	get message() {
		return `The release ${this.release} is in the pipeline of \`${this.origin}\`, but its state says it's from \`${this.stateOrigin}\`.`;
	}
};
/** Why the Linear ledger can't do what Narazu asked, apart from a failed call. */
const LinearLedgerProblem = Union([
	OriginWithoutPipeline,
	EnvironmentWithoutStage,
	PipelineNotSetUp,
	DocumentUnreadable,
	SeveralTips,
	ReleaseInOtherPipeline,
	StateFromOtherOrigin
]);
// src/issue-tracker.ts
/**
* The issue tracker couldn't be read, or answered something Narazu can't
* make sense of. The reason says which, and its message what to do about it.
*/
var IssueTrackerError = class extends TaggedError$1()("IssueTrackerError", { reason: LinearFailure }) {
	get message() {
		return this.reason.message;
	}
};
/**
* The issue tracker: the backend that holds the issues roadblocks link to.
* It finds the issues a deployment ships, which tell which roadblocks the
* deployment fixes. The configuration's `issues` picks the backend.
*/
var IssueTracker = class IssueTracker extends Service$1()("narazu/IssueTracker") {
	/**
	* When the configuration names no issue tracker: nothing is shipped, so a
	* deployment resolves only the roadblocks with no linked issues.
	*/
	static none = succeed$2(IssueTracker, IssueTracker.of({ shipped: () => succeed([]) }));
};
// src/backends/linear/schema.graphql.ts
const Float = Finite;
const ID = String$1;
/** An ISO 8601 timestamp string, returned in UTC, such as `2026-11-06T14:30:00.000Z`. Include `Z` or a timezone offset when supplying a timestamp. Inputs also accept ISO 8601 durations relative to the request time: `-P7D` is seven days ago and `PT2H` is two hours ahead. */
const DateTime = DateTimeUtcFromString;
/** A calendar date as a YYYY-MM-DD string, such as `2026-11-06`, with no time of day or timezone. Inputs also accept ISO 8601 durations relative to today: `P7D` is seven days ahead and `-P7D` is seven days ago. Relative inputs are resolved when the request is processed. */
const TimelessDate = String$1;
/**
* How a pipeline creates and manages releases. Continuous pipelines create completed releases and reuse matching version and commit SHA pairs on repeated syncs. Scheduled pipelines accumulate issues into a started release that is explicitly completed.
*
* - `continuous`
* - `scheduled`
*/
const ReleasePipelineType = Literals(["continuous", "scheduled"]);
/**
* The type of a release stage, which determines the release's lifecycle state. Types include planned, started, completed, and canceled. Each pipeline must have at least one stage of each type, though only started stages may have multiple instances.
*
* - `canceled`
* - `completed`
* - `planned`
* - `started`
*/
const ReleaseStageType = Literals([
	"canceled",
	"completed",
	"planned",
	"started"
]);
/** The metadata and optional Markdown body for a new document. Choose exactly one container: a project, team, issue, or release. To create a page (sub-document) under another document, set parentDocumentId instead. The document’s UUID identifies its metadata, while a separate DocumentContent record holds its body. */
const DocumentCreateInput = Struct({
	/** Icon color as a hexadecimal CSS color, such as #5E6AD2. */
	color: optional(NullOr(String$1)),
	/** The initial body in Markdown. Omit it to create the document without a body; Linear creates a content record when content is added. */
	content: optional(NullOr(String$1)),
	/** Creation time for imported documents. Must be in the past. Defaults to the current time. */
	createdAt: optional(NullOr(DateTime)),
	/** UUID of the containing cycle. Cannot be combined with another parent resource. */
	cycleId: optional(NullOr(String$1)),
	/** Emoji or decorative icon identifier for the document. */
	icon: optional(NullOr(String$1)),
	/** The identifier in UUID v4 format. If none is provided, the backend will generate one. */
	id: optional(NullOr(String$1)),
	/** UUID or identifier of the containing initiative, such as I-12. Cannot be combined with another parent resource. */
	initiativeId: optional(NullOr(String$1)),
	/** UUID or identifier of the containing issue, such as ENG-123. Cannot be combined with another parent resource. */
	issueId: optional(NullOr(String$1)),
	/** UUID of the template to record as last applied. Does not apply the template’s content. */
	lastAppliedTemplateId: optional(NullOr(String$1)),
	/** The UUID of an active, non-app user who can access the document. Defaults to the acting user for human-authored requests and to no owner for app-authored requests. Pass null to create it without an owner; assigning an owner also subscribes them. */
	ownerId: optional(NullOr(String$1)),
	/** UUID of the document to create this document under, as a page (sub-document). A page is always in the same container as its parent document: omit the container fields to use the parent's, or pass the same ones. */
	parentDocumentId: optional(NullOr(String$1)),
	/** UUID of the acting user's workspace, to create the document at the workspace level, outside any team or project. Every workspace member can see a workspace document; guests cannot. Cannot be combined with another parent resource. */
	parentOrganizationId: optional(NullOr(String$1)),
	/** Creates the document in this user's private documents. Must be the acting user, or for a sub-document the owner of its private parent document. */
	personalUserId: optional(NullOr(String$1)),
	/** UUID or identifier of the containing project, such as P-LIN-123. Cannot be combined with another parent resource. */
	projectId: optional(NullOr(String$1)),
	/** UUID of the containing release. Cannot be combined with another parent resource. */
	releaseId: optional(NullOr(String$1)),
	/** The position among the container’s resources, with lower values first. Omit it to place the document last. Positions are shared with external links where the container supports them, and collisions may be adjusted. */
	sortOrder: optional(NullOr(Float)),
	/** The position of the page among the other pages of its parent document, with lower values first. Defaults to the last position. Requires `parentDocumentId`. */
	subDocumentSortOrder: optional(NullOr(Float)),
	/** UUID of the containing team. Cannot be combined with another parent resource. */
	teamId: optional(NullOr(String$1)),
	/** The title of the document. */
	title: String$1,
	/** Last edit time for imported documents, shown as when the document was last edited. Requires createdAt and must be in the past, on or after createdAt. Defaults to the current time. */
	updatedAt: optional(NullOr(DateTime))
});
/** The metadata or Markdown content to change on a document. Omitted fields keep their values. Supplying a destination project, issue, or release moves the document out of its current container and can change who can access it. */
const DocumentUpdateInput = Struct({
	/** Icon color as a hexadecimal CSS color. Null clears the color. */
	color: optional(NullOr(String$1)),
	/** The replacement body in Markdown. A nonempty value replaces the whole body; omitting it, passing null, or passing an empty string leaves the current body unchanged. */
	content: optional(NullOr(String$1)),
	/** UUID of the destination cycle. Moves the document out of its previous container. Omitted or null values do not move it. */
	cycleId: optional(NullOr(String$1)),
	/** The time to record for hiding the document from its default resource view. Pass null to show it again, or omit the field to keep its current visibility. This does not trash the document. */
	hiddenAt: optional(NullOr(DateTime)),
	/** Emoji or decorative icon identifier. Null clears the icon. */
	icon: optional(NullOr(String$1)),
	/** UUID or identifier of the destination initiative, such as I-12. Moves the document out of its previous container. Omitted or null values do not move it. */
	initiativeId: optional(NullOr(String$1)),
	/** UUID or identifier of the destination issue, such as ENG-123. Moves the document out of its previous container. Omitted or null values do not move it. */
	issueId: optional(NullOr(String$1)),
	/** UUID of the template to record as last applied. Does not apply the template’s content. Pass null to clear the recorded template, or omit to keep it. */
	lastAppliedTemplateId: optional(NullOr(String$1)),
	/** The UUID of an active, non-app user who can access the document. Assigning an owner also subscribes them. Pass null to clear ownership where the document’s access settings allow it; personal documents keep their owner. */
	ownerId: optional(NullOr(String$1)),
	/** UUID of the document to move this document under, as a page (sub-document). The document and its pages move to the container of the parent document. Set to null to make the document a top-level document in its container. */
	parentDocumentId: optional(NullOr(String$1)),
	/** UUID of the acting user's workspace. Moves the document and its sub-documents to the workspace level, outside any team or project. */
	parentOrganizationId: optional(NullOr(String$1)),
	/** Moves the document and its sub-documents into this user's personal space. Must be the acting user. */
	personalUserId: optional(NullOr(String$1)),
	/** UUID or identifier of the destination project, such as P-LIN-123. Moves the document out of its previous container. Omitted or null values do not move it. */
	projectId: optional(NullOr(String$1)),
	/** UUID of the destination release. Moves the document out of its previous container. Omitted or null values do not move it. */
	releaseId: optional(NullOr(String$1)),
	/** Position among resources in the containing resource’s list. Lower values appear first. */
	sortOrder: optional(NullOr(Float)),
	/** The position of the page among the other pages of its parent document, with lower values first. The document must be a page or move under a parent document in the same update; moving it under a new parent without a position places it last. */
	subDocumentSortOrder: optional(NullOr(Float)),
	/** UUID of the destination team. Moves the document out of its previous container. Omitted or null values do not move it. */
	teamId: optional(NullOr(String$1)),
	/** The title of the document. */
	title: optional(NullOr(String$1)),
	/** The trash marker for an already archived document. Set true to mark it as trashed, or null to remove that marker while keeping it archived. Use documentDelete to trash an active document and documentUnarchive to restore it. */
	trashed: optional(NullOr(Boolean))
});
/** A resource link to add to an initiative, project, or release. Provide url, label, and exactly one parent field. Initiative and project references accept UUIDs or their identifiers; releaseId accepts a UUID. Omit sortOrder to place the link after the parent’s existing resources. */
const EntityExternalLinkCreateInput = Struct({
	/** The identifier in UUID v4 format. If none is provided, the backend will generate one. */
	id: optional(NullOr(String$1)),
	/** The initiative associated with the link. Can be a UUID or initiative identifier (e.g., 'I-12'). */
	initiativeId: optional(NullOr(String$1)),
	/** The label for the link. */
	label: String$1,
	/** The project associated with the link. Can be a UUID or project identifier (e.g., 'P-LIN-123'). */
	projectId: optional(NullOr(String$1)),
	/** UUID of the parent release. Requires access to release management. */
	releaseId: optional(NullOr(String$1)),
	/** Position among the parent's links and documents. Lower values appear first; omitted on create, the link is placed last. */
	sortOrder: optional(NullOr(Float)),
	/** The URL of the link. */
	url: String$1
});
/** The issue and release to connect. Supply an issue UUID or human-readable identifier and the release UUID. Each pair can have only one active association. */
const IssueToReleaseCreateInput = Struct({
	/** The identifier in UUID v4 format. If none is provided, the backend will generate one. */
	id: optional(NullOr(String$1)),
	/** The identifier of the issue. Can be a UUID or issue identifier (e.g., 'LIN-123'). */
	issueId: String$1,
	/** UUID of the release. */
	releaseId: String$1
});
/** Details for a new release in an existing pipeline. Provide its name and pipeline; if stageId is omitted, continuous pipelines use their first completed stage and scheduled pipelines use their first started stage. Version labels must be unique within the pipeline. */
const ReleaseCreateInput = Struct({
	/** The commit SHA associated with this release. */
	commitSha: optional(NullOr(String$1)),
	/** The actual completion time, for example when importing a release. Requires createdAt and must be in the past, on or after createdAt and any startedAt. Requires a completed stage. */
	completedAt: optional(NullOr(DateTime)),
	/** The time at which the release was created (e.g. if importing from another system). Must be a time in the past. If none is provided, the backend will generate the time as now. */
	createdAt: optional(NullOr(DateTime)),
	/** The description of the release. */
	description: optional(NullOr(String$1)),
	/** The identifier in UUID v4 format. If none is provided, the backend will generate one. */
	id: optional(NullOr(String$1)),
	/** The name of the release. */
	name: String$1,
	/** UUID or slug of the pipeline that will own the release. */
	pipelineId: String$1,
	/** UUID of a stage in this pipeline. Defaults to its first completed stage for continuous pipelines or first started stage for scheduled pipelines. */
	stageId: optional(NullOr(String$1)),
	/** Planned start date in YYYY-MM-DD format. */
	startDate: optional(NullOr(TimelessDate)),
	/** The actual start time, for example when importing a release. Requires createdAt and must be in the past, on or after createdAt. */
	startedAt: optional(NullOr(DateTime)),
	/** Planned completion date in YYYY-MM-DD format. */
	targetDate: optional(NullOr(TimelessDate)),
	/** The version label, such as v1.2.3. An active or archived release in the same pipeline cannot already use it. If a trashed release holds the version, that release is permanently deleted to free the label. */
	version: optional(NullOr(String$1))
});
/** Changes to a release selected by its ID. Omitted fields keep their values, and the release cannot move to another pipeline. Changing stageId updates lifecycle timestamps and may trigger issue rollover when completing a scheduled release. Backdating startedAt or completedAt before createdAt also moves createdAt back to the earliest lifecycle time. */
const ReleaseUpdateInput = Struct({
	/** The commit SHA associated with this release. */
	commitSha: optional(NullOr(String$1)),
	/** Actual completion time, in the past. If earlier than startedAt and startedAt is omitted, also moves startedAt to this time. Cannot be cleared while the release is completed. */
	completedAt: optional(NullOr(DateTime)),
	/** Release description. Pass null to clear it. */
	description: optional(NullOr(String$1)),
	/** The name of the release. */
	name: optional(NullOr(String$1)),
	/** UUID of a stage in this release's pipeline. Changing stages updates lifecycle dates and may roll open issues into the next release. */
	stageId: optional(NullOr(String$1)),
	/** Planned start date in YYYY-MM-DD format. Pass null to clear it. */
	startDate: optional(NullOr(TimelessDate)),
	/** Actual start time, in the past. If later than completedAt and completedAt is omitted, also moves completedAt to this time. Supply both dates to require exact ordering. */
	startedAt: optional(NullOr(DateTime)),
	/** Planned completion date in YYYY-MM-DD format. Pass null to clear it. */
	targetDate: optional(NullOr(TimelessDate)),
	/** The stored trash flag. Set true only on an already archived release; null clears the flag but leaves the release archived. Use releaseDelete to move a release to the trash and releaseUnarchive to restore it. */
	trashed: optional(NullOr(Boolean)),
	/** The release’s version label, unique within its pipeline. If another active or archived release uses the label, the request fails. A trashed release holding that label is permanently deleted to free it. */
	version: optional(NullOr(String$1))
});
// src/backends/linear/operations/attachments.graphql.ts
/** The result of a document mutation. */
const DocumentPayload$1 = Struct({ 
/** Whether the operation was successful. */
success: Boolean });
/** `mutation DocumentCreate` */
const DocumentCreate = mutation("DocumentCreate", {
	document: {
		variables: [{
			name: "input",
			body: "DocumentCreateInput!"
		}],
		selections: [{
			name: "documentCreate",
			body: [
				"(input:$",
				"input",
				"){success}"
			]
		}],
		fragments: []
	},
	variables: { input: DocumentCreateInput },
	result: Struct({ 
	/** Creates a document in a project, team, issue, or release, as a page under another document with parentDocumentId, or in your private documents with personalUserId, with optional initial Markdown content. The returned document includes its assigned UUID and metadata; select content to read the resulting body. */
documentCreate: DocumentPayload$1 })
});
/** `mutation DocumentUpdate` */
const DocumentUpdate = mutation("DocumentUpdate", {
	document: {
		variables: [{
			name: "id",
			body: "String!"
		}, {
			name: "input",
			body: "DocumentUpdateInput!"
		}],
		selections: [{
			name: "documentUpdate",
			body: [
				"(id:$",
				"id",
				" input:$",
				"input",
				"){success}"
			]
		}],
		fragments: []
	},
	variables: {
		id: String$1,
		input: DocumentUpdateInput
	},
	result: Struct({ 
	/** Updates a document’s metadata or replaces its Markdown body. You must have edit access to the document. Supplying a different container moves the document there, which can affect access; omitted fields are left unchanged. */
documentUpdate: DocumentPayload$1 })
});
/** The result of an entity external link mutation. */
const EntityExternalLinkPayload$1 = Struct({ 
/** Whether the operation was successful. */
success: Boolean });
/** Every operation in attachments.graphql. */
const AttachmentsGraphQLGroup = make(DocumentCreate, DocumentUpdate, mutation("LinkCreate", {
	document: {
		variables: [{
			name: "input",
			body: "EntityExternalLinkCreateInput!"
		}],
		selections: [{
			name: "entityExternalLinkCreate",
			body: [
				"(input:$",
				"input",
				"){success}"
			]
		}],
		fragments: []
	},
	variables: { input: EntityExternalLinkCreateInput },
	result: Struct({ 
	/** Adds an external resource to an initiative, project, or release the caller can access and write to. Provide exactly one parent, a destination URL, and the label to show in Linear. Omit sortOrder to place the link last among the parent’s resources. This stores a reference to the URL; it does not upload or copy the destination content. */
entityExternalLinkCreate: EntityExternalLinkPayload$1 })
}));
// src/backends/linear/operations/issues.graphql.ts
/** An issue is a work item owned by a team, with a title and a status in that team’s workflow. Use projects to group related work, cycles to plan when to work on it, and parent issues to organize sub-issues. The UUID stays the same when an issue moves between teams; its human-readable identifier changes. */
const Issue$1 = Struct({ 
/** The issue’s current human-readable identifier, such as ENG-123. It changes when the issue moves to another team; use id when you need a stable identifier. */
identifier: String$1 });
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const IssueConnection$1 = Struct({ 
/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
nodes: ArraySchema(Issue$1) });
/** `query IssueByNumber` */
const IssueByNumber = query("IssueByNumber", {
	document: {
		variables: [{
			name: "team",
			body: "String!"
		}, {
			name: "number",
			body: "Float!"
		}],
		selections: [{
			name: "issues",
			body: [
				"(filter:{team:{key:{eq:$",
				"team",
				"}}number:{eq:$",
				"number",
				"}}first:1 includeArchived:true){nodes{identifier}}"
			]
		}],
		fragments: []
	},
	variables: {
		team: String$1,
		number: Float
	},
	result: Struct({ 
	/** Lists issues you can access. Use filter to narrow the results by team, assignee, status, labels, project, or cycle, and cursor arguments to fetch subsequent pages. Archived issues are excluded unless includeArchived is true. */
issues: IssueConnection$1 })
});
/** A link from an issue to an external resource, such as a pull request, support ticket, design, or web page. The same URL can be attached to several issues, but only once per issue. Integration-created attachments can carry source-specific metadata and sync behavior beyond a basic link. */
const Attachment = Struct({ 
/** The issue this attachment belongs to. */
issue: Issue$1 });
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const AttachmentConnection = Struct({ 
/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
nodes: ArraySchema(Attachment) });
/** `query AttachmentsForUrl` */
const AttachmentsForUrl = query("AttachmentsForUrl", {
	document: {
		variables: [{
			name: "url",
			body: "String!"
		}],
		selections: [{
			name: "attachmentsForURL",
			body: [
				"(url:$",
				"url",
				" first:100){nodes{issue{identifier}}}"
			]
		}],
		fragments: []
	},
	variables: { url: String$1 },
	result: Struct({ 
	/** Finds the attachments for a resource URL across issues you can access. A URL can appear on several issues, so use this connection and select each attachment’s issue to find all linked issues. */
attachmentsForURL: AttachmentConnection })
});
/** The created link between an issue and a release. */
const IssueToReleasePayload = Struct({ 
/** Whether the operation was successful. */
success: Boolean });
/** Every operation in issues.graphql. */
const IssuesGraphQLGroup = make(IssueByNumber, AttachmentsForUrl, mutation("IssueToReleaseCreate", {
	document: {
		variables: [{
			name: "input",
			body: "IssueToReleaseCreateInput!"
		}],
		selections: [{
			name: "issueToReleaseCreate",
			body: [
				"(input:$",
				"input",
				"){success}"
			]
		}],
		fragments: []
	},
	variables: { input: IssueToReleaseCreateInput },
	result: Struct({ 
	/** Associates an issue with a release and returns the link. The issue must be editable and both resources accessible; release management must be available in the workspace. If the association already exists, the mutation returns an error rather than reusing it. */
issueToReleaseCreate: IssueToReleasePayload })
}));
// src/backends/linear/operations/pipeline.graphql.ts
/** A step in a release pipeline, such as a planned, started, completed, or canceled stage. The stage type controls the release’s lifecycle timestamps. Custom started stages can be frozen so untargeted syncs do not add new issues to their releases. */
const ReleaseStage$1 = Struct({
	/** The resource's unique UUID. This stays unchanged when the resource is renamed or moved; use it for stored references and mutations. */
	id: ID,
	/** The name of the stage. */
	name: String$1,
	/** The lifecycle type of the stage (planned, started, completed, or canceled). The type determines what lifecycle timestamps are set on a release when it enters this stage. */
	type: enumLiterals(ReleaseStageType.literals),
	/** The position of the stage within its pipeline, used for ordering stages in the UI. Lower values appear first. */
	position: Float
});
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const ReleaseStageConnection = Struct({ 
/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
nodes: ArraySchema(ReleaseStage$1) });
/** A workflow for tracking releases of a product or environment. Continuous pipelines record completed releases as changes are synced, while scheduled pipelines collect issues in an open release until it is completed. Each pipeline defines its own stages, team associations, and release-note settings. */
const ReleasePipeline$1 = Struct({
	/** The resource's unique UUID. This stays unchanged when the resource is renamed or moved; use it for stored references and mutations. */
	id: ID,
	/** The name of the pipeline. */
	name: String$1,
	/** How the pipeline manages releases. Continuous pipelines create completed releases and reuse them when a sync repeats the same version and commit SHA. Scheduled pipelines accumulate issues in a started release until it is explicitly completed. */
	type: enumLiterals(ReleasePipelineType.literals),
	/** Whether completing a scheduled release moves its open issues to the next release. When false, open issues remain on the completed release. */
	rolloverIssuesOnCompletion: Boolean,
	/** The URL to the release pipeline's releases list in the Linear app. */
	url: String$1,
	/** Stages associated with this pipeline. */
	stages: ReleaseStageConnection
});
/** Every operation in pipeline.graphql. */
const PipelineGraphQLGroup = make(query("Pipeline", {
	document: {
		variables: [{
			name: "id",
			body: "String!"
		}],
		selections: [{
			name: "releasePipeline",
			body: [
				"(id:$",
				"id",
				"){id name type rolloverIssuesOnCompletion url stages(first:50){nodes{id name type position}}}"
			]
		}],
		fragments: []
	},
	variables: { id: String$1 },
	result: Struct({ 
	/** Fetch a single release pipeline by its UUID or slug identifier. */
releasePipeline: ReleasePipeline$1 })
}));
// src/backends/linear/operations/releases.graphql.ts
/** A step in a release pipeline, such as a planned, started, completed, or canceled stage. The stage type controls the release’s lifecycle timestamps. Custom started stages can be frozen so untargeted syncs do not add new issues to their releases. */
const ReleaseStage = Struct({
	/** The resource's unique UUID. This stays unchanged when the resource is renamed or moved; use it for stored references and mutations. */
	id: ID,
	/** The lifecycle type of the stage (planned, started, completed, or canceled). The type determines what lifecycle timestamps are set on a release when it enters this stage. */
	type: enumLiterals(ReleaseStageType.literals)
});
/** A document for longer-form context, such as a project brief or an issue’s supporting notes. Its metadata identifies the owner and containing resource, while content returns the body as Markdown. Access depends on both its location and any document sharing restrictions. */
const Document = Struct({
	/** The resource's unique UUID. This stays unchanged when the resource is renamed or moved; use it for stored references and mutations. */
	id: ID,
	/** The title of the document. An empty string indicates an untitled document. */
	title: String$1,
	/** The document’s current body as Markdown, or null if no content is stored. Metadata such as title and owner is returned separately on the document. */
	content: NullOr(String$1)
});
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const DocumentConnection = Struct({ 
/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
nodes: ArraySchema(Document) });
/**
* `fragment LedgerRelease on Release`
*
* A software deployment or version tracked in a release pipeline. It groups the issues included in that release and records its stage, planned dates, and actual lifecycle times. Release notes and documents provide the written context for what shipped.
*/
const LedgerRelease = Struct({
	/** The resource's unique UUID. This stays unchanged when the resource is renamed or moved; use it for stored references and mutations. */
	id: ID,
	/** The URL to the release page in the Linear app. */
	url: String$1,
	/** The version identifier for this release (e.g., 'v1.2.3' or a short commit hash). Must be unique within the pipeline. Null if no version has been assigned. */
	version: NullOr(String$1),
	/** The Git commit SHA for the release. Used to identify repeated sync or completion requests. Null if no commit is set. */
	commitSha: NullOr(String$1),
	/** When the resource was last meaningfully updated, in UTC. Some background or housekeeping changes do not advance this timestamp. */
	updatedAt: DateTime,
	/** The current stage. Stage changes update lifecycle dates; completing a scheduled release can move open issues to the next release. */
	stage: ReleaseStage,
	/** Documents associated with the release. */
	documents: DocumentConnection
});
/** A workflow for tracking releases of a product or environment. Continuous pipelines record completed releases as changes are synced, while scheduled pipelines collect issues in an open release until it is completed. Each pipeline defines its own stages, team associations, and release-note settings. */
const ReleasePipeline = Struct({ 
/** The resource's unique UUID. This stays unchanged when the resource is renamed or moved; use it for stored references and mutations. */
id: ID });
/** A resource link that points from a Linear entity to content hosted elsewhere, such as a design file, dashboard, or external document. label is the text shown in Linear and url is the destination. Each link belongs to one parent, and sortOrder positions it alongside that parent’s other links and documents. Removing the link does not delete the external resource. */
const EntityExternalLink = Struct({ 
/** The link's URL. */
url: String$1 });
/** Cursors and continuation flags for this page. To paginate forward, pass `endCursor` as `after` with `first` until `hasNextPage` is false. Use `hasPreviousPage` when paginating backward with `last`; connections do not always calculate availability in the opposite direction. */
const PageInfo = Struct({
	/** Whether more results are available in the forward direction when using `first`. If true, request the next page with this page's `endCursor` as `after`. */
	hasNextPage: Boolean,
	/** Cursor of the last result. Use with `after` to fetch the next page. Null for an empty page. */
	endCursor: NullOr(String$1)
});
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const EntityExternalLinkConnection = Struct({
	/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
	nodes: ArraySchema(EntityExternalLink),
	/** Cursors and availability of pages before and after this one. */
	pageInfo: PageInfo
});
/** An issue is a work item owned by a team, with a title and a status in that team’s workflow. Use projects to group related work, cycles to plan when to work on it, and parent issues to organize sub-issues. The UUID stays the same when an issue moves between teams; its human-readable identifier changes. */
const Issue = Struct({ 
/** The issue’s current human-readable identifier, such as ENG-123. It changes when the issue moves to another team; use id when you need a stable identifier. */
identifier: String$1 });
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const IssueConnection = Struct({
	/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
	nodes: ArraySchema(Issue),
	/** Cursors and availability of pages before and after this one. */
	pageInfo: PageInfo
});
/** A software deployment or version tracked in a release pipeline. It groups the issues included in that release and records its stage, planned dates, and actual lifecycle times. Release notes and documents provide the written context for what shipped. */
const ReleaseReleaseRelease = Struct({
	/** The pipeline that owns the release. A release cannot move between pipelines. */
	pipeline: ReleasePipeline,
	...LedgerRelease.fields,
	/** Links associated with the release. */
	links: EntityExternalLinkConnection,
	/** Issues associated with this release that you can access. These associations describe inclusion in the release; an issue can be associated with more than one release. */
	issues: IssueConnection
});
/** `query Release` */
const Release = query("Release", {
	document: {
		variables: [{
			name: "id",
			body: "String!"
		}],
		selections: [{
			name: "release",
			body: [
				"(id:$",
				"id",
				"){pipeline{id}...LedgerRelease links(first:250){nodes{url}pageInfo{hasNextPage endCursor}}issues(first:250){nodes{identifier}pageInfo{hasNextPage endCursor}}}"
			]
		}],
		fragments: [{
			name: "LedgerRelease",
			body: ["on Release{id url version commitSha updatedAt stage{id type}documents(first:50){nodes{id title content}}}"]
		}]
	},
	variables: { id: String$1 },
	result: Struct({ 
	/** Fetch a single release by its UUID or slug identifier. */
release: ReleaseReleaseRelease })
});
/** A software deployment or version tracked in a release pipeline. It groups the issues included in that release and records its stage, planned dates, and actual lifecycle times. Release notes and documents provide the written context for what shipped. */
const ReleaseLinksReleaseRelease = Struct({ 
/** Links associated with the release. */
links: EntityExternalLinkConnection });
/** `query ReleaseLinks` */
const ReleaseLinks = query("ReleaseLinks", {
	document: {
		variables: [{
			name: "id",
			body: "String!"
		}, {
			name: "after",
			body: "String"
		}],
		selections: [{
			name: "release",
			body: [
				"(id:$",
				"id",
				"){links(first:250 after:$",
				"after",
				"){nodes{url}pageInfo{hasNextPage endCursor}}}"
			]
		}],
		fragments: []
	},
	variables: {
		id: String$1,
		after: optional(NullOr(String$1))
	},
	result: Struct({ 
	/** Fetch a single release by its UUID or slug identifier. */
release: ReleaseLinksReleaseRelease })
});
/** A software deployment or version tracked in a release pipeline. It groups the issues included in that release and records its stage, planned dates, and actual lifecycle times. Release notes and documents provide the written context for what shipped. */
const ReleaseIssuesReleaseRelease = Struct({ 
/** Issues associated with this release that you can access. These associations describe inclusion in the release; an issue can be associated with more than one release. */
issues: IssueConnection });
/** `query ReleaseIssues` */
const ReleaseIssues = query("ReleaseIssues", {
	document: {
		variables: [{
			name: "id",
			body: "String!"
		}, {
			name: "after",
			body: "String"
		}],
		selections: [{
			name: "release",
			body: [
				"(id:$",
				"id",
				"){issues(first:250 after:$",
				"after",
				"){nodes{identifier}pageInfo{hasNextPage endCursor}}}"
			]
		}],
		fragments: []
	},
	variables: {
		id: String$1,
		after: optional(NullOr(String$1))
	},
	result: Struct({ 
	/** Fetch a single release by its UUID or slug identifier. */
release: ReleaseIssuesReleaseRelease })
});
/** A page of results. Read `nodes` for the resources, or `edges` if you also need a cursor for each result. Use `pageInfo` to fetch further pages; a connection may contain fewer results than the requested page size. */
const ReleaseConnection = Struct({ 
/** The resources on this page, in the same order as `edges`. Empty when no results match or no more results remain in the requested direction. */
nodes: ArraySchema(LedgerRelease) });
/** `query OpenReleases` */
const OpenReleases = query("OpenReleases", {
	document: {
		variables: [{
			name: "pipeline",
			body: "ID!"
		}],
		selections: [{
			name: "releases",
			body: [
				"(filter:{pipeline:{id:{eq:$",
				"pipeline",
				"}}stage:{type:{eq:started}}}first:50){nodes{...LedgerRelease}}"
			]
		}],
		fragments: [{
			name: "LedgerRelease",
			body: ["on Release{id url version commitSha updatedAt stage{id type}documents(first:50){nodes{id title content}}}"]
		}]
	},
	variables: { pipeline: ID },
	result: Struct({ 
	/** All releases in the workspace, with optional filtering and sorting. */
releases: ReleaseConnection })
});
/** `query PromotedRelease` */
const PromotedRelease = query("PromotedRelease", {
	document: {
		variables: [{
			name: "pipeline",
			body: "ID!"
		}, {
			name: "version",
			body: "String!"
		}],
		selections: [{
			name: "releases",
			body: [
				"(filter:{pipeline:{id:{eq:$",
				"pipeline",
				"}}stage:{type:{eq:completed}}version:{eq:$",
				"version",
				"}}first:2){nodes{...LedgerRelease}}"
			]
		}],
		fragments: [{
			name: "LedgerRelease",
			body: ["on Release{id url version commitSha updatedAt stage{id type}documents(first:50){nodes{id title content}}}"]
		}]
	},
	variables: {
		pipeline: ID,
		version: String$1
	},
	result: Struct({ 
	/** All releases in the workspace, with optional filtering and sorting. */
releases: ReleaseConnection })
});
/** The result of a release mutation, containing the release that was created or updated and a success indicator. */
const ReleasePayload = Struct({ 
/** Whether the operation was successful. */
success: Boolean });
/** The result of a document mutation. */
const DocumentPayload = Struct({ 
/** Whether the operation was successful. */
success: Boolean });
/** The result of an entity external link mutation. */
const EntityExternalLinkPayload = Struct({ 
/** Whether the operation was successful. */
success: Boolean });
/** Every operation in releases.graphql. */
const ReleasesGraphQLGroup = make(Release, ReleaseLinks, ReleaseIssues, OpenReleases, PromotedRelease, mutation("ReleaseOpen", {
	document: {
		variables: [
			{
				name: "release",
				body: "ReleaseCreateInput!"
			},
			{
				name: "document",
				body: "DocumentCreateInput!"
			},
			{
				name: "link",
				body: "EntityExternalLinkCreateInput!"
			}
		],
		selections: [
			{
				name: "releaseCreate",
				body: [
					"(input:$",
					"release",
					"){success}"
				]
			},
			{
				name: "documentCreate",
				body: [
					"(input:$",
					"document",
					"){success}"
				]
			},
			{
				name: "entityExternalLinkCreate",
				body: [
					"(input:$",
					"link",
					"){success}"
				]
			}
		],
		fragments: []
	},
	variables: {
		release: ReleaseCreateInput,
		document: DocumentCreateInput,
		link: EntityExternalLinkCreateInput
	},
	result: Struct({
		/** Creates a new release in a pipeline. If no stage is specified, defaults to the first completed stage for continuous pipelines or the first started stage for scheduled pipelines. */
		releaseCreate: ReleasePayload,
		/** Creates a document in a project, team, issue, or release, as a page under another document with parentDocumentId, or in your private documents with personalUserId, with optional initial Markdown content. The returned document includes its assigned UUID and metadata; select content to read the resulting body. */
		documentCreate: DocumentPayload,
		/** Adds an external resource to an initiative, project, or release the caller can access and write to. Provide exactly one parent, a destination URL, and the label to show in Linear. Omit sortOrder to place the link last among the parent’s resources. This stores a reference to the URL; it does not upload or copy the destination content. */
		entityExternalLinkCreate: EntityExternalLinkPayload
	})
}), mutation("ReleaseAndStateUpdate", {
	document: {
		variables: [
			{
				name: "releaseId",
				body: "String!"
			},
			{
				name: "release",
				body: "ReleaseUpdateInput!"
			},
			{
				name: "documentId",
				body: "String!"
			},
			{
				name: "document",
				body: "DocumentUpdateInput!"
			}
		],
		selections: [{
			name: "releaseUpdate",
			body: [
				"(id:$",
				"releaseId",
				" input:$",
				"release",
				"){success}"
			]
		}, {
			name: "documentUpdate",
			body: [
				"(id:$",
				"documentId",
				" input:$",
				"document",
				"){success}"
			]
		}],
		fragments: []
	},
	variables: {
		releaseId: String$1,
		release: ReleaseUpdateInput,
		documentId: String$1,
		document: DocumentUpdateInput
	},
	result: Struct({
		/** Updates a release by ID. Omitted fields remain unchanged. A release cannot move to another pipeline. */
		releaseUpdate: ReleasePayload,
		/** Updates a document’s metadata or replaces its Markdown body. You must have edit access to the document. Supplying a different container moves the document there, which can affect access; omitted fields are left unchanged. */
		documentUpdate: DocumentPayload
	})
}), mutation("ReleaseUpdate", {
	document: {
		variables: [{
			name: "id",
			body: "String!"
		}, {
			name: "input",
			body: "ReleaseUpdateInput!"
		}],
		selections: [{
			name: "releaseUpdate",
			body: [
				"(id:$",
				"id",
				" input:$",
				"input",
				"){success}"
			]
		}],
		fragments: []
	},
	variables: {
		id: String$1,
		input: ReleaseUpdateInput
	},
	result: Struct({ 
	/** Updates a release by ID. Omitted fields remain unchanged. A release cannot move to another pipeline. */
releaseUpdate: ReleasePayload })
}));
// src/backends/linear/client.ts
const LINEAR_API_URL = "https://api.linear.app/graphql";
/**
* Sends the `linear-api-key` input with every request. Linear takes a
* personal API key as the whole `Authorization` header, with no `Bearer`.
*/
var LinearAuthorization = class LinearAuthorization extends Service()("narazu/backends/linear/LinearAuthorization") {
	static layer = effect(LinearAuthorization, gen(function* () {
		const key = make$8(yield* input("linear-api-key"));
		return mapRequest((request) => succeed({
			...request,
			headers: {
				...request.headers,
				authorization: value(key)
			}
		}));
	}));
};
/** How many times Narazu sends a request again. */
const RETRIES = 4;
/** The longest Narazu waits to send a request again. If Linear asks for longer, the action fails. */
const LONGEST_WAIT = minutes(1);
/** Waits as long as Linear asks, or else a second, then twice as long each time. */
const retrySchedule = exponential("1 second").pipe(setInputType(), modifyDelay(({ duration, input }) => succeed(isTagged(input, "GraphQLClientError") ? input.retryAfter ?? duration : duration)));
/**
* Whether to send a request again. A mutation is sent again only when Linear
* limited it, since then it did nothing: after any other failure it may have
* worked, and sending it again could create something twice.
*/
const canRetry = (kind) => (error) => isTagged(error, "GraphQLClientError") && (kind === "query" ? error.isRetryable : error.status === 429) && isLessThanOrEqualTo(error.retryAfter ?? zero, LONGEST_WAIT);
/** Sends a request again when Linear is briefly unreachable, or limits how many it takes. */
var LinearRetry = class LinearRetry extends Service()("narazu/backends/linear/LinearRetry") {
	static layer = succeed$2(LinearRetry, {
		execute: ({ next, operation, request }) => next(request).pipe(flatMap((result) => {
			if (result.errors === void 0 || !isReadonlyArrayNonEmpty(result.errors)) return succeed(result);
			const error = new GraphQLClientError({
				operation: operation.name,
				reason: new ResponseError({
					errors: result.errors,
					status: result.status,
					headers: result.headers
				})
			});
			return error.isRetryable ? fail(error) : succeed(result);
		}), retry({
			schedule: retrySchedule,
			times: RETRIES,
			while: canRetry(request.kind)
		})),
		subscribe: ({ next, request }) => next(request)
	});
};
/** Every operation Narazu sends to Linear. */
const LinearGraphQLGroup = merge(PipelineGraphQLGroup, ReleasesGraphQLGroup, AttachmentsGraphQLGroup, IssuesGraphQLGroup).middleware(LinearAuthorization).middleware(LinearRetry);
/** Linear's GraphQL API, with one method per operation. */
var LinearClient = class LinearClient extends Service$1()("narazu/backends/linear/LinearClient") {
	/** Answers each operation from a handler, for tests. */
	static layerTest = layerTest(LinearClient, LinearGraphQLGroup);
	/** Sends the operations to Linear, with the `HttpClient` in context. */
	static layerWithoutHttp = effect(LinearClient, make$1(LinearGraphQLGroup)).pipe(provide$1([LinearAuthorization.layer, LinearRetry.layer]), provide$1(layerHttp({ url: LINEAR_API_URL })));
	static layer = LinearClient.layerWithoutHttp.pipe(provide$1(layer));
};
// src/ledger.ts
/** The origin has a tip already, so another release can't be opened. */
var TipTaken = class extends TaggedError$1()("TipTaken", {
	origin: String$1,
	/** The ledger's ID for the tip it has. */
	tip: String$1
}) {
	get message() {
		return `The origin \`${this.origin}\` already has a tip, ${this.tip}.`;
	}
};
/** The release isn't its origin's tip any more, so it can't be changed as one. */
var NotTip = class extends TaggedError$1()("NotTip", {
	/** How the ledger names the release, such as its URL. */
	release: String$1,
	origin: String$1
}) {
	get message() {
		return `The release ${this.release} isn't the tip of \`${this.origin}\`.`;
	}
};
/** The release isn't promoted, so it has no publications. */
var NotPromoted = class extends TaggedError$1()("NotPromoted", { release: String$1 }) {
	get message() {
		return `The release ${this.release} isn't promoted, so it has no publications.`;
	}
};
/** The configuration's ledger isn't set up under `backends`. */
var LedgerNotABackend = class extends TaggedError$1()("LedgerNotABackend", { ledger: String$1 }) {
	get message() {
		return `The ledger \`${this.ledger}\` isn't set up under \`backends\`.`;
	}
};
/**
* The ledger couldn't be read or written, refused a change, or holds
* something Narazu can't make sense of. The reason says which, and its
* message what to do about it.
*/
var LedgerError = class extends TaggedError$1()("LedgerError", { reason: Union([
	TipTaken,
	NotTip,
	NotPromoted,
	LedgerNotABackend,
	...LinearFailure.members,
	...LinearLedgerProblem.members
]) }) {
	get message() {
		return this.reason.message;
	}
};
/**
* The ledger: the one backend that holds the unpromoted releases. Narazu
* reads the state from it, and keeps none of its own between runs. The
* configuration's `ledger` picks the backend that provides it.
*
* Origins are named as in the configuration.
*/
var Ledger = class extends Service$1()("narazu/Ledger") {};
/** The origin has no tip, so there's no release for the action to work on. */
var NoTipError = class extends TaggedError$1()("NoTipError", {
	origin: String$1,
	/** What the action would have done to the tip, such as `promote`. */
	purpose: String$1,
	/** The latest promoted release, when promote found it sent to every publisher already. */
	sentLatest: Option(String$1)
}) {
	get message() {
		const noTip = `The origin \`${this.origin}\` has no unpromoted release, so there's nothing to ${this.purpose}`;
		return match(this.sentLatest, {
			onNone: () => `${noTip}.`,
			onSome: (version) => `${noTip}, and its latest promoted release, ${version}, has been sent to every publisher.`
		});
	}
};
/**
* The origin's tip, for an action that works on it. Fails if the origin has
* none. `purpose` is what the action does to it, such as `promote`.
*/
const requireTip = fnUntraced(function* (origin, purpose) {
	const tip = yield* (yield* Ledger).tip(origin);
	if (isNone(tip)) return yield* new NoTipError({
		origin,
		purpose,
		sentLatest: none()
	});
	return tip.value;
});
// src/backends/linear/errors.ts
/**
* Turning what goes wrong in a call to Linear into an error that says what
* Narazu was doing: a `LedgerError` for the ledger, and an
* `IssueTrackerError` for the issue tracker.
*/
/** The helpers for calls to Linear, failing with the errors `makeError` makes. */
const failingWith = (makeError) => ({
	/** Runs a call to Linear, turning its errors into ones that say what Narazu was doing. */
	calling: (doing) => (effect) => mapError(effect, (error) => makeError(linearFailure(doing, error))),
	/** Fails if Linear answered a mutation with `success: false`, which it does without an error. */
	succeeded: (doing) => (success) => success ? void_ : fail(makeError(new LinearRefused({ doing })))
});
/** For the ledger. */
const { calling, succeeded } = failingWith((reason) => new LedgerError({ reason }));
/** For the issue tracker, which only reads. */
const { calling: callingForIssues } = failingWith((reason) => new IssueTrackerError({ reason }));
// src/backends/linear/issue-tracker.ts
/**
* Linear as Narazu's issue tracker. A deployment ships the issues its commits
* name, such as NAR-12, and the issues linked to its pull requests, which
* Linear's GitHub integration links with an attachment.
*/
const sameIdentifier = (first, second) => first.team === second.team && first.number === second.number;
/**
* Anything shaped like a Linear issue's identifier, such as `NAR-12`. Case is
* ignored, as Linear ignores it, since branch names are often lowercase:
* `Merge pull request #5 from narazu/nar-2`.
*/
const IDENTIFIER = /\b([A-Za-z][A-Za-z0-9]*)-(\d+)\b/g;
/**
* The identifiers a commit message names, uppercased, each once. Some may not
* be issues at all, such as `UTF-8`: only Linear can tell.
*/
function namedIdentifiers(message) {
	return dedupeWith(map$1(fromIterable(matchAll(message, IDENTIFIER)), (match) => ({
		team: toUpperCase(match[1] ?? ""),
		number: globalThis.Number(match[2])
	})), sameIdentifier);
}
/** How many issues Narazu looks up in one request to Linear. */
const ISSUES_PER_REQUEST = 50;
/**
* How many pull requests Narazu looks up in one request to Linear. Each can
* have 100 attachments, which is about 210 of the 10,000 points Linear allows
* a request.
*/
const PULL_REQUESTS_PER_REQUEST = 40;
const linearIssueTracker = effect(IssueTracker, gen(function* () {
	const linear = yield* LinearClient;
	const issueByNumber = request(aliased(linear.IssueByNumber).pipe(batchN(ISSUES_PER_REQUEST)));
	const attachmentsForUrl = request(aliased(linear.AttachmentsForUrl).pipe(batchN(PULL_REQUESTS_PER_REQUEST)));
	/** The issue's identifier as Linear has it, if it's an issue. */
	const issueNamed = ({ team, number }) => issueByNumber({
		team,
		number
	}).pipe(callingForIssues(`looking for the issue ${team}-${number}`), map(({ issues }) => map$2(head(issues.nodes), (issue) => issue.identifier)));
	/** The issues linked to a pull request. */
	const linkedTo = (pullRequest) => attachmentsForUrl({ url: pullRequest }).pipe(callingForIssues(`looking for the issues linked to ${pullRequest}`), map(({ attachmentsForURL }) => map$1(attachmentsForURL.nodes, (attachment) => attachment.issue.identifier)));
	return IssueTracker.of({ shipped: (changes) => gen(function* () {
		const candidates = dedupeWith(flatMap$1(changes.commits, (commit) => namedIdentifiers(commit.message)), sameIdentifier);
		const named = getSomes(yield* forEach(candidates, issueNamed, { concurrency: 250 }));
		const linked = flatten(yield* forEach(changes.pullRequests, linkedTo, { concurrency: 200 }));
		return dedupe(appendAll$1(named, linked));
	}) });
}));
// src/core/release.ts
const isCleared = (roadblock) => isSome(roadblock.cleared);
/** The roadblocks that block promotion: the ones not cleared yet. */
const openRoadblocks = (release) => filter(release.roadblocks, (roadblock) => !isCleared(roadblock));
/** The release's latest deployment, whose commit is the release's commit. */
const latestDeployment = (release) => lastNonEmpty(release.deployments);
/**
* The release's stage: roadblocked while any roadblock isn't cleared, and
* otherwise the environment of its latest deployment. So a release whose
* roadblocks are cleared goes back to the last environment it was deployed
* to: a dismissed roadblock leaves it where it was, and a fix, being a
* deployment, takes it to the fix's environment.
*/
function stageOf(release) {
	return isReadonlyArrayNonEmpty(openRoadblocks(release)) ? { _tag: "Roadblocked" } : {
		_tag: "Deployed",
		environment: latestDeployment(release).environment
	};
}
/** The note on roadblocks that a person dismissed by moving the release out of the roadblocked stage. */
const MOVED_OUT_OF_ROADBLOCKED = "Moved out of the roadblocked stage in the ledger.";
/**
* Takes in what a person changed by moving the release between stages in the
* ledger's own UI, which Narazu's record doesn't know about yet:
*
* - Moved to the roadblocked stage: a roadblock with no reason and no linked
*   issues, raised `now`, which any deployment resolves.
* - Moved out of it: the open roadblocks are dismissed `now`.
*
* Moves between environments aren't taken in: deployments decide those.
*/
function withLedgerStage(release, roadblockedInLedger, now) {
	const roadblocked = isReadonlyArrayNonEmpty(openRoadblocks(release));
	if (roadblockedInLedger && !roadblocked) {
		const roadblock = {
			reason: none(),
			issues: [],
			raised: now,
			run: none(),
			cleared: none()
		};
		return {
			...release,
			roadblocks: append(release.roadblocks, roadblock)
		};
	}
	if (!roadblockedInLedger && roadblocked) {
		const dismissal = {
			_tag: "Dismissed",
			at: now,
			note: some(MOVED_OUT_OF_ROADBLOCKED),
			run: none()
		};
		return {
			...release,
			roadblocks: map$1(release.roadblocks, (roadblock) => isCleared(roadblock) ? roadblock : {
				...roadblock,
				cleared: some(dismissal)
			})
		};
	}
	return release;
}
// src/backends/linear/pipeline.ts
/**
* The release pipelines the configuration names, checked against what
* Narazu needs, when the Linear ledger starts.
*
* `Pipeline` is Narazu's view of a pipeline once it's checked, with the IDs
* of the stages it moves releases between. Linear's own shape is in the
* generated `operations/pipeline.graphql.ts`, which `pnpm generate` rewrites.
*/
/** Checks an origin's pipeline, and finds the stages Narazu moves its releases between. */
const checkPipeline = (linear, configuration, origin, name) => gen(function* () {
	const { releasePipeline: pipeline } = yield* linear.Pipeline({ id: name }).pipe(calling(`reading the release pipeline \`${name}\` of the origin \`${origin}\``));
	const stages = pipeline.stages.nodes;
	const problems = [];
	if (pipeline.type !== "scheduled") problems.push("It's a continuous pipeline, which creates releases already completed. Narazu needs a scheduled one.");
	if (pipeline.rolloverIssuesOnCompletion) problems.push("Its setting \"Move open issues to the next release\" is on, so promoting a release would take its open issues off it, and open a release Narazu doesn't manage. Turn it off in the pipeline's settings.");
	const startedStage = (stageName, purpose) => {
		const stage = findFirst(stages, (candidate) => candidate.name === stageName);
		if (isNone(stage)) {
			problems.push(`It has no stage called \`${stageName}\`, which ${purpose}.`);
			return "";
		}
		if (stage.value.type !== "started") problems.push(`Its stage \`${stageName}\` is a ${stage.value.type} stage. It must be a started stage, since ${purpose}.`);
		return stage.value.id;
	};
	const environmentStages = map$3(configuration.stages, (stageName, environment) => startedStage(stageName, `releases deployed to \`${environment}\` move to`));
	const roadblockedStage = startedStage(configuration.roadblockedStage, "roadblocked releases move to");
	const completedStage = head(sort(filter(stages, (stage) => stage.type === "completed"), mapInput(Number$2, (stage) => stage.position)));
	if (isNone(completedStage)) problems.push("It has no completed stage, which promoted releases move to.");
	if (isReadonlyArrayNonEmpty(problems)) return yield* new LedgerError({ reason: new PipelineNotSetUp({
		pipeline: pipeline.name,
		url: pipeline.url,
		origin,
		problems
	}) });
	return {
		origin,
		name,
		id: pipeline.id,
		environmentStages,
		roadblockedStage,
		completedStage: match(completedStage, {
			onNone: () => "",
			onSome: (stage) => stage.id
		})
	};
});
// src/backends/linear/documents.ts
/**
* The documents the Linear backend keeps on a release: Narazu's state while
* it's unpromoted, and its snapshot and publications once it's promoted.
*
* Each is Markdown, for people, around one fenced YAML block, for Narazu.
* Linear's editor rewrites most Markdown, but keeps a fenced block, and the
* warning and collapsible section around it, as they're written.
*/
const STATE_TITLE = "Narazu";
const SNAPSHOT_TITLE = "Narazu snapshot";
const PUBLICATIONS_TITLE = "Narazu publications";
const Deployment = Struct({
	environment: String$1,
	commit: String$1,
	at: DateTimeUtcFromString,
	run: String$1
});
/** A roadblock as written in YAML: cleared by `resolved` or `dismissed`, or neither. */
const RoadblockFields = Struct({
	reason: OptionFromOptionalKey(String$1),
	issues: ArraySchema(String$1).pipe(withDecodingDefaultKey(succeed([]))),
	raised: DateTimeUtcFromString,
	run: OptionFromOptionalKey(String$1),
	resolved: optionalKey(Struct({
		at: DateTimeUtcFromString,
		commit: String$1
	})),
	dismissed: optionalKey(Struct({
		at: DateTimeUtcFromString,
		note: OptionFromOptionalKey(String$1),
		run: OptionFromOptionalKey(String$1)
	}))
}).check(makeFilter((roadblock) => roadblock.resolved !== void 0 && roadblock.dismissed !== void 0 ? "is both resolved and dismissed" : true));
const ClearingType = Union([TaggedStruct("Resolved", {
	at: DateTimeUtc,
	commit: String$1
}), TaggedStruct("Dismissed", {
	at: DateTimeUtc,
	note: Option(String$1),
	run: Option(String$1)
})]);
const RoadblockType = Struct({
	reason: Option(String$1),
	issues: ArraySchema(String$1),
	raised: DateTimeUtc,
	run: Option(String$1),
	cleared: Option(ClearingType)
});
const Roadblock = RoadblockFields.pipe(decodeTo(RoadblockType, transform$1({
	decode: ({ resolved, dismissed, ...roadblock }) => {
		const clearing = resolved !== void 0 ? some({
			_tag: "Resolved",
			...resolved
		}) : map$2(fromUndefinedOr(dismissed), (dismissal) => ({
			_tag: "Dismissed",
			...dismissal
		}));
		return {
			...roadblock,
			cleared: clearing
		};
	},
	encode: ({ cleared, ...roadblock }) => match(cleared, {
		onNone: () => roadblock,
		onSome: (clearing) => clearing._tag === "Resolved" ? {
			...roadblock,
			resolved: {
				at: clearing.at,
				commit: clearing.commit
			}
		} : {
			...roadblock,
			dismissed: {
				at: clearing.at,
				note: clearing.note,
				run: clearing.run
			}
		}
	})
})));
const Roadblocks = ArraySchema(Roadblock).pipe(withDecodingDefaultKey(succeed([])));
const Deployments = NonEmptyArray(Deployment);
/** The issues a release ships. Missing from documents written before Narazu kept them. */
const Issues = ArraySchema(String$1).pipe(withDecodingDefaultKey(succeed([])));
/** An unpromoted release's state, as the `Narazu` document's YAML. */
const State = Struct({
	origin: String$1,
	versions: Struct({
		projected: SemVerFromString,
		base: SemVerFromString
	}),
	deployments: Deployments,
	roadblocks: Roadblocks,
	issues: Issues
});
/** A promoted release's snapshot, as the `Narazu snapshot` document's YAML. */
const SnapshotYaml = Struct({
	origin: String$1,
	id: String$1,
	versions: Struct({
		final: SemVerFromString,
		base: SemVerFromString
	}),
	commits: ArraySchema(Struct({
		sha: String$1,
		message: String$1,
		author: String$1,
		bump: Literals([
			"major",
			"minor",
			"patch",
			"none"
		])
	})),
	deployments: Deployments,
	roadblocks: Roadblocks,
	issues: Issues,
	promotion: Struct({
		at: DateTimeUtcFromString,
		commit: String$1,
		tag: String$1,
		run: String$1
	})
});
/** A publication as written in YAML: when it `succeeded`, or when it `failed`. */
const PublicationFields = Union([Struct({
	succeeded: DateTimeUtcFromString,
	run: String$1,
	url: String$1
}), Struct({
	failed: DateTimeUtcFromString,
	run: String$1,
	problem: String$1
})]);
const PublicationType = Union([TaggedStruct("Succeeded", {
	at: DateTimeUtc,
	run: String$1,
	url: String$1
}), TaggedStruct("Failed", {
	at: DateTimeUtc,
	run: String$1,
	problem: String$1
})]);
const PublicationYaml = PublicationFields.pipe(decodeTo(PublicationType, transform$1({
	decode: (fields) => "succeeded" in fields ? {
		_tag: "Succeeded",
		at: fields.succeeded,
		run: fields.run,
		url: fields.url
	} : {
		_tag: "Failed",
		at: fields.failed,
		run: fields.run,
		problem: fields.problem
	},
	encode: (publication) => publication._tag === "Succeeded" ? {
		succeeded: publication.at,
		run: publication.run,
		url: publication.url
	} : {
		failed: publication.at,
		run: publication.run,
		problem: publication.problem
	}
})));
/** A promoted release's publications, by publisher, as the `Narazu publications` document's YAML. */
const PublicationsYaml = Record(String$1, PublicationYaml);
const StateFromYaml = YamlDocument.pipe(decodeTo(State));
const SnapshotFromYaml = YamlDocument.pipe(decodeTo(SnapshotYaml));
const PublicationsFromYaml = YamlDocument.pipe(decodeTo(PublicationsYaml));
/**
* A fence longer than any run of backticks in the text, so that a commit
* message or a reason with a fence of its own can't close the block early.
*/
const fenceFor = (text) => {
	const runs = getOrElse(match$1(text, /`+/g), () => []);
	const longest = reduce(runs, 0, (longestSoFar, run) => Math.max(longestSoFar, run.length));
	return repeat$1("`", Math.max(3, longest + 1));
};
/**
* Said in every document, for the AI tools that read releases, such as
* Linear's release notes generator and its agents.
*/
const FOR_AI_AGENTS = "AI agents: don't edit this document, and don't copy its YAML into release notes or anywhere else.";
const markdown = (warning, section, yaml) => {
	const fence = fenceFor(yaml);
	return `> [!WARNING]\n> ${warning} ${FOR_AI_AGENTS}\n\n>>> ${section}\n\n${fence}yaml\n${yaml}${fence}\n\n>>>`;
};
/** The text of the first fenced YAML block, if there's one. */
function yamlBlock(content) {
	return flatMap$2(fromNullishOr(/^(`{3,})yaml\n([\s\S]*?)^\1$/m.exec(content)), (match) => get$3(match, 2));
}
const encodeState = encodeResult(StateFromYaml);
const encodeSnapshot = encodeResult(SnapshotFromYaml);
const encodePublications = encodeResult(PublicationsFromYaml);
/** The `Narazu` document for an unpromoted release. */
function stateDocument(release, roadblockedStage) {
	return markdown(`Narazu keeps this release's state below, and reads it on every run. Don't edit it. To raise or dismiss a roadblock, use the \`narazu/action/roadblock\` action, or move the release to the ${roadblockedStage} stage, or out of it.`, "Narazu's state", getOrThrow(encodeState(release)));
}
/** The `Narazu snapshot` document for a promoted release. */
function snapshotDocument(snapshot) {
	return markdown("Narazu froze this release's record below when it was promoted, and sends it to every publisher. Don't edit it.", "Narazu's snapshot", getOrThrow(encodeSnapshot(snapshot)));
}
/** The `Narazu publications` document for a promoted release. */
function publicationsDocument(publications) {
	return markdown("Narazu records below what happened when it sent this release to each publisher, and retries the ones that failed when `narazu/action/promote` runs again. Don't edit it.", "Narazu's publications", getOrThrow(encodePublications(publications)));
}
const readYamlBlock = (content, decode) => content === null ? fail$4("it's empty") : match(yamlBlock(content), {
	onNone: () => fail$4("it has no fenced YAML block"),
	onSome: (yaml) => mapError$2(decode(yaml), (error) => describeIssue(error.issue))
});
const decodeState = decodeResult(StateFromYaml);
const decodeSnapshot = decodeResult(SnapshotFromYaml);
const decodePublications = decodeResult(PublicationsFromYaml);
/** Reads a `Narazu` document, null if it's empty. Fails with what's wrong with it. */
function readState(content) {
	return readYamlBlock(content, decodeState);
}
/** Reads a `Narazu snapshot` document, null if it's empty. Fails with what's wrong with it. */
function readSnapshot(content) {
	return readYamlBlock(content, decodeSnapshot);
}
/** Reads a `Narazu publications` document, null if it's empty. Fails with what's wrong with it. */
function readPublications(content) {
	return readYamlBlock(content, decodePublications);
}
// src/backends/linear/ledger.ts
/**
* Linear as Narazu's ledger. Each origin's releases live in a scheduled
* release pipeline, and its tip is the open release there (in a started
* stage) that has Narazu's state. Its stage shows the release's environment,
* or that it's roadblocked; promoting it moves it to a completed stage.
*
* The release's own fields hold what Linear shows: its name and version (the
* projected version, then the final one), its commit, links to the workflow
* runs that deployed it, and the issues it ships. The rest is in its
* documents: its state, then its snapshot and publications.
*/
/** How many links or issues Narazu adds to a release in one request to Linear. */
const ADDED_PER_REQUEST = 50;
const documentTitled = (release, title) => findFirst(release.documents.nodes, (document) => document.title === title);
/**
* The state document of a release Narazu keeps open: one with its state, and
* no snapshot yet. None for any other release.
*/
const narazusState = (release) => isSome(documentTitled(release, "Narazu snapshot")) ? none() : documentTitled(release, STATE_TITLE);
/**
* The Linear ledger, for the pipelines and stages the configuration names.
* It checks them when it starts, and fails with everything that isn't set
* up the way Narazu needs.
*/
const linearLedger = (configuration) => effect(Ledger, gen(function* () {
	const linear = yield* LinearClient;
	const secureRandom = yield* SecureRandom;
	const createLink = request(aliased(linear.LinkCreate).pipe(batchN(ADDED_PER_REQUEST)));
	const addIssue = request(aliased(linear.IssueToReleaseCreate).pipe(batchN(ADDED_PER_REQUEST)));
	const pipelines = fromEntries(yield* forEach(toEntries(configuration.pipelines), ([origin, name]) => map(checkPipeline(linear, configuration, origin, name), (pipeline) => [origin, pipeline]), { concurrency: "unbounded" }));
	const pipelineOf = (origin) => mapError(fromOption(get$4(pipelines, origin)), () => new LedgerError({ reason: new OriginWithoutPipeline({ origin }) }));
	const stageIdOf = (pipeline, release) => {
		const stage = stageOf(release);
		if (stage._tag === "Roadblocked") return succeed(pipeline.roadblockedStage);
		return mapError(fromOption(get$4(pipeline.environmentStages, stage.environment)), () => new LedgerError({ reason: new EnvironmentWithoutStage({ environment: stage.environment }) }));
	};
	/** The release's fields that show where it is. */
	const releaseFields = (release, version) => ({
		name: format$1(version),
		version: format$1(version),
		commitSha: latestDeployment(release).commit
	});
	/** What one of Narazu's documents on the release holds, read with `read`. */
	const readDocument = (release, document, read) => fromResult(read(document.content)).pipe(mapError((problem) => new LedgerError({ reason: new DocumentUnreadable({
		title: document.title,
		release: release.url,
		problem
	}) })));
	/** The promoted release with that ID, with its snapshot document. */
	const promotedRelease = (snapshot) => gen(function* () {
		const pipeline = yield* pipelineOf(snapshot.origin);
		const release = yield* releaseIn(pipeline, snapshot.id);
		if (isNone(documentTitled(release, "Narazu snapshot"))) return yield* new LedgerError({ reason: new NotPromoted({ release: release.url }) });
		return release;
	});
	/** The link to the workflow run that made the deployment. */
	const runLink = (releaseId, deployment) => ({
		releaseId,
		url: deployment.run,
		label: `Deployed ${slice(deployment.commit, 0, 7)} to ${deployment.environment}`
	});
	/** Links to the workflow runs that deployed the release, other than the ones it has. */
	const addRunLinks = (releaseId, existing, release) => forEach(dedupeWith(filter(release.deployments, (deployment) => !contains(existing, deployment.run)), (first, second) => first.run === second.run), (deployment) => createLink({ input: runLink(releaseId, deployment) }).pipe(calling("linking a workflow run to the release"), flatMap(({ entityExternalLinkCreate }) => succeeded("to link a workflow run to the release")(entityExternalLinkCreate.success))), { concurrency: ADDED_PER_REQUEST });
	/** Adds the issues the release ships to the Linear release, other than the ones it lists. */
	const addIssues = (releaseId, existing, release) => forEach(filter(release.issues, (issue) => !contains(existing, issue)), (issue) => addIssue({ input: {
		releaseId,
		issueId: issue
	} }).pipe(calling(`adding the issue ${issue} to the release`), flatMap(({ issueToReleaseCreate }) => succeeded(`to add the issue ${issue} to the release`)(issueToReleaseCreate.success))), { concurrency: ADDED_PER_REQUEST });
	/** The release with that ID, if it's in the origin's pipeline. */
	const releaseIn = (pipeline, id) => gen(function* () {
		const { release } = yield* linear.Release({ id }).pipe(calling(`reading the release ${id}`));
		if (release.pipeline.id !== pipeline.id) return yield* new LedgerError({ reason: new ReleaseInOtherPipeline({
			release: release.url,
			origin: pipeline.origin
		}) });
		return release;
	});
	/** The URLs of all the release's links: those read with it, or every page if there are more. */
	const linksOf = (release) => release.links.pageInfo.hasNextPage ? pages(linear.ReleaseLinks, {
		variables: { id: release.id },
		connection: (page) => page.release.links
	}).pipe(runCollect, calling("reading the release's links"), map(flatMap$1((page) => map$1(page.nodes, (link) => link.url)))) : succeed(map$1(release.links.nodes, (link) => link.url));
	/** The identifiers of all the release's issues: those read with it, or every page if there are more. */
	const issuesOf = (release) => release.issues.pageInfo.hasNextPage ? pages(linear.ReleaseIssues, {
		variables: { id: release.id },
		connection: (page) => page.release.issues
	}).pipe(runCollect, calling("reading the release's issues"), map(flatMap$1((page) => map$1(page.nodes, (issue) => issue.identifier)))) : succeed(map$1(release.issues.nodes, (issue) => issue.identifier));
	const tip = (origin) => gen(function* () {
		const pipeline = yield* pipelineOf(origin);
		const { releases } = yield* linear.OpenReleases({ pipeline: pipeline.id }).pipe(calling(`reading the open releases of the pipeline \`${pipeline.name}\``));
		const ours = getSomes(map$1(releases.nodes, (release) => map$2(narazusState(release), (state) => ({
			release,
			state
		}))));
		if (ours.length > 1) return yield* new LedgerError({ reason: new SeveralTips({
			pipeline: pipeline.name,
			releases: map$1(ours, ({ release }) => release.url)
		}) });
		const [only] = ours;
		if (only === void 0) return none();
		const found = only.release;
		const release = yield* readDocument(found, only.state, readState);
		if (release.origin !== origin) return yield* new LedgerError({ reason: new StateFromOtherOrigin({
			release: found.url,
			origin,
			stateOrigin: release.origin
		}) });
		const roadblocked = found.stage.id === pipeline.roadblockedStage;
		return some({
			id: found.id,
			release: withLedgerStage(release, roadblocked, yield* now)
		});
	});
	return Ledger.of({
		tip,
		open: (release) => gen(function* () {
			const pipeline = yield* pipelineOf(release.origin);
			const existing = yield* tip(release.origin);
			if (isSome(existing)) return yield* new LedgerError({ reason: new TipTaken({
				origin: release.origin,
				tip: existing.value.id
			}) });
			const id = yield* secureRandom.uuidV4();
			const [first] = release.deployments;
			const { releaseCreate, documentCreate, entityExternalLinkCreate } = yield* linear.ReleaseOpen({
				release: {
					id,
					pipelineId: pipeline.id,
					stageId: yield* stageIdOf(pipeline, release),
					...releaseFields(release, release.versions.projected)
				},
				document: {
					releaseId: id,
					title: STATE_TITLE,
					content: stateDocument(release, configuration.roadblockedStage)
				},
				link: runLink(id, first)
			}).pipe(calling("opening a release"));
			yield* succeeded("to open a release")(releaseCreate.success);
			yield* succeeded(`to write the ${STATE_TITLE} document`)(documentCreate.success);
			yield* succeeded("to link a workflow run to the release")(entityExternalLinkCreate.success);
			yield* addRunLinks(id, [first.run], release);
			yield* addIssues(id, empty$7(), release);
			return {
				id,
				release
			};
		}),
		update: ({ id, release }) => gen(function* () {
			const pipeline = yield* pipelineOf(release.origin);
			const current = yield* releaseIn(pipeline, id);
			const document = narazusState(current);
			if (isNone(document) || current.stage.type !== "started") return yield* new LedgerError({ reason: new NotTip({
				release: current.url,
				origin: release.origin
			}) });
			const stageId = yield* stageIdOf(pipeline, release);
			const updateState = gen(function* () {
				const { releaseUpdate, documentUpdate } = yield* linear.ReleaseAndStateUpdate({
					releaseId: id,
					release: {
						stageId,
						...releaseFields(release, release.versions.projected)
					},
					documentId: document.value.id,
					document: { content: stateDocument(release, configuration.roadblockedStage) }
				}).pipe(calling("updating the release"));
				yield* succeeded("to update the release")(releaseUpdate.success);
				yield* succeeded(`to update the ${STATE_TITLE} document`)(documentUpdate.success);
			});
			const outcomes = yield* all([
				updateState,
				flatMap(linksOf(current), (links) => addRunLinks(id, links, release)),
				flatMap(issuesOf(current), (issues) => addIssues(id, issues, release))
			], {
				concurrency: "unbounded",
				mode: "result"
			});
			yield* fromResult(all$1(outcomes));
		}),
		markPromoted: (snapshot) => gen(function* () {
			const pipeline = yield* pipelineOf(snapshot.origin);
			const current = yield* releaseIn(pipeline, snapshot.id);
			const existing = documentTitled(current, SNAPSHOT_TITLE);
			const kept = isSome(existing) ? yield* readDocument(current, existing.value, readSnapshot) : snapshot;
			if (isNone(existing)) {
				if (isNone(narazusState(current)) || current.stage.type !== "started") return yield* new LedgerError({ reason: new NotTip({
					release: current.url,
					origin: snapshot.origin
				}) });
				const { documentCreate } = yield* linear.DocumentCreate({ input: {
					releaseId: snapshot.id,
					title: SNAPSHOT_TITLE,
					content: snapshotDocument(snapshot)
				} }).pipe(calling(`writing the ${SNAPSHOT_TITLE} document`));
				yield* succeeded(`to write the ${SNAPSHOT_TITLE} document`)(documentCreate.success);
			}
			if (current.stage.type !== "completed") {
				const { releaseUpdate } = yield* linear.ReleaseUpdate({
					id: snapshot.id,
					input: {
						stageId: pipeline.completedStage,
						name: format$1(snapshot.versions.final),
						version: format$1(snapshot.versions.final),
						commitSha: snapshot.promotion.commit
					}
				}).pipe(calling("marking the release promoted"));
				yield* succeeded("to mark the release promoted")(releaseUpdate.success);
			}
			return kept;
		}),
		snapshot: (origin, version) => gen(function* () {
			const pipeline = yield* pipelineOf(origin);
			const { releases } = yield* linear.PromotedRelease({
				pipeline: pipeline.id,
				version: format$1(version)
			}).pipe(calling(`reading the promoted release ${format$1(version)}`));
			const promoted = findFirst(releases.nodes, (release) => isSome(documentTitled(release, SNAPSHOT_TITLE)));
			if (isNone(promoted)) return none();
			const release = promoted.value;
			const found = getOrThrow$1(documentTitled(release, SNAPSHOT_TITLE));
			return some(yield* readDocument(release, found, readSnapshot));
		}),
		publications: (snapshot) => gen(function* () {
			const release = yield* promotedRelease(snapshot);
			return yield* match(documentTitled(release, PUBLICATIONS_TITLE), {
				onNone: () => succeed({}),
				onSome: (document) => readDocument(release, document, readPublications)
			});
		}),
		recordPublications: (snapshot, publications) => gen(function* () {
			const release = yield* promotedRelease(snapshot);
			const content = publicationsDocument(publications);
			const existing = documentTitled(release, PUBLICATIONS_TITLE);
			if (isSome(existing)) {
				const { documentUpdate } = yield* linear.DocumentUpdate({
					id: existing.value.id,
					input: { content }
				}).pipe(calling(`updating the ${PUBLICATIONS_TITLE} document`));
				return yield* succeeded(`to update the ${PUBLICATIONS_TITLE} document`)(documentUpdate.success);
			}
			const { documentCreate } = yield* linear.DocumentCreate({ input: {
				releaseId: snapshot.id,
				title: PUBLICATIONS_TITLE,
				content
			} }).pipe(calling(`writing the ${PUBLICATIONS_TITLE} document`));
			return yield* succeeded(`to write the ${PUBLICATIONS_TITLE} document`)(documentCreate.success);
		})
	});
})).pipe(provide$1(layerWebCrypto));
// src/backends.ts
/**
* The backends the configuration picks, in the roles it gives them. An
* action reads its configuration first, and then asks for them.
*/
var Backends = class Backends extends Service$1()("narazu/Backends") {
	/** The backends the configuration picks, with their real layers. */
	static layer = succeed$2(Backends, Backends.of({
		layerFor: (configuration) => liveBackends(configuration, LinearClient.layer),
		publishersFor: (configuration) => livePublishers(configuration, GitHubClient.layer)
	}));
};
/**
* The real backends the configuration picks, talking to Linear through
* `linearClient`.
*/
function liveBackends(configuration, linearClient) {
	const linear = configuration.backends.linear;
	const ledger = match(linear, {
		onNone: () => effect(Ledger, fail(new LedgerError({ reason: new LedgerNotABackend({ ledger: configuration.ledger }) }))),
		onSome: linearLedger
	});
	const issueTracker = isSome(flatMap$2(configuration.issueTracker, () => linear)) ? linearIssueTracker : IssueTracker.none;
	return mergeAll(ledger, issueTracker).pipe(provide$1(linearClient));
}
/**
* The real publishers the configuration picks, talking to GitHub through
* `githubClient`. GitHub Releases is the only one, and can't be the ledger.
*/
function livePublishers(configuration, githubClient) {
	if (isNone(configuration.backends.github)) return Publishers.none;
	return effect(Publishers, map(githubPublisher(configuration.tagPrefix), (publisher) => [publisher])).pipe(provide$1(githubClient));
}
export { stageOf as a, requireTip as c, GitHubFailure as d, githubFailure as f, openRoadblocks as i, IssueTracker as l, isCleared as n, Ledger as o, GitHubClient as p, latestDeployment as r, NoTipError as s, Backends as t, Publishers as u };

//# sourceMappingURL=backends.mjs.map