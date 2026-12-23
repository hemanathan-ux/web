import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { doctors, patients, reports, slots, users } from "@/db/schema";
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

    // Real DB path (still DEMO_MODE: fictional data only).
    // Uses neon-http (no transactions), so capacity is enforced by an atomic conditional insert.
    const db = getDb();
    const [slot] = await db.select().from(slots).where(eq(slots.id, slotId)).limit(1);
    if (!slot) return NextResponse.json({ error: "This slot is no longer available. Please choose another." }, { status: 409 });

    const [doc] = await db.select().from(doctors).where(eq(doctors.id, slot.doctorId)).limit(1);

    // Find or create sample/demo patient (no real patient data in DEMO_MODE)
    let user = (await db.select().from(users).where(eq(users.mobile, mobile)).limit(1))[0];
    if (!user) [user] = await db.insert(users).values({ mobile, role: "patient", active: true }).returning();
    let patient = (await db.select().from(patients).where(eq(patients.userId, user.id)).limit(1))[0];
    if (!patient) {
      [patient] = await db.insert(patients).values({ userId: user.id, name: patientName, age: ageNum, gender, consentAt: new Date() }).returning();
    } else {
      await db.update(patients).set({ name: patientName, age: ageNum, gender }).where(eq(patients.id, patient.id));
    }

    const refNo = `BAMC-${Math.floor(1000 + Math.random() * 9000)}`;
    const inserted = await db.execute(sql`
      insert into appointments (ref_no, patient_id, slot_id, department_id, visit_type, status, symptoms, branch_id, doctor_id)
      select ${refNo}, ${patient.id}::uuid, ${slot.id}::uuid, ${doc?.departmentId || null}::uuid,
             ${body.visitType === "video" ? "video" : "in_clinic"}::visit_type, 'confirmed'::booking_status,
             ${symptoms || null}, ${slot.branchId}::uuid, ${slot.doctorId}::uuid
      where (
        select count(*)::int from appointments a
        where a.slot_id = ${slot.id}::uuid and a.status in ('pending','confirmed','completed')
      ) < ${slot.capacity}
      returning id, ref_no, created_at, visit_type, status, branch_id, department_id, doctor_id
    `);
    const rows = (inserted as unknown as { rows?: Array<Record<string, unknown>> }).rows ?? (inserted as unknown as Array<Record<string, unknown>>);
    const appointment = rows[0];
    if (!appointment) {
      return NextResponse.json({ error: "This slot just filled up. Please choose another slot." }, { status: 409 });
    }

    if (fileName) {
      await db.insert(reports).values({ appointmentId: String(appointment.id), fileKey: `demo/sample-only/${String(appointment.id)}`, fileName });
    }
    const result = {
      status: 200 as const,
      booking: {
        id: String(appointment.id),
        refNo: String(appointment.ref_no),
        createdAt: new Date(String(appointment.created_at)).toISOString(),
        visitType: String(appointment.visit_type),
        branchId: slot.branchId,
        departmentId: appointment.department_id ? String(appointment.department_id) : null,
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
        status: String(appointment.status),
        notificationNote: "Mock notification (DEMO_MODE) — no SMS/WhatsApp/email sent.",
      },
    };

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
