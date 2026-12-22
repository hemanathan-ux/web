import { NextResponse } from "next/server";
import { checkPin } from "@/lib/store-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = checkPin(searchParams.get("pin") || "");
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
