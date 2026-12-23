import { NextResponse } from "next/server";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments, branches, departments, doctors, slots } from "@/db/schema";
import { getSlotGroup, istDateKey, toISTParts, type VisitType } from "@/lib/booking";
import { demoBookings, demoSlots } from "@/lib/demo-store";
import { demoLeaves } from "@/lib/demo-admin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || "";
  const visitType = (searchParams.get("visitType") || "in_clinic") as VisitType;
  const branchId = searchParams.get("branchId") || "";
  const departmentId = searchParams.get("departmentId") || "";
  const doctorId = searchParams.get("doctorId") || "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    const taken = new Map<string, number>();
    for (const b of demoBookings()) {
      if (b.status !== "cancelled") taken.set(b.slotId, (taken.get(b.slotId) || 0) + 1);
    }
    const leaves = demoLeaves();
    const out = demoSlots()
      .filter((s) => {
        const key = istDateKey(new Date(s.startsAt));
        if (key !== date) return false;
        if (leaves.some((l) => l.date === key && (l.doctorId === "all" || l.doctorId === s.doctorId))) return false;
        if (visitType === "in_clinic" && s.branchId !== branchId) return false;
        if (visitType === "video" && s.branchId !== null) return false;
        if (doctorId && doctorId !== "any" && s.doctorId !== doctorId) return false;
        if (departmentId && s.departmentId !== departmentId) return false;
        return true;
      })
      .map((s) => {
        const t = taken.get(s.id) || 0;
        return { ...s, taken: t, available: Math.max(0, s.capacity - t) };
      });
    return NextResponse.json({ date, slots: out, demo: true });
  }

  try {
    const db = getDb();
    // IST day bounds in UTC
    const [y, m, d] = date.split("-").map(Number);
    const startUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - 330 * 60 * 1000);
    const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60 * 1000);

    const demoBranchName =
      branchId === "demo-branch-edappal" ? "Edappal" :
      branchId === "demo-branch-alathiyur" ? "Alathiyur" :
      null;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(branchId);

    const conditions = [gte(slots.startsAt, startUtc), lt(slots.startsAt, endUtc)];
    if (visitType === "in_clinic" && branchId) {
      if (isUuid) conditions.push(eq(slots.branchId, branchId));
      else if (demoBranchName) conditions.push(eq(branches.name, demoBranchName));
    }
    if (visitType === "video") conditions.push(sql`${slots.branchId} is null`);
    if (doctorId && doctorId !== "any" && /^[0-9a-f-]{36}$/i.test(doctorId)) conditions.push(eq(slots.doctorId, doctorId));
    if (departmentId) conditions.push(eq(departments.slug, departmentId));

    const rows = await db
      .select({
        id: slots.id,
        doctorId: slots.doctorId,
        branchId: slots.branchId,
        startsAt: slots.startsAt,
        capacity: slots.capacity,
        doctorName: doctors.name,
        qualification: doctors.qualification,
        departmentId: departments.slug,
        departmentName: departments.name,
        branchName: branches.name,
      })
      .from(slots)
      .leftJoin(doctors, eq(slots.doctorId, doctors.id))
      .leftJoin(departments, eq(doctors.departmentId, departments.id))
      .leftJoin(branches, eq(slots.branchId, branches.id))
      .where(and(...conditions))
      .orderBy(slots.startsAt);

    const booked = await db
      .select({ slotId: appointments.slotId, c: sql<number>`count(*)` })
      .from(appointments)
      .where(sql`${appointments.status} in ('pending','confirmed','completed')`)
      .groupBy(appointments.slotId);
    const bookedMap = new Map(booked.map((r) => [r.slotId, Number(r.c)]));

    const out = rows.map((r) => {
        const p = toISTParts(r.startsAt);
        const taken = bookedMap.get(r.id) || 0;
        return {
          id: r.id,
          doctorId: r.doctorId,
          doctorName: r.doctorName || "Doctor to be confirmed",
          qualification: r.qualification || "",
          departmentId: r.departmentId,
          departmentName: r.departmentName || "",
          branchId: r.branchId,
          branchName: r.branchName || "Video consultation",
          startsAt: r.startsAt.toISOString(),
          group: getSlotGroup(p.hour),
          capacity: r.capacity,
          taken,
          available: Math.max(0, r.capacity - taken),
        };
      });

    const leaves = demoLeaves();
    const visible = leaves.length
      ? out.filter((s) => !leaves.some((l) => l.date === date && (l.doctorId === "all" || l.doctorId === s.doctorId)))
      : out;
    return NextResponse.json({ date, slots: visible, demo: false });
  } catch (e) {
    console.error("slots error", e);
    return NextResponse.json({ error: "Could not load slots. Please retry." }, { status: 500 });
  }
}
