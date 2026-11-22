import { describe, expect, it } from "vitest";
import { DEMOGRAPHICS, RETAIL_SHOPPERS, retailDashboard, retailTelemetry, shopperAt } from "@/lib/retail-live";
import { VMS_CAMERAS, vmsEvents } from "@/lib/vms-demo";
describe("Interactive demonstration rules",()=>{
  it("renders between 12 and 16 moving shoppers",()=>{expect(RETAIL_SHOPPERS).toBe(14);expect(shopperAt(0,0).y).not.toBe(shopperAt(0,1).y);});
  it("alerts above 3 queue customers and resolves at 3",()=>{expect(retailTelemetry(6)).toMatchObject({queue:5,alert:true});expect(retailTelemetry(15)).toMatchObject({queue:3,alert:false});});
  it("starts with 1428 visitors and 64 in store and increments visitors",()=>{expect(retailTelemetry(0)).toMatchObject({visitors:1428,inStore:64,dwell:"14m 20s",wait:"1m 45s"});expect(retailTelemetry(9).visitors).toBe(1429);});
  it("uses the requested Today KPI values and changes other periods",()=>{expect(retailDashboard("Today")).toMatchObject({visitors:1428,current:64,conversion:"34.8%",dwell:"14m 20s",wait:"1m 45s"});expect(retailDashboard("Last 7 Days").visitors).not.toBe(1428);expect(retailDashboard("Peak Hours").hours).not.toEqual(retailDashboard("Today").hours);});
  it("preserves the requested audience percentages",()=>{expect(DEMOGRAPHICS.gender.map(x=>x.value)).toEqual([58,42]);expect(DEMOGRAPHICS.age.map(x=>x.value)).toEqual([19,44,23,14]);});
  it("provides four unique cameras and adds events over time",()=>{expect(VMS_CAMERAS).toHaveLength(4);expect(new Set(VMS_CAMERAS.map(c=>c.source)).size).toBe(4);expect(vmsEvents(9,"All")).toHaveLength(4);expect(vmsEvents(0,"All")).toHaveLength(1);});
  it("filters events by category",()=>{expect(vmsEvents(12,"LPR").map(e=>e.category)).toEqual(["LPR"]);expect(vmsEvents(12,"Watchlist").every(e=>e.category==="Watchlist")).toBe(true);});
});