import type { Box } from "@/lib/viante";
import type { GalleryPhoto, QueryCrop } from "@/lib/face-gallery";
import type { FaceImage } from "@/lib/face-sandbox";

export async function compressSearchImage(source: FaceImage): Promise<FaceImage> {
  const image = new Image(); image.src = source.src; await image.decode();
  const longest = Math.max(image.width, image.height);
  if (longest <= 1280) return source;
  const scale = 1280 / longest;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Search image compression is unavailable.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { ...source, src: canvas.toDataURL("image/jpeg", .80), width: canvas.width, height: canvas.height };
}

export async function cropSceneQuery(source: FaceImage, crop: QueryCrop): Promise<FaceImage> {
  const image = new Image(); image.src = source.src; await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * crop.w));
  canvas.height = Math.max(1, Math.round(image.height * crop.h));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Query portrait crop is unavailable.");
  context.drawImage(image, image.width * crop.x, image.height * crop.y, image.width * crop.w, image.height * crop.h, 0, 0, canvas.width, canvas.height);
  return { src: canvas.toDataURL("image/jpeg", .85), width: canvas.width, height: canvas.height, name: source.name, ...(source.sampleId ? { sampleId: source.sampleId } : {}) };
}

// Use actual detected boxes, including every face in a scene; never invent biometric crops.
export async function cropGalleryFaces(source: GalleryPhoto, boxes: Box[]): Promise<GalleryPhoto[]> {
  const image = new Image(); image.src = source.image; await image.decode();
  return boxes.flatMap((box, index) => {
    // Dense grids need tight crops so adjacent faces are not enrolled together.
    const pad = boxes.length > 20 ? .08 : .4;
    const x = Math.max(0, (box[0] - box[2] * pad) * image.width);
    const y = Math.max(0, (box[1] - box[3] * pad) * image.height);
    const width = Math.min(image.width - x, box[2] * (1 + pad * 2) * image.width);
    const height = Math.min(image.height - y, box[3] * (1 + pad * 2) * image.height);
    if (width <= 0 || height <= 0) return [];
    const scale = 320 / Math.max(width, height);
    const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d"); if (!context) throw new Error("Face crop is unavailable.");
    context.drawImage(image, x, y, width, height, 0, 0, canvas.width, canvas.height);
    return [{ id: `${source.id.slice(0, 65)}-face-${index + 1}`, name: `${source.name.slice(0, 60)}${boxes.length > 1 ? ` · Face ${index + 1}` : ""}`, image: canvas.toDataURL("image/jpeg", .85), width: canvas.width, height: canvas.height }];
  });
}