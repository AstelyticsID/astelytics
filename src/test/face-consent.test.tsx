import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FacePlayground } from "@/components/face-playground";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/services/faceRecognitionApi.functions", () => ({
  faceApiStatus: vi.fn().mockResolvedValue({ configured: true, livenessConfigured: true }),
  forwardFaceRequest: vi.fn(), checkFaceLiveness: vi.fn(), startFaceRecognition: vi.fn(), recognizeFaceFrame: vi.fn(), endFaceRecognition: vi.fn(),
  prepareFaceGallery: vi.fn(), enrollFaceGallerySession: vi.fn(), searchCachedFaceGallery: vi.fn(), endFaceGallerySession: vi.fn(),
}));
vi.mock("@/hooks/use-face-camera", () => {
  const start = vi.fn();
  return { useFaceCamera: () => ({ start, stop: vi.fn(), state: "off", ready: false, error: "", videoRef: vi.fn(), video: { current: null }, stream: { current: null } }) };
});
vi.mock("@/components/face-image-input", () => ({
  loadFaceSample: async ({ id, name }: { id: string; name: string }) => ({ src: "data:image/jpeg;base64,AA==", sampleId: id, name, width: 100, height: 100 }),
  FaceImageInput: ({ label, onChange }: { label: string; onChange: (image: { src: string; name: string; width: number; height: number }) => void }) =>
    <button onClick={() => onChange({ src: "data:image/jpeg;base64,AA==", name: "test", width: 100, height: 100 })}>{label}</button>,
}));
vi.mock("@/lib/face-gallery-crops", () => ({ cropSceneQuery: async (image: unknown) => image, cropGalleryFaces: async () => [], compressSearchImage: async (image: unknown) => image }));
vi.mock("@/components/face-result", () => ({ FaceResultPanel: () => null }));
vi.mock("@/components/face-analytics-dashboard", () => ({ FaceAnalyticsDashboard: () => null }));
afterEach(cleanup);

describe("face-demo consent gates", () => {
  it.each([
    ["FACE DETECTION", "RUN ANALYSIS", "Portrait Photo"],
    ["FACE VERIFICATION", "RUN ANALYSIS", "Reference Photo"],
    ["FACE ATTRIBUTES", "RUN ANALYSIS", "Portrait Photo"],
    ["FACE SEARCH", "RUN ANALYSIS", "Query Face"],
    ["FACE RECOGNITION", "START RECOGNITION", "Upload reference face"],
    ["LIVENESS DETECTION", "Start Liveness Check", ""],
  ])("keeps %s disabled without consent and enables it after acceptance", async (tab, action, input) => {
    render(<FacePlayground />);
    await waitFor(() => expect(screen.getByText("ASTELYTICS ENGINE · LIVE READY")).toBeTruthy());
    fireEvent.click(screen.getByRole("tab", { name: tab }));
    if (tab === "FACE RECOGNITION") {
      fireEvent.change(screen.getByLabelText(input), { target: { files: [new File(["image"], "reference.jpg", { type: "image/jpeg" })] } });
      await waitFor(() => expect(screen.getByAltText("Enrolled reference face")).toBeTruthy());
    } else if (input) {
      fireEvent.click(screen.getByRole("button", { name: input }));
      if (tab === "FACE VERIFICATION") fireEvent.click(screen.getByRole("button", { name: "Probe Photo" }));
    }
    const button = screen.getByRole("button", { name: action });
    expect(button).toBeDisabled();
    await act(async () => { fireEvent.click(screen.getByRole("checkbox")); });
    await waitFor(() => expect(button).toBeEnabled());
    await act(async () => { fireEvent.click(screen.getByRole("checkbox")); });
    expect(button).toBeDisabled();
  });
});
