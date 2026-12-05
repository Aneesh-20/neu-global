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
    "SINGAPORE",
    "PORT KLANG",
    "LEAM CHABANG",
    "HO CHI MINH",
    "HAIPHONG",
    "BUSAN",
    "SHANGHAI",
  ]);
  const asiaRows = rows.filter((r) => asiaPods.has(r.pod.toUpperCase()));
  const europeRows = rows.filter((r) => !asiaPods.has(r.pod.toUpperCase()));
  const sections: WeeklySectionGroup[] = [];
  if (asiaRows.length > 0) {
    sections.push({ title: "SOUTH ASIA & FAR-EAST", rows: asiaRows });
  }
  if (europeRows.length > 0) {
    sections.push({ title: "EUROPE & UK", rows: europeRows });
  }
  return sections;
}

/**
 * Generates a single-page Luxury Midnight-Sapphire & Champagne-Gold bulletin PDF.
 * Dynamically hugs exact content height so neither Export (14 rows) nor Import (20 rows)
 * leaves blank empty gaps above the booking footer, while always remaining Page 1 of 1.
 */
export async function exportWeeklyBulletinPdf(options: {
  direction: "import" | "export";
  weekLabel?: string;
  titleOverride?: string;
  subTitleOverride?: string;
  fileName?: string;
  rows: AnyScheduleRow[];
}): Promise<void> {
  const { direction, weekLabel, titleOverride, subTitleOverride, fileName, rows } = options;
  if (!rows || rows.length === 0) return;

  const sections = groupWeeklyRows(rows, direction);
  const topFixedMm = 78;
  const footerHeightMm = 38;
  const secBannerH = 6.8;
  const secGapMm = 1.6;
  const rowH = rows.length <= 18 ? 7.6 : rows.length <= 26 ? 6.8 : 6.1;

  // Tightly fit the single page around actual sections + rows so Export never has empty white voids
  const tableContentH =
    sections.length * (secBannerH + secGapMm) + rows.length * rowH;
  const pageW = 210;
  const pageH = Math.max(190, Math.ceil(topFixedMm + tableContentH + footerHeightMm + 6));

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [pageW, pageH],
  });

  const marginX = 8;
  const tableW = pageW - marginX * 2; // 194mm

  const [logo, bannerImg] = await Promise.all([
    loadImageAsset(siteConfig.logo.lightSurfaceSrc, 877, 545),
    loadImageAsset("/images/weekly-bulletin-header.png", 1376, 520),
  ]);

  // Warm Luxury Pearl Ivory Canvas
  doc.setFillColor(252, 251, 248);
  doc.rect(0, 0, pageW, pageH, "F");

  // Top Right Maritime Header Artwork
  if (bannerImg) {
    const imgW = 148;
    const imgH = 44;
    doc.addImage(bannerImg.dataUrl, "PNG", pageW - imgW, 0, imgW, imgH);
  }
  // Smooth pearl left shield so the brand logo reads effortlessly
  doc.setFillColor(252, 251, 248);
  doc.triangle(0, 0, 82, 0, 56, 46, "F");
  doc.rect(0, 0, 56, 46, "F");

  // Top Champagne-Gold executive hairline border (#C89A3B)
  doc.setFillColor(200, 154, 59);
  doc.rect(0, 0, pageW, 1.8, "F");

  if (logo) {
    const logoH = 25.5;
    const logoW = logoH * logo.aspectRatio;
    doc.addImage(logo.dataUrl, "PNG", marginX + 2, 7.5, logoW, logoH);
  }

  // Luxury Midnight Sapphire Ribbon Banner (#07142B) with Gold Hairline Trim
  const ribY = 43.5;
  const ribH = 11.5;
  doc.setFillColor(7, 20, 43);
  doc.rect(marginX, ribY, tableW, ribH, "F");
  doc.setFillColor(200, 154, 59); // Brushed Champagne Gold bottom accent
  doc.rect(marginX, ribY + ribH - 0.9, tableW, 0.9, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.2);
  doc.setTextColor(255, 255, 255);
  const weekSuffix = weekLabel ? `  ·  ${weekLabel}` : "";
  const mainTitle =
    titleOverride ||
    (direction === "import"
      ? `LCL IMPORT – DIRECT SAILING SCHEDULE${weekSuffix}`
      : `LCL EXPORT SAILING SCHEDULE${weekSuffix}`);
  doc.text(mainTitle, pageW / 2, ribY + 7.5, { align: "center" });

  // Secondary Executive Slate-Navy Corridor Strip with Champagne-Gold Text
  const subY = ribY + ribH + 1.4;
  const subH = 7.4;
  doc.setFillColor(13, 37, 79);
  doc.rect(marginX + 6, subY, tableW - 12, subH, "F");
  doc.setDrawColor(200, 154, 59);
  doc.setLineWidth(0.35);
  doc.rect(marginX + 6, subY, tableW - 12, subH, "S");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.4);
  doc.setTextColor(246, 227, 166); // Soft Champagne Gold
  const subTitle =
    subTitleOverride ||
    (direction === "import"
      ? "CHINA  •  FAR-EAST  •  EUROPE  •  U.S.A TO CHENNAI"
      : "CHENNAI TO GLOBAL DESTINATIONS  •  STUFFING AT TRIWAY CFS");
  doc.text(subTitle, pageW / 2, subY + 5.1, { align: "center" });

  // Table Columns
  const colWidths =
    direction === "import"
      ? [31, 24, 57, 27, 27, 28]
      : [21, 29, 24, 24, 48, 24, 24];
  const colHeaders =
    direction === "import"
      ? ["POL", "POD", "VESSEL & VOYAGE", "CFS CLOSING", "ETD ORIGIN", "ETA CHENNAI"]
      : ["POL", "POD", "CFS CLOSING", "STUFFING ON", "VESSEL / VOYAGE", "ETD CHENNAI", "ETA POD"];

  let curY = subY + subH + 3.2;

  // Dark Sapphire Column Header Bar
  const thH = 8.0;
  doc.setFillColor(7, 20, 43);
  doc.rect(marginX, curY, tableW, thH, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.8);
  doc.setTextColor(229, 197, 123);

  let cx = marginX;
  for (let c = 0; c < colHeaders.length; c++) {
    const w = colWidths[c];
    doc.text(colHeaders[c], cx + w / 2, curY + 5.3, { align: "center" });
    if (c < colHeaders.length - 1) {
      doc.setDrawColor(40, 68, 118);
      doc.setLineWidth(0.25);
      doc.line(cx + w, curY + 1.2, cx + w, curY + thH - 1.2);
    }
    cx += w;
  }
  curY += thH + 1.4;

  // Sections & Crisp Rows
  for (const section of sections) {
    // Luxury Sapphire Section Bar with Brushed Gold Left Accent
    doc.setFillColor(16, 44, 92);
    doc.rect(marginX, curY, tableW, secBannerH, "F");
    doc.setFillColor(200, 154, 59);
    doc.rect(marginX, curY, 3.2, secBannerH, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.0);
    doc.setTextColor(255, 255, 255);
    doc.text(section.title, marginX + 6, curY + 4.6);

    doc.setFontSize(7.2);
    doc.setTextColor(229, 197, 123);
    doc.text(
      `${section.rows.length} SAILING${section.rows.length === 1 ? "" : "S"}`,
      marginX + tableW - 4,
      curY + 4.6,
      { align: "right" }
    );
    curY += secBannerH + 0.4;

    for (let rIdx = 0; rIdx < section.rows.length; rIdx++) {
      const r = section.rows[rIdx];
      const isAlt = rIdx % 2 === 1;
      doc.setFillColor(isAlt ? 245 : 255, isAlt ? 246 : 255, isAlt ? 250 : 255);
      doc.rect(marginX, curY, tableW, rowH, "F");

      doc.setDrawColor(218, 224, 234);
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

      let rx = marginX;
      const cfsColIndex = direction === "import" ? 3 : 2;
      for (let c = 0; c < cells.length; c++) {
        const w = colWidths[c];
        const isCentered = direction === "import" ? c >= 3 || c === 1 : c !== 4;
        if (c > 0) {
          doc.setDrawColor(226, 232, 240);
          doc.line(rx, curY, rx, curY + rowH);
        }

        // Gold highlight fill in CFS Closing column for immediate cutoff visibility
        if (c === cfsColIndex) {
          doc.setFillColor(253, 247, 231);
          doc.rect(rx + 1.2, curY + 0.9, w - 2.4, rowH - 1.8, "F");
          doc.setDrawColor(216, 175, 85);
          doc.setLineWidth(0.2);
          doc.rect(rx + 1.2, curY + 0.9, w - 2.4, rowH - 1.8, "S");
          doc.setTextColor(138, 92, 12);
        } else if (c === cells.length - 1) {
          doc.setTextColor(3, 117, 119);
        } else {
          doc.setTextColor(11, 29, 58);
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(direction === "import" ? 7.2 : 6.9);
        const safeText = fitCellText(doc, cells[c], w - 3);
        if (isCentered) {
          doc.text(safeText, rx + w / 2, curY + rowH * 0.65, { align: "center" });
        } else {
          doc.text(safeText, rx + 2.2, curY + rowH * 0.65);
        }
        rx += w;
      }
      curY += rowH;
    }
    curY += 1.2;
  }

  // Bottom Executive Concierge Booking Footer (always hugs directly below table cleanly)
  const fy = pageH - footerHeightMm + 3;
  doc.setFillColor(7, 20, 43);
  doc.rect(marginX, fy, tableW, 22, "F");
  doc.setFillColor(200, 154, 59);
  doc.rect(marginX, fy, tableW, 0.8, "F");

  // Clean pearl logo pill inside footer
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(marginX + 3.5, fy + 3.2, 27, 15.6, 1.8, 1.8, "F");
  if (logo) {
    const fLogoH = 12.5;
    const fLogoW = fLogoH * logo.aspectRatio;
    doc.addImage(logo.dataUrl, "PNG", marginX + 6.5, fy + 4.8, fLogoW, fLogoH);
  }

  const infoX = marginX + 36;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(229, 197, 123);
  doc.text("FOR BOOKINGS & SPACE ALLOCATION", infoX, fy + 7.8);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`Mob: ${siteConfig.contact.phone}`, infoX, fy + 14.5);

  doc.setTextColor(124, 200, 255);
  doc.text(
    `Email: ${direction === "export" ? siteConfig.contact.exportEmail : siteConfig.contact.importEmail}  |  ${siteConfig.contact.email}`,
    infoX + 43,
    fy + 14.5
  );

  doc.setTextColor(229, 197, 123);
  doc.text("www.nue-global.in", marginX + tableW - 4, fy + 14.5, { align: "right" });

  // Tagline rule + Bottom Luxury Gold-Navy-Teal Ribbon
  const tagY = pageH - 8.2;
  doc.setFont("helvetica", "boldoblique");
  doc.setFontSize(7.8);
  doc.setTextColor(71, 85, 105);
  doc.text("Global Freight & Logistics Solutions  ·  Moving Business Without Borders", pageW / 2, tagY, {
    align: "center",
  });

  const barY = pageH - 4.2;
  doc.setFillColor(200, 154, 59);
  doc.rect(0, barY, pageW * 0.34, 4.2, "F");
  doc.setFillColor(7, 20, 43);
  doc.rect(pageW * 0.34, barY, pageW * 0.36, 4.2, "F");
  doc.setFillColor(4, 166, 168);
  doc.rect(pageW * 0.70, barY, pageW * 0.30, 4.2, "F");

  const safeWeek = (weekLabel || "sailing").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(fileName || `nue-global-${safeWeek}-${direction}-schedule.pdf`);
}
