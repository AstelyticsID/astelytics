const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 3;

// Best-effort per-instance defense, not a durable or globally shared quota.
export function createContactRateLimiter() {
  const windows = new Map<string, { start: number; count: number }>();
  return (ip: string, now: number) => {
    for (const [key, value] of windows) if (now - value.start >= WINDOW_MS) windows.delete(key);
    const existing = windows.get(ip);
    if (existing && existing.count >= MAX_SUBMISSIONS) return { allowed: false, retryAfter: Math.ceil((WINDOW_MS - (now - existing.start)) / 1000) };
    if (!existing && windows.size >= 10000) return { allowed: false, retryAfter: 600 };
    const current = existing ?? { start: now, count: 0 };
    current.count++;
    windows.set(ip, current);
    return { allowed: true, retryAfter: 0 };
  };
}