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
import { formatCurrency } from "@/lib/pdf";
import { exportInvoicePdf } from "@/lib/export-pdf";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export function InvoiceDetail({ id }: { id: string }) {
  const tCommon = useTranslations("common");
  const invoice = useQuery(api.invoices.get, {
    id: id as Id<"invoices">,
  });
  const settings = useQuery(api.settings.get);
  const printRef = useRef<HTMLDivElement>(null);

  const handleExportPDF = () => {
    if (!invoice) return;
    try {
      exportInvoicePdf(
        {
          number: invoice.number,
          date: invoice.date,
          status: invoice.status,
          items: invoice.items,
          subtotal: invoice.subtotal,
          ivaAmount: invoice.ivaAmount,
          total: invoice.total,
        },
        settings ?? null
      );
      toast.success(tCommon("pdfDownloaded"));
    } catch {
      toast.error(tCommon("pdfFailed"));
    }
  };

  if (invoice === undefined)
    return <div className="animate-pulse">{tCommon("loading")}</div>;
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
