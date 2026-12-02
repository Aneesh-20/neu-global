import { parseCsvMatrix } from "@/lib/csv-tracking";

export interface ScheduleInput {
  id?: string;
  pol: string;
  pod: string;
  vesselVoyage: string;
  cfsClosing: string;
  etd: string;
  eta: string;
  stuffingAt?: string;
  direction?: "import" | "export";
}

export interface ParsedScheduleCsvResult {
  rows: ScheduleInput[];
  errors: { rowNumber: number; message: string }[];
}

export const SCHEDULE_CSV_TEMPLATE = `POL,POD,VESSEL / VOYAGE,CFS (Closing),ETD HAMBURG,ETA CHENNAI
HAMBURG,CHENNAI,MAERSK TUKANG / 650E,2026-12-07,2026-12-13,2027-01-09
,,CORNELIA MAERSK / 651E,2026-12-14,2026-12-21,2027-01-16
,,,,,
POL,POD,CFS CLOSING,STUFFING AT,VESSEL / VOYAGE,ETD CHENNAI,ETA COLOMBO
CHENNAI,COLOMBO,2026-12-04,TRIWAY CFS,SM NANILA / 079W,2026-12-07,2026-12-09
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
 * Parses both 6-column Import schedules (`POL,POD,VESSEL / VOYAGE,CFS (Closing),ETD,ETA`)
 * and 7-column Export schedules (`POL,POD,CFS CLOSING,STUFFING AT,VESSEL / VOYAGE,ETD,ETA`),
 * including blank separator rows and continuation rows where POL/POD are carried down.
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
  let colStuffing = -1;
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
      colPol = 0;
      colPod = 1;
      colVessel = -1;
      colCfs = -1;
      colStuffing = -1;
      colEtd = -1;
      colEta = -1;

      cols.forEach((rawHeader, idx) => {
        const h = rawHeader.trim().toUpperCase();
        if (h === "POL") colPol = idx;
        else if (h === "POD") colPod = idx;
        else if (h.includes("VESSEL")) colVessel = idx;
        else if (h.includes("CFS")) colCfs = idx;
        else if (h.includes("STUFFING")) colStuffing = idx;
        else if (h.startsWith("ETD")) colEtd = idx;
        else if (h.startsWith("ETA")) colEta = idx;
      });

      // Fallback if last ETA header omitted the "ETA " prefix (e.g. "PORT KLANG" or "HAMBURG")
      if (colEta === -1 && colEtd !== -1 && cols.length > colEtd + 1) {
        colEta = colEtd + 1;
      }
      if (colVessel === -1) colVessel = colStuffing !== -1 ? 4 : 2;
      if (colCfs === -1) colCfs = colStuffing !== -1 ? 2 : 3;
      if (colEtd === -1) colEtd = colStuffing !== -1 ? 5 : 4;
      if (colEta === -1) colEta = colStuffing !== -1 ? 6 : 5;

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
    const stuffingAt = colStuffing !== -1 ? (cols[colStuffing] ?? "").trim().toUpperCase() : "";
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

    const direction: "import" | "export" =
      currentPol === "CHENNAI" || Boolean(stuffingAt) ? "export" : "import";

    rows.push({
      pol: currentPol,
      pod: currentPod,
      vesselVoyage,
      cfsClosing: cfsClosing || "—",
      etd: etd || "—",
      eta: eta || "—",
      ...(stuffingAt ? { stuffingAt } : {}),
      direction,
    });
  }

  return { rows, errors };
}
