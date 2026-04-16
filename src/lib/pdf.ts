import type { jsPDF } from "jspdf";

export type PDFSettings = {
  businessName?: string | null;
  nie?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
} | null;

export function addPdfHeader(
  doc: InstanceType<typeof jsPDF>,
  title: string,
  settings: PDFSettings,
  yStart: number = 20
): number {
  let y = yStart;
  const left = 20;
  const right = 190;

  if (settings?.businessName) {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(settings.businessName, left, y);
    y += 7;
  }
  if (settings?.nie || settings?.address || settings?.city) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    const lines: string[] = [];
    if (settings.nie) lines.push(`NIE/NIF: ${settings.nie}`);
    if (settings.address) lines.push(settings.address);
    if (settings.city || settings.postalCode) {
      lines.push([settings.postalCode, settings.city].filter(Boolean).join(" "));
    }
    if (settings.country) lines.push(settings.country);
    lines.forEach((line) => {
      doc.text(line, left, y);
      y += 5;
    });
    y += 4;
  }

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, left, y);
  y += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  return y;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}
