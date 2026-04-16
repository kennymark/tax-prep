"use client";

import { useQuery } from "convex/react";
import { api } from "convex/_generated/api";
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
import { useTranslations } from "next-intl";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function PublicReportView({ token }: { token: string }) {
  const report = useQuery(api.reports.getByShareToken, { shareToken: token });
  const tIncomeStatement = useTranslations("incomeStatement");
  const tReports = useTranslations("reports");

  if (report === undefined) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse py-12">
        <div className="h-8 bg-muted rounded w-48 mb-6" />
        <div className="h-32 bg-muted rounded mb-4" />
        <div className="h-32 bg-muted rounded" />
      </div>
    );
  }

  if (report === null) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <h1 className="text-xl font-semibold text-muted-foreground">
          {tReports("reportNotFound")}
        </h1>
      </div>
    );
  }

  const periodLabel = format(
    new Date(report.year, report.month - 1),
    "MMMM yyyy"
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {tIncomeStatement("title")}
        </h1>
        <p className="text-muted-foreground mt-1">{periodLabel}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{tReports("income")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(report.incomeTotal)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{tReports("expenses")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(report.expenseTotal)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{tIncomeStatement("net")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold">
              {formatCurrency(report.netProfit)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {tReports("incomeByCategory")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tReports("category")}</TableHead>
                  <TableHead className="text-right">{tReports("amount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(report.incomeByCategory).length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center text-muted-foreground"
                    >
                      {tReports("noIncome")}
                    </TableCell>
                  </TableRow>
                ) : (
                  Object.entries(report.incomeByCategory).map(([cat, amt]) => (
                    <TableRow key={cat}>
                      <TableCell>{cat}</TableCell>
                      <TableCell className="text-right text-green-600 dark:text-green-400">
                        {formatCurrency(amt)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {tReports("expensesByCategory")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tReports("category")}</TableHead>
                  <TableHead className="text-right">{tReports("amount")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(report.expenseByCategory).length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-center text-muted-foreground"
                    >
                      {tReports("noExpenses")}
                    </TableCell>
                  </TableRow>
                ) : (
                  Object.entries(report.expenseByCategory).map(([cat, amt]) => (
                    <TableRow key={cat}>
                      <TableCell>{cat}</TableCell>
                      <TableCell className="text-right text-red-600 dark:text-red-400">
                        {formatCurrency(amt)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
