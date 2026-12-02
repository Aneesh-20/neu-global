import { connection, NextResponse } from "next/server";
import { listSchedules } from "@/lib/schedule-store";

export async function GET() {
  await connection();
  const schedules = await listSchedules();
  return NextResponse.json(
    { schedules },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
