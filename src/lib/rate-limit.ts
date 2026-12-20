interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

/**
 * Basic sliding-window IP rate limiter for public enquiry form submissions.
 * Note: serverless instances may not share memory across cold starts, so this
 * complements honeypot + zod validation without blocking legitimate users.
 */
export function checkRateLimit(
  key: string,
  limit = 6,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const current = buckets.get(key) ?? { timestamps: [] };
  current.timestamps = current.timestamps.filter((t) => t > cutoff);

  if (current.timestamps.length >= limit) {
    buckets.set(key, current);
    return { allowed: false, remaining: 0 };
  }

  current.timestamps.push(now);
  buckets.set(key, current);

  // Periodic cleanup to keep map bounded
  if (buckets.size > 500) {
    for (const [k, b] of buckets.entries()) {
      if (b.timestamps.every((t) => t <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, remaining: limit - current.timestamps.length };
}
