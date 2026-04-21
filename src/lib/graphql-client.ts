export type GraphQLErrorPayload = { message: string };

export type GraphQLResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

/** Prefer 127.0.0.1 over localhost for server-side fetch: Node may use IPv6 (::1) while Next/Payload often listen on IPv4 only. */
export function getPayloadGraphqlUrl(): string {
  return (
    process.env.PAYLOAD_GRAPHQL_URL ??
    process.env.NEXT_PUBLIC_PAYLOAD_GRAPHQL_URL ??
    "http://127.0.0.1:3001/api/graphql"
  );
}

function swapLoopbackInUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "127.0.0.1") {
      u.hostname = "localhost";
      return u.toString();
    }
    if (u.hostname === "localhost") {
      u.hostname = "127.0.0.1";
      return u.toString();
    }
  } catch {
    /* ignore */
  }
  return null;
}

async function postGraphqlOnce<T>(
  endpoint: string,
  query: string,
  variables: Record<string, unknown> | undefined,
  next: { revalidate?: number } | undefined,
  timeoutMs: number,
): Promise<GraphQLResult<T>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
      next: next ?? { revalidate: 60 },
      signal: controller.signal,
    });
  } catch {
    return {
      ok: false,
      message: `Could not reach Payload GraphQL at ${endpoint}`,
    };
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    return {
      ok: false,
      message: `GraphQL HTTP ${res.status} from ${endpoint}`,
    };
  }

  let json: { data?: T; errors?: GraphQLErrorPayload[] };
  try {
    json = (await res.json()) as { data?: T; errors?: GraphQLErrorPayload[] };
  } catch {
    return {
      ok: false,
      message: `Invalid JSON from GraphQL at ${endpoint}`,
    };
  }

  if (json.errors?.length) {
    return {
      ok: false,
      message: json.errors.map((e) => e.message).join("; "),
    };
  }
  if (!json.data) {
    return { ok: false, message: "Empty GraphQL response (no data)" };
  }
  return { ok: true, data: json.data };
}

export async function payloadGraphql<T>(
  query: string,
  variables?: Record<string, unknown>,
  next?: { revalidate?: number },
): Promise<GraphQLResult<T>> {
  const primary = getPayloadGraphqlUrl();
  const alternate = swapLoopbackInUrl(primary);
  const endpoints =
    alternate && alternate !== primary ? [primary, alternate] : [primary];

  /** First Payload boot after DB pull can exceed 10s; keep dev usable. */
  const timeoutMs = 30_000;

  let lastFailure: GraphQLResult<T> | null = null;

  for (const endpoint of endpoints) {
    const result = await postGraphqlOnce<T>(endpoint, query, variables, next, timeoutMs);
    if (result.ok) {
      return result;
    }
    lastFailure = result;
    const retryable =
      result.message.startsWith("Could not reach Payload GraphQL") ||
      result.message.startsWith("Invalid JSON from GraphQL");
    if (!retryable || endpoints.length < 2) {
      return result;
    }
  }

  return lastFailure ?? { ok: false, message: "GraphQL request failed" };
}
