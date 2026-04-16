"use client";

import { api } from "convex/_generated/api";
import { useQuery } from "convex/react";
import { Calendar, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/pdf";
import { exportTaxPdf } from "@/lib/export-pdf";
import { useTranslations } from "next-intl";

export function TaxList() {
  const tCommon = useTranslations("common");
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [quarter, setQuarter] = useState(Math.ceil((now.getMonth() + 1) / 3));
  const [irpfRate, setIrpfRate] = useState<0.2 | 0.07>(0.2);

  const summary = useQuery(api.tax.quarterlySummary, {
    year,
    quarter,
    irpfRate,
  });
  const settings = useQuery(api.settings.get);

  const handleExportPDF = () => {
    if (!summary) return;
    try {
      exportTaxPdf(summary, settings ?? null, { year, quarter });
      toast.success(tCommon("pdfDownloaded"));
    } catch {
      toast.error(tCommon("pdfFailed"));
    }
  };

  if (summary === undefined)
    return <div className="animate-pulse">{tCommon("loading")}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-center">
        <Select
          value={String(quarter)}
          onValueChange={(v) => setQuarter(parseInt(v))}
        >
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[1, 2, 3, 4].map((q) => (
              <SelectItem key={q} value={String(q)}>
                Q{q}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={String(year)}
          onValueChange={(v) => setYear(parseInt(v))}
        >
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[now.getFullYear(), now.getFullYear() - 1].map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={String(irpfRate)}
          onValueChange={(v) => setIrpfRate(parseFloat(v) as 0.2 | 0.07)}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0.2">20% (Standard)</SelectItem>
            <SelectItem value="0.07">7% (New autónomo)</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={handleExportPDF}>
          <Download className="h-4 w-4 mr-2" />
          Export PDF
        </Button>
      </div>

      <Card className="border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Modelo 130 - Filing Deadline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg font-medium">{summary.deadline}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Income</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(summary.incomeTotal)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(summary.expenseTotal)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Net Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">
              {formatCurrency(summary.netProfit)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">
              Modelo 130 Payment ({summary.irpfRate * 100}%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">
              {formatCurrency(summary.modelo130Payment)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>IVA (Modelo 303)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">
                IVA Charged (on invoices)
              </p>
              <p className="text-lg font-medium">
                {formatCurrency(summary.ivaCharged)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                IVA Deductible (on expenses)
              </p>
              <p className="text-lg font-medium">
                {formatCurrency(summary.ivaDeductible)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">IVA to Pay</p>
              <p className="text-lg font-bold">
                {formatCurrency(summary.ivaToPay)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
