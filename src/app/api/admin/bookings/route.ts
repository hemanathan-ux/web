import { connection, NextResponse } from "next/server";
import { isValidMobile, normalizeMobile, istDateKey } from "@/lib/booking";
import { demoBookings, demoRefNo, demoSlots } from "@/lib/demo-store";
import { listResponse, previewState } from "@/lib/demo-admin";

export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const state = previewState(sp.get("state"));
  if (state === "error" || state === "loading") return listResponse(state, [], "bookings");
  const q = (sp.get("q") || "").toLowerCase().trim();
  const date = sp.get("date") || "";
  const branch = sp.get("branch") || "";
  const status = sp.get("status") || "";

  const items = demoBookings()
    .filter((b) => {
      if (date && istDateKey(new Date(b.startsAt)) !== date) return false;
      if (branch && branch !== "all" && b.branchName !== branch) return false;
      if (status && status !== "all" && b.status !== status) return false;
      if (q && ![b.refNo, b.patientName, b.mobile, b.doctorName, b.departmentName].join(" ").toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return listResponse(sp.get("state"), items, "bookings");
}

export async function POST(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const patientName = String(body.patientName || "").trim();
    const age = String(body.age || "").trim();
    const gender = String(body.gender || "").trim();
    const mobile = normalizeMobile(String(body.mobile || ""));
    const symptoms = String(body.symptoms || "").trim().slice(0, 1000);
    const slotId = String(body.slotId || "");
    if (patientName.length < 2 || !age || !gender || !isValidMobile(mobile) || !slotId) {
      return NextResponse.json({ error: "Please fill patient name, age, gender, mobile and time slot." }, { status: 400 });
    }
    const slot = demoSlots().find((s) => s.id === slotId);
    if (!slot) return NextResponse.json({ error: "Selected slot is no longer available." }, { status: 409 });
    const taken = demoBookings().filter((b) => b.slotId === slotId && b.status !== "cancelled").length;
    if (taken >= slot.capacity) return NextResponse.json({ error: "Selected slot is full. Please pick another." }, { status: 409 });

    const booking = {
      id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      refNo: demoRefNo(),
      createdAt: new Date().toISOString(),
      visitType: slot.branchId === null ? "video" as const : "in_clinic" as const,
      branchId: slot.branchId,
      branchName: slot.branchName,
      departmentId: slot.departmentId,
      departmentName: slot.departmentName,
      doctorId: slot.doctorId,
      doctorName: slot.doctorName,
      slotId,
      startsAt: slot.startsAt,
      patientName,
      age,
      gender,
      mobile,
      symptoms,
      fileName: null,
      status: "confirmed" as const,
      notificationNote: "Mock notification (demo) — no SMS/WhatsApp/email sent.",
    };
    demoBookings().push(booking);
    slot.taken = taken + 1;
    slot.available = Math.max(0, slot.capacity - slot.taken);
    console.log("[mock notification] staff booking created", booking.refNo);
    return NextResponse.json({ ok: true, booking, demo: true });
  } catch (e) {
    console.error("admin booking create error", e);
    return NextResponse.json({ error: "Could not save booking." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const action = String(body.action || "");
    const booking = demoBookings().find((b) => b.id === id || b.refNo === id);
    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

    if (action === "approve") booking.status = "confirmed";
    else if (action === "complete") booking.status = "completed";
    else if (action === "cancel") {
      if (booking.status !== "cancelled") {
        const slot = demoSlots().find((s) => s.id === booking.slotId);
        if (slot) slot.available = Math.min(slot.capacity, slot.available + 1);
      }
      booking.status = "cancelled";
    } else if (action === "reschedule") {
      const newSlotId = String(body.slotId || "");
      const slot = demoSlots().find((s) => s.id === newSlotId);
      if (!slot) return NextResponse.json({ error: "Please choose a valid new time slot." }, { status: 400 });
      const taken = demoBookings().filter((b) => b.slotId === newSlotId && b.status !== "cancelled" && b.id !== booking.id).length;
      if (taken >= slot.capacity) return NextResponse.json({ error: "The new slot is full. Please pick another." }, { status: 409 });
      if (booking.status !== "cancelled") {
        const oldSlot = demoSlots().find((s) => s.id === booking.slotId);
        if (oldSlot) oldSlot.available = Math.min(oldSlot.capacity, oldSlot.available + 1);
      }
      booking.slotId = newSlotId;
      booking.startsAt = slot.startsAt;
      booking.doctorId = slot.doctorId;
      booking.doctorName = slot.doctorName;
      booking.branchId = slot.branchId;
      booking.branchName = slot.branchName;
      booking.status = "confirmed";
      slot.available = Math.max(0, slot.capacity - taken - 1);
    } else {
      return NextResponse.json({ error: "Unknown booking action." }, { status: 400 });
    }
    console.log("[mock notification] booking updated", booking.refNo, booking.status);
    return NextResponse.json({ ok: true, booking, demo: true });
  } catch (e) {
    console.error("admin booking update error", e);
    return NextResponse.json({ error: "Could not update booking." }, { status: 500 });
  }
}
