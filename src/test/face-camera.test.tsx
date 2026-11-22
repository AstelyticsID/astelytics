import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useFaceCamera } from "@/hooks/use-face-camera";
import { canCaptureCameraFrame, waitForCameraFrame } from "@/lib/face-camera";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function cameraSetup() {
  const track = Object.assign(new EventTarget(), { stop: vi.fn() });
  const stream = { getTracks: () => [track] } as unknown as MediaStream;
  const getUserMedia = vi.fn().mockResolvedValue(stream);
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const video = document.createElement("video");
  Object.defineProperties(video, { readyState: { configurable: true, value: 2 }, videoWidth: { configurable: true, value: 640 } });
  return { track, stream, getUserMedia, play, video };
}

describe("shared face camera lifecycle", () => {
  it("requires readyState >= 2 and positive videoWidth before frames can be captured", () => {
    expect(canCaptureCameraFrame({ readyState: 1, videoWidth: 640 })).toBe(false);
    expect(canCaptureCameraFrame({ readyState: 2, videoWidth: 0 })).toBe(false);
    expect(canCaptureCameraFrame({ readyState: 2, videoWidth: 640 })).toBe(true);
  });
  it("waits through unmounted and uninitialized video before releasing a frame", async () => {
    let video: { readyState: number; videoWidth: number } | null = null;
    let count = 0;
    const result = await waitForCameraFrame(() => video, () => true, async () => {
      count++;
      video = { readyState: count < 3 ? 1 : 2, videoWidth: count < 2 ? 0 : 640 };
    });
    expect(count).toBe(3);
    expect(result).toEqual({ readyState: 2, videoWidth: 640 });
  });
  it("never releases frames after cancellation", async () => {
    await expect(waitForCameraFrame(() => ({ readyState: 2, videoWidth: 640 }), () => false)).rejects.toThrow("cancelled");
  });
  it("binds streams and calls play only after a delayed modal video mounts", async () => {
    const { stream, video, play } = cameraSetup();
    const { result } = renderHook(() => useFaceCamera());
    await act(() => result.current.start());
    expect(play).not.toHaveBeenCalled();
    expect(result.current.ready).toBe(false);
    act(() => result.current.videoRef(video));
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(video.srcObject).toBe(stream);
    expect(play).toHaveBeenCalledOnce();
    await expect(result.current.waitUntilReady()).resolves.toBe(video);
  });
  it("shows a permission diagnostic and supports a successful retry", async () => {
    const { video, getUserMedia } = cameraSetup();
    getUserMedia.mockRejectedValueOnce(new DOMException("Denied", "NotAllowedError"));
    const { result } = renderHook(() => useFaceCamera());
    act(() => result.current.videoRef(video));
    await act(() => result.current.start());
    expect(result.current.error).toContain("Camera access was denied");
    expect(result.current.ready).toBe(false);
    await act(() => result.current.start());
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.error).toBe("");
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });
  it("stops every track and detaches video on stop and unmount", async () => {
    const { video, track } = cameraSetup();
    const { result, unmount } = renderHook(() => useFaceCamera());
    act(() => result.current.videoRef(video));
    await act(() => result.current.start());
    act(() => result.current.stop());
    expect(track.stop).toHaveBeenCalledOnce();
    expect(video.srcObject).toBeNull();
    await act(() => result.current.start());
    unmount();
    expect(track.stop).toHaveBeenCalledTimes(2);
  });
  it("stops late streams when a modal was closed while permission was pending", async () => {
    const { stream, track, getUserMedia } = cameraSetup();
    let resolve: ((stream: MediaStream) => void) | undefined;
    getUserMedia.mockImplementation(() => new Promise<MediaStream>(done => { resolve = done; }));
    const { result } = renderHook(() => useFaceCamera());
    let pending: Promise<void> | undefined;
    act(() => { pending = result.current.start(); });
    act(() => result.current.stop());
    await act(async () => { resolve?.(stream); await pending; });
    expect(track.stop).toHaveBeenCalledOnce();
    expect(result.current.stream.current).toBeNull();
  });
  it("stops tracks and reports playback failures instead of leaving a blank camera", async () => {
    const { video, track, play } = cameraSetup();
    play.mockRejectedValue(new Error("Playback blocked"));
    const { result } = renderHook(() => useFaceCamera());
    act(() => result.current.videoRef(video));
    await act(() => result.current.start());
    await waitFor(() => expect(result.current.error).toContain("Playback blocked"));
    expect(track.stop).toHaveBeenCalledOnce();
    expect(result.current.ready).toBe(false);
  });
});