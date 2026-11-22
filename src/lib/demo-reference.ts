/** Human-readable demo request reference, e.g. AST-20261122-7F3K9Q. */
export function demoReference(now = new Date(), random: () => number = Math.random) {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[Math.floor(random() * alphabet.length)] ?? "X";
  return `AST-${date}-${code}`;
}

/** Best-effort forward to an optional webhook; never blocks the confirmation. */
export async function forwardDemoWebhook(url: string | undefined, payload: Record<string, unknown>) {
  if (!url || !/^https:\/\//.test(url)) return false;
  try {
    await fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload), keepalive: true });
    return true;
  } catch { return false; }
}
