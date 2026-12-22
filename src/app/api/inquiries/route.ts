import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { demoInquiries, demoInquiryId } from "@/lib/demo-admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const mobile = String(body.mobile || "").trim();
    const message = String(body.message || "").trim();
    const branch = String(body.branch || "").trim() || null;
    if (name.length < 2 || mobile.length < 8 || message.length < 5) {
      return NextResponse.json({ error: "Please fill name, mobile number, and message." }, { status: 400 });
    }
    if (message.length > 2000) {
      return NextResponse.json({ error: "Message is too long." }, { status: 400 });
    }

    // DEMO_MODE: try to store in DB if configured; otherwise accept safely.
    if (process.env.DATABASE_URL) {
      const db = getDb();
      await db.insert(inquiries).values({ name, mobile, message, branch, status: "new" });
    } else {
      const item = {
        id: demoInquiryId(),
        name,
        mobile,
        branch,
        message,
        status: "new" as const,
        createdAt: new Date().toISOString(),
      };
      demoInquiries().unshift(item);
      console.log("[demo inquiry]", item.id);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("inquiry error", e);
    return NextResponse.json({ error: "Could not save enquiry. Please call the hospital." }, { status: 500 });
  }
}
