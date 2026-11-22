import { describe, expect, it } from "vitest";
import { incidentAt, vmsEvents, MALL_ANALYTICS, INCIDENT_DURATION } from "@/lib/vms-demo";
describe("Uploaded scene rules",()=>{
  it("shows fight detection from 0 until 11 seconds",()=>{expect(incidentAt(0)?.label).toBe("FIGHT DETECTION · 98.7%");expect(incidentAt(10.999)?.box).toEqual([68,58,28,38]);});
  it("switches to mobile phone detection at 11 until 14 seconds",()=>{expect(incidentAt(11)?.label).toBe("MOBILE PHONE DETECTION · 96.4%");expect(incidentAt(13.999)?.box).toEqual([48,42,22,42]);});
  it("switches to man-down detection at 14 through the video end",()=>{expect(incidentAt(14)?.label).toBe("FALLING PERSON DETECTION · 99.1%");expect(incidentAt(18)?.box).toEqual([46,45,32,34]);expect(incidentAt(INCIDENT_DURATION)).toBeUndefined();});
  it("adds safety events exactly at their playback gates and once per loop",()=>{expect(vmsEvents(10.999,"Safety / Incidents").map(e=>e.at)).toEqual([0]);expect(vmsEvents(11,"Safety / Incidents").map(e=>e.at)).toEqual([11,0]);expect(vmsEvents(14,"Safety / Incidents").map(e=>e.at)).toEqual([14,11,0]);expect(vmsEvents(INCIDENT_DURATION,"Safety / Incidents")).toHaveLength(4);});
  it("uses the requested mall analytics values",()=>{expect(MALL_ANALYTICS).toEqual({visitors:4820,inFrame:312,female:56,male:44,ages:[21,43,22,14],peak:"17:00–19:00",perHour:740});});
});