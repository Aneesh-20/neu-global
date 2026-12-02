import { parseCsvMatrix } from "@/lib/csv-tracking";

export interface ScheduleInput {
  id?: string;
  pol: string;
  pod: string;
  vesselVoyage: string;
  cfsClosing: string;
  etd: string;
  eta: string;
}

export interface ParsedScheduleCsvResult {
  rows: ScheduleInput[];
  errors: { rowNumber: number; message: string }[];
}

export const SCHEDULE_CSV_TEMPLATE = `POL,POD,VESSEL / VOYAGE,CFS (Closing),ETD PORT,ETA CHENNAI
HAMBURG,CHENNAI,MAERSK TUKANG / 650E,2026-12-07,2026-12-13,2027-01-09
,,CORNELIA MAERSK / 651E,2026-12-14,2026-12-21,2027-01-16
,,,,,
POL,POD,VESSEL / VOYAGE,CFS (Closing),ETD GENOA,ETA CHENNAI
GENOA,CHENNAI,HMM LIME / 002E,2026-12-04,2026-12-11,2027-01-22
`;

function isHeaderRow(cols: string[]): boolean {
  const joined = cols.map((c) => c.trim().toUpperCase()).join("|");
  return (
    joined.includes("POL") &&
    joined.includes("POD") &&
    (joined.includes("VESSEL") || joined.includes("VOYAGE"))
  );
}

/**
 * Parses both flat CSV tables and multi-section carrier schedules where:
 * - blank separator rows (e.g. `,,,,,`) appear between lanes
 * - section header rows repeat (`POL,POD,VESSEL / VOYAGE,CFS (Closing),ETD ...,ETA ...`)
 * - continuation rows omit POL/POD (`,,CORNELIA MAERSK / 651E,...`) and inherit the active lane
 */
export function parseSailingScheduleCsv(csvText: string): ParsedScheduleCsvResult {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length === 0) {
    return {
      rows: [],
      errors: [{ rowNumber: 1, message: "CSV is empty." }],
    };
  }

  let colPol = 0;
  let colPod = 1;
  let colVessel = 2;
  let colCfs = 3;
  let colEtd = 4;
  let colEta = 5;

  let currentPol = "";
  let currentPod = "";
  const rows: ScheduleInput[] = [];
  const errors: { rowNumber: number; message: string }[] = [];

  for (let i = 0; i < matrix.length; i++) {
    const cols = matrix[i];
    const rowNumber = i + 1;

    // Skip separator rows where all cells are empty
    if (cols.every((c) => c.trim() === "")) {
      continue;
    }

    // Detect repeated section header rows & update column indices dynamically
    if (isHeaderRow(cols)) {
      cols.forEach((rawHeader, idx) => {
        const h = rawHeader.trim().toUpperCase();
        if (h === "POL") colPol = idx;
        else if (h === "POD") colPod = idx;
        else if (h.includes("VESSEL")) colVessel = idx;
        else if (h.includes("CFS")) colCfs = idx;
        else if (h.startsWith("ETD")) colEtd = idx;
        else if (h.startsWith("ETA")) colEta = idx;
      });
      currentPol = "";
      currentPod = "";
      continue;
    }

    const rawPol = (cols[colPol] ?? "").trim().toUpperCase();
    const rawPod = (cols[colPod] ?? "").trim().toUpperCase();
    if (rawPol) currentPol = rawPol;
    if (rawPod) currentPod = rawPod;

    const vesselVoyage = (cols[colVessel] ?? "").trim();
    const cfsClosing = (cols[colCfs] ?? "").trim();
    const etd = (cols[colEtd] ?? "").trim();
    const eta = (cols[colEta] ?? "").trim();

    if (!vesselVoyage) {
      errors.push({ rowNumber, message: "Missing Vessel / Voyage name." });
      continue;
    }
    if (!currentPol || !currentPod) {
      errors.push({
        rowNumber,
        message: `Vessel "${vesselVoyage}" is missing POL or POD.`,
      });
      continue;
    }

    rows.push({
      pol: currentPol,
      pod: currentPod,
      vesselVoyage,
      cfsClosing: cfsClosing || "—",
      etd: etd || "—",
      eta: eta || "—",
    });
  }

  return { rows, errors };
}
