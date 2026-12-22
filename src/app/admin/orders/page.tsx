import { Suspense } from "react";
import { OrdersView } from "@/components/admin/orders-view";

export const metadata = { title: "Orders & Prescriptions" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading orders...</div>}><OrdersView /></Suspense>;
}
