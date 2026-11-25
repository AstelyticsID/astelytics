import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { isSitemapRouteIncluded, sitemapStaticPaths, sitemapXML } from "@/lib/sitemap";

function inventory() {
  const root = createRootRoute({ staticData: { sitemap: false } });
  const paths = ["/", "/cra-compliance", "/face-live-demo", "/mobile-sdk-demo", "/privacy"];
  const pages = paths.map(path => createRoute({ getParentRoute: () => root, path, staticData: { sitemap: true } }));
  const api = createRoute({ getParentRoute: () => root, path: "/api/public/face-gallery/end", staticData: { sitemap: false } });
  const sitemap = createRoute({ getParentRoute: () => root, path: "/sitemap.xml", staticData: { sitemap: false } });
  const privateSection = createRoute({ getParentRoute: () => root, path: "/private", staticData: { sitemap: "exclude-subtree" } });
  const child = createRoute({ getParentRoute: () => privateSection, path: "/details", staticData: { sitemap: true } });
  const dynamic = createRoute({ getParentRoute: () => root, path: "/article/$slug", staticData: { sitemap: true } });
  const router = createRouter({ routeTree: root.addChildren([...pages, api, sitemap, privateSection.addChildren([child]), dynamic]) });
  return { router, child, paths };
}

describe("Public sitemap", () => {
  it("derives the five public pages while excluding APIs, itself, private descendants and unresolved parameters", () => {
    const { router, paths } = inventory();
    expect(sitemapStaticPaths(router)).toEqual(paths);
  });
  it("cannot include a page below an excluded parent", () => {
    expect(isSitemapRouteIncluded(inventory().child)).toBe(false);
  });
  it("uses the public domain and omits unsupported modification dates", () => {
    const xml = sitemapXML("https://astelytics.com", inventory().paths.map(path => ({ path })));
    expect(xml.match(/<loc>/g)).toHaveLength(5);
    expect(xml).toContain("<loc>https://astelytics.com/face-live-demo</loc>");
    expect(xml).not.toContain("<lastmod>");
  });
  it("deduplicates repeated public paths", () => {
    expect(sitemapXML("https://astelytics.com", [{ path: "/" }, { path: "/" }]).match(/<loc>/g)).toHaveLength(1);
  });
  it("rejects external destinations, query strings, fragments and traversal", () => {
    for (const path of ["//elsewhere.example/", "/?tab=search", "/#contact", "/../private", "/a\\b"]) {
      expect(() => sitemapXML("https://astelytics.com", [{ path }])).toThrow("Invalid sitemap path");
    }
  });
});