export type HudRect = { x: number; y: number; w: number; h: number };
export function overlaps(a: HudRect, b: HudRect) {
  return a.x < b.x + b.w + 2 && a.x + a.w + 2 > b.x && a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y;
}
// A fixed footage coordinate system keeps attached labels stable at every screen size.
export function layoutBadges(items: { id: string; label: string; metadata?: string; box: [number, number, number, number] }[], width: number, height: number) {
  const placed: (HudRect & { id: string })[] = [];
  for (const item of items) {
    const [x,y,w] = item.box;
    const text = item.metadata ? `${item.label} · ${item.metadata}` : item.label;
    const badgeW = text.length * 6.1 + 14;
    const rightAligned = item.id === "omar" || item.id === "camry" || item.id === "taxi-middle";
    const candidates = rightAligned ? [(x+w)*width-badgeW, x*width] : [x*width, (x+w)*width-badgeW];
    const rects = candidates.map(left => ({ id: item.id, x: Math.max(0, Math.min(width-badgeW, left)), y: y*height - 19, w: badgeW, h: 18 }));
    const best = rects.find(rect => placed.every(other => !overlaps(rect,other))) ?? rects[0];
    if (best) placed.push(best);
  }
  return placed;
}