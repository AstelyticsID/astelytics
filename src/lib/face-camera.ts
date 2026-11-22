export function canCaptureCameraFrame(video: { readyState: number; videoWidth: number }) {
  return video.readyState >= 2 && video.videoWidth > 0;
}

export function stopCameraTracks(stream: Pick<MediaStream, "getTracks"> | null) {
  stream?.getTracks().forEach(track => track.stop());
}

export function cameraDiagnostic(error: unknown) {
  const name = error && typeof error === "object" && "name" in error ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Camera access was denied. Allow camera access in your browser, then retry.";
  if (name === "NotFoundError") return "No camera was found. Connect a camera, then retry.";
  if (name === "NotReadableError" || name === "AbortError") return "The camera could not start. Close other apps using it, then retry.";
  return error instanceof Error ? `Camera unavailable: ${error.message}` : "Camera unavailable. Check your camera and browser permissions, then retry.";
}

export async function waitForCameraFrame<T extends { readyState: number; videoWidth: number }>(
  getVideo: () => T | null,
  isActive: () => boolean,
  pause: () => Promise<void> = () => new Promise(resolve => setTimeout(resolve, 100)),
) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (!isActive()) throw new Error("Camera capture cancelled.");
    const video = getVideo();
    if (video && canCaptureCameraFrame(video)) return video;
    await pause();
  }
  throw new Error("The camera did not deliver a frame. Check camera access and retry.");
}