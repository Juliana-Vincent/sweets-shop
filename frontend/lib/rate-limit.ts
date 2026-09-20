import "server-only";

const hits = new Map<string, { count: number; resetAt: number }>();

/** Simple in-memory limiter. Good enough locally; see the note below for production. */
export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  entry.count += 1;

  // Keep the map from growing forever
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  }

  return { allowed: entry.count <= limit };
}