import { jsPDF } from "jspdf";
import { format } from "date-fns";
import { addPdfHeader, formatCurrency, type PDFSettings } from "./pdf";

type TaxSummary = {
  deadline: string;
  incomeTotal: number;
  expenseTotal: number;
  netProfit: number;
  irpfRate: number;
  modelo130Payment: number;
  ivaCharged: number;
  ivaDeductible: number;
  ivaToPay: number;
};

type IncomeStatementReport = {
  incomeTotal: number;
  expenseTotal: number;
  netProfit: number;
  incomeByCategory: Record<string, number>;
  expenseByCategory: Record<string, number>;
};

type InvoiceItem = { description: string; quantity: number; unitPrice: number };
type Invoice = {
  number: string;
  date: number;
  status: string;
  items: InvoiceItem[];
  subtotal: number;
  ivaAmount: number;
  total: number;
};

/**
 * Generates and downloads the Tax summary PDF. Throws on error.
 */
export function exportTaxPdf(
  summary: TaxSummary,
  settings: PDFSettings,
  options: { year: number; quarter: number }
): void {
  const doc = new jsPDF();
  let y = addPdfHeader(
    doc,
    `Tax Summary Q${options.quarter} ${options.year}`,
    settings ?? null,
    20
  );
  doc.setFontSize(10);
  doc.text(`Modelo 130 - Filing deadline: ${summary.deadline}`, 20, y);
  y += 10;
  doc.setFont("helvetica", "bold");
  doc.text("Modelo 130", 20, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.text(`Income: ${formatCurrency(summary.incomeTotal)}`, 20, y);
  y += 6;
  doc.text(`Expenses: ${formatCurrency(summary.expenseTotal)}`, 20, y);
  y += 6;
  doc.text(`Net Profit: ${formatCurrency(summary.netProfit)}`, 20, y);
  y += 6;
  doc.text(`IRPF Rate: ${summary.irpfRate * 100}%`, 20, y);
  y += 6;
  doc.text(
    `Modelo 130 Payment: ${formatCurrency(summary.modelo130Payment)}`,
    20,
    y
  );
  y += 12;
  doc.setFont("helvetica", "bold");
  doc.text("IVA (Modelo 303)", 20, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.text(`IVA Charged: ${formatCurrency(summary.ivaCharged)}`, 20, y);
  y += 6;
  doc.text(
    `IVA Deductible: ${formatCurrency(summary.ivaDeductible)}`,
    20,
    y
  );
  y += 6;
  doc.text(`IVA to Pay: ${formatCurrency(summary.ivaToPay)}`, 20, y);
  doc.save(`tax-summary-Q${options.quarter}-${options.year}.pdf`);
}

/**
 * Generates and downloads the Income Statement report PDF. Throws on error.
 */
export function exportReportsPdf(
  report: IncomeStatementReport,
  periodLabel: string,
  settings: PDFSettings
): void {
  const doc = new jsPDF();
  let y = addPdfHeader(doc, "Income Statement", settings ?? null, 20);
  doc.text(`Period: ${periodLabel}`, 20, y);
  y += 10;
  doc.setFont("helvetica", "bold");
  doc.text("Summary", 20, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.text(`Income: ${formatCurrency(report.incomeTotal)}`, 20, y);
  y += 6;
  doc.text(`Expenses: ${formatCurrency(report.expenseTotal)}`, 20, y);
  y += 6;
  doc.text(`Net Profit: ${formatCurrency(report.netProfit)}`, 20, y);
  y += 12;
  doc.setFont("helvetica", "bold");
  doc.text("Income by category", 20, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  for (const [cat, amt] of Object.entries(report.incomeByCategory)) {
    doc.text(`${cat}: ${formatCurrency(amt)}`, 25, y);
    y += 5;
  }
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.text("Expenses by category", 20, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  for (const [cat, amt] of Object.entries(report.expenseByCategory)) {
    doc.text(`${cat}: ${formatCurrency(amt)}`, 25, y);
    y += 5;
  }
  doc.save(
    `income-statement-${periodLabel.replace(/\s/g, "-")}.pdf`
  );
}

/**
 * Generates and downloads a single Invoice PDF. Throws on error.
 */
export function exportInvoicePdf(invoice: Invoice, settings: PDFSettings): void {
  const doc = new jsPDF();
  let y = addPdfHeader(
    doc,
    `Invoice ${invoice.number}`,
    settings ?? null,
    20
  );
  doc.setFontSize(10);
  doc.text(`Date: ${format(invoice.date, "dd MMM yyyy")}`, 20, y);
  doc.text(`Status: ${invoice.status}`, 20, y + 6);
  y += 18;
  doc.setFont("helvetica", "bold");
  doc.text("Description", 20, y);
  doc.text("Qty", 120, y);
  doc.text("Unit Price", 140, y);
  doc.text("Total", 180, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  for (const item of invoice.items) {
    const total = item.quantity * item.unitPrice;
    doc.text(item.description.substring(0, 40), 20, y);
    doc.text(String(item.quantity), 120, y);
    doc.text(formatCurrency(item.unitPrice), 140, y);
    doc.text(formatCurrency(total), 180, y);
    y += 6;
  }
  y += 6;
  doc.text("Subtotal:", 140, y);
  doc.text(formatCurrency(invoice.subtotal), 180, y);
  y += 6;
  doc.text("IVA (21%):", 140, y);
  doc.text(formatCurrency(invoice.ivaAmount), 180, y);
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.text("Total:", 140, y);
  doc.text(formatCurrency(invoice.total), 180, y);
  doc.save(`invoice-${invoice.number}.pdf`);
}
