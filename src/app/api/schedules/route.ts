import { NextResponse } from "next/server";
import { listSchedules } from "@/lib/schedule-store";

export async function GET() {
  const schedules = await listSchedules();
  return NextResponse.json({ schedules });
}
