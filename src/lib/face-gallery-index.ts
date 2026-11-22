import index from "@/lib/face-gallery-index.json";
import type { Box } from "@/lib/viante";

export const PREINDEXED_GALLERY = index;
export function preindexedRecords(sourceIds: string[]) {
  const selected = new Set(sourceIds);
  return index.records.filter(record => selected.has(record.sourceId));
}
export function preindexedBoxes(sourceId: string): Box[] {
  return index.records.filter(record => record.sourceId === sourceId).map(record => {
    const [x, y, w, h] = record.box;
    if (x === undefined || y === undefined || w === undefined || h === undefined) throw new Error("Invalid pre-indexed bounding box.");
    return [x, y, w, h];
  });
}