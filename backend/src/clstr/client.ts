// client.ts fetches data from three external CLSTR API endpoints on our backend using a common reusable function.
//It validates inputs and responses, handles errors, rate limits and request timeouts.

import { z } from "zod";
import * as schema from "./schemas.js";

type Failure =
  | "configuration"
  | "timeout"
  | "network"
  | "rate_limit"
  | "http"
  | "invalid_response";

export class ClstrError extends Error {
  constructor(
    readonly kind: Failure,
    readonly status?: number,
    readonly retryAfterSeconds?: number,
  ) {
    super(`CLSTR request failed (${kind})`);
    this.name = "ClstrError";
  }
}

let retryAt = 0;

// common function for fetching the common endpoint + specific point
// T : Whatever type the provided Zod schema describes as its output, this function must return that same type asynchronously.
//responseSchema must be a Zod schema that produces data of type ResponseType.
async function get<T>(path: string, responseSchema: z.ZodType<T>): Promise<T> {
  const key = process.env.CLSTR_API_KEY?.trim();
  if (!key) throw new ClstrError("configuration");
  const wait = retryAt - Date.now();
  if (wait > 0) throw new ClstrError("rate_limit", 429, Math.ceil(wait / 1000));

  // if clstr doesnt respond after 10 sec
  const signal = AbortSignal.timeout(10000);
  try {
    const response = await fetch("https://api.clstr.news/v1/" + path, {
      headers: { Authorization: "Bearer " + key },
      redirect: "error",
      signal, // connecting to this request
    });

    if (!response.ok) {
      void response.body?.cancel().catch(() => {});

      if (response.status === 429) {
        const seconds = Number(response.headers.get("Retry-After"));
        const delay =
          Number.isSafeInteger(seconds) && seconds > 0 ? seconds : 60;
        retryAt = Math.max(retryAt, Date.now() + delay * 1000);
        throw new ClstrError("rate_limit", 429, delay);
      }
      throw new ClstrError("http", response.status);
    }

    // runtime validation
    const parsed = responseSchema.safeParse(await response.json());
    if (!parsed.success)
      throw new ClstrError("invalid_response", response.status);
    return parsed.data;
  } catch (error) {
    if (error instanceof ClstrError) throw error;
    if (signal.aborted) throw new ClstrError("timeout");
    if (error instanceof SyntaxError) throw new ClstrError("invalid_response");
    throw new ClstrError("network");
  }
}

const identifier = z.string().regex(/^[a-zA-Z0-9_-]+$/);
const discovery = z.object({
  category: schema.category,
  days: z.int().min(1).max(7).default(7),
  limit: z.int().min(1).max(50).default(20),
  sort: z.enum(["relevance", "recent"]).default("relevance"),
  cursor: z.string().min(1).optional(),
});

// The filter matches any category on the situation, including secondary ones.
export function discoverByCategory(input: z.input<typeof discovery>) {
  const { category, days, limit, sort, cursor } = discovery.parse(input);
  const query = new URLSearchParams({
    category,
    days: String(days),
    limit: String(limit),
    sort,
  });
  if (cursor) query.set("cursor", cursor);
  return get("situations?" + query, schema.situations);
}

// Fetch one page at a time so discovery never triggers unbounded detail requests.
export async function getTimeline(id: string, before?: string, limit = 100) {
  const query = new URLSearchParams({
    timeline_limit: String(z.int().min(1).max(500).parse(limit)),
  });
  if (before) query.set("timeline_before", z.string().min(1).parse(before));
  return (
    await get(`situations/${identifier.parse(id)}?${query}`, schema.timeline)
  ).data;
}

export async function getCluster(id: string) {
  return (await get("clusters/" + identifier.parse(id), schema.cluster)).data;
}

// category gives situation id -> timeline with situationId -> getCluster with clusterId
