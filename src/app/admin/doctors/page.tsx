import { Suspense } from "react";
import { DoctorsView } from "@/components/admin/doctors-view";

export const metadata = { title: "Doctors & Slots" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading doctors and slots...</div>}><DoctorsView /></Suspense>;
}
