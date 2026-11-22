import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_GALLERY_QUERY_ID, FACE_GALLERY_SAMPLES } from "@/lib/face-gallery";
import { compressSearchImage, cropGalleryFaces, cropSceneQuery } from "@/lib/face-gallery-crops";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe("Scene-derived query presets", () => {
  it("compresses search images above 1280px to JPEG 0.80 with proportional dimensions", async () => {
    const drawImage = vi.fn();
    vi.stubGlobal("Image", class { width = 2560; height = 1440; src = ""; decode() { return Promise.resolve(); } });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
    const encode = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,compressed");
    const result = await compressSearchImage({ src: "data:image/png;base64,source", name: "Query", width: 2560, height: 1440 });
    expect([result.width, result.height]).toEqual([1280, 720]);
    expect(encode).toHaveBeenCalledWith("image/jpeg", .80);
  });
  it("does not recompress search portraits already within 1280px", async () => {
    vi.stubGlobal("Image", class { width = 320; height = 400; src = ""; decode() { return Promise.resolve(); } });
    const source = { src: "data:image/jpeg;base64,source", name: "Query", width: 320, height: 400 };
    expect(await compressSearchImage(source)).toBe(source);
  });
  it("uses only the five supplied scenes with City Square as the default query", () => {
    expect(FACE_GALLERY_SAMPLES.map(scene => scene.name)).toEqual(["City Square", "Portrait Grid A", "Portrait Grid B", "Airport Terminal", "Dense Crowd"]);
    expect(DEFAULT_GALLERY_QUERY_ID).toBe(FACE_GALLERY_SAMPLES[0]?.id);
  });
  it.each([
    [0, [.03, .62, .14, .24]],
    [1, [.4375, 0, .0625, .125]],
    [2, [.125, 0, .0625, .125]],
    [3, [.23, .53, .15, .32]],
    [4, [.43, .54, .12, .23]],
  ] as const)("crops Query %i from its supplied scene coordinates", async (index, coordinates) => {
    const scene = FACE_GALLERY_SAMPLES[index];
    if (!scene) throw new Error("Missing scene");
    const drawImage = vi.fn();
    vi.stubGlobal("Image", class { width = 1408; height = 768; src = ""; decode() { return Promise.resolve(); } });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,crop");
    const result = await cropSceneQuery({ src: scene.url, width: 1408, height: 768, name: scene.name, sampleId: scene.id }, scene.crop);
    const [x, y, w, h] = coordinates;
    expect(drawImage.mock.calls[0]?.slice(1)).toEqual([1408 * x, 768 * y, 1408 * w, 768 * h, 0, 0, Math.round(1408 * w), Math.round(768 * h)]);
    expect(result.sampleId).toBe(scene.id);
    expect(result.src).toBe("data:image/jpeg;base64,crop");
  });
  it("keeps dense scene enrollment crops tight to avoid including neighboring grid faces", async () => {
    const drawImage = vi.fn();
    vi.stubGlobal("Image", class { width = 1000; height = 1000; src = ""; decode() { return Promise.resolve(); } });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/jpeg;base64,crop");
    const faces = await cropGalleryFaces({ id: "grid", name: "Grid", image: "data:image/jpeg;base64,scene", width: 1000, height: 1000 }, Array.from({ length: 21 }, () => [.2, .2, .05, .08]));
    expect(faces).toHaveLength(21);
    const call = drawImage.mock.calls[0];
    expect(call?.[1]).toBeCloseTo(196);
    expect(call?.[3]).toBeCloseTo(58);
    expect(call?.[4]).toBeCloseTo(92.8);
  });
});