import { NextResponse } from "next/server";
import { SCHEDULE_CSV_TEMPLATE } from "@/lib/csv-schedule";

export async function GET() {
  return new NextResponse(SCHEDULE_CSV_TEMPLATE, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="nue-global-sailing-schedule-template.csv"',
    },
  });
}
