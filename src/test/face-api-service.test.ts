import { describe, expect, it, vi } from "vitest";
import { createFaceRequest, runFaceRecognition } from "@/services/faceRecognitionApi";
import { type FaceImage } from "@/lib/face-sandbox";
const image: FaceImage = {src:"data:image/png;base64,YQ==",name:"Sample",width:240,height:300};
describe("Face API service boundary", () => {
  it("forwards images and parameters to the external adapter when configured", async () => {
    const request = createFaceRequest("FACE DETECTION",[image],80,68,true);
    const external = vi.fn().mockResolvedValue({faceCount:0});
    const run = await runFaceRecognition({request,configured:true,external});
    expect(external).toHaveBeenCalledWith({module:"FACE DETECTION",images:[image.src],dimensions:[{width:240,height:300}],threshold:80,landmarks:68,consent:true});
    expect(run.mode).toBe("external"); expect(run.result.faceCount).toBe(0);
  });
  it("never fabricates a result when the service is unconfigured", async () => {
    const external=vi.fn();
    await expect(runFaceRecognition({request:createFaceRequest("FACE DETECTION",[image],80,5,true),configured:false,external})).rejects.toThrow("not configured");
    expect(external).not.toHaveBeenCalled();
  });
  it("surfaces external failures instead of inventing a successful result", async () => {
    await expect(runFaceRecognition({request:createFaceRequest("FACE DETECTION",[image],80,5,true),configured:true,external:async()=>{throw new Error("Unavailable");}})).rejects.toThrow("Unavailable");
  });
});