import path from "node:path";
import { readCloudOrFileJson, writeCloudOrFileJson } from "@/lib/cloud-store";
import type { ScheduleRecord } from "@/lib/schedule-store";

export interface WeeklyScheduleRecord extends ScheduleRecord {
  weekLabel?: string;
  regionGroup?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const WEEKLY_FILE = path.join(DATA_DIR, "weekly-schedule.json");
const WEEKLY_REDIS_KEY = "nue:weekly-schedule:v1";

/**
 * Returns all weekly sailing schedule records (backed by Upstash Redis when connected,
 * otherwise reading data/weekly-schedule.json).
 */
export async function listWeeklySchedules(): Promise<WeeklyScheduleRecord[]> {
  return readCloudOrFileJson<WeeklyScheduleRecord>(WEEKLY_REDIS_KEY, WEEKLY_FILE);
}

/**
 * Persists updated weekly sailing schedule records.
 */
export async function saveWeeklySchedules(
  records: WeeklyScheduleRecord[]
): Promise<void> {
  await writeCloudOrFileJson(WEEKLY_REDIS_KEY, WEEKLY_FILE, records);
}
