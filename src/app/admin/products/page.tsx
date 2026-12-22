import { Suspense } from "react";
import { ProductsView } from "@/components/admin/products-view";

export const metadata = { title: "Products & Stock" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading products...</div>}><ProductsView /></Suspense>;
}
