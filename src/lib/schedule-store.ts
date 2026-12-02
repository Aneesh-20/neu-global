import path from "node:path";
import type { ScheduleInput } from "@/lib/csv-schedule";
import { readCloudOrFileJson, writeCloudOrFileJson } from "@/lib/cloud-store";

export interface ScheduleRecord {
  id: string;
  pol: string;
  pod: string;
  vesselVoyage: string;
  cfsClosing: string;
  etd: string;
  eta: string;
  stuffingAt?: string;
  direction?: "import" | "export";
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const SCHEDULE_FILE = path.join(DATA_DIR, "schedules.json");
const SCHEDULE_REDIS_KEY = "nue:schedules:v1";

function makeScheduleKey(item: Pick<ScheduleInput, "pol" | "pod" | "vesselVoyage">): string {
  return [
    item.pol.trim().toUpperCase(),
    item.pod.trim().toUpperCase(),
    item.vesselVoyage.trim().toUpperCase(),
  ]
    .join("::")
    .replace(/[^A-Z0-9:/-]+/g, "-");
}

async function ensureScheduleStore(): Promise<ScheduleRecord[]> {
  return readCloudOrFileJson<ScheduleRecord>(SCHEDULE_REDIS_KEY, SCHEDULE_FILE);
}

async function writeScheduleStore(records: ScheduleRecord[]): Promise<void> {
  await writeCloudOrFileJson(SCHEDULE_REDIS_KEY, SCHEDULE_FILE, records);
}

export async function listSchedules(): Promise<ScheduleRecord[]> {
  return ensureScheduleStore();
}

export async function upsertManySchedules(
  items: ScheduleInput[],
  mode: "merge" | "replace" = "merge"
): Promise<{ added: number; updated: number; total: number }> {
  const existing = mode === "replace" ? [] : await ensureScheduleStore();
  const byKey = new Map<string, ScheduleRecord>(
    existing.map((r) => [makeScheduleKey(r), r])
  );

  const nowIso = new Date().toISOString();
  let added = 0;
  let updated = 0;

  for (const item of items) {
    const pol = item.pol.trim().toUpperCase();
    const pod = item.pod.trim().toUpperCase();
    const vesselVoyage = item.vesselVoyage.trim();
    if (!pol || !pod || !vesselVoyage) continue;

    const key = makeScheduleKey({ pol, pod, vesselVoyage });
    const prev = byKey.get(key);
    if (prev) updated += 1;
    else added += 1;

    const stuffingAt = item.stuffingAt?.trim().toUpperCase() || prev?.stuffingAt;
    const direction =
      item.direction ||
      prev?.direction ||
      (pol === "CHENNAI" || Boolean(stuffingAt) ? "export" : "import");

    byKey.set(key, {
      id: prev?.id || item.id || key,
      pol,
      pod,
      vesselVoyage,
      cfsClosing: item.cfsClosing.trim() || "—",
      etd: item.etd.trim() || "—",
      eta: item.eta.trim() || "—",
      ...(stuffingAt ? { stuffingAt } : {}),
      direction,
      updatedAt: nowIso,
    });
  }

  const next = Array.from(byKey.values());
  await writeScheduleStore(next);
  return { added, updated, total: next.length };
}

export async function deleteSchedule(id: string): Promise<boolean> {
  const existing = await ensureScheduleStore();
  const next = existing.filter((item) => item.id !== id);
  if (next.length === existing.length) return false;
  await writeScheduleStore(next);
  return true;
}
