import { NextResponse } from "next/server";
import { WEEKLY_CSV_TEMPLATE } from "@/lib/csv-tracking";

export async function GET() {
  return new NextResponse(WEEKLY_CSV_TEMPLATE, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="nue-global-weekly-tracking-template.csv"',
    },
  });
}
