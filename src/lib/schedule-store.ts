import { promises as fs } from "node:fs";
import path from "node:path";
import type { ScheduleInput } from "@/lib/csv-schedule";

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
  try {
    const raw = await fs.readFile(SCHEDULE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScheduleRecord[]) : [];
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ENOENT" || code === "EROFS" || code === "EACCES") {
      return [];
    }
    throw err;
  }
}

async function writeScheduleStore(records: ScheduleRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SCHEDULE_FILE, JSON.stringify(records, null, 2), "utf8");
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
