import { jsPDF } from "jspdf";
import { siteConfig } from "@/config/site";
import type { WeeklyScheduleRecord } from "@/lib/weekly-schedule-store";

function formatDdmmyyyy(raw: string): string {
  const clean = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  return clean || "—";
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
  rows: WeeklyScheduleRecord[];
}

export function groupWeeklyRows(
  rows: WeeklyScheduleRecord[],
  direction: "import" | "export"
): WeeklySectionGroup[] {
  if (direction === "import") {
    const order: string[] = [];
    const map = new Map<string, WeeklyScheduleRecord[]>();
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

  const asiaPods = new Set([
    "SINGAPORE",
    "PORT KLANG",
    "LEAM CHABANG",
    "HO CHI MINH",
    "HAIPHONG",
    "COLOMBO",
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
 * Generates a single-sheet Portrait A4 weekly flyer PDF matching the official
 * nue-Global Logistics weekly schedule bulletin layout.
 */
export async function exportWeeklyBulletinPdf(options: {
  direction: "import" | "export";
  weekLabel: string;
  rows: WeeklyScheduleRecord[];
}): Promise<void> {
  const { direction, weekLabel, rows } = options;
  if (!rows || rows.length === 0) return;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = doc.internal.pageSize.getWidth(); // 210mm
  const pageH = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 8;
  const tableW = pageW - marginX * 2; // 194mm

  const [logo, bannerImg] = await Promise.all([
    loadImageAsset(siteConfig.logo.lightSurfaceSrc, 877, 545),
    loadImageAsset("/images/weekly-bulletin-header.png", 1600, 500),
  ]);

  // White background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageW, pageH, "F");

  // Top Header Visual (Right maritime ship banner + Left logo)
  if (bannerImg) {
    const imgW = 148;
    const imgH = 44;
    doc.addImage(bannerImg.dataUrl, "PNG", pageW - imgW, 0, imgW, imgH);
  }
  // Smooth white left cover so logo pops cleanly
  doc.setFillColor(255, 255, 255);
  doc.triangle(0, 0, 82, 0, 56, 46, "F");
  doc.rect(0, 0, 56, 46, "F");

  if (logo) {
    const logoH = 26;
    const logoW = logoH * logo.aspectRatio;
    doc.addImage(logo.dataUrl, "PNG", marginX + 2, 7, logoW, logoH);
  }

  // Main Slanted Navy Title Ribbon (#0A2E6C)
  const ribY = 44;
  const ribH = 11.5;
  doc.setFillColor(10, 46, 108);
  // Subtle parallelogram shape using main rect + angled white trim triangles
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
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  const mainTitle =
    direction === "import"
      ? `LCL IMPORT – DIRECT SAILING SCHEDULE – ${weekLabel}`
      : `LCL EXPORT SAILING SCHEDULE – ${weekLabel}`;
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
  doc.setFontSize(9.4);
  doc.setTextColor(255, 255, 255);
  const subTitle =
    direction === "import"
      ? "CHINA  •  FAR-EAST  •  EUROPE  •  U.S.A TO CHENNAI"
      : "CHENNAI TO GLOBAL DESTINATIONS  •  STUFFING: TRIWAY CFS";
  doc.text(subTitle, pageW / 2, subY + 5.7, { align: "center" });

  // Table Geometry
  const colWidths =
    direction === "import"
      ? [31, 24, 57, 27, 27, 28] // total = 194mm
      : [23, 29, 25, 25, 44, 24, 24]; // total = 194mm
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
  doc.setFontSize(8.2);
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

  // Render Grouped Sections & Data Rows (auto-sized to fit Portrait A4 cleanly above footer)
  const sections = groupWeeklyRows(rows, direction);
  const footerTop = pageH - 42;
  const availH = footerTop - curY;
  const totalSectionBanners = sections.length;
  const secBannerH = 6.8;
  const idealRowH = (availH - totalSectionBanners * (secBannerH + 1.6)) / rows.length;
  const rowH = Math.max(5.5, Math.min(8.2, idealRowH));

  for (const section of sections) {
    // Slanted Orange Section Banner (#EC721C)
    const bannerW = 68;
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
    doc.setFontSize(8.4);
    doc.setTextColor(255, 255, 255);
    doc.text(section.title, marginX + 3, curY + 4.7);
    curY += secBannerH + 0.6;

    // Rows
    for (let rIdx = 0; rIdx < section.rows.length; rIdx++) {
      const r = section.rows[rIdx];
      const isAlt = rIdx % 2 === 1;
      doc.setFillColor(isAlt ? 243 : 255, isAlt ? 246 : 255, isAlt ? 250 : 255);
      doc.rect(marginX, curY, tableW, rowH, "F");

      // Subtle border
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
      doc.setFontSize(direction === "import" ? 7.3 : 7.0);
      doc.setTextColor(15, 23, 42);

      let rx = marginX;
      for (let c = 0; c < cells.length; c++) {
        const w = colWidths[c];
        const isCentered = direction === "import" ? c >= 3 || c === 1 : c !== 4;
        if (c > 0) {
          doc.setDrawColor(214, 222, 232);
          doc.line(rx, curY, rx, curY + rowH);
        }
        const textVal = cells[c];
        if (isCentered) {
          doc.text(textVal, rx + w / 2, curY + rowH * 0.66, { align: "center" });
        } else {
          doc.text(textVal, rx + 2.2, curY + rowH * 0.66);
        }
        rx += w;
      }
      curY += rowH;
    }
    curY += 1.4;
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

  // Mob pill + Email pill + Web pill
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
  doc.text(`Email: ${siteConfig.contact.email}`, infoStartX + 55, rowY);

  doc.line(infoStartX + 102, rowY - 4, infoStartX + 102, rowY + 3);

  doc.setFillColor(132, 191, 31);
  doc.circle(infoStartX + 107, rowY - 1, 2.5, "F");
  doc.text("Web: www.nue-global.in", infoStartX + 111, rowY);

  // Horizontal tagline strip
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

  const safeWeek = weekLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  doc.save(`nue-global-${safeWeek}-${direction}-schedule.pdf`);
}
