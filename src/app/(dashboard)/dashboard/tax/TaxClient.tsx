"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Download, Calendar } from "lucide-react";
import { jsPDF } from "jspdf";
import { format } from "date-fns";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function TaxClient() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [quarter, setQuarter] = useState(Math.ceil((now.getMonth() + 1) / 3));
  const [irpfRate, setIrpfRate] = useState<0.2 | 0.07>(0.2);

  const summary = useQuery(api.tax.quarterlySummary, {
    year,
    quarter,
    irpfRate,
  });

  const handleExportPDF = () => {
    if (!summary) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(`Tax Summary Q${quarter} ${year}`, 20, 20);
    doc.setFontSize(10);
    doc.text(`Modelo 130 - Filing deadline: ${summary.deadline}`, 20, 28);
    doc.text(`Income: ${formatCurrency(summary.incomeTotal)}`, 20, 36);
    doc.text(`Expenses: ${formatCurrency(summary.expenseTotal)}`, 20, 42);
    doc.text(`Net Profit: ${formatCurrency(summary.netProfit)}`, 20, 48);
    doc.text(`IRPF Rate: ${summary.irpfRate * 100}%`, 20, 54);
    doc.text(`Modelo 130 Payment: ${formatCurrency(summary.modelo130Payment)}`, 20, 60);
    doc.text("", 20, 68);
    doc.text("IVA (Modelo 303)", 20, 76);
    doc.text(`IVA Charged: ${formatCurrency(summary.ivaCharged)}`, 20, 82);
    doc.text(`IVA Deductible: ${formatCurrency(summary.ivaDeductible)}`, 20, 88);
    doc.text(`IVA to Pay: ${formatCurrency(summary.ivaToPay)}`, 20, 94);
    doc.save(`tax-summary-Q${quarter}-${year}.pdf`);
  };

  if (summary === undefined) return <div className="animate-pulse">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-center">
        <Select value={String(quarter)} onValueChange={(v) => setQuarter(parseInt(v))}>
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
        <Select value={String(year)} onValueChange={(v) => setYear(parseInt(v))}>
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
            <CardTitle className="text-sm">Modelo 130 Payment ({summary.irpfRate * 100}%)</CardTitle>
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
                <p className="text-sm text-muted-foreground">IVA Charged (on invoices)</p>
                <p className="text-lg font-medium">{formatCurrency(summary.ivaCharged)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">IVA Deductible (on expenses)</p>
                <p className="text-lg font-medium">{formatCurrency(summary.ivaDeductible)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">IVA to Pay</p>
                <p className="text-lg font-bold">{formatCurrency(summary.ivaToPay)}</p>
              </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
