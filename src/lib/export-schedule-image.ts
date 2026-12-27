import { siteConfig } from "@/config/site";
import type { ScheduleRecord } from "@/lib/schedule-store";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function stripParenSuffix(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function parseDateParts(raw: string): Date | null {
  const clean = stripParenSuffix(raw);
  if (!clean || clean === "—" || clean.toUpperCase() === "BLANK SAILING") return null;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (isoMatch) {
    return new Date(
      Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
    );
  }

  const shortMatch = /^(\d{2})-(\d{2})-(\d{3,4})$/.exec(clean);
  if (shortMatch) {
    const yrRaw = shortMatch[3];
    const year = yrRaw.length === 3 ? 2000 + Number(yrRaw) : Number(yrRaw);
    return new Date(Date.UTC(year, Number(shortMatch[2]) - 1, Number(shortMatch[1])));
  }

  return null;
}

function formatScheduleDate(raw: string): { weekday: string; formatted: string } {
  const clean = stripParenSuffix(raw);
  if (!clean || clean === "—") {
    return { weekday: "—", formatted: "—" };
  }
  const dt = parseDateParts(clean);
  if (!dt || Number.isNaN(dt.getTime())) {
    return { weekday: "—", formatted: clean };
  }
  return {
    weekday: WEEKDAYS[dt.getUTCDay()] ?? "—",
    formatted: `${dt.getUTCDate()}-${MONTHS[dt.getUTCMonth()]}`,
  };
}

function computeTransitLabel(etdRaw: string, etaRaw: string): string {
  const etd = parseDateParts(etdRaw);
  const eta = parseDateParts(etaRaw);
  if (!etd || !eta) return "";
  const diffDays = Math.round((eta.getTime() - etd.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0 || diffDays > 120) return "";
  return `(${diffDays}d transit)`;
}

function splitVesselVoyage(raw: string): { vessel: string; voyage: string } {
  const clean = raw.trim();
  if (clean.toUpperCase() === "BLANK SAILING") {
    return { vessel: "BLANK SAILING", voyage: "NONE" };
  }
  const idx = clean.lastIndexOf("/");
  if (idx === -1) return { vessel: clean, voyage: "—" };
  return {
    vessel: clean.slice(0, idx).trim(),
    voyage: clean.slice(idx + 1).trim() || "—",
  };
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

async function loadLogoImage(): Promise<HTMLImageElement | null> {
  try {
    const res = await fetch(siteConfig.logo.lightSurfaceSrc);
    if (!res.ok) return null;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Failed loading logo"));
        el.src = url;
      });
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Exports filtered or full Monthly Sailing Schedules as crisp high-resolution
 * PNG image(s) matching the landscape vessel-card timeline layout.
 */
export async function exportSailingScheduleImage(
  rows: ScheduleRecord[],
  routeContext?: {
    pol?: string;
    pod?: string;
    titlePrefix?: string;
    filePrefix?: string;
  }
): Promise<void> {
  if (!rows || rows.length === 0) return;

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

  const logo = await loadLogoImage();
  const maxCardsPerImage = 10;
  const totalParts = Math.ceil(rows.length / maxCardsPerImage);

  const safePol = titlePol.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const safePod = titlePod.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const basePrefix = routeContext?.filePrefix || "nue-global-sailing-schedule";

  const canvasW = 2400;
  const marginX = 97;
  const contentW = canvasW - marginX * 2; // 2206
  const cardX = marginX + 16;
  const cardW = contentW - 32; // 2174
  const cardH = 234;
  const cardStep = 266;
  const cardsStartY = 420;

  const sansFont = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
  const monoFont = '"SF Mono", Menlo, Consolas, "Courier New", monospace';

  for (let partIdx = 0; partIdx < totalParts; partIdx++) {
    const startRow = partIdx * maxCardsPerImage;
    const chunk = rows.slice(startRow, startRow + maxCardsPerImage);
    const lastCardBottom = cardsStartY + (chunk.length - 1) * cardStep + cardH;
    const footerY = chunk.length <= 4 ? 1503 : lastCardBottom + 48;
    const canvasH = chunk.length <= 4 ? 1697 : footerY + 122 + 72;

    const canvas = document.createElement("canvas");
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    // Soft studio background (#F4F7FC)
    ctx.fillStyle = "#F4F7FC";
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Top White Letterhead Card
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.06)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(marginX, 73, contentW, 218, [20, 20, 0, 0]);
    ctx.fill();
    ctx.restore();

    if (logo) {
      const aspect = (logo.naturalWidth || 877) / (logo.naturalHeight || 545);
      const logoH = 152;
      const logoW = logoH * aspect;
      ctx.drawImage(logo, marginX + 40, 104, logoW, logoH);
    }

    const infoX = marginX + 340;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    ctx.font = `800 40px ${sansFont}`;
    ctx.fillStyle = "#07142B";
    ctx.fillText("NUE-GLOBAL LOGISTICS", infoX, 124);

    ctx.font = `500 24px ${sansFont}`;
    ctx.fillStyle = "#475569";
    ctx.fillText(
      `Office: ${siteConfig.contact.address}   ·   Tel / WhatsApp: ${siteConfig.contact.phone}`,
      infoX,
      166
    );

    ctx.font = `700 24px ${sansFont}`;
    ctx.fillStyle = "#0398F0";
    ctx.fillText(
      `${siteConfig.contact.email}   |   Exports: ${siteConfig.contact.exportEmail}   |   Imports: ${siteConfig.contact.importEmail}`,
      infoX,
      206
    );

    ctx.font = `500 23px ${sansFont}`;
    ctx.fillStyle = "#475569";
    ctx.fillText(
      `www.nue-global.in   ·   Branches: ${siteConfig.contact.branchesLabel}`,
      infoX,
      246
    );

    // Top Midnight Navy Ribbon Banner (#07142B)
    ctx.fillStyle = "#07142B";
    ctx.fillRect(marginX, 291, contentW, 89);

    ctx.font = `800 34px ${sansFont}`;
    ctx.fillStyle = "#FFFFFF";
    const ribbonPrefix = routeContext?.titlePrefix || "OCEAN SAILING SCHEDULE";
    ctx.fillText(
      `${ribbonPrefix}   ·   ${titlePol}  ->  ${titlePod}`,
      marginX + 48,
      347
    );

    // Right active vessels pill (#0398F0)
    const pillW = 336;
    const pillH = 54;
    const pillX = canvasW - marginX - pillW - 40;
    const pillY = 309;
    ctx.fillStyle = "#0398F0";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 12);
    ctx.fill();

    ctx.font = `800 23px ${sansFont}`;
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.fillText(
      `${rows.length} ACTIVE VESSEL${rows.length === 1 ? "" : "S"}`,
      pillX + pillW / 2,
      344
    );

    if (totalParts > 1) {
      ctx.font = `700 23px ${sansFont}`;
      ctx.fillStyle = "#BFDBFE";
      ctx.textAlign = "right";
      ctx.fillText(`Part ${partIdx + 1} of ${totalParts}`, pillX - 36, 344);
    }

    ctx.textAlign = "left";

    // Draw Vessel Timeline Cards
    for (let slot = 0; slot < chunk.length; slot++) {
      const globalIndex = startRow + slot;
      const row = chunk[slot];
      const cardY = cardsStartY + slot * cardStep;

      const { vessel, voyage } = splitVesselVoyage(row.vesselVoyage);
      const isBlank = vessel === "BLANK SAILING";
      const cfs = formatScheduleDate(row.cfsClosing);
      const etd = formatScheduleDate(row.etd);
      const eta = formatScheduleDate(row.eta);
      const transit = row.via ? "" : computeTransitLabel(row.etd, row.eta);

      // Card Box + Subtle Elevation
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.05)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 20);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "#D6DFEB";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 20);
      ctx.stroke();

      // Left Accent Tab (#0398F0 / #FBA403 alternating)
      ctx.fillStyle = globalIndex % 2 === 0 ? "#0398F0" : "#FBA403";
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, 18, cardH, [16, 0, 0, 16]);
      ctx.fill();

      // Left Zone: Vessel + Voyage + Route
      const lx = cardX + 56;
      ctx.font = `800 22px ${sansFont}`;
      ctx.fillStyle = "#0398F0";
      ctx.fillText(`VESSEL #${globalIndex + 1}`, lx, cardY + 52);

      ctx.font = `800 39px ${sansFont}`;
      ctx.fillStyle = isBlank ? "#64748B" : "#07142B";
      ctx.fillText(truncateText(vessel, 26), lx, cardY + 110);

      // Voyage pill
      const voyText = isBlank ? "BLANK SAILING" : `VOY ${voyage}`;
      ctx.font = `700 26px ${monoFont}`;
      const voyPillW = Math.max(180, Math.ceil(ctx.measureText(voyText).width) + 46);
      ctx.fillStyle = "#F1F5F9";
      ctx.beginPath();
      ctx.roundRect(lx, cardY + 142, voyPillW, 56, 12);
      ctx.fill();

      ctx.fillStyle = "#07142B";
      ctx.fillText(voyText, lx + 23, cardY + 180);

      // Route + Transit / Via label beside voyage pill
      ctx.font = `700 26px ${sansFont}`;
      ctx.fillStyle = "#475569";
      const routeLine = row.via
        ? `${row.pol} -> ${row.pod} (via ${row.via})`
        : transit
        ? `${row.pol} -> ${row.pod}  ${transit}`
        : `${row.pol} -> ${row.pod}`;
      ctx.fillText(truncateText(routeLine, 36), lx + voyPillW + 28, cardY + 180);

      // Right Zone: 3-Node Visual Timeline
      const node1X = cardX + 920;
      const node2X = cardX + 1438;
      const node3X = cardX + 1938;
      const trackY = cardY + 90;

      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(node1X, trackY);
      ctx.lineTo(node3X, trackY);
      ctx.stroke();

      // Node 1: CFS Cut Off / Stuffing On (#FBA403)
      const isExportRow = row.direction === "export" || row.pol === "CHENNAI";
      ctx.fillStyle = "#FBA403";
      ctx.beginPath();
      ctx.arc(node1X, trackY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `800 21px ${sansFont}`;
      ctx.fillStyle = "#B45309";
      ctx.fillText(isExportRow ? "STUFFING ON" : "CFS CUT OFF", node1X - 20, cardY + 50);

      ctx.font = `700 32px ${monoFont}`;
      ctx.fillStyle = "#07142B";
      const cfsDisplay =
        cfs.weekday !== "—" ? `${cfs.weekday} · ${cfs.formatted}` : cfs.formatted;
      ctx.fillText(cfsDisplay, node1X - 20, cardY + 155);

      ctx.font = `500 22px ${sansFont}`;
      ctx.fillStyle = "#64748B";
      ctx.fillText(
        row.stuffingAt
          ? truncateText(`Stuffing: ${row.stuffingAt}`, 24)
          : isExportRow
          ? "CFS Consolidation"
          : "Gate-In Closing",
        node1X - 20,
        cardY + 196
      );

      // Node 2: ETD (#0398F0)
      ctx.fillStyle = "#0398F0";
      ctx.beginPath();
      ctx.arc(node2X, trackY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `800 21px ${sansFont}`;
      ctx.fillStyle = "#0398F0";
      ctx.fillText(truncateText(`ETD ${row.pol}`, 18), node2X - 20, cardY + 50);

      ctx.font = `700 32px ${monoFont}`;
      ctx.fillStyle = "#0398F0";
      const etdDisplay =
        etd.weekday !== "—" ? `${etd.weekday} · ${etd.formatted}` : etd.formatted;
      ctx.fillText(etdDisplay, node2X - 20, cardY + 155);

      ctx.font = `500 22px ${sansFont}`;
      ctx.fillStyle = "#64748B";
      ctx.fillText("Scheduled Sailing", node2X - 20, cardY + 196);

      // Node 3: ETA (#04A6A8)
      ctx.fillStyle = "#04A6A8";
      ctx.beginPath();
      ctx.arc(node3X, trackY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `800 21px ${sansFont}`;
      ctx.fillStyle = "#037577";
      ctx.fillText(truncateText(`ETA ${row.pod}`, 16), node3X - 64, cardY + 50);

      ctx.font = `700 34px ${monoFont}`;
      ctx.fillStyle = "#037577";
      const etaDisplay =
        eta.weekday !== "—" ? `${eta.weekday} · ${eta.formatted}` : eta.formatted;
      ctx.fillText(etaDisplay, node3X - 64, cardY + 155);

      ctx.font = `500 22px ${sansFont}`;
      ctx.fillStyle = "#64748B";
      const arrivalSub = row.connectionVessel
        ? truncateText(`Conn: ${row.connectionVessel}`, 24)
        : row.eta.includes("(") && row.via
        ? `Arrives ${row.via}`
        : "Port Arrival";
      ctx.fillText(arrivalSub, node3X - 64, cardY + 196);
    }

    // Bottom Midnight Navy Disclaimer & GST Bar (#07142B)
    ctx.fillStyle = "#07142B";
    ctx.beginPath();
    ctx.roundRect(marginX, footerY, contentW, 122, 16);
    ctx.fill();

    ctx.font = `700 23px ${sansFont}`;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(
      "*Above Sailing Schedule is subject to change with or without prior notice. Pre-booking & VGM required prior to CFS Cut-Off.",
      marginX + 48,
      footerY + 48
    );

    ctx.font = `500 22px ${sansFont}`;
    ctx.fillStyle = "#CBD5E1";
    ctx.fillText(
      `GST Reg: No. 177-E, Melvenkatapuram, Shop No. 8, Jambukulam Koot Road, Sholingur Taluka, Ranipet Dist., TN 631102   ·   ${siteConfig.contact.phone}`,
      marginX + 48,
      footerY + 92
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (blob) {
      const partSuffix = totalParts > 1 ? `-part-${partIdx + 1}` : "";
      triggerBlobDownload(blob, `${basePrefix}-${safePol}-${safePod}${partSuffix}.png`);
      if (partIdx < totalParts - 1) {
        await new Promise((r) => window.setTimeout(r, 180));
      }
    }
  }
}
