import { Suspense } from "react";
import { BookingDetailView } from "@/components/admin/booking-detail-view";

export const metadata = { title: "Booking Detail" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading booking detail...</div>}><BookingDetailView /></Suspense>;
}
