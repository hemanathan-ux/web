import { Suspense } from "react";
import { ProductDetailView } from "@/components/public/product-detail-view";

export const metadata = { title: "Product Detail" };

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="container-page py-12 text-muted">Loading product...</div>}>
      <ProductDetailView />
    </Suspense>
  );
}
