export const UPSTREAM_TIMEOUT_MS = 8000;

/** Records why an upstream source failed. Rate limits and aborts are expected, so not errors. */
export function logUpstreamFailure(source: string, cause: unknown): void {
  const { status, name } = (cause ?? {}) as { status?: number; name?: string };
  if (status === 429 || name === "AbortError") return;
  console.error(`${source} failed:`, cause);
}

/** Request options for a Jagex source, with a fresh timeout signal per call. */
export function upstreamInit(accept: string, userAgent: string): RequestInit {
  return {
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    headers: { accept, "user-agent": userAgent },
  };
}
