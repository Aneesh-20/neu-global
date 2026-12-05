import type { ScheduleRecord } from "@/lib/schedule-store";
import { exportWeeklyBulletinPdf } from "@/lib/export-weekly-pdf";

/**
 * Exports any Sailing Schedule selection using the single-page Portrait
 * nue-Global bulletin flyer PDF layout (never splits into multiple pages).
 */
export async function exportSailingSchedulePdf(
  rows: ScheduleRecord[],
  routeContext?: {
    pol?: string;
    pod?: string;
    titlePrefix?: string;
    filePrefix?: string;
  }
): Promise<void> {
  if (!rows || rows.length === 0) return;

  const isExport = rows.every(
    (r) => r.direction === "export" || r.pol === "CHENNAI" || Boolean(r.stuffingAt)
  );
  const direction: "import" | "export" = isExport ? "export" : "import";

  const uniquePols = Array.from(new Set(rows.map((r) => r.pol)));
  const uniquePods = Array.from(new Set(rows.map((r) => r.pod)));
  const titlePol =
    routeContext?.pol && routeContext.pol !== "ALL"
      ? routeContext.pol
      : uniquePols.length === 1
      ? uniquePols[0]
      : "GLOBAL PORTS";
  const titlePod =
    routeContext?.pod && routeContext.pod !== "ALL"
      ? routeContext.pod
      : uniquePods.length === 1
      ? uniquePods[0]
      : "DESTINATION PORTS";

  const safePol = titlePol.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const safePod = titlePod.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const basePrefix = routeContext?.filePrefix || "nue-global-sailing-schedule";

  await exportWeeklyBulletinPdf({
    direction,
    rows,
    titleOverride:
      routeContext?.titlePrefix ||
      (direction === "import"
        ? "LCL IMPORT – OCEAN SAILING SCHEDULE"
        : "LCL EXPORT – OCEAN SAILING SCHEDULE"),
    subTitleOverride:
      titlePol !== "GLOBAL PORTS" || titlePod !== "DESTINATION PORTS"
        ? `${titlePol}  ->  ${titlePod}   •   ${rows.length} SAILING${rows.length === 1 ? "" : "S"}`
        : undefined,
    fileName: `${basePrefix}-${safePol}-${safePod}.pdf`,
  });
}
