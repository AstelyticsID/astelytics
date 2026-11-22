import { describe, expect, it } from "vitest";
import { MAX_FACE_UPLOAD, validateFaceUpload, demoFaceResult, filterFaceHits, faceVerdict, faceRequestSchema, type FaceImage } from "@/lib/face-sandbox";
import { MOBILE_APK_URL, MOBILE_VERSION } from "@/lib/mobile-release";
const a: FaceImage = { src: "data:image/png;base64,YQ==", name: "Alex", width: 300, height: 400, sampleId: "alex" };
describe("Face sandbox rules", () => {
  it("accepts exactly 10 MB and rejects anything larger", () => { expect(validateFaceUpload({ size: MAX_FACE_UPLOAD, type: "image/png" })).toBeNull(); expect(validateFaceUpload({ size: MAX_FACE_UPLOAD + 1, type: "image/png" })).not.toBeNull(); });
  it("rejects non-image and SVG uploads", () => { expect(validateFaceUpload({ size: 100, type: "image/svg+xml" })).not.toBeNull(); expect(validateFaceUpload({ size: 100, type: "application/pdf" })).not.toBeNull(); });
  it("requires two photos for verification", () => { expect(faceRequestSchema.safeParse({ module: "FACE VERIFICATION", images: [a.src], threshold: 80, landmarks: 5 }).success).toBe(false); });
  it("returns the 99.4% sample match for identical portraits and a failing score for different ones", () => { expect(demoFaceResult([a,a],5,false).similarity).toBe(99.4); expect(demoFaceResult([a,{...a,src:"data:image/png;base64,Yg==",sampleId:"sam"}],5,false).similarity).toBe(21.6); });
  it("uses an inclusive confidence threshold", () => { expect(faceVerdict(80,80)).toBe(true); expect(faceVerdict(79.9,80)).toBe(false); });
  it("filters search hits by the chosen similarity threshold", () => { expect(filterFaceHits(demoFaceResult([a],5,false),90).map(h=>h.id)).toEqual(["1042"]); expect(filterFaceHits(demoFaceResult([a],5,false),100)).toEqual([]); });
  it("returns 5 or 68 normalized demonstration landmarks", () => { expect(demoFaceResult([a],5,false).points).toHaveLength(5); expect(demoFaceResult([a],68,false).points).toHaveLength(68); });
  it("separates the 99.8% sample liveness from the replay scenario", () => { expect(demoFaceResult([a],5,false).liveness).toBe(99.8); expect(demoFaceResult([a],5,true).liveness).toBe(12.4); });
  it("uses the exact v1.1.0 Android release", () => { expect(MOBILE_VERSION).toBe("1.1.0"); expect(MOBILE_APK_URL).toBe("https://github.com/astelytics/astelytics_mobile_sdk/releases/download/1.1.0/Astelytics-ID.v1.1.0.apk"); });
});