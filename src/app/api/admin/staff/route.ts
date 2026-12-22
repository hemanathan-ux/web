import { connection, NextResponse } from "next/server";
import { demoStaff, listResponse, previewState, ROLE_ACCESS_MATRIX, type DemoStaffMember } from "@/lib/demo-admin";

export async function GET(request: Request) {
  await connection();
  const state = previewState(new URL(request.url).searchParams.get("state"));
  if (state === "error") return listResponse(state, [], "staff directory");
  const items = state === "empty" || state === "loading" ? [] : demoStaff();
  return NextResponse.json({ items, matrix: ROLE_ACCESS_MATRIX, demo: true, preview: state });
}

export async function POST(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const mobile = String(body.mobile || "").replace(/\D/g, "").slice(-10);
    const role = String(body.role || "reception");
    const branch = String(body.branch || "Edappal");
    if (name.length < 2 || !/^[6-9]\d{9}$/.test(mobile) || !["admin", "reception", "doctor", "store"].includes(role)) {
      return NextResponse.json({ error: "Please enter a valid name, 10-digit mobile and role." }, { status: 400 });
    }
    if (demoStaff().some((s) => s.mobile === mobile)) {
      return NextResponse.json({ error: "A demo staff account with this number already exists." }, { status: 409 });
    }
    const member: DemoStaffMember = {
      id: `ST-${String(demoStaff().length + 1).padStart(3, "0")}`,
      name,
      mobile,
      role: role as DemoStaffMember["role"],
      branch,
      status: "active",
    };
    demoStaff().push(member);
    return NextResponse.json({ ok: true, item: member, demo: true });
  } catch (e) {
    console.error("admin staff create error", e);
    return NextResponse.json({ error: "Could not create staff account." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const member = demoStaff().find((s) => s.id === id);
    if (!member) return NextResponse.json({ error: "Staff account not found." }, { status: 404 });
    if (body.name) member.name = String(body.name).trim().slice(0, 120);
    if (body.role && ["admin", "reception", "doctor", "store"].includes(body.role)) member.role = body.role as DemoStaffMember["role"];
    if (body.branch) member.branch = String(body.branch).trim().slice(0, 80);
    if (body.status === "active" || body.status === "inactive") member.status = body.status;
    return NextResponse.json({ ok: true, item: member, demo: true });
  } catch (e) {
    console.error("admin staff update error", e);
    return NextResponse.json({ error: "Could not save staff account." }, { status: 500 });
  }
}
