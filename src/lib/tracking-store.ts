import { promises as fs } from "node:fs";
import path from "node:path";
import { sampleShipments, type TrackingEvent } from "@/data/logistics";

export type ShipmentMode =
  | "Ocean Freight"
  | "Air Freight"
  | "Road Transport"
  | "Project Cargo";

export type ReferenceType =
  | "Ocean B/L"
  | "Air Waybill"
  | "Road Consignment"
  | "Project Cargo";

export interface ShipmentRecord {
  trackingId: string;
  referenceType: ReferenceType;
  mode: ShipmentMode;
  status: string;
  origin: string;
  destination: string;
  vesselOrFlight: string;
  estimatedArrival: string;
  cargoSummary: string;
  weightVolume: string;
  incoterm: string;
  progressPercent: number;
  updatedAt: string;
  events: TrackingEvent[];
}

export interface TrackingLookupResult {
  shipment: ShipmentRecord;
  source: "live" | "sample";
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "shipments.json");

async function ensureStore(): Promise<ShipmentRecord[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ShipmentRecord[]) : [];
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ENOENT") {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, "[]", "utf8");
      return [];
    }
    throw err;
  }
}

async function writeStore(records: ShipmentRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), "utf8");
}

export async function listLiveShipments(): Promise<ShipmentRecord[]> {
  const list = await ensureStore();
  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function lookupShipment(rawId: string): Promise<TrackingLookupResult | null> {
  const id = rawId.trim().toUpperCase();
  if (!id) return null;

  const live = await ensureStore();
  const match = live.find((item) => item.trackingId.toUpperCase() === id);
  if (match) {
    return { shipment: match, source: "live" };
  }

  const sample = sampleShipments[id];
  if (sample) {
    return {
      source: "sample",
      shipment: {
        ...sample,
        updatedAt: "Sample Preview",
      },
    };
  }

  return null;
}

export interface UpsertShipmentInput {
  trackingId: string;
  referenceType?: ReferenceType;
  mode?: ShipmentMode;
  status: string;
  origin: string;
  destination: string;
  vesselOrFlight?: string;
  estimatedArrival?: string;
  cargoSummary?: string;
  weightVolume?: string;
  incoterm?: string;
  progressPercent?: number;
  milestoneLocation?: string;
  milestoneStatus?: string;
  milestoneDetail?: string;
  milestoneTimestamp?: string;
}

function normalizeProgress(val: number | undefined, fallback: number): number {
  if (typeof val !== "number" || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function buildMergedRecord(
  input: UpsertShipmentInput,
  existing: ShipmentRecord | undefined,
  nowIso: string
): { record: ShipmentRecord; isNew: boolean } {
  const id = input.trackingId.trim().toUpperCase();
  const events: TrackingEvent[] = existing ? existing.events.map((e) => ({ ...e })) : [];

  const msStatus = (input.milestoneStatus || input.status || "").trim();
  const msLocation = (input.milestoneLocation || input.destination || "").trim();
  const msDetail = (input.milestoneDetail || `Status updated to ${msStatus}.`).trim();
  const msTimestamp = (
    input.milestoneTimestamp ||
    new Date().toISOString().slice(0, 16).replace("T", " ")
  ).trim();

  if (msStatus) {
    const duplicate = events.some(
      (evt) =>
        evt.status.toLowerCase() === msStatus.toLowerCase() &&
        evt.location.toLowerCase() === msLocation.toLowerCase() &&
        evt.detail.toLowerCase() === msDetail.toLowerCase()
    );
    if (!duplicate) {
      events.push({
        timestamp: msTimestamp,
        location: msLocation || "Operations Checkpoint",
        status: msStatus,
        detail: msDetail,
        completed: true,
      });
    }
  }

  const record: ShipmentRecord = {
    trackingId: id,
    referenceType: input.referenceType || existing?.referenceType || "Ocean B/L",
    mode: input.mode || existing?.mode || "Ocean Freight",
    status: input.status.trim() || existing?.status || "In Transit",
    origin: input.origin.trim() || existing?.origin || "",
    destination: input.destination.trim() || existing?.destination || "",
    vesselOrFlight: input.vesselOrFlight?.trim() || existing?.vesselOrFlight || "Scheduled Carrier",
    estimatedArrival:
      input.estimatedArrival?.trim() || existing?.estimatedArrival || "Confirmed upon berth",
    cargoSummary: input.cargoSummary?.trim() || existing?.cargoSummary || "Commercial Cargo",
    weightVolume: input.weightVolume?.trim() || existing?.weightVolume || "—",
    incoterm: input.incoterm?.trim().toUpperCase() || existing?.incoterm || "FOB",
    progressPercent: normalizeProgress(input.progressPercent, existing?.progressPercent ?? 25),
    updatedAt: nowIso,
    events,
  };

  return { record, isNew: !existing };
}

export async function upsertManyShipments(
  items: UpsertShipmentInput[],
  mergeMode: "merge" | "replace" = "merge"
): Promise<{ added: number; updated: number; total: number }> {
  const existingList = mergeMode === "replace" ? [] : await ensureStore();
  const byId = new Map<string, ShipmentRecord>(
    existingList.map((item) => [item.trackingId.toUpperCase(), item])
  );

  const nowIso = new Date().toISOString();
  let added = 0;
  let updated = 0;

  for (const item of items) {
    const id = item.trackingId.trim().toUpperCase();
    if (!id) continue;
    const prev = byId.get(id);
    const { record, isNew } = buildMergedRecord(item, prev, nowIso);
    byId.set(id, record);
    if (isNew) added += 1;
    else updated += 1;
  }

  const nextList = Array.from(byId.values());
  await writeStore(nextList);

  return { added, updated, total: nextList.length };
}

export async function deleteShipment(trackingId: string): Promise<boolean> {
  const id = trackingId.trim().toUpperCase();
  const existing = await ensureStore();
  const filtered = existing.filter((item) => item.trackingId.toUpperCase() !== id);
  if (filtered.length === existing.length) return false;
  await writeStore(filtered);
  return true;
}
