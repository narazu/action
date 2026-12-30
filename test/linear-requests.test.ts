import { describe, expect, it } from "@effect/vitest";
import { Array, ConfigProvider, Effect, Fiber, Layer, Record, Ref, Schema, String } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { TestClock } from "effect/testing";
import { LinearClient } from "../src/backends/linear/client.ts";
import { linearIssueTracker } from "../src/backends/linear/issue-tracker.ts";
import { IssueTracker } from "../src/issue-tracker.ts";
import { withoutWaiting } from "./helpers/clock.ts";
import { sha } from "./helpers/ledger-contract.ts";

const Body = Schema.fromJsonString(
  Schema.Struct({ query: Schema.String, variables: Schema.Record(Schema.String, Schema.Unknown) }),
);
type Body = typeof Body.Type;

/** The real client, over an HTTP client that answers each request with `answer`, and what it sent. */
const clientAnswering = (answer: (body: Body, attempt: number) => Response) =>
  Effect.gen(function* () {
    const sent = yield* Ref.make(Array.empty<Body>());
    const http = HttpClient.make((request) =>
      Effect.gen(function* () {
        const text =
          request.body._tag === "Uint8Array" ? new TextDecoder().decode(request.body.body) : "";
        const body = yield* Effect.orDie(Schema.decodeEffect(Body)(text));
        const attempt = (yield* Ref.updateAndGet(sent, Array.append(body))).length;
        return HttpClientResponse.fromWeb(request, answer(body, attempt));
      }),
    );
    const layer = LinearClient.layerWithoutHttp.pipe(
      Layer.provide(Layer.succeed(HttpClient.HttpClient, http)),
      Layer.provide(
        ConfigProvider.layer(ConfigProvider.fromEnv({ env: { "INPUT_LINEAR-API-KEY": "key" } })),
      ),
    );
    return { layer, sent };
  });

const RATE_LIMITED = { errors: [{ message: "Slow down", extensions: { code: "RATELIMITED" } }] };

const readIssue = LinearClient.use((linear) => linear.IssueByNumber({ team: "NAR", number: 12 }));
const addIssue = LinearClient.use((linear) =>
  linear.IssueToReleaseCreate({ input: { releaseId: "release", issueId: "NAR-12" } }),
);
const found = () => Response.json({ data: { issues: { nodes: [{ identifier: "NAR-12" }] } } });
const added = () => Response.json({ data: { issueToReleaseCreate: { success: true } } });
const limited = (retryAfter: string) =>
  Response.json(RATE_LIMITED, { status: 429, headers: { "retry-after": retryAfter } });
const unavailable = () => new Response("Unavailable", { status: 503 });

/** Whether the call succeeds when `first` answers its first request, and how many it sends. */
const outcomeOf = <A, E>(
  call: Effect.Effect<A, E, LinearClient>,
  first: () => Response,
  then: () => Response,
) =>
  Effect.gen(function* () {
    const { layer, sent } = yield* clientAnswering((_, attempt) =>
      attempt === 1 ? first() : then(),
    );
    const result = yield* withoutWaiting(Effect.result(Effect.provide(call, layer)));
    return { result: result._tag, requests: (yield* Ref.get(sent)).length };
  });

describe("Requests to Linear", () => {
  it.effect("look up many issues and pull requests in few requests", () =>
    Effect.gen(function* () {
      const { layer, sent } = yield* clientAnswering(({ variables }) =>
        Response.json({
          data: Record.fromEntries(
            Array.map(
              Array.filter(
                Record.toEntries(variables),
                ([name]) => !String.endsWith("_team")(name),
              ),
              ([name, value]): readonly [string, unknown] =>
                String.endsWith("_number")(name)
                  ? [
                      String.replace("_number", "_issues")(name),
                      { nodes: [{ identifier: `NAR-${globalThis.String(value)}` }] },
                    ]
                  : [String.replace("_url", "_attachmentsForURL")(name), { nodes: [] }],
            ),
          ),
        }),
      );
      const numbers = Array.range(1, 120);
      const shipped = yield* IssueTracker.use((issueTracker) =>
        issueTracker.shipped({
          commits: Array.map(numbers, (number) => ({
            sha: sha("a"),
            author: "Ada",
            message: `fix: NAR-${number}`,
          })),
          pullRequests: Array.map(numbers, (number) => `https://github.com/o/r/pull/${number}`),
        }),
      ).pipe(Effect.provide(linearIssueTracker.pipe(Layer.provide(layer))));
      expect(shipped).toEqual(Array.map(numbers, (number) => `NAR-${number}`));
      // 120 issues, 50 at a time, and 120 pull requests, 40 at a time.
      expect((yield* Ref.get(sent)).length).toBe(6);
    }),
  );

  it.effect("are sent again when Linear limits them, reads and writes alike", () =>
    Effect.gen(function* () {
      const again = { result: "Success", requests: 2 };
      expect(yield* outcomeOf(readIssue, () => limited("30"), found)).toEqual(again);
      expect(yield* outcomeOf(addIssue, () => limited("30"), added)).toEqual(again);
    }),
  );

  it.effect("wait as long as Linear asks before they're sent again", () =>
    Effect.gen(function* () {
      const { layer, sent } = yield* clientAnswering((_, attempt) =>
        attempt === 1 ? limited("30") : found(),
      );
      const fiber = yield* Effect.forkChild(Effect.provide(readIssue, layer));
      yield* TestClock.adjust("29 seconds");
      expect((yield* Ref.get(sent)).length).toBe(1);
      yield* TestClock.adjust("2 seconds");
      yield* Fiber.join(fiber);
      expect((yield* Ref.get(sent)).length).toBe(2);
    }),
  );

  it.effect("are sent again after another brief failure only when they read", () =>
    Effect.gen(function* () {
      expect(yield* outcomeOf(readIssue, unavailable, found)).toEqual({
        result: "Success",
        requests: 2,
      });
      expect(yield* outcomeOf(addIssue, unavailable, added)).toEqual({
        result: "Failure",
        requests: 1,
      });
    }),
  );

  it.effect("fail at once when Linear asks for a wait of over a minute", () =>
    Effect.gen(function* () {
      expect(yield* outcomeOf(readIssue, () => limited("61"), found)).toEqual({
        result: "Failure",
        requests: 1,
      });
    }),
  );

  it.effect("fail when Linear keeps failing, after four more tries", () =>
    Effect.gen(function* () {
      expect(yield* outcomeOf(readIssue, unavailable, unavailable)).toEqual({
        result: "Failure",
        requests: 5,
      });
    }),
  );
});
