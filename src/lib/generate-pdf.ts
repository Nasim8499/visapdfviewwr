import { jsPDF } from "jspdf";
import type { PdfContent } from "@/lib/admin.functions";

const NAVY: [number, number, number] = [16, 42, 84];
const BLUE: [number, number, number] = [37, 99, 235];
const GOLD: [number, number, number] = [202, 152, 42];
const GRAY: [number, number, number] = [90, 100, 115];

export function buildVisaPdf(content: PdfContent, countryName: string): Blob {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = 0;

  const footer = () => {
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    doc.text("First Fly International — Your Visa, Our Priority · Verify fees and processing times with official sources.", M, H - 24);
  };

  const ensure = (need: number) => {
    if (y + need > H - 56) {
      footer();
      doc.addPage();
      y = 56;
    }
  };

  // Header band
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, W, 88, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 88, W, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("First Fly International", M, 38);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`${countryName} · ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`, M, 56);

  y = 118;
  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  for (const line of doc.splitTextToSize(content.title, W - M * 2) as string[]) {
    ensure(24);
    doc.text(line, M, y);
    y += 24;
  }
  if (content.subtitle) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(11);
    doc.setTextColor(...GRAY);
    for (const line of doc.splitTextToSize(content.subtitle, W - M * 2) as string[]) {
      ensure(15);
      doc.text(line, M, y);
      y += 15;
    }
  }
  y += 10;

  for (const sec of content.sections) {
    ensure(30);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...BLUE);
    doc.text(sec.heading, M, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(30, 38, 50);
    for (const p of sec.paragraphs) {
      for (const line of doc.splitTextToSize(p, W - M * 2) as string[]) {
        ensure(14);
        doc.text(line, M, y);
        y += 14;
      }
      y += 4;
    }
    for (const b of sec.bullets) {
      const lines = doc.splitTextToSize(b, W - M * 2 - 14) as string[];
      lines.forEach((line, i) => {
        ensure(14);
        if (i === 0) {
          doc.setFillColor(...GOLD);
          doc.circle(M + 3, y - 3, 1.8, "F");
        }
        doc.text(line, M + 14, y);
        y += 14;
      });
      y += 2;
    }
    y += 10;
  }

  if (content.checklist.length) {
    ensure(34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...BLUE);
    doc.text("Checklist", M, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(30, 38, 50);
    for (const item of content.checklist) {
      const lines = doc.splitTextToSize(item, W - M * 2 - 20) as string[];
      lines.forEach((line, i) => {
        ensure(15);
        if (i === 0) {
          doc.setDrawColor(...NAVY);
          doc.rect(M, y - 9, 9, 9);
        }
        doc.text(line, M + 18, y);
        y += 15;
      });
      y += 2;
    }
  }

  if (content.note) {
    y += 8;
    ensure(30);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...GRAY);
    for (const line of doc.splitTextToSize(`Note: ${content.note}`, W - M * 2) as string[]) {
      ensure(12);
      doc.text(line, M, y);
      y += 12;
    }
  }

  footer();
  return doc.output("blob");
}
