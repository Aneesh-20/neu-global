import { jsPDF } from "jspdf";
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

async function loadLogoDataUrl(): Promise<{
  dataUrl: string;
  aspectRatio: number;
} | null> {
  try {
    const res = await fetch(siteConfig.logo.lightSurfaceSrc);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed reading logo"));
      reader.readAsDataURL(blob);
    });

    const dims = await new Promise<{ w: number; h: number }>((resolve) => {
      const img = new window.Image();
      img.onload = () =>
        resolve({ w: img.naturalWidth || 877, h: img.naturalHeight || 545 });
      img.onerror = () => resolve({ w: 877, h: 545 });
      img.src = dataUrl;
    });

    return { dataUrl, aspectRatio: dims.w / dims.h };
  } catch {
    return null;
  }
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

/**
 * Exports filtered or full Monthly Sailing Schedules in the signature
 * Landscape A4 visual vessel-card timeline format (`VESSEL #1`, 4 cards per page).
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

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210mm
  const marginX = 12;
  const contentWidth = pageWidth - marginX * 2; // 273mm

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

  const logo = await loadLogoDataUrl();
  const cardsPerPage = 4;
  const totalPages = Math.ceil(rows.length / cardsPerPage);

  const drawPageChrome = (pageNum: number) => {
    // Soft ice studio background
    doc.setFillColor(246, 248, 252);
    doc.rect(0, 0, pageWidth, pageHeight, "F");

    // Top White Letterhead Card
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(marginX, 9, contentWidth, 27, 2.5, 2.5, "F");

    if (logo) {
      const logoH = 19;
      const logoW = logoH * logo.aspectRatio;
      doc.addImage(logo.dataUrl, "PNG", marginX + 5, 13, logoW, logoH);
    }

    const infoX = marginX + 42;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.5);
    doc.setTextColor(4, 45, 110); // Logo Navy #042D6E
    doc.text("NUE-GLOBAL LOGISTICS", infoX, 15);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Office: ${siteConfig.contact.address}   ·   Tel / WhatsApp: ${siteConfig.contact.phone}`,
      infoX,
      20
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(3, 152, 240); // Logo Sky Blue #0398F0
    doc.text(
      `${siteConfig.contact.email}   |   Exports: ${siteConfig.contact.exportEmail}   |   Imports: ${siteConfig.contact.importEmail}`,
      infoX,
      25
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `www.nue-global.in   ·   Branches: ${siteConfig.contact.branchesLabel}`,
      infoX,
      30
    );

    // Logo Navy Ribbon Banner (#042D6E)
    doc.setFillColor(4, 45, 110);
    doc.rect(marginX, 36, contentWidth, 11, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(255, 255, 255);
    const ribbonPrefix = routeContext?.titlePrefix || "OCEAN SAILING SCHEDULE";
    doc.text(
      `${ribbonPrefix}   ·   ${titlePol}  ->  ${titlePod}`,
      marginX + 6,
      43
    );

    // Right active vessels pill (#0398F0)
    const pillW = 41;
    const pillX = pageWidth - marginX - pillW - 5;
    doc.setFillColor(3, 152, 240);
    doc.roundedRect(pillX, 38.2, pillW, 6.6, 1.5, 1.5, "F");
    doc.setFontSize(7.4);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `${rows.length} ACTIVE VESSEL${rows.length === 1 ? "" : "S"}`,
      pillX + pillW / 2,
      42.6,
      { align: "center" }
    );

    if (totalPages > 1) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.4);
      doc.setTextColor(191, 219, 254);
      doc.text(`Page ${pageNum} of ${totalPages}`, pillX - 5, 42.6, {
        align: "right",
      });
    }

    // Bottom Navy Disclaimer & GST Bar
    doc.setFillColor(4, 45, 110);
    doc.roundedRect(marginX, 186, contentWidth, 15, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.1);
    doc.setTextColor(255, 255, 255);
    doc.text(
      "*Above Sailing Schedule is subject to change with or without prior notice. Pre-booking & VGM required prior to CFS Cut-Off.",
      marginX + 6,
      192
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.0);
    doc.setTextColor(203, 213, 225);
    doc.text(
      `GST Reg: No. 177-E, Melvenkatapuram, Shop No. 8, Jambukulam Koot Road, Sholingur Taluka, Ranipet Dist., TN 631102   ·   ${siteConfig.contact.phone}`,
      marginX + 6,
      197.5
    );
  };

  for (let i = 0; i < rows.length; i++) {
    const pageIndex = Math.floor(i / cardsPerPage);
    const slotOnPage = i % cardsPerPage;

    if (slotOnPage === 0) {
      if (pageIndex > 0) doc.addPage();
      drawPageChrome(pageIndex + 1);
    }

    const row = rows[i];
    const { vessel, voyage } = splitVesselVoyage(row.vesselVoyage);
    const isBlank = vessel === "BLANK SAILING";
    const cfs = formatScheduleDate(row.cfsClosing);
    const etd = formatScheduleDate(row.etd);
    const eta = formatScheduleDate(row.eta);
    const transit = row.via ? "" : computeTransitLabel(row.etd, row.eta);

    const cardX = marginX + 2;
    const cardW = contentWidth - 4;
    const cardH = 29;
    const cardY = 52 + slotOnPage * 33;

    // White Card Container
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(214, 223, 235);
    doc.setLineWidth(0.35);
    doc.roundedRect(cardX, cardY, cardW, cardH, 2.5, 2.5, "FD");

    // Left Accent Tab (Logo Blue #0398F0 / Logo Amber #FBA403 alternating)
    if (i % 2 === 0) doc.setFillColor(3, 152, 240);
    else doc.setFillColor(251, 164, 3);
    doc.roundedRect(cardX, cardY, 2.2, cardH, 1.1, 1.1, "F");

    // Left Zone: Vessel + Voyage + Route
    const lx = cardX + 7;
    const weekPart = row.week ? ` · ${row.week}` : "";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(3, 152, 240);
    doc.text(`VESSEL #${i + 1}${weekPart}`, lx, cardY + 6.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(isBlank ? 100 : 4, isBlank ? 116 : 45, isBlank ? 139 : 110);
    doc.text(truncateText(vessel, 26), lx, cardY + 13.5);

    // Voyage pill
    const voyText = isBlank ? "BLANK SAILING" : `VOY ${voyage}`;
    doc.setFont("courier", "bold");
    doc.setFontSize(8);
    const voyPillW = Math.max(22, doc.getTextWidth(voyText) + 6);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(lx, cardY + 17.5, voyPillW, 7, 1.5, 1.5, "F");
    doc.setTextColor(4, 45, 110);
    doc.text(voyText, lx + 3, cardY + 22.2);

    // Route + Transit / Via Hub label beside voyage pill
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const routeLine = row.via
      ? `${row.pol} -> ${row.pod} (via ${row.via})`
      : transit
      ? `${row.pol} -> ${row.pod}  ${transit}`
      : `${row.pol} -> ${row.pod}`;
    doc.text(truncateText(routeLine, 35), lx + voyPillW + 4, cardY + 22.2);

    // Right Zone: 3-Node Visual Timeline
    const node1X = cardX + 114;
    const node2X = cardX + 178;
    const node3X = cardX + 240;
    const trackY = cardY + 11.2;

    // Connecting horizontal line
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(node1X, trackY, node3X, trackY);

    // Node 1: CFS Cut Off / Stuffing On (Logo Amber #FBA403)
    const isExportRow = row.direction === "export" || row.pol === "CHENNAI";
    doc.setFillColor(251, 164, 3);
    doc.circle(node1X, trackY, 2.3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(180, 83, 9);
    doc.text(isExportRow ? "STUFFING ON" : "CFS CUT OFF", node1X - 2.5, cardY + 6.2);

    doc.setFont("courier", "bold");
    doc.setFontSize(10);
    doc.setTextColor(4, 45, 110);
    const cfsDisplay =
      cfs.weekday !== "—" ? `${cfs.weekday} · ${cfs.formatted}` : cfs.formatted;
    doc.text(cfsDisplay, node1X - 2.5, cardY + 19.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      row.stuffingAt
        ? truncateText(`Stuffing: ${row.stuffingAt}`, 24)
        : isExportRow
        ? "CFS Consolidation"
        : "Gate-In Closing",
      node1X - 2.5,
      cardY + 24.2
    );

    // Node 2: ETD (Logo Sky Blue #0398F0)
    doc.setFillColor(3, 152, 240);
    doc.circle(node2X, trackY, 2.3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(3, 152, 240);
    doc.text(truncateText(`ETD ${row.pol}`, 18), node2X - 2.5, cardY + 6.2);

    doc.setFont("courier", "bold");
    doc.setFontSize(10);
    doc.setTextColor(3, 152, 240);
    const etdDisplay =
      etd.weekday !== "—" ? `${etd.weekday} · ${etd.formatted}` : etd.formatted;
    doc.text(etdDisplay, node2X - 2.5, cardY + 19.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text("Scheduled Sailing", node2X - 2.5, cardY + 24.2);

    // Node 3: ETA (Logo Teal #04A6A8)
    doc.setFillColor(4, 166, 168);
    doc.circle(node3X, trackY, 2.3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(3, 117, 119);
    doc.text(truncateText(`ETA ${row.pod}`, 16), node3X - 8, cardY + 6.2);

    doc.setFont("courier", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(3, 117, 119);
    const etaDisplay =
      eta.weekday !== "—" ? `${eta.weekday} · ${eta.formatted}` : eta.formatted;
    doc.text(etaDisplay, node3X - 8, cardY + 19.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    const arrivalSub = row.connectionVessel
      ? truncateText(`Conn: ${row.connectionVessel}`, 24)
      : row.eta.includes("(") && row.via
      ? `Arrives ${row.via}`
      : "Port Arrival";
    doc.text(arrivalSub, node3X - 8, cardY + 24.2);
  }

  const safePol = titlePol.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const safePod = titlePod.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const basePrefix = routeContext?.filePrefix || "nue-global-sailing-schedule";
  doc.save(`${basePrefix}-${safePol}-${safePod}.pdf`);
}
