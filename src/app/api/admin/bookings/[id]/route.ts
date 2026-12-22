import { connection, NextResponse } from "next/server";
import { demoBookings } from "@/lib/demo-store";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await context.params;
  const booking = demoBookings().find((b) => b.id === id || b.refNo === id);
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  const role = new URL(request.url).searchParams.get("role") || "admin";
  const canSeeReports = role === "admin" || role === "doctor";
  const reports = canSeeReports
    ? [
        {
          fileName: booking.fileName || "sample_report_01.pdf",
          note: "Sample report placeholder — no real patient documents in demo mode.",
        },
      ]
    : [];

  return NextResponse.json({
    booking,
    reports,
    reportsRestricted: !canSeeReports,
    demo: true,
  });
}
