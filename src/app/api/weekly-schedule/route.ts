import { connection, NextResponse } from "next/server";
import { listWeeklySchedules } from "@/lib/weekly-schedule-store";

export async function GET() {
  await connection();
  const schedules = await listWeeklySchedules();
  const weekLabel = schedules[0]?.weekLabel || "WEEK 50";
  return NextResponse.json(
    { weekLabel, schedules },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
