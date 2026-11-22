import { afterEach, describe, expect, it, vi } from "vitest";
import { recognitionStatus, startRecognitionLoop } from "@/lib/face-recognition-loop";

afterEach(() => vi.useRealTimers());

describe("live recognition loop", () => {
  it("captures immediately then every 2000ms, never before two seconds", async () => {
    vi.useFakeTimers();
    const scan = vi.fn().mockResolvedValue(undefined);
    const loop = startRecognitionLoop({ isActive: () => true, scan, onError: vi.fn() });
    await vi.advanceTimersByTimeAsync(1999);
    expect(scan).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(scan).toHaveBeenCalledTimes(2);
    loop.stop(); await loop.done;
    await vi.advanceTimersByTimeAsync(10000);
    expect(scan).toHaveBeenCalledTimes(2);
  });

  it("waits for the active request and sends nothing after stop", async () => {
    vi.useFakeTimers();
    let finish: (() => void) | undefined;
    const scan = vi.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    const loop = startRecognitionLoop({ isActive: () => true, scan, onError: vi.fn() });
    await vi.advanceTimersByTimeAsync(6000);
    expect(scan).toHaveBeenCalledTimes(1);
    loop.stop(); finish?.(); await loop.done;
    await vi.advanceTimersByTimeAsync(6000);
    expect(scan).toHaveBeenCalledTimes(1);
  });

  it("keeps the exact API error and can scan the next frame", async () => {
    vi.useFakeTimers();
    const error = new Error('HTTP 422: {"detail":"No face detected"}');
    const onError = vi.fn();
    const scan = vi.fn().mockRejectedValueOnce(error).mockResolvedValue(undefined);
    const loop = startRecognitionLoop({ isActive: () => true, scan, onError });
    await vi.advanceTimersByTimeAsync(0);
    expect(onError).toHaveBeenCalledWith(error);
    await vi.advanceTimersByTimeAsync(2000);
    expect(scan).toHaveBeenCalledTimes(2);
    loop.stop(); await loop.done;
  });

  it("evaluates real scores against the current threshold including 0 and 100", () => {
    expect(recognitionStatus({ similarity: 90 }, 90)).toBe("MATCH (90.0%)");
    expect(recognitionStatus({ similarity: 89.9 }, 90)).toBe("NO MATCH (89.9%)");
    expect(recognitionStatus({ similarity: 0 }, 0)).toBe("MATCH (0.0%)");
    expect(recognitionStatus({ similarity: 99.9 }, 100)).toBe("NO MATCH (99.9%)");
    expect(recognitionStatus({}, 0)).toBe("NO MATCH");
  });
});