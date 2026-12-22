import { Suspense } from "react";
import { OrderTrackingView } from "@/components/public/order-tracking-view";

export const metadata = { title: "Order Tracking" };

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<div className="container-page py-12 text-muted">Loading order tracking...</div>}>
      <OrderTrackingView />
    </Suspense>
  );
}
