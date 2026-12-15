import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/components/product-page";
import { productPageHead } from "@/lib/product-pages";

export const Route = createFileRoute("/liveness-detection")({
  staticData: { sitemap: true },
  head: () => productPageHead("liveness-detection"),
  component: Page,
});

function Page() {
  return <ProductPage id="liveness-detection" />;
}
