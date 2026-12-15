import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/components/product-page";
import { productPageHead } from "@/lib/product-pages";

export const Route = createFileRoute("/vms")({
  staticData: { sitemap: true },
  head: () => productPageHead("vms"),
  component: Page,
});

function Page() {
  return <ProductPage id="vms" />;
}
