import { describe, expect, it } from "vitest";
import { trafficScene, trafficDashboard, filterTrafficEvidence, trafficCsv, TRAFFIC_EVIDENCE, VIOLATION_BREAKDOWN, VEHICLE_CLASSES } from "@/lib/traffic-demo";

describe("Traffic demonstration rules", () => {
  it("switches the stitched scene at exactly 8 seconds", () => { expect(trafficScene(7.999).key).toBe("intersection"); expect(trafficScene(8).key).toBe("flow"); expect(trafficScene(0).key).toBe("intersection"); });
  it("keeps the requested speeding limit and measured example separate", () => { expect(TRAFFIC_EVIDENCE[1]?.speed).toBe("84 km/h (Limit 50)"); expect(TRAFFIC_EVIDENCE[1]?.event).toBe("Speeding Violation (+34 km/h)"); });
  it.each([["Today", 48920, 312], ["This Week", 342180, 2145], ["This Month", 1485400, 9180]] as const)("preserves %s vehicle and violation totals", (period, vehicles, violations) => { expect(trafficDashboard(period).vehicles).toBe(vehicles); expect(trafficDashboard(period).violations).toBe(violations); });
  it("preserves today's plate count and corridor speed", () => { expect(trafficDashboard("Today").plates).toBe(48626); expect(trafficDashboard("Today").speed).toBe(24); });
  it("uses the requested violation percentages", () => { expect(VIOLATION_BREAKDOWN.map(item => item.value)).toEqual([46,34,20]); });
  it("uses the requested vehicle percentages", () => { expect(VEHICLE_CLASSES.map(item => item.value)).toEqual([44,28,16,12]); });
  it("combines search and event filters", () => { expect(filterTrafficEvidence("BMW", "Speeding").map(row => row.plate)).toEqual(["7กค-1804"]); expect(filterTrafficEvidence("BMW", "Wrong Way")).toHaveLength(0); expect(filterTrafficEvidence("2กข-3529", "All Detections")).toHaveLength(1); });
  it("exports all five sample records with Unicode plates and a source label", () => { const csv=trafficCsv(TRAFFIC_EVIDENCE,"Today"); expect(csv.split("\r\n")).toHaveLength(6); expect(csv).toContain('"2กข-3529"'); expect(csv).toContain("not measured detections"); });
});