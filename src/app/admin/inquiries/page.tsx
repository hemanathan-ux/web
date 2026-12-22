import { Suspense } from "react";
import { InquiriesView } from "@/components/admin/inquiries-view";

export const metadata = { title: "Inquiries" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading inquiries...</div>}><InquiriesView /></Suspense>;
}
