import { describe, expect, it } from "vitest";
import { audience, boxAt, cityTracks, countingLineFlash, peakAgeRange, queueZone, terminalTracks, visitorCount } from "@/lib/showcase-tracks";

describe("Footage-aligned demo tracking", () => {
  it("limits Downtown Junction to exactly three vehicles", () => {
    expect(cityTracks.filter(track => !track.pedestrian).map(track => track.label)).toEqual(["GE-712-AA", "KSA-4821", "DXB-9042"]);
  });
  it("limits Downtown Junction to exactly Omar and Elena", () => {
    expect(cityTracks.filter(track => track.pedestrian).map(track => track.label)).toEqual(["Omar Al-Mansoor · 99.1%", "Elena Rostova · 98.7%"]);
  });
  it("interpolates between annotated person positions", () => {
    const track = terminalTracks[0];
    if (!track) throw new Error("Missing annotated person");
    expect(boxAt(track, 1.5)?.[0]).toBeCloseTo(.3505);
    expect(boxAt(track, 1.5)?.[1]).toBeCloseTo(.3475);
  });
  it("removes boxes after a person leaves the annotated frame", () => {
    const track = terminalTracks[0];
    if (!track) throw new Error("Missing annotated person");
    expect(boxAt(track, 5)).toBeUndefined();
  });
  it("ticks VISITORS IN from 138 to 139 at the line crossing and resets on loop", () => {
    expect(visitorCount(0)).toBe(138);
    expect(visitorCount(1.7)).toBe(139);
    expect(visitorCount(4)).toBe(139);
    expect(visitorCount(0)).toBe(138);
  });
  it("flashes the counting line only briefly after the crossing", () => {
    expect(countingLineFlash(1.5)).toBe(false);
    expect(countingLineFlash(1.8)).toBe(true);
    expect(countingLineFlash(2.3)).toBe(false);
  });
  it("tags the man and the watchlisted woman with their demographics", () => {
    expect(terminalTracks.map(t => `${t.label} · ${t.metadata} · ${t.confidence}`)).toEqual([
      "ID #128 · Male · Age: 28–34 · 98.6%",
      "ID #129 · Female · Age: 25–32 · 98.9%",
    ]);
    expect(terminalTracks.find(t => t.id === "p129")?.alarm).toBe(true);
  });
  it("shows a 54/46 gender split of 75 women and 63 men", () => {
    expect([audience.female.pct, audience.female.count, audience.male.pct, audience.male.count]).toEqual([54, 75, 46, 63]);
  });
  it("uses the requested age brackets with 25–34 as the peak", () => {
    expect(audience.ages.map(a => `${a.range}:${a.pct}`)).toEqual(["18–24:18", "25–34:42", "35–44:26", "45+:14"]);
    expect(peakAgeRange()).toBe("25–34");
  });
  it("reports queue zone A with 4 people, 2m 15s wait and 14m 20s dwell", () => {
    expect(queueZone).toEqual({ name: "QUEUE ZONE A", people: 4, wait: "2m 15s", status: "Normal" });
    expect(audience.dwell).toBe("14m 20s");
  });
});