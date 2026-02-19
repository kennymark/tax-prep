"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { ArrowLeft, Download } from "lucide-react";
import { useRef } from "react";
import { jsPDF } from "jspdf";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function InvoiceDetail({ id }: { id: string }) {
  const invoice = useQuery(api.invoices.get, {
    id: id as Id<"invoices">,
  });
  const printRef = useRef<HTMLDivElement>(null);

  const handleExportPDF = () => {
    if (!invoice) return;
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("Invoice " + invoice.number, 20, 20);
    doc.setFontSize(10);
    doc.text(`Date: ${format(invoice.date, "dd MMM yyyy")}`, 20, 30);
    doc.text(`Status: ${invoice.status}`, 20, 36);
    let y = 50;
    doc.text("Description", 20, y);
    doc.text("Qty", 120, y);
    doc.text("Unit Price", 140, y);
    doc.text("Total", 180, y);
    y += 6;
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
  };

  if (invoice === undefined) return <div className="animate-pulse">Loading...</div>;
  if (invoice === null) return <div>Invoice not found</div>;

  return (
    <div className="space-y-6" ref={printRef}>
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild>
          <Link href="/dashboard/invoices">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Link>
        </Button>
        <Button onClick={handleExportPDF}>
          <Download className="h-4 w-4 mr-2" />
          Export PDF
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Invoice {invoice.number}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {format(invoice.date, "dd MMM yyyy")} · Status: {invoice.status}
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.items.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(item.unitPrice)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 flex justify-end gap-8">
            <div className="text-sm">
              <span className="text-muted-foreground">Subtotal: </span>
              {formatCurrency(invoice.subtotal)}
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">IVA (21%): </span>
              {formatCurrency(invoice.ivaAmount)}
            </div>
            <div className="font-bold">
              <span className="text-muted-foreground">Total: </span>
              {formatCurrency(invoice.total)}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
