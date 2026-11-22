import { z } from "zod";
import { imageSchema } from "@/lib/viante";
import type { FaceImage } from "@/lib/face-sandbox";
import city from "@/assets/face-search-scenes/city-square.jpg.asset.json";
import gridA from "@/assets/face-search-scenes/portrait-grid-a.jpg.asset.json";
import gridB from "@/assets/face-search-scenes/portrait-grid-b.jpg.asset.json";
import airport from "@/assets/face-search-scenes/airport-terminal.jpg.asset.json";
import crowd from "@/assets/face-search-scenes/dense-crowd.jpg.asset.json";

export const FACE_GALLERY_SAMPLES = [
  { id: "gallery-city", name: "City Square", url: city.url, crop: { x: .03, y: .62, w: .14, h: .24 } },
  { id: "gallery-grid-a", name: "Portrait Grid A", url: gridA.url, crop: { x: .4375, y: 0, w: .0625, h: .125 } },
  { id: "gallery-grid-b", name: "Portrait Grid B", url: gridB.url, crop: { x: .125, y: 0, w: .0625, h: .125 } },
  { id: "gallery-airport", name: "Airport Terminal", url: airport.url, crop: { x: .23, y: .53, w: .15, h: .32 } },
  { id: "gallery-crowd", name: "Dense Crowd", url: crowd.url, crop: { x: .43, y: .54, w: .12, h: .23 } },
];
export type QueryCrop = { x: number; y: number; w: number; h: number };
export const DEFAULT_GALLERY_QUERY_ID = "gallery-city";
export type GallerySource = { id: string; name: string; url: string; image?: FaceImage };
export const galleryPhotoSchema = z.object({
  id: z.string().min(1).max(80), name: z.string().min(1).max(80), image: imageSchema,
  width: z.number().int().min(1).max(20000), height: z.number().int().min(1).max(20000),
});
export type GalleryPhoto = z.infer<typeof galleryPhotoSchema>;
const boundedGallery = z.array(galleryPhotoSchema).min(1).max(1000).superRefine((photos, ctx) => {
  if (new Set(photos.map(photo => photo.id)).size !== photos.length) ctx.addIssue({ code: "custom", message: "Gallery IDs must be unique." });
  if (photos.reduce((sum, photo) => sum + photo.image.length, 0) > 16_000_000) ctx.addIssue({ code: "custom", message: "Gallery images exceed the safe request size. Remove some photos and retry." });
});
export const prepareGallerySchema = z.object({ consent: z.literal(true), sources: boundedGallery });
export const searchGallerySchema = z.object({ consent: z.literal(true), query: galleryPhotoSchema, gallery: boundedGallery, threshold: z.number().int().min(0).max(100).default(90) });
export type GallerySearch = z.infer<typeof searchGallerySchema>;
export const enrollGallerySchema = z.object({ consent: z.literal(true), gallery: boundedGallery });
export const galleryTokensSchema = z.array(z.string().min(1).max(32000)).min(1).max(20);
export const cachedGallerySearchSchema = z.object({ consent: z.literal(true), query: galleryPhotoSchema, tokens: z.array(z.string().min(1).max(32000)).max(20), defaultSourceIds: z.array(z.enum(["gallery-city", "gallery-grid-a", "gallery-grid-b", "gallery-airport", "gallery-crowd"])).max(5).default([]), threshold: z.number().int().min(0).max(100).default(90) });
export const endGallerySchema = z.object({ tokens: galleryTokensSchema });