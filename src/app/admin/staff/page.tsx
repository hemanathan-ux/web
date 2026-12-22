import { Suspense } from "react";
import { StaffView } from "@/components/admin/staff-view";

export const metadata = { title: "Staff & Roles" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading staff...</div>}><StaffView /></Suspense>;
}
