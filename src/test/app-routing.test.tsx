import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { getRouter } from "@/router";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches the dedicated face recognition playground", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/face-live-demo").at(-1)?.routeId).toBe("/face-live-demo");
  });
  it("uses smooth scrolling for cross-route homepage anchors", () => {
    const router = getRouter();
    expect(router.options.scrollRestoration).toBe(true);
    expect(router.options.defaultHashScrollIntoView).toEqual({ behavior: "smooth", block: "start" });
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
