import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { DEFAULT_THEME, THEME_STORAGE_KEY, nextTheme, storedTheme } from "@/lib/theme";

function Probe() {
  const { theme, setTheme } = useTheme();
  return <button onClick={() => setTheme(nextTheme(theme))}>{theme}</button>;
}
describe("Site-wide theme preference", () => {
  beforeEach(() => { localStorage.clear(); document.documentElement.className = "dark"; vi.restoreAllMocks(); });
  it("defaults to dark regardless of missing or invalid preferences", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(storedTheme(null)).toBe("dark");
    expect(storedTheme("system")).toBe("dark");
    expect(storedTheme("light")).toBe("light");
  });
  it("switches both directions and persists light across remounts", async () => {
    const first = render(<ThemeProvider><Probe /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "dark" }));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    first.unmount();
    render(<ThemeProvider><Probe /></ThemeProvider>);
    await waitFor(() => expect(screen.getByRole("button", { name: "light" })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "light" }));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
  it("synchronizes browser tabs without changing unrelated saved preferences", async () => {
    localStorage.setItem("astelytics_lang", "ar");
    render(<ThemeProvider><Probe /></ThemeProvider>);
    fireEvent(window, new StorageEvent("storage", { key: THEME_STORAGE_KEY, newValue: "light" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "light" })).toBeTruthy());
    expect(localStorage.getItem("astelytics_lang")).toBe("ar");
    fireEvent(window, new StorageEvent("storage", { key: THEME_STORAGE_KEY, newValue: null }));
    expect(screen.getByRole("button", { name: "dark" })).toBeTruthy();
  });
  it("still switches themes when browser storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    render(<ThemeProvider><Probe /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "dark" }));
    expect(screen.getByRole("button", { name: "light" })).toBeTruthy();
    expect(document.documentElement.dataset["theme"]).toBe("light");
  });
});