export const INCIDENT_DURATION = 18.669;
export const VMS_CAMERAS = [
  { name: "Downtown Junction (LPR & Traffic)", source: "city" },
  { name: "Airport Terminal Gate B (Watchlist)", source: "terminal" },
  { name: "Mall Atrium Analytics", source: "mall" },
  { name: "Incident & HSE Safety", source: "incident" },
] as const;
export type EventFilter = "All" | "Safety / Incidents" | "Watchlist" | "LPR" | "Queue/Crowd";
export const INCIDENTS = [
  { at: 0, end: 11, title: "Fight Detection", label: "FIGHT DETECTION · 98.7%", confidence: "98.7%", alert: "CRITICAL ALERT: Fight / Physical Altercation Detected", box: [68,58,28,38], tone: "critical" },
  { at: 11, end: 14, title: "Mobile Phone Detection", label: "MOBILE PHONE DETECTION · 96.4%", confidence: "96.4%", alert: "HSE POLICY VIOLATION: Mobile Phone Usage in Restricted Zone", box: [48,42,22,42], tone: "warning" },
  { at: 14, end: INCIDENT_DURATION, title: "Dangerous Situation: Falling Person Detection", label: "FALLING PERSON DETECTION · 99.1%", confidence: "99.1%", alert: "DANGEROUS SITUATION: Falling Person / Man-Down Detected", box: [46,45,32,34], tone: "critical" },
] as const;
export function incidentAt(time: number) { return INCIDENTS.find(event => time >= event.at && time < event.end); }
export function vmsEvents(elapsed: number, filter: EventFilter) {
  const rows: {id: string; at: number; title: string; confidence: string; category: Exclude<EventFilter,"All">; camera: string}[] = [];
  const cycle = Math.floor(Math.max(0,elapsed) / INCIDENT_DURATION);
  for (let n = Math.max(0,cycle-3); n <= cycle; n++) {
    for (const event of INCIDENTS) {
      const at = n * INCIDENT_DURATION + event.at;
      if(at <= elapsed) rows.push({id:`incident-${n}-${event.at}`,at,title:event.title,confidence:event.confidence,category:"Safety / Incidents",camera:"CAM-04"});
    }
    for(const event of [{at:2,title:"Watchlist Match",category:"Watchlist",camera:"CAM-02"},{at:5,title:"LPR Plate Detected [DXB A-48291]",category:"LPR",camera:"CAM-01"},{at:8,title:"Crowd Density Threshold",category:"Queue/Crowd",camera:"CAM-03"}] as const) {
      const at = n * INCIDENT_DURATION + event.at;
      if(at <= elapsed) rows.push({...event,id:`${event.category}-${n}`,at,confidence:"98.2%"});
    }
  }
  return rows.filter(row => filter === "All" || row.category === filter).sort((a,b)=>b.at-a.at).slice(0,40);
}
export const MALL_ANALYTICS = {visitors:4820,inFrame:312,female:56,male:44,ages:[21,43,22,14],peak:"17:00–19:00",perHour:740};
export const MALL_HEAT = [
  {x:73,y:67,w:42,h:50,tone:"high"}, {x:49,y:29,w:30,h:32,tone:"high"},
  {x:23,y:36,w:34,h:27,tone:"medium"}, {x:54,y:86,w:36,h:24,tone:"medium"},
  {x:8,y:85,w:20,h:20,tone:"cool"}, {x:92,y:12,w:18,h:20,tone:"cool"},
] as const;
// Sparse reviewed pedestrian anchors; boxes are illustrative annotations, not model output.
export function mallBoxes(t: number) {
  if(t < 1 || t > 3) return [];
  const p=(t-2);
  return [{id:402,box:[65+p*2,65-p*3,5,21]}, {id:418,box:[59-p,61+p,5,20]}, {id:426,box:[84-p,51+p*2,5,18]}];
}