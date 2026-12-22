import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments, doctors, patients, reports, slots, users } from "@/db/schema";
import { isValidMobile, normalizeMobile } from "@/lib/booking";
import { demoBookings, demoRefNo, demoSlots } from "@/lib/demo-store";
import { demoLeaves } from "@/lib/demo-admin";
import { istDateKey } from "@/lib/booking";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const slotId = String(body.slotId || "");
    const patientName = String(body.patientName || "").trim();
    const age = String(body.age || "").trim();
    const gender = String(body.gender || "");
    const mobile = normalizeMobile(String(body.mobile || ""));
    const symptoms = String(body.symptoms || "").trim().slice(0, 1000);
    const consent = Boolean(body.consent);
    const fileName = body.fileName ? String(body.fileName).slice(0, 200) : null;

    if (!slotId || patientName.length < 2 || !age || !gender || !isValidMobile(mobile) || !consent) {
      return NextResponse.json({ error: "Please complete all required fields and give consent." }, { status: 400 });
    }
    const ageNum = Number(age);
    if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
      return NextResponse.json({ error: "Please enter a valid age." }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      // DEMO fallback: capacity check in single process; atomic enough for local demo
      const slot = demoSlots().find((s) => s.id === slotId);
      if (!slot) return NextResponse.json({ error: "This slot is no longer available. Please choose another." }, { status: 409 });
      const day = istDateKey(new Date(slot.startsAt));
      if (demoLeaves().some((l) => l.date === day && (l.doctorId === "all" || l.doctorId === slot.doctorId))) {
        return NextResponse.json({ error: "This slot is blocked by a leave or hospital holiday. Please choose another." }, { status: 409 });
      }
      const taken = demoBookings().filter((b) => b.slotId === slotId && b.status !== "cancelled").length;
      if (taken >= slot.capacity) return NextResponse.json({ error: "This slot just filled up. Please choose another slot." }, { status: 409 });
      slot.taken = taken + 1;
      slot.available = Math.max(0, slot.capacity - slot.taken);
      const refNo = demoRefNo();
      const booking = {
        id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        refNo,
        createdAt: new Date().toISOString(),
        visitType: body.visitType || "in_clinic",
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
        fileName,
        status: "confirmed" as const,
        notificationNote: "Mock notification (demo) — no SMS/WhatsApp/email sent.",
      };
      demoBookings().push(booking);
      return NextResponse.json({ ok: true, booking, demo: true });
    }

    // Real DB path (still DEMO_MODE: fictional data only). Capacity checked inside a transaction.
    const db = getDb();
    const result = await db.transaction(async (tx) => {
      const [slot] = await tx.select().from(slots).where(eq(slots.id, slotId)).limit(1);
      if (!slot) return { error: "This slot is no longer available.", status: 404 as const };
      const [countRow] = await tx
        .select({ c: sql<number>`count(*)::int` })
        .from(appointments)
        .where(and(eq(appointments.slotId, slotId), sql`${appointments.status} in ('pending','confirmed','completed')`));
      const taken = Number(countRow?.c || 0);
      if (taken >= slot.capacity) return { error: "This slot just filled up. Please choose another slot.", status: 409 as const };

      const [doc] = await tx.select().from(doctors).where(eq(doctors.id, slot.doctorId)).limit(1);

      // Find or create sample/demo patient (no real patient data in DEMO_MODE)
      let user = (await tx.select().from(users).where(eq(users.mobile, mobile)).limit(1))[0];
      if (!user) [user] = await tx.insert(users).values({ mobile, role: "patient", active: true }).returning();
      let patient = (await tx.select().from(patients).where(eq(patients.userId, user.id)).limit(1))[0];
      if (!patient) {
        [patient] = await tx.insert(patients).values({ userId: user.id, name: patientName, age: ageNum, gender, consentAt: new Date() }).returning();
      }

      const refNo = `BAMC-${Math.floor(1000 + Math.random() * 9000)}`;
      const [appointment] = await tx.insert(appointments).values({
        refNo,
        patientId: patient.id,
        slotId: slot.id,
        departmentId: doc?.departmentId || null,
        visitType: body.visitType === "video" ? "video" : "in_clinic",
        status: "confirmed",
        symptoms: symptoms || null,
        branchId: slot.branchId,
        doctorId: slot.doctorId,
      }).returning();

      if (fileName) {
        await tx.insert(reports).values({ appointmentId: appointment.id, fileKey: `demo/sample-only/${appointment.id}`, fileName });
      }
      return {
        status: 200 as const,
        booking: {
          id: appointment.id,
          refNo: appointment.refNo,
          createdAt: appointment.createdAt.toISOString(),
          visitType: appointment.visitType,
          branchId: slot.branchId,
          departmentId: appointment.departmentId,
          doctorId: slot.doctorId,
          doctorName: doc?.name || "Doctor to be confirmed",
          slotId: slot.id,
          startsAt: slot.startsAt.toISOString(),
          patientName,
          age,
          gender,
          mobile,
          symptoms,
          fileName,
          status: appointment.status,
          notificationNote: "Mock notification (DEMO_MODE) — no SMS/WhatsApp/email sent.",
        },
      };
    });

    if (result.error || !result.booking) return NextResponse.json({ error: result.error || "Could not complete booking." }, { status: result.status || 500 });

    // Mock notification: must never lose the booking
    try {
      console.log("[mock notification] booking confirmed", result.booking.refNo);
    } catch (e) {
      console.error("mock notification failed (booking preserved)", e);
    }

    return NextResponse.json({ ok: true, booking: result.booking, demo: false });
  } catch (e) {
    console.error("booking error", e);
    return NextResponse.json({ error: "Could not complete booking. Your details are preserved — please retry." }, { status: 500 });
  }
}
