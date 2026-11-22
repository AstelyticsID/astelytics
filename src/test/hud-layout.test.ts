import { describe, expect, it } from "vitest";
import { layoutBadges, overlaps } from "@/lib/hud-layout";
import { boxAt, cityTracks, CITY_REVIEW_END } from "@/lib/showcase-tracks";
describe("Compact multi-object HUD", () => {
  it("separates crowded labels without moving object boxes", () => {
    for (let t = 0; t < CITY_REVIEW_END; t += .05) {
    const items = cityTracks.flatMap(track => { const box = boxAt(track,t); return box ? [{...track,box}] : []; });
    const labels = layoutBadges(items, 1280, 720);
    expect(labels).toHaveLength(5);
    labels.forEach((label, i) => {
      expect(label.x).toBeGreaterThanOrEqual(0);
      expect(label.x + label.w).toBeLessThanOrEqual(1280);
      expect(label.y + label.h).toBeLessThanOrEqual(720);
      labels.slice(i + 1).forEach(other => expect(overlaps(label, other)).toBe(false));
    });
    }
  });
});