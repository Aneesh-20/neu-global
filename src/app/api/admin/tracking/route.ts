import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  CloudStorageUnconfiguredError,
  getStorageBackendMode,
} from "@/lib/cloud-store";
import { parseWeeklyTrackingCsv } from "@/lib/csv-tracking";
import {
  deleteShipment,
  listLiveShipments,
  upsertManyShipments,
  type UpsertShipmentInput,
} from "@/lib/tracking-store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const shipments = await listLiveShipments();
  return NextResponse.json({ shipments, storageMode: getStorageBackendMode() });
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
      const mergeMode = body.mergeMode === "replace" ? "replace" : "merge";
      const parsed = parseWeeklyTrackingCsv(csvText);

      if (parsed.rows.length === 0) {
        return NextResponse.json(
          {
            error:
              parsed.errors[0]?.message ||
              "No valid shipment rows found in CSV.",
            errors: parsed.errors,
          },
          { status: 400 }
        );
      }

      const summary = await upsertManyShipments(parsed.rows, mergeMode);
      const shipments = await listLiveShipments();
      return NextResponse.json({
        ok: true,
        ...summary,
        rowErrors: parsed.errors,
        shipments,
      });
    }

    if (action === "upsert_single") {
      const item = body.shipment as UpsertShipmentInput | undefined;
      if (!item?.trackingId?.trim() || !item?.origin?.trim() || !item?.destination?.trim()) {
        return NextResponse.json(
          { error: "Tracking ID, origin, and destination are required." },
          { status: 400 }
        );
      }
      const summary = await upsertManyShipments([item], "merge");
      const shipments = await listLiveShipments();
      return NextResponse.json({ ok: true, ...summary, shipments });
    }

    if (action === "delete") {
      const trackingId = String(body.trackingId ?? "").trim();
      if (!trackingId) {
        return NextResponse.json(
          { error: "Tracking ID is required." },
          { status: 400 }
        );
      }
      await deleteShipment(trackingId);
      const shipments = await listLiveShipments();
      return NextResponse.json({ ok: true, shipments });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err: unknown) {
    if (err instanceof CloudStorageUnconfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Failed to process tracking update." },
      { status: 500 }
    );
  }
}
