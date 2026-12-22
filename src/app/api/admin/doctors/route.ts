import { connection, NextResponse } from "next/server";
import { DEMO_DOCTORS, demoLeaves, listResponse, previewState, type DemoLeave } from "@/lib/demo-admin";
import { demoBookings } from "@/lib/demo-store";
import { istDateKey } from "@/lib/booking";

export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const state = previewState(sp.get("state"));
  if (state === "error" || state === "loading" || state === "empty") {
    return listResponse(sp.get("state"), [], "doctors and slots");
  }
  return NextResponse.json({
    items: DEMO_DOCTORS,
    leaves: demoLeaves(),
    demo: true,
  });
}

export async function POST(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const doctorId = String(body.doctorId || "all");
    const date = String(body.date || "");
    const note = String(body.note || "").trim().slice(0, 300);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Please choose a valid date." }, { status: 400 });
    const doctor = DEMO_DOCTORS.find((d) => d.id === doctorId);
    if (doctorId !== "all" && !doctor) return NextResponse.json({ error: "Please choose a doctor or all branches." }, { status: 400 });

    const leave: DemoLeave = {
      id: `LV-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      doctorId,
      doctorName: doctorId === "all" ? "All Branches (Hospital Holiday)" : doctor!.name,
      date,
      note: note || (doctorId === "all" ? "Hospital holiday (demo)" : "Doctor leave (demo)"),
      createdAt: new Date().toISOString(),
    };
    demoLeaves().push(leave);
    const affected = demoBookings().filter(
      (b) => b.status !== "cancelled" && istDateKey(new Date(b.startsAt)) === date && (doctorId === "all" || b.doctorId === doctorId),
    );
    console.log("[mock notification] leave block saved", leave.date, affected.length, "bookings affected");
    return NextResponse.json({ ok: true, leave, affectedBookings: affected.map((b) => ({ id: b.id, refNo: b.refNo, patientName: b.patientName })), demo: true });
  } catch (e) {
    console.error("admin leave create error", e);
    return NextResponse.json({ error: "Could not save leave block." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  await connection();
  const id = new URL(request.url).searchParams.get("id") || "";
  const idx = demoLeaves().findIndex((l) => l.id === id);
  if (idx < 0) return NextResponse.json({ error: "Leave block not found." }, { status: 404 });
  demoLeaves().splice(idx, 1);
  return NextResponse.json({ ok: true, demo: true });
}
