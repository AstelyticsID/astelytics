import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/components/product-page";
import { productPageHead } from "@/lib/product-pages";

export const Route = createFileRoute("/facial-recognition-sdk")({
  staticData: { sitemap: true },
  head: () => productPageHead("facial-recognition-sdk"),
  component: Page,
});

function Page() {
  return <ProductPage id="facial-recognition-sdk" />;
}
