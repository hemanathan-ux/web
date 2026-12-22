import { Suspense } from "react";
import { DashboardView } from "@/components/admin/dashboard-view";

export const metadata = { title: "Admin Dashboard" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading dashboard...</div>}><DashboardView /></Suspense>;
}
