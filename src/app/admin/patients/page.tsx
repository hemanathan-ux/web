import { Suspense } from "react";
import { PatientsView } from "@/components/admin/patients-view";

export const metadata = { title: "Patients & Reports" };

export default function Page() {
  return <Suspense fallback={<div className="p-6 text-muted">Loading patients...</div>}><PatientsView /></Suspense>;
}
