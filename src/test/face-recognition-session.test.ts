import { afterEach, describe, expect, it, vi } from "vitest";
import { createRecognitionSession, LIVE_RECOGNITION_REQUEST_LIMIT, recognitionSecondsRemaining, recognitionSessionSchema } from "@/lib/face-recognition-session";

afterEach(() => vi.useRealTimers());
const session = { sessionId: "owned-session", referenceId: "owned-face", sessionToken: "test-only-session-proof" };
function options() {
  return { enroll: vi.fn().mockResolvedValue(session), prepare: vi.fn().mockResolvedValue(undefined), scan: vi.fn().mockResolvedValue(undefined), end: vi.fn().mockResolvedValue(undefined), onSession: vi.fn(), onReady: vi.fn(), onStop: vi.fn(), onError: vi.fn() };
}
describe("inline recognition sessions", () => {
  it("requires exact enrollment response fields before starting any frames", () => {
    expect(recognitionSessionSchema.safeParse(session).success).toBe(true);
    expect(recognitionSessionSchema.safeParse({ session_id: "owned-session", face_id: "owned-face" }).success).toBe(false);
    expect(recognitionSessionSchema.safeParse({ sessionId: session.sessionId, referenceId: session.referenceId }).success).toBe(false);
  });
  it("awaits enrollment and stores its real ID before camera capture or matching", async () => {
    vi.useFakeTimers();
    const config = options();
    let finish: ((value: typeof session) => void) | undefined;
    config.enroll.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const task = createRecognitionSession(config);
    await vi.advanceTimersByTimeAsync(3000);
    expect(config.prepare).not.toHaveBeenCalled();
    expect(config.scan).not.toHaveBeenCalled();
    finish?.(session);
    await vi.advanceTimersByTimeAsync(0);
    expect(config.onSession).toHaveBeenCalledWith(session);
    expect(config.scan).toHaveBeenCalledWith(session);
    await task.stop(); await task.done;
  });
  it("targets 2 frames/s but never overlaps a slow API request", async () => {
    vi.useFakeTimers();
    const config = options();
    config.scan.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1200)));
    const task = createRecognitionSession(config);
    await vi.advanceTimersByTimeAsync(1199);
    expect(config.scan).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(config.scan).toHaveBeenCalledTimes(2);
    const closing = task.stop();
    await vi.advanceTimersByTimeAsync(1200); await closing; await task.done;
    expect(config.scan).toHaveBeenCalledTimes(2);
  });
  it("captures at 500ms and cleanly ends after exactly 60 seconds", async () => {
    vi.useFakeTimers();
    const config = options();
    const task = createRecognitionSession(config);
    await vi.advanceTimersByTimeAsync(499);
    expect(config.scan).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(config.scan).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(59500); await task.done;
    expect(config.scan).toHaveBeenCalledTimes(120);
    expect(config.onStop).toHaveBeenCalledOnce();
    expect(config.end).toHaveBeenCalledExactlyOnceWith(session);
    await vi.advanceTimersByTimeAsync(1000);
    expect(config.scan).toHaveBeenCalledTimes(120);
  });
  it("stops camera immediately and cleans a late enrollment before allowing any frames", async () => {
    vi.useFakeTimers();
    const config = options();
    let finish: ((value: typeof session) => void) | undefined;
    config.enroll.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const task = createRecognitionSession(config);
    const closed = task.stop();
    expect(config.onStop).toHaveBeenCalledOnce();
    finish?.(session); await closed; await task.done;
    expect(config.scan).not.toHaveBeenCalled();
    expect(config.end).toHaveBeenCalledExactlyOnceWith(session);
  });
  it("uses a real 60-second countdown and permits 120 recognition frames per minute", () => {
    expect(recognitionSecondsRemaining(1000, 1000)).toBe(60);
    expect(recognitionSecondsRemaining(1000, 2000)).toBe(59);
    expect(recognitionSecondsRemaining(1000, 61000)).toBe(0);
    expect(recognitionSecondsRemaining(1000, 62000)).toBe(0);
    expect(LIVE_RECOGNITION_REQUEST_LIMIT).toBe(120);
  });
  it("never captures on failed enrollment and preserves the exact API error", async () => {
    const config = options();
    const error = new Error('HTTP 422: {"detail":"Reference face missing"}');
    config.enroll.mockRejectedValue(error);
    const task = createRecognitionSession(config);
    await task.done;
    expect(config.onError).toHaveBeenCalledExactlyOnceWith(error);
    expect(config.prepare).not.toHaveBeenCalled();
    expect(config.scan).not.toHaveBeenCalled();
    expect(config.end).not.toHaveBeenCalled();
    expect(config.onStop).toHaveBeenCalledOnce();
  });
});