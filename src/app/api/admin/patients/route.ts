import { connection, NextResponse } from "next/server";
import { demoBookings } from "@/lib/demo-store";
import { listResponse, previewState } from "@/lib/demo-admin";

export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const state = previewState(sp.get("state"));
  if (state === "error") return listResponse(state, [], "patients");
  const doctorId = sp.get("doctorId") || "all";
  const q = (sp.get("q") || "").toLowerCase().trim();

  // Built from fictional demo bookings only; no real patient records exist.
  const byPatient = new Map<string, {
    id: string;
    name: string;
    age: string;
    gender: string;
    mobile: string;
    doctorId: string;
    doctorName: string;
    department: string;
    visits: { refNo: string; startsAt: string; status: string; symptoms: string }[];
    report: string | null;
  }>();
  for (const b of state === "empty" || state === "loading" ? [] : demoBookings()) {
    if (doctorId !== "all" && b.doctorId !== doctorId) continue;
    if (q && ![b.patientName, b.mobile, b.refNo].join(" ").toLowerCase().includes(q)) continue;
    const key = `${b.mobile}-${b.patientName}`;
    const existing = byPatient.get(key);
    const visit = { refNo: b.refNo, startsAt: b.startsAt, status: b.status, symptoms: b.symptoms };
    if (existing) {
      existing.visits.push(visit);
    } else {
      byPatient.set(key, {
        id: `PT-${String(byPatient.size + 1).padStart(4, "0")}`,
        name: b.patientName,
        age: b.age,
        gender: b.gender,
        mobile: b.mobile,
        doctorId: b.doctorId,
        doctorName: b.doctorName,
        department: b.departmentName,
        visits: [visit],
        report: b.fileName || (state !== "normal" ? null : "sample_report_01.pdf"),
      });
    }
  }
  return listResponse(sp.get("state"), Array.from(byPatient.values()), "patients");
}
