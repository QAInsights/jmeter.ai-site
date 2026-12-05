export interface RateLimitConfig {
  limit: number;
  windowSeconds: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  headers: Record<string, string>;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  limit: 60,
  windowSeconds: 60,
};

interface Bucket {
  count: number;
  resetAtMs: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 1000;

export function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "anonymous";
}

export function resetRateLimitStore(): void {
  buckets.clear();
}

export function evaluateRateLimit(
  request: Request,
  config: RateLimitConfig = DEFAULT_CONFIG,
  nowMs = Date.now(),
): RateLimitDecision {
  const { limit, windowSeconds } = config;
  const windowMs = windowSeconds * 1000;
  const key = getClientKey(request);

  if (buckets.size >= MAX_BUCKETS) {
    for (const [k, b] of buckets) {
      if (b.resetAtMs <= nowMs) buckets.delete(k);
    }
    if (buckets.size >= MAX_BUCKETS) {
      buckets.clear();
    }
  }

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAtMs <= nowMs) {
    bucket = { count: 0, resetAtMs: nowMs + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  const allowed = bucket.count <= limit;
  const remaining = Math.max(0, limit - bucket.count);
  const resetSeconds = Math.max(1, Math.ceil((bucket.resetAtMs - nowMs) / 1000));

  const headers: Record<string, string> = {
    "RateLimit-Policy": `"default";q=${limit};w=${windowSeconds}`,
    RateLimit: `"default";r=${remaining};t=${resetSeconds}`,
    "RateLimit-Limit": String(limit),
    "RateLimit-Remaining": String(remaining),
    "RateLimit-Reset": String(resetSeconds),
  };

  if (!allowed) {
    headers["Retry-After"] = String(resetSeconds);
  }

  return { allowed, limit, remaining, resetSeconds, headers };
}
