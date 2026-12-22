import { connection, NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { appointments, doctors, orders, prescriptions } from "@/db/schema";
import { demoBookings } from "@/lib/demo-store";
import { demoOrders } from "@/lib/demo-orders";

export async function GET() {
  await connection();
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      demo: true,
      bookings: [...demoBookings()].reverse(),
      orders: [...demoOrders()].reverse(),
    });
  }
  try {
    const db = getDb();
    const bookRows = await db
      .select({
        id: appointments.id,
        refNo: appointments.refNo,
        createdAt: appointments.createdAt,
        visitType: appointments.visitType,
        status: appointments.status,
        symptoms: appointments.symptoms,
        startsAt: sql<Date>`(select s.starts_at from slots s where s.id = ${appointments.slotId})`,
        doctorName: doctors.name,
        branchId: appointments.branchId,
      })
      .from(appointments)
      .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
      .orderBy(desc(appointments.createdAt))
      .limit(100);
    const orderRows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100);
    const rxRows = await db.select().from(prescriptions).orderBy(desc(prescriptions.createdAt)).limit(100);
    return NextResponse.json({
      demo: false,
      bookings: bookRows,
      orders: orderRows,
      prescriptions: rxRows,
    });
  } catch (e) {
    console.error("profile error", e);
    return NextResponse.json({ error: "Could not load profile data." }, { status: 500 });
  }
}
