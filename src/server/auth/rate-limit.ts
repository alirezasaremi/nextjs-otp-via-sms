type RateLimitWindow = {
  count: number;
  resetAt: number;
};

type RateLimitResponse = { allowed: boolean; retryAfterSeconds: number };

const windows = new Map<string, RateLimitWindow>();

export function consumeRateLimit(
  key: string,
  options: { max: number; windowMs: number },
): RateLimitResponse {
  const now = Date.now();
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  current.count += 1;
  windows.set(key, current);

  if (current.count > options.max) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
