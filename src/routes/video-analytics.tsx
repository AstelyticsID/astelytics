import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/components/product-page";
import { productPageHead } from "@/lib/product-pages";

export const Route = createFileRoute("/video-analytics")({
  staticData: { sitemap: true },
  head: () => productPageHead("video-analytics"),
  component: Page,
});

function Page() {
  return <ProductPage id="video-analytics" />;
}
