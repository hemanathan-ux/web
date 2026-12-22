import { Suspense } from "react";
import { ContentView } from "@/components/admin/content-view";

export const metadata = { title: "Content & Translations" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading translations...</div>}><ContentView /></Suspense>;
}
