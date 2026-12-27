import { jsPDF } from "jspdf";
import { siteConfig } from "@/config/site";
import type { ScheduleRecord } from "@/lib/schedule-store";
import type { WeeklyScheduleRecord } from "@/lib/weekly-schedule-store";

type AnyScheduleRow = ScheduleRecord & Partial<Pick<WeeklyScheduleRecord, "weekLabel" | "regionGroup">>;

function formatDdmmyyyy(raw: string): string {
  const clean = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  return clean || "—";
}

function fitCellText(doc: jsPDF, text: string, maxWidthMm: number): string {
  const clean = text.trim();
  if (doc.getTextWidth(clean) <= maxWidthMm) return clean;
  let cut = clean.length;
  while (cut > 3 && doc.getTextWidth(`${clean.slice(0, cut)}…`) > maxWidthMm) {
    cut -= 1;
  }
  return `${clean.slice(0, Math.max(1, cut))}…`;
}

async function loadImageAsset(
  url: string,
  fallbackW: number,
  fallbackH: number
): Promise<{ dataUrl: string; aspectRatio: number } | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed reading asset"));
      reader.readAsDataURL(blob);
    });

    const dims = await new Promise<{ w: number; h: number }>((resolve) => {
      const img = new window.Image();
      img.onload = () =>
        resolve({ w: img.naturalWidth || fallbackW, h: img.naturalHeight || fallbackH });
      img.onerror = () => resolve({ w: fallbackW, h: fallbackH });
      img.src = dataUrl;
    });

    return { dataUrl, aspectRatio: dims.w / dims.h };
  } catch {
    return null;
  }
}

export interface WeeklySectionGroup {
  title: string;
  rows: AnyScheduleRow[];
}

export function groupWeeklyRows(
  rows: AnyScheduleRow[],
  direction: "import" | "export"
): WeeklySectionGroup[] {
  if (direction === "import") {
    const hasExplicitRegions = rows.some((r) => Boolean(r.regionGroup));
    if (hasExplicitRegions) {
      const order: string[] = [];
      const map = new Map<string, AnyScheduleRow[]>();
      for (const r of rows) {
        const key = r.regionGroup || "DIRECT IMPORT CORRIDORS";
        if (!map.has(key)) {
          order.push(key);
          map.set(key, []);
        }
        map.get(key)!.push(r);
      }
      return order.map((title) => ({ title, rows: map.get(title)! }));
    }

    const europeUsa = new Set([
      "HAMBURG",
      "GENOA",
      "LONDON GATEWAY",
      "LONDON GATE",
      "FELIXSTOWE",
      "ROTTERDAM",
      "NEW YORK",
      "ATLANTA",
    ]);
    const asiaRows = rows.filter((r) => !europeUsa.has(r.pol.toUpperCase()));
    const westRows = rows.filter((r) => europeUsa.has(r.pol.toUpperCase()));
    const groups: WeeklySectionGroup[] = [];
    if (westRows.length > 0) groups.push({ title: "EUROPE & U.S.A TO CHENNAI", rows: westRows });
    if (asiaRows.length > 0) groups.push({ title: "CHINA & FAR-EAST TO CHENNAI", rows: asiaRows });
    return groups;
  }

  const asiaPods = new Set([
    "COLOMBO",
    "CHITTAGONG",
    "SINGAPORE",
    "PORT KLANG",
    "HONG KONG",
    "LEAM CHABANG",
    "HO CHI MINH",
    "HAIPHONG",
    "BUSAN",
    "SHANGHAI",
    "JAKARTA",
    "SEMARANG",
    "SURABAYA",
    "NORTH MANILA",
    "SOUTH MANILA",
  ]);
  const australiaPods = new Set([
    "SYDNEY",
    "MELBOURNE",
    "FREMENTLE",
    "FREMANTLE",
    "BRISBANE",
  ]);
  const asiaRows = rows.filter((r) => asiaPods.has(r.pod.toUpperCase()));
  const australiaRows = rows.filter((r) => australiaPods.has(r.pod.toUpperCase()));
  const westRows = rows.filter(
    (r) => !asiaPods.has(r.pod.toUpperCase()) && !australiaPods.has(r.pod.toUpperCase())
  );
  const sections: WeeklySectionGroup[] = [];
  if (asiaRows.length > 0) {
    sections.push({ title: "SOUTH ASIA & FAR-EAST", rows: asiaRows });
  }
  if (australiaRows.length > 0) {
    sections.push({ title: "AUSTRALIA & PACIFIC", rows: australiaRows });
  }
  if (westRows.length > 0) {
    sections.push({ title: "EUROPE, UK & NORTH AMERICA", rows: westRows });
  }
  return sections;
}

/**
 * Generates a single-page Portrait flyer PDF matching the official
 * nue-Global Logistics schedule bulletin layout (never splits across multiple pages).
 */
export async function exportWeeklyBulletinPdf(options: {
  direction: "import" | "export";
  weekLabel?: string;
  titleOverride?: string;
  subTitleOverride?: string;
  fileName?: string;
  headerTheme?: "classic" | "option6";
  rows: AnyScheduleRow[];
}): Promise<void> {
  const {
    direction,
    weekLabel,
    titleOverride,
    subTitleOverride,
    fileName,
    headerTheme = "classic",
    rows,
  } = options;
  if (!rows || rows.length === 0) return;

  const sections = groupWeeklyRows(rows, direction);
  const isOpt6 = headerTheme === "option6";
  const isExportMultimodal = isOpt6 && direction === "export";
  const topFixedMm = isExportMultimodal ? 77 : isOpt6 ? 63 : 79.5;
  const footerHeightMm = isOpt6 ? 30 : 42;
  const secBannerH = isOpt6 ? 6.2 : 6.6;
  const secGapMm = isOpt6 ? 2.0 : 1.6;
  const sectionsOverhead = sections.length * (secBannerH + secGapMm);

  const minComfortableRowH = isOpt6 ? 10.6 : 6.2;
  const requiredPageH =
    topFixedMm + sectionsOverhead + rows.length * minComfortableRowH + footerHeightMm;
  const pageW = 210;
  const pageH = isOpt6
    ? Math.max(210, Math.ceil(requiredPageH + 6))
    : Math.max(297, Math.ceil(requiredPageH));

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [pageW, pageH],
  });

  const marginX = 8;
  const tableW = pageW - marginX * 2; // 194mm

  const bannerUrl = isExportMultimodal
    ? "/images/export-multimodal-header.jpg"
    : isOpt6
      ? "/images/ocean-bulletin-option6.jpg"
      : "/images/weekly-bulletin-header.png";

  const [logo, bannerImg] = await Promise.all([
    loadImageAsset(siteConfig.logo.lightSurfaceSrc, 877, 545),
    loadImageAsset(
      bannerUrl,
      isExportMultimodal ? 2200 : 1376,
      isExportMultimodal ? 800 : 520
    ),
  ]);

  // Background Canvas
  if (isOpt6) {
    doc.setFillColor(241, 245, 249);
  } else {
    doc.setFillColor(255, 255, 255);
  }
  doc.rect(0, 0, pageW, pageH, "F");

  if (isOpt6) {
    if (isExportMultimodal) {
      // Ultra-HD Multimodal Export Header (Exact 2.75:1 aspect match -> 159.5 x 58mm)
      const hdrH = 58;
      doc.setFillColor(235, 240, 245);
      doc.rect(0, 0, pageW, hdrH, "F");
      if (bannerImg) {
        const imgW = 159.5; // 159.5x58mm exact 2200:800 (2.75:1) aspect ratio
        doc.addImage(bannerImg.dataUrl, "JPEG", pageW - imgW, 0, imgW, hdrH);
      }

      // Subtle champagne-gold vector pin halos & orbital telemetry lines aligned with multimodal pins
      const pdfPins = [
        [113.5, 44.7],
        [126.2, 52.7],
        [157.4, 53.3],
        [186.4, 45.6],
        [199.9, 53.7],
      ];
      doc.setDrawColor(200, 154, 59);
      doc.setLineWidth(0.32);
      for (const [px, py] of pdfPins) {
        doc.ellipse(px, py, 2.3, 0.85, "S");
      }

      // Tight Curved Gold-Trimmed White Logo Crest
      doc.setFillColor(200, 154, 59);
      doc.ellipse(27, 29, 29, 36, "F");
      doc.rect(0, 0, 27, hdrH, "F");
      doc.setFillColor(255, 255, 255);
      doc.ellipse(26, 29, 28, 36, "F");
      doc.rect(0, 0, 26, hdrH, "F");
      doc.setFillColor(200, 154, 59);
      doc.rect(0, 0, pageW, 1.0, "F");
      doc.setFillColor(241, 245, 249);
      doc.rect(0, hdrH, pageW, 8, "F");

      if (logo) {
        const logoH = 26;
        const logoW = logoH * logo.aspectRatio;
        doc.addImage(logo.dataUrl, "PNG", marginX + 1.5, 16, logoW, logoH);
      }
    } else {
      // Option 6 Sun-Gilded Ocean Carrier & Compass Telemetry Header (Import Weekly Schedule)
      if (bannerImg) {
        const imgW = 168; // 168x44mm exact 1600:420 (3.81:1) aspect ratio
        const imgH = 44;
        doc.addImage(bannerImg.dataUrl, "JPEG", pageW - imgW, 0, imgW, imgH);
      }

      doc.setDrawColor(246, 227, 166);
      doc.setLineWidth(0.35);
      doc.setLineDashPattern([1.2, 1.4], 0);
      doc.circle(86, 22, 13, "S");
      doc.setDrawColor(124, 200, 255);
      doc.setLineWidth(0.25);
      doc.setLineDashPattern([2.2, 1.1], 0);
      doc.circle(86, 22, 8.8, "S");
      doc.setLineDashPattern([], 0);
      doc.setDrawColor(246, 227, 166);
      doc.setLineWidth(0.45);
      doc.line(54, 28, 198, 13);
      doc.setFillColor(246, 227, 166);
      doc.circle(86, 22, 1.3, "F");
      doc.setFillColor(255, 255, 255);
      doc.circle(136, 19.5, 1.1, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(5.5);
      doc.setTextColor(246, 227, 166);
      doc.text("GLOBAL ROUTE TELEMETRY", 86, 39.5, { align: "center" });

      // Tight Curved Gold-Trimmed White Logo Crest
      doc.setFillColor(200, 154, 59);
      doc.ellipse(27, 22, 28, 28, "F");
      doc.rect(0, 0, 27, 44, "F");
      doc.setFillColor(255, 255, 255);
      doc.ellipse(26, 22, 27, 28, "F");
      doc.rect(0, 0, 26, 44, "F");
      doc.setFillColor(200, 154, 59);
      doc.rect(0, 0, pageW, 1.0, "F");
      doc.setFillColor(241, 245, 249);
      doc.rect(0, 44, pageW, 8, "F");

      if (logo) {
        const logoH = 25;
        const logoW = logoH * logo.aspectRatio;
        doc.addImage(logo.dataUrl, "PNG", marginX + 1.5, 8.5, logoW, logoH);
      }
    }

    // DESIGN C Masterboard Title Bar & Milestone Timeline Rows
    const ribY = isExportMultimodal ? 61 : 47;
    const ribH = 12.5;
    doc.setFillColor(7, 20, 43);
    doc.roundedRect(marginX, ribY, tableW, ribH, 2, 2, "F");
    doc.setFillColor(200, 154, 59);
    doc.rect(marginX, ribY + ribH - 1.0, tableW, 1.0, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    doc.setTextColor(229, 197, 123);
    doc.text(
      subTitleOverride ||
        (direction === "import"
          ? "CHINA  •  FAR-EAST  •  EUROPE  •  U.S.A TO CHENNAI"
          : "CHENNAI TO GLOBAL DESTINATIONS  •  STUFFING: TRIWAY CFS"),
      marginX + 4,
      ribY + 4.3
    );

    doc.setFontSize(11.2);
    doc.setTextColor(255, 255, 255);
    const weekSuffix = weekLabel ? `  ·  ${weekLabel}` : "";
    doc.text(
      titleOverride ||
        (direction === "import"
          ? `LCL IMPORT SAILING SCHEDULE${weekSuffix}`
          : `LCL EXPORT SAILING SCHEDULE${weekSuffix}`),
      marginX + 4,
      ribY + 9.6
    );

    // LIVE ROUTE TIMELINE pill on right
    doc.setFillColor(32, 48, 76);
    doc.setDrawColor(200, 154, 59);
    doc.setLineWidth(0.3);
    doc.roundedRect(marginX + tableW - 42, ribY + 3, 38, 6.2, 2.5, 2.5, "FD");
    doc.setFontSize(6.6);
    doc.setTextColor(246, 227, 166);
    doc.text("LIVE ROUTE TIMELINE", marginX + tableW - 23, ribY + 7.1, { align: "center" });

    let curY = ribY + ribH + 3.5;
    const accents: [number, number, number][] = [
      [3, 152, 240],
      [4, 166, 168],
      [200, 154, 59],
      [10, 46, 108],
    ];

    for (let sIdx = 0; sIdx < sections.length; sIdx++) {
      const section = sections[sIdx];
      const acc = accents[sIdx % accents.length];

      // Section Header Card Strip
      doc.setFillColor(7, 20, 43);
      doc.rect(marginX, curY, tableW, secBannerH, "F");
      doc.setFillColor(acc[0], acc[1], acc[2]);
      doc.rect(marginX, curY, 2.5, secBannerH, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.6);
      doc.setTextColor(255, 255, 255);
      doc.text(section.title, marginX + 5, curY + 4.3);

      doc.setFontSize(7.0);
      doc.setTextColor(246, 227, 166);
      doc.text(
        `${section.rows.length} Sailing${section.rows.length === 1 ? "" : "s"}`,
        marginX + tableW - 3.5,
        curY + 4.3,
        { align: "right" }
      );
      curY += secBannerH;

      const cardRowH = minComfortableRowH;
      for (let rIdx = 0; rIdx < section.rows.length; rIdx++) {
        const r = section.rows[rIdx];
        const isAlt = rIdx % 2 === 1;
        doc.setFillColor(isAlt ? 248 : 255, isAlt ? 251 : 255, isAlt ? 255 : 255);
        doc.rect(marginX, curY, tableW, cardRowH, "F");
        doc.setDrawColor(218, 226, 236);
        doc.setLineWidth(0.2);
        doc.rect(marginX, curY, tableW, cardRowH, "S");

        // Left: POL -> POD & Vessel / Voyage
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.6);
        doc.setTextColor(7, 20, 43);
        const routeTxt = `${r.pol}  ->  ${r.pod}`;
        doc.text(fitCellText(doc, routeTxt, 62), marginX + 3.5, curY + 4.4);

        doc.setFont("courier", "bold");
        doc.setFontSize(6.6);
        doc.setTextColor(71, 85, 105);
        const vesselMeta =
          direction === "export" && r.stuffingAt
            ? `${r.vesselVoyage}  (${r.stuffingAt})`
            : r.vesselVoyage;
        doc.text(fitCellText(doc, vesselMeta, 64), marginX + 3.5, curY + 8.6);

        // Right Zone: 3-Stop Milestone Timeline with exact requested labels
        const x1 = marginX + 88;
        const x2 = marginX + 132;
        const x3 = marginX + 174;
        const lineY = curY + 5.2;

        doc.setDrawColor(200, 154, 59);
        doc.setLineWidth(0.45);
        doc.line(x1, lineY, x2, lineY);
        doc.setDrawColor(4, 166, 168);
        doc.line(x2, lineY, x3, lineY);

        // Node 1: STUFFING ON (Export) / CFS Closing (Import)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(5.8);
        doc.setTextColor(138, 92, 12);
        doc.text(direction === "export" ? "STUFFING ON" : "CFS Closing", x1, curY + 3.0, {
          align: "center",
        });
        doc.setFillColor(200, 154, 59);
        doc.circle(x1, lineY, 1.35, "F");
        doc.setFont("courier", "bold");
        doc.setFontSize(7.0);
        doc.setTextColor(7, 20, 43);
        doc.text(formatDdmmyyyy(r.cfsClosing), x1, curY + 9.2, { align: "center" });

        // Node 2: ETD ORIGIN / ETD CHENNAI
        doc.setFont("helvetica", "bold");
        doc.setFontSize(5.8);
        doc.setTextColor(2, 119, 194);
        doc.text(direction === "import" ? "ETD ORIGIN" : "ETD CHENNAI", x2, curY + 3.0, {
          align: "center",
        });
        doc.setFillColor(3, 152, 240);
        doc.circle(x2, lineY, 1.35, "F");
        doc.setFont("courier", "bold");
        doc.setFontSize(7.0);
        doc.setTextColor(2, 119, 194);
        doc.text(formatDdmmyyyy(r.etd), x2, curY + 9.2, { align: "center" });

        // Node 3: ETA CHENNAI / ETA POD
        doc.setFont("helvetica", "bold");
        doc.setFontSize(5.8);
        doc.setTextColor(3, 117, 119);
        doc.text(direction === "import" ? "ETA CHENNAI" : `ETA ${r.pod}`, x3, curY + 3.0, {
          align: "center",
        });
        doc.setFillColor(4, 166, 168);
        doc.circle(x3, lineY, 1.35, "F");
        doc.setFont("courier", "bold");
        doc.setFontSize(7.0);
        doc.setTextColor(3, 117, 119);
        doc.text(formatDdmmyyyy(r.eta), x3, curY + 9.2, { align: "center" });

        curY += cardRowH;
      }
      curY += secGapMm;
    }

    // Bottom VIP Concierge Booking Footer (always hugs below content)
    const fy = pageH - footerHeightMm + 4;
    doc.setFillColor(7, 20, 43);
    doc.roundedRect(marginX, fy, tableW, 20, 2, 2, "F");
    doc.setFillColor(200, 154, 59);
    doc.rect(marginX, fy, tableW, 0.9, "F");

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(marginX + 3, fy + 2.8, 24, 14.4, 1.5, 1.5, "F");
    if (logo) {
      const fLogoH = 11.5;
      const fLogoW = fLogoH * logo.aspectRatio;
      doc.addImage(logo.dataUrl, "PNG", marginX + 5.5, fy + 4.2, fLogoW, fLogoH);
    }

    const infoX = marginX + 32;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(229, 197, 123);
    doc.text("FOR BOOKINGS & SPACE ALLOCATION", infoX, fy + 7.2);

    doc.setFontSize(7.2);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `Mob: ${siteConfig.contact.phone}   |   Email: ${
        direction === "export" ? siteConfig.contact.exportEmail : siteConfig.contact.importEmail
      } / ${siteConfig.contact.email}`,
      infoX,
      fy + 13.8
    );

    doc.setTextColor(94, 234, 212);
    doc.text("www.nue-global.in", marginX + tableW - 4, fy + 13.8, { align: "right" });

    const safeWeek = (weekLabel || "sailing").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    doc.save(fileName || `nue-global-${safeWeek}-${direction}-schedule.pdf`);
    return;
  }

  // Classic Monthly Schedule Header Visual (Unchanged)
  if (bannerImg) {
    const imgW = 148;
    const imgH = 44;
    doc.addImage(bannerImg.dataUrl, "PNG", pageW - imgW, 0, imgW, imgH);
  }
  doc.setFillColor(255, 255, 255);
  doc.triangle(0, 0, 82, 0, 56, 46, "F");
  doc.rect(0, 0, 56, 46, "F");

  if (logo) {
    const logoH = 25;
    const logoW = logoH * logo.aspectRatio;
    doc.addImage(logo.dataUrl, "PNG", marginX + 1.5, 8.5, logoW, logoH);
  }

  // Main Slanted Navy Title Ribbon (#0A2E6C)
  const ribY = 44;
  const ribH = 11.5;
  doc.setFillColor(10, 46, 108);
  doc.rect(marginX + 2, ribY, tableW - 4, ribH, "F");
  doc.setFillColor(255, 255, 255);
  doc.triangle(marginX + 2, ribY, marginX + 6, ribY, marginX + 2, ribY + ribH, "F");
  doc.triangle(
    pageW - marginX - 2,
    ribY + ribH,
    pageW - marginX - 6,
    ribY + ribH,
    pageW - marginX - 2,
    ribY,
    "F"
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.6);
  doc.setTextColor(255, 255, 255);
  const weekSuffix = weekLabel ? ` – ${weekLabel}` : "";
  const mainTitle =
    titleOverride ||
    (direction === "import"
      ? `LCL IMPORT – DIRECT SAILING SCHEDULE${weekSuffix}`
      : `LCL EXPORT SAILING SCHEDULE${weekSuffix}`);
  doc.text(mainTitle, pageW / 2, ribY + 7.8, { align: "center" });

  // Secondary Teal Sub-Ribbon (#048E92)
  const subY = ribY + ribH + 1.8;
  const subH = 8.2;
  doc.setFillColor(4, 142, 146);
  doc.rect(marginX + 12, subY, tableW - 24, subH, "F");
  doc.setFillColor(255, 255, 255);
  doc.triangle(marginX + 12, subY, marginX + 16, subY, marginX + 12, subY + subH, "F");
  doc.triangle(
    pageW - marginX - 12,
    subY + subH,
    pageW - marginX - 16,
    subY + subH,
    pageW - marginX - 12,
    subY,
    "F"
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(255, 255, 255);
  const subTitle =
    subTitleOverride ||
    (direction === "import"
      ? "CHINA  •  FAR-EAST  •  EUROPE  •  U.S.A TO CHENNAI"
      : "CHENNAI TO GLOBAL DESTINATIONS  •  STUFFING: TRIWAY CFS");
  doc.text(subTitle, pageW / 2, subY + 5.7, { align: "center" });

  // Table Geometry
  const colWidths =
    direction === "import"
      ? [31, 24, 57, 27, 27, 28] // total = 194mm
      : [21, 29, 24, 24, 48, 24, 24]; // total = 194mm
  const colHeaders =
    direction === "import"
      ? ["POL", "POD", "VESSEL & VOYAGE", "CFS CLOSING", "ETD ORIGIN", "ETA CHENNAI"]
      : ["POL", "POD", "CFS CLOSING", "STUFFING ON", "VESSEL / VOYAGE", "ETD CHENNAI", "ETA POD"];

  let curY = subY + subH + 3.5;

  // Navy Table Header Row
  const thH = 8.5;
  doc.setFillColor(10, 46, 108);
  doc.rect(marginX, curY, tableW, thH, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.0);
  doc.setTextColor(255, 255, 255);

  let cx = marginX;
  for (let c = 0; c < colHeaders.length; c++) {
    const w = colWidths[c];
    doc.text(colHeaders[c], cx + w / 2, curY + 5.6, { align: "center" });
    if (c < colHeaders.length - 1) {
      doc.setDrawColor(95, 130, 185);
      doc.setLineWidth(0.25);
      doc.line(cx + w, curY, cx + w, curY + thH);
    }
    cx += w;
  }
  curY += thH + 1.5;

  const footerTop = pageH - footerHeightMm;
  const availH = footerTop - curY;
  const idealRowH = (availH - sectionsOverhead) / rows.length;
  const rowH = Math.max(5.8, Math.min(8.2, idealRowH));

  for (const section of sections) {
    // Slanted Orange Section Banner (#EC721C)
    const bannerW = 72;
    doc.setFillColor(236, 114, 28);
    doc.rect(marginX, curY, bannerW, secBannerH, "F");
    doc.setFillColor(255, 255, 255);
    doc.triangle(
      marginX + bannerW,
      curY,
      marginX + bannerW - 4.5,
      curY + secBannerH,
      marginX + bannerW,
      curY + secBannerH,
      "F"
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(255, 255, 255);
    doc.text(section.title, marginX + 3, curY + 4.6);
    curY += secBannerH + 0.6;

    for (let rIdx = 0; rIdx < section.rows.length; rIdx++) {
      const r = section.rows[rIdx];
      const isAlt = rIdx % 2 === 1;
      doc.setFillColor(isAlt ? 243 : 255, isAlt ? 246 : 255, isAlt ? 250 : 255);
      doc.rect(marginX, curY, tableW, rowH, "F");

      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.2);
      doc.rect(marginX, curY, tableW, rowH, "S");

      const cells =
        direction === "import"
          ? [
              r.pol,
              r.pod,
              r.vesselVoyage,
              formatDdmmyyyy(r.cfsClosing),
              formatDdmmyyyy(r.etd),
              formatDdmmyyyy(r.eta),
            ]
          : [
              r.pol,
              r.pod,
              formatDdmmyyyy(r.cfsClosing),
              r.stuffingAt || "TRIWAY CFS",
              r.vesselVoyage,
              formatDdmmyyyy(r.etd),
              formatDdmmyyyy(r.eta),
            ];

      doc.setFont("helvetica", "bold");
      doc.setFontSize(direction === "import" ? 7.2 : 6.9);
      doc.setTextColor(15, 23, 42);

      let rx = marginX;
      for (let c = 0; c < cells.length; c++) {
        const w = colWidths[c];
        const isCentered = direction === "import" ? c >= 3 || c === 1 : c !== 4;
        if (c > 0) {
          doc.setDrawColor(214, 222, 232);
          doc.line(rx, curY, rx, curY + rowH);
        }
        const safeText = fitCellText(doc, cells[c], w - 3);
        if (isCentered) {
          doc.text(safeText, rx + w / 2, curY + rowH * 0.66, { align: "center" });
        } else {
          doc.text(safeText, rx + 2.0, curY + rowH * 0.66);
        }
        rx += w;
      }
      curY += rowH;
    }
    curY += 1.0;
  }

  // Bottom "FOR BOOKINGS —" Footer matching Reference Flyer
  const fy = pageH - 38;
  if (logo) {
    const fLogoH = 14;
    const fLogoW = fLogoH * logo.aspectRatio;
    doc.addImage(logo.dataUrl, "PNG", marginX + 2, fy, fLogoW, fLogoH);
  }

  const infoStartX = marginX + 36;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(10, 46, 108);
  doc.text("FOR BOOKINGS —", infoStartX, fy + 3);
  doc.setDrawColor(10, 46, 108);
  doc.setLineWidth(0.45);
  doc.line(infoStartX, fy + 4.5, infoStartX + 34, fy + 4.5);

  const rowY = fy + 10.5;
  doc.setFillColor(10, 46, 108);
  doc.circle(infoStartX + 2.5, rowY - 1, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Mob: ${siteConfig.contact.phone}`, infoStartX + 6.5, rowY);

  doc.setDrawColor(180, 195, 215);
  doc.setLineWidth(0.25);
  doc.line(infoStartX + 46, rowY - 4, infoStartX + 46, rowY + 3);

  doc.setFillColor(3, 152, 240);
  doc.circle(infoStartX + 51, rowY - 1, 2.5, "F");
  doc.text(
    `Email: ${direction === "export" ? siteConfig.contact.exportEmail : siteConfig.contact.importEmail}`,
    infoStartX + 55,
    rowY
  );

  doc.line(infoStartX + 102, rowY - 4, infoStartX + 102, rowY + 3);

  doc.setFillColor(132, 191, 31);
  doc.circle(infoStartX + 107, rowY - 1, 2.5, "F");
  doc.text("Web: www.nue-global.in", infoStartX + 111, rowY);

  const tagY = pageH - 14.5;
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.25);
  doc.line(marginX + 20, tagY - 1, marginX + 58, tagY - 1);
  doc.line(pageW - marginX - 58, tagY - 1, pageW - marginX - 20, tagY - 1);
  doc.setFont("helvetica", "boldoblique");
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text("Global Freight & Logistics Solutions", pageW / 2, tagY, {
    align: "center",
  });

  // Bottom Amber + Navy + Teal Wave Accent Strip
  const barY = pageH - 6.5;
  doc.setFillColor(251, 164, 3);
  doc.rect(0, barY + 2, pageW * 0.45, 4.5, "F");
  doc.setFillColor(10, 46, 108);
  doc.rect(pageW * 0.25, barY + 1, pageW * 0.45, 5.5, "F");
  doc.setFillColor(4, 166, 168);
  doc.rect(pageW * 0.55, barY, pageW * 0.45, 6.5, "F");

  const safeWeek = (weekLabel || "sailing").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(fileName || `nue-global-${safeWeek}-${direction}-schedule.pdf`);
}
