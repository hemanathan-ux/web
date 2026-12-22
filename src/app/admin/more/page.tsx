import { Suspense } from "react";
import { MoreView } from "@/components/admin/more-view";

export const metadata = { title: "More" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading menu...</div>}><MoreView /></Suspense>;
}
