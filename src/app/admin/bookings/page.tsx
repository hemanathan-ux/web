import { Suspense } from "react";
import { BookingsView } from "@/components/admin/bookings-view";

export const metadata = { title: "Bookings" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading bookings...</div>}><BookingsView /></Suspense>;
}
