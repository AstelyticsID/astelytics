import { useCallback, useEffect, useRef, useState } from "react";
import { cameraDiagnostic, canCaptureCameraFrame, stopCameraTracks, waitForCameraFrame } from "@/lib/face-camera";

// One lifecycle for inline previews and portalled dialogs: bind only after mount.
export function useFaceCamera() {
  const video = useRef<HTMLVideoElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const epoch = useRef(0);
  const pending = useRef(false);
  const [element, setElement] = useState<HTMLVideoElement | null>(null);
  const [media, setMedia] = useState<MediaStream | null>(null);
  const [state, setState] = useState<"off" | "starting" | "ready">("off");
  const [error, setError] = useState("");
  const videoRef = useCallback((node: HTMLVideoElement | null) => { video.current = node; setElement(node); }, []);
  const stop = useCallback(() => {
    epoch.current++; pending.current = false;
    stopCameraTracks(stream.current); stream.current = null;
    if (video.current) { video.current.pause(); video.current.srcObject = null; }
    setMedia(null); setState("off");
  }, []);
  const start = useCallback(async () => {
    if (stream.current || pending.current) return;
    pending.current = true;
    const active = ++epoch.current;
    setError(""); setState("starting");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot access a camera. Use HTTPS and a camera-enabled browser.");
      const next = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      if (active !== epoch.current) { stopCameraTracks(next); return; }
      stream.current = next; setMedia(next);
    } catch (failure) {
      if (active === epoch.current) { stop(); setError(cameraDiagnostic(failure)); }
    } finally { if (active === epoch.current) pending.current = false; }
  }, [stop]);
  useEffect(() => {
    if (!element || !media) return;
    let active = true;
    const generation = epoch.current;
    element.srcObject = media;
    void (async () => {
      try {
        await element.play();
        await waitForCameraFrame(() => element, () => active && generation === epoch.current);
        if (active && generation === epoch.current) setState("ready");
      } catch (failure) {
        if (active && generation === epoch.current) { stop(); setError(cameraDiagnostic(failure)); }
      }
    })();
    const ended = () => { stop(); setError("The camera disconnected. Connect it again, then retry."); };
    media.getTracks().forEach(track => track.addEventListener("ended", ended));
    return () => { active = false; media.getTracks().forEach(track => track.removeEventListener("ended", ended)); if (element.srcObject === media) element.srcObject = null; };
  }, [element, media, stop]);
  useEffect(() => {
    window.addEventListener("pagehide", stop);
    return () => { window.removeEventListener("pagehide", stop); epoch.current++; pending.current = false; stopCameraTracks(stream.current); stream.current = null; if (video.current) video.current.srcObject = null; };
  }, [stop]);
  const waitUntilReady = useCallback(async (isActive: () => boolean = () => true) => {
    const generation = epoch.current;
    return waitForCameraFrame(() => video.current, () => generation === epoch.current && isActive());
  }, []);
  return { video, videoRef, stream, state, error, start, stop, waitUntilReady, ready: state === "ready" && Boolean(element && canCaptureCameraFrame(element)) };
}