import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { FaceResultPanel } from "@/components/face-result";
import { LanguageProvider } from "@/lib/i18n";
import { createFaceRequest, type FaceRun } from "@/services/faceRecognitionApi";
import type { FaceResult } from "@/lib/face-sandbox";

const hits: NonNullable<FaceResult["hits"]> = [
  { id: "below-98", name: "Candidate 97.99", score: 97.99, camera: "", timestamp: "", enrolled: "" },
  { id: "exact-99", name: "Candidate 99", score: 99, camera: "", timestamp: "", enrolled: "" },
  { id: "exact-98", name: "Candidate 98", score: 98, camera: "", timestamp: "", enrolled: "" },
  { id: "below-99", name: "Candidate 98.99", score: 98.99, camera: "", timestamp: "", enrolled: "" },
];
const run: FaceRun = { result: { hits }, request: createFaceRequest("FACE SEARCH", [{ src: "data:image/png;base64,YQ==", name: "Query", width: 100, height: 100 }], 98, 5, true), mode: "external", latency: 100 };
function panel(threshold: number, searchRun: FaceRun | null = run) {
  return <LanguageProvider><FaceResultPanel module="FACE SEARCH" run={searchRun} images={[]} threshold={threshold} busy={false} /></LanguageProvider>;
}
const toggle = () => screen.getByRole("button", { expanded: false });
describe("Ranked database threshold disclosure", () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it("includes 98% equality but hides 97.99% by default at a 98% threshold", () => {
    render(panel(98));
    expect(screen.getByText("Candidate 98")).toBeVisible();
    expect(screen.getByText("Candidate 98.99")).toBeVisible();
    expect(screen.getByText("Candidate 99")).toBeVisible();
    expect(screen.queryByText("Candidate 97.99")).not.toBeInTheDocument();
  });

  it("includes 99% equality and hides 98.99% at a 99% threshold", () => {
    render(panel(99));
    expect(screen.getByText("Candidate 99")).toBeVisible();
    expect(screen.queryByText("Candidate 98.99")).not.toBeInTheDocument();
    expect(screen.queryByText("Candidate 98")).not.toBeInTheDocument();
  });

  it("shows no ranked identities when zero results meet the threshold", () => {
    render(panel(100));
    for (const hit of hits) expect(screen.queryByText(hit.name)).not.toBeInTheDocument();
    fireEvent.click(toggle());
    for (const hit of hits) expect(screen.getByText(hit.name)).toBeVisible();
  });

  it("reveals below-threshold candidates only while explicitly expanded", () => {
    render(panel(99));
    fireEvent.click(toggle());
    expect(screen.getByText("Candidate 97.99")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { expanded: true }));
    expect(screen.queryByText("Candidate 97.99")).not.toBeInTheDocument();
    expect(screen.getByText("Candidate 99")).toBeVisible();
  });

  it("collapses on threshold changes, including returning to the previous value", () => {
    const view = render(panel(99));
    fireEvent.click(toggle());
    expect(screen.getByText("Candidate 97.99")).toBeVisible();
    view.rerender(panel(98));
    expect(screen.queryByText("Candidate 97.99")).not.toBeInTheDocument();
    view.rerender(panel(99));
    expect(screen.queryByText("Candidate 98.99")).not.toBeInTheDocument();
  });

  it("collapses when a new search result replaces the previous run", () => {
    const view = render(panel(99));
    fireEvent.click(toggle());
    view.rerender(panel(99, { ...run, result: { hits: [...hits] }, latency: 200 }));
    expect(screen.queryByText("Candidate 98.99")).not.toBeInTheDocument();
    expect(screen.getByText("Candidate 99")).toBeVisible();
  });

  it("does not offer a candidate disclosure when all scores meet the threshold", () => {
    render(panel(0));
    for (const hit of hits) expect(screen.getByText(hit.name)).toBeVisible();
    expect(screen.queryByRole("button", { expanded: false })).not.toBeInTheDocument();
  });
});