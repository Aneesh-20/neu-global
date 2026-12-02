import type {
  ReferenceType,
  ShipmentMode,
  UpsertShipmentInput,
} from "@/lib/tracking-store";

export interface ParsedCsvResult {
  rows: UpsertShipmentInput[];
  errors: { rowNumber: number; message: string }[];
}

export const WEEKLY_CSV_HEADERS = [
  "trackingId",
  "referenceType",
  "mode",
  "status",
  "origin",
  "destination",
  "vesselOrFlight",
  "estimatedArrival",
  "cargoSummary",
  "weightVolume",
  "incoterm",
  "progressPercent",
  "milestoneLocation",
  "milestoneStatus",
  "milestoneDetail",
  "milestoneTimestamp",
] as const;

export const WEEKLY_CSV_TEMPLATE = `${WEEKLY_CSV_HEADERS.join(",")}
NGL-2026-1001,Ocean B/L,Ocean Freight,In Transit,"Nhava Sheva (INNSA)","Rotterdam (NLRTM)","M/V Atlantic Horizon · Voy 412W","2026-12-14","2 x 40ft HC Industrial Valves","34,200 kg · 112 CBM",CIF,65,"Suez Canal Transit","Passed Northbound Convoy","Vessel cleared Suez transit on schedule.","2026-12-01 09:30"
NGL-2026-1002,Air Waybill,Air Freight,Customs Cleared,"Bengaluru (BLR)","Frankfurt (FRA)","Freighter Uplift #708","2026-12-02","8 Crates Precision Electronics","1,480 kg · 5.4 CBM",DDP,85,"Frankfurt Cargo City","Import Customs Released","Pre-arrival EDI cleared; dispatched for final mile.","2026-12-01 14:15"
`;

/**
 * RFC-4180 CSV parser supporting quoted fields, embedded commas, escaped quotes (""), and UTF-8 BOM.
 */
export function parseCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v !== "")) rows.push(row);

  return rows;
}

const VALID_MODES = new Set<ShipmentMode>([
  "Ocean Freight",
  "Air Freight",
  "Road Transport",
  "Project Cargo",
]);

const VALID_REFS = new Set<ReferenceType>([
  "Ocean B/L",
  "Air Waybill",
  "Road Consignment",
  "Project Cargo",
]);

function normalizeMode(raw: string): ShipmentMode {
  const lower = raw.toLowerCase();
  if (lower.includes("air")) return "Air Freight";
  if (lower.includes("road") || lower.includes("truck")) return "Road Transport";
  if (lower.includes("project") || lower.includes("heavy")) return "Project Cargo";
  return VALID_MODES.has(raw as ShipmentMode) ? (raw as ShipmentMode) : "Ocean Freight";
}

function normalizeRefType(raw: string, mode: ShipmentMode): ReferenceType {
  if (VALID_REFS.has(raw as ReferenceType)) return raw as ReferenceType;
  const lower = raw.toLowerCase();
  if (lower.includes("awb") || lower.includes("air")) return "Air Waybill";
  if (lower.includes("road") || lower.includes("lr")) return "Road Consignment";
  if (lower.includes("project")) return "Project Cargo";
  if (mode === "Air Freight") return "Air Waybill";
  if (mode === "Road Transport") return "Road Consignment";
  if (mode === "Project Cargo") return "Project Cargo";
  return "Ocean B/L";
}

export function parseWeeklyTrackingCsv(csvText: string): ParsedCsvResult {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return {
      rows: [],
      errors: [{ rowNumber: 1, message: "CSV must include a header row and at least one shipment row." }],
    };
  }

  const headerMap = new Map<string, number>();
  matrix[0].forEach((col, index) => {
    headerMap.set(col.trim().toLowerCase(), index);
  });

  if (!headerMap.has("trackingid") || !headerMap.has("origin") || !headerMap.has("destination")) {
    return {
      rows: [],
      errors: [
        {
          rowNumber: 1,
          message: "Missing required columns: trackingId, origin, and destination are mandatory.",
        },
      ],
    };
  }

  const getCell = (cols: string[], key: string): string => {
    const idx = headerMap.get(key.toLowerCase());
    if (idx === undefined) return "";
    return (cols[idx] ?? "").trim();
  };

  const parsedRows: UpsertShipmentInput[] = [];
  const errors: { rowNumber: number; message: string }[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const cols = matrix[i];
    const rowNumber = i + 1;
    const trackingId = getCell(cols, "trackingId");
    const origin = getCell(cols, "origin");
    const destination = getCell(cols, "destination");
    const status = getCell(cols, "status") || "In Transit";

    if (!trackingId) {
      errors.push({ rowNumber, message: "Missing trackingId." });
      continue;
    }
    if (!origin || !destination) {
      errors.push({ rowNumber, message: `Shipment ${trackingId}: origin and destination are required.` });
      continue;
    }

    const mode = normalizeMode(getCell(cols, "mode"));
    const referenceType = normalizeRefType(getCell(cols, "referenceType"), mode);
    const rawProgress = getCell(cols, "progressPercent");
    const progressNum = rawProgress ? Number(rawProgress.replace("%", "")) : undefined;

    parsedRows.push({
      trackingId,
      referenceType,
      mode,
      status,
      origin,
      destination,
      vesselOrFlight: getCell(cols, "vesselOrFlight"),
      estimatedArrival: getCell(cols, "estimatedArrival"),
      cargoSummary: getCell(cols, "cargoSummary"),
      weightVolume: getCell(cols, "weightVolume"),
      incoterm: getCell(cols, "incoterm"),
      progressPercent: Number.isFinite(progressNum) ? progressNum : undefined,
      milestoneLocation: getCell(cols, "milestoneLocation"),
      milestoneStatus: getCell(cols, "milestoneStatus"),
      milestoneDetail: getCell(cols, "milestoneDetail"),
      milestoneTimestamp: getCell(cols, "milestoneTimestamp"),
    });
  }

  return { rows: parsedRows, errors };
}
