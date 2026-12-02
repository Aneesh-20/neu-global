import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  CloudStorageUnconfiguredError,
  getStorageBackendMode,
} from "@/lib/cloud-store";
import { parseSailingScheduleCsv, type ScheduleInput } from "@/lib/csv-schedule";
import {
  deleteSchedule,
  listSchedules,
  upsertManySchedules,
} from "@/lib/schedule-store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const schedules = await listSchedules();
  return NextResponse.json({ schedules, storageMode: getStorageBackendMode() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = String(body.action ?? "");

    if (action === "bulk_csv") {
      const csvText = String(body.csvText ?? "");
      const mode = body.mergeMode === "replace" ? "replace" : "merge";
      const parsed = parseSailingScheduleCsv(csvText);

      if (parsed.rows.length === 0) {
        return NextResponse.json(
          {
            error:
              parsed.errors[0]?.message || "No valid sailing rows found in CSV.",
            errors: parsed.errors,
          },
          { status: 400 }
        );
      }

      const summary = await upsertManySchedules(parsed.rows, mode);
      const schedules = await listSchedules();
      return NextResponse.json({
        ok: true,
        ...summary,
        rowErrors: parsed.errors,
        schedules,
      });
    }

    if (action === "upsert_single") {
      const item = body.schedule as ScheduleInput | undefined;
      if (!item?.pol?.trim() || !item?.pod?.trim() || !item?.vesselVoyage?.trim()) {
        return NextResponse.json(
          { error: "POL, POD, and Vessel / Voyage are required." },
          { status: 400 }
        );
      }
      const summary = await upsertManySchedules([item], "merge");
      const schedules = await listSchedules();
      return NextResponse.json({ ok: true, ...summary, schedules });
    }

    if (action === "delete") {
      const id = String(body.id ?? "").trim();
      if (!id) {
        return NextResponse.json({ error: "Schedule ID is required." }, { status: 400 });
      }
      await deleteSchedule(id);
      const schedules = await listSchedules();
      return NextResponse.json({ ok: true, schedules });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err: unknown) {
    if (err instanceof CloudStorageUnconfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Failed to update sailing schedules." },
      { status: 500 }
    );
  }
}
