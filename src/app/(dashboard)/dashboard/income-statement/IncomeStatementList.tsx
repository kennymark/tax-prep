"use client";

import { useState } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from "@/lib/constants";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown, Minus, FileText } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

const NONE_CONTACT = "__none__";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

type IncomeRow = {
  id: string;
  amount: string;
  date: string;
  category: string;
  description: string;
  contactId: Id<"contacts"> | typeof NONE_CONTACT;
  receiptUrl?: string;
};

type ExpenseRow = {
  id: string;
  amount: string;
  date: string;
  category: string;
  description: string;
  receiptUrl?: string;
};

function newIncomeRow(): IncomeRow {
  return {
    id: crypto.randomUUID(),
    amount: "",
    date: format(new Date(), "yyyy-MM-dd"),
    category: INCOME_CATEGORIES[0],
    description: "",
    contactId: NONE_CONTACT,
  };
}

function newExpenseRow(): ExpenseRow {
  return {
    id: crypto.randomUUID(),
    amount: "",
    date: format(new Date(), "yyyy-MM-dd"),
    category: EXPENSE_CATEGORIES[0],
    description: "",
  };
}

export function IncomeStatementList() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const tCommon = useTranslations("common");
  if (isLoading || !isAuthenticated) {
    return <div className="animate-pulse p-6">{tCommon("loading")}</div>;
  }
  return <IncomeStatementContent />;
}

function IncomeStatementContent() {
  const tCommon = useTranslations("common");
  const now = new Date();
  const [filterMonth, setFilterMonth] = useState<number | "all">("all");
  const [filterYear, setFilterYear] = useState(now.getFullYear());

  const dateRange =
    filterMonth === "all"
      ? undefined
      : {
          startDate: startOfMonth(new Date(filterYear, filterMonth - 1)).getTime(),
          endDate: endOfMonth(new Date(filterYear, filterMonth - 1)).getTime(),
        };

  const income = useQuery(api.income.list, { limit: 100, ...dateRange });
  const expenses = useQuery(api.expenses.list, { limit: 100, ...dateRange });
  const createIncomeMany = useMutation(api.income.createMany);
  const createExpensesMany = useMutation(api.expenses.createMany);
  const updateIncome = useMutation(api.income.update);
  const updateExpense = useMutation(api.expenses.update);
  const removeIncome = useMutation(api.income.remove);
  const removeExpense = useMutation(api.expenses.remove);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const getUrlFromStorageId = useMutation(api.files.getUrlFromStorageId);
  const contacts = useQuery(api.contacts.list, {});

  const [modalOpen, setModalOpen] = useState(false);
  const [incomeRows, setIncomeRows] = useState<IncomeRow[]>(() => [newIncomeRow()]);
  const [expenseRows, setExpenseRows] = useState<ExpenseRow[]>(() => [newExpenseRow()]);

  const [editingIncomeId, setEditingIncomeId] = useState<Id<"income"> | null>(null);
  const [editingExpenseId, setEditingExpenseId] = useState<Id<"expenses"> | null>(null);
  const [editIncomeForm, setEditIncomeForm] = useState<{
    amount: string;
    date: string;
    category: string;
    description: string;
    contactId: Id<"contacts"> | typeof NONE_CONTACT;
  } | null>(null);
  const [editExpenseForm, setEditExpenseForm] = useState<{
    amount: string;
    date: string;
    category: string;
    description: string;
    receiptUrl?: string;
  } | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetModal = () => {
    setIncomeRows([newIncomeRow()]);
    setExpenseRows([newExpenseRow()]);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const incomeEntries = incomeRows
      .filter((r) => r.amount !== "" && r.description.trim() !== "")
      .map((r) => ({
        amount: parseFloat(r.amount),
        date: new Date(r.date).getTime(),
        category: r.category,
        description: r.description.trim(),
        contactId: r.contactId === NONE_CONTACT ? undefined : (r.contactId as Id<"contacts">),
        receiptUrl: r.receiptUrl || undefined,
      }));

    const expenseEntries = expenseRows
      .filter((r) => r.amount !== "" && r.description.trim() !== "")
      .map((r) => ({
        amount: parseFloat(r.amount),
        date: new Date(r.date).getTime(),
        category: r.category,
        description: r.description.trim(),
        receiptUrl: r.receiptUrl || undefined,
      }));

    if (incomeEntries.length === 0 && expenseEntries.length === 0) {
      toast.error("Add at least one income or one expense.");
      setIsSubmitting(false);
      return;
    }

    try {
      if (incomeEntries.length > 0) await createIncomeMany({ entries: incomeEntries });
      if (expenseEntries.length > 0) await createExpensesMany({ entries: expenseEntries });
      const total = incomeEntries.length + expenseEntries.length;
      toast.success(`Saved ${total} entr${total === 1 ? "y" : "ies"}.`);
      setModalOpen(false);
      resetModal();
    } catch {
      toast.error("Failed to save.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addIncomeRow = () => setIncomeRows((prev) => [...prev, newIncomeRow()]);
  const removeIncomeRow = (id: string) =>
    setIncomeRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  const updateIncomeRow = (id: string, patch: Partial<IncomeRow>) =>
    setIncomeRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const addExpenseRow = () => setExpenseRows((prev) => [...prev, newExpenseRow()]);
  const removeExpenseRow = (id: string) =>
    setExpenseRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  const updateExpenseRow = (id: string, patch: Partial<ExpenseRow>) =>
    setExpenseRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const openEditIncome = (item: {
    _id: Id<"income">;
    amount: number;
    date: number;
    category: string;
    description: string;
    contactId?: Id<"contacts">;
  }) => {
    setEditingIncomeId(item._id);
    setEditingExpenseId(null);
    setEditIncomeForm({
      amount: String(item.amount),
      date: format(item.date, "yyyy-MM-dd"),
      category: item.category,
      description: item.description,
      contactId: item.contactId ?? NONE_CONTACT,
    });
    setEditExpenseForm(null);
    setEditDialogOpen(true);
  };

  const openEditExpense = (item: {
    _id: Id<"expenses">;
    amount: number;
    date: number;
    category: string;
    description: string;
    receiptUrl?: string;
  }) => {
    setEditingExpenseId(item._id);
    setEditingIncomeId(null);
    setEditExpenseForm({
      amount: String(item.amount),
      date: format(item.date, "yyyy-MM-dd"),
      category: item.category,
      description: item.description,
      receiptUrl: item.receiptUrl,
    });
    setEditIncomeForm(null);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingIncomeId && editIncomeForm) {
        await updateIncome({
          id: editingIncomeId,
          amount: parseFloat(editIncomeForm.amount),
          date: new Date(editIncomeForm.date).getTime(),
          category: editIncomeForm.category,
          description: editIncomeForm.description,
          contactId: editIncomeForm.contactId === NONE_CONTACT ? undefined : editIncomeForm.contactId,
        });
        toast.success("Income updated");
      } else if (editingExpenseId && editExpenseForm) {
        await updateExpense({
          id: editingExpenseId,
          amount: parseFloat(editExpenseForm.amount),
          date: new Date(editExpenseForm.date).getTime(),
          category: editExpenseForm.category,
          description: editExpenseForm.description,
          receiptUrl: editExpenseForm.receiptUrl,
        });
        toast.success("Expense updated");
      }
      setEditDialogOpen(false);
      setEditingIncomeId(null);
      setEditingExpenseId(null);
      setEditIncomeForm(null);
      setEditExpenseForm(null);
    } catch {
      toast.error("Failed to update");
    }
  };

  const handleDeleteIncome = async (id: Id<"income">) => {
    if (!confirm("Delete this income entry?")) return;
    try {
      await removeIncome({ id });
      toast.success("Income deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleRowReceiptUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    rowId: string,
    type: "income" | "expense"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploadUrl = await generateUploadUrl();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const { storageId } = await res.json();
      const url = await getUrlFromStorageId({ storageId });
      if (url) {
        if (type === "income") updateIncomeRow(rowId, { receiptUrl: url });
        else updateExpenseRow(rowId, { receiptUrl: url });
        toast.success("Receipt uploaded");
      }
    } catch {
      toast.error("Failed to upload receipt");
    }
    e.target.value = "";
  };

  const handleExpenseReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editExpenseForm) return;
    try {
      const uploadUrl = await generateUploadUrl();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const { storageId } = await res.json();
      const url = await getUrlFromStorageId({ storageId });
      if (url) setEditExpenseForm((f) => (f ? { ...f, receiptUrl: url } : null));
      toast.success("Receipt uploaded");
    } catch {
      toast.error("Failed to upload receipt");
    }
    e.target.value = "";
  };

  const handleDeleteExpense = async (id: Id<"expenses">) => {
    if (!confirm("Delete this expense?")) return;
    try {
      await removeExpense({ id });
      toast.success("Expense deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (income === undefined || expenses === undefined) {
    return <div className="animate-pulse">{tCommon("loading")}</div>;
  }

  const totalIncome = income.reduce((s, i) => s + i.amount, 0);
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const net = totalIncome - totalExpenses;

  const periodLabel =
    filterMonth === "all"
      ? `All months ${filterYear}`
      : `${format(new Date(filterYear, filterMonth - 1), "MMMM yyyy")}`;

  return (
    <div className="space-y-6">
      {/* Header bar with filters and action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={filterMonth === "all" ? "all" : String(filterMonth)}
            onValueChange={(v) => setFilterMonth(v === "all" ? "all" : parseInt(v))}
          >
            <SelectTrigger className="w-[140px] bg-background shadow-sm">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All months</SelectItem>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {format(new Date(2000, m - 1), "MMMM")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={String(filterYear)} onValueChange={(v) => setFilterYear(parseInt(v))}>
            <SelectTrigger className="w-[100px] bg-background shadow-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }, (_, i) => now.getFullYear() - i).map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Sheet open={modalOpen} onOpenChange={(o) => {
              setModalOpen(o);
              if (!o) resetModal();
            }}>
          <SheetTrigger asChild>
            <Button className="shadow-sm">
              <Plus className="h-4 w-4 mr-2" />
              Report income & expenses
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-full sm:max-w-xl flex flex-col p-0"
          >
            <SheetHeader className="px-6 pt-6 pb-0 pr-12">
              <SheetTitle className="text-lg font-semibold">
                Report income & expenses
              </SheetTitle>
            </SheetHeader>
            <form onSubmit={handleModalSubmit} className="flex flex-col flex-1 min-h-0 px-6 pt-5">
              <div className="flex-1 overflow-y-auto space-y-8 pr-2 min-h-0">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold text-green-600 dark:text-green-400">
                    Incomes
                  </Label>
                  <Button type="button" variant="outline" size="sm" onClick={addIncomeRow}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add income
                  </Button>
                </div>
                <div className="space-y-4">
                  {incomeRows.map((row) => (
                    <div
                      key={row.id}
                      className="relative rounded-xl border bg-muted/20 p-5 shadow-sm space-y-4"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeIncomeRow(row.id)}
                        className="absolute top-3 right-3 h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Amount (€)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={row.amount}
                            onChange={(e) => updateIncomeRow(row.id, { amount: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Date</Label>
                          <DatePicker
                            value={row.date}
                            onChange={(date) => updateIncomeRow(row.id, { date })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Category</Label>
                          <Select
                            value={row.category}
                            onValueChange={(v) => updateIncomeRow(row.id, { category: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {INCOME_CATEGORIES.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Contact (optional)</Label>
                          <Select
                            value={row.contactId}
                            onValueChange={(v) =>
                              updateIncomeRow(row.id, {
                                contactId: v as Id<"contacts"> | typeof NONE_CONTACT,
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={NONE_CONTACT}>None</SelectItem>
                              {contacts?.map((c) => (
                                <SelectItem key={c._id} value={c._id}>
                                  {c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label className="text-sm">Description</Label>
                          <Input
                            placeholder="Description"
                            value={row.description}
                            onChange={(e) => updateIncomeRow(row.id, { description: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label className="text-sm">Receipt (optional)</Label>
                          {row.receiptUrl ? (
                            <div className="flex items-center gap-2 flex-wrap">
                              <a
                                href={row.receiptUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-primary underline flex items-center gap-1"
                              >
                                <FileText className="h-4 w-4" /> View receipt
                              </a>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => updateIncomeRow(row.id, { receiptUrl: "" })}
                              >
                                Remove
                              </Button>
                            </div>
                          ) : null}
                          <Input
                            type="file"
                            accept="image/*,.pdf"
                            className="max-w-[200px]"
                            onChange={(e) => handleRowReceiptUpload(e, row.id, "income")}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold text-red-600 dark:text-red-400">
                    Expenses
                  </Label>
                  <Button type="button" variant="outline" size="sm" onClick={addExpenseRow}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add expense
                  </Button>
                </div>
                <div className="space-y-4">
                  {expenseRows.map((row) => (
                    <div
                      key={row.id}
                      className="relative rounded-xl border bg-muted/20 p-5 shadow-sm space-y-4"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeExpenseRow(row.id)}
                        className="absolute top-3 right-3 h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm">Amount (€)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={row.amount}
                            onChange={(e) => updateExpenseRow(row.id, { amount: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm">Date</Label>
                          <DatePicker
                            value={row.date}
                            onChange={(date) => updateExpenseRow(row.id, { date })}
                          />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label className="text-sm">Category</Label>
                          <Select
                            value={row.category}
                            onValueChange={(v) => updateExpenseRow(row.id, { category: v })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {EXPENSE_CATEGORIES.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label className="text-sm">Description</Label>
                          <Input
                            placeholder="Description"
                            value={row.description}
                            onChange={(e) =>
                              updateExpenseRow(row.id, { description: e.target.value })
                            }
                          />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                          <Label className="text-sm">Receipt (optional)</Label>
                          {row.receiptUrl ? (
                            <div className="flex items-center gap-2 flex-wrap">
                              <a
                                href={row.receiptUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-primary underline flex items-center gap-1"
                              >
                                <FileText className="h-4 w-4" /> View receipt
                              </a>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => updateExpenseRow(row.id, { receiptUrl: "" })}
                              >
                                Remove
                              </Button>
                            </div>
                          ) : null}
                          <Input
                            type="file"
                            accept="image/*,.pdf"
                            className="max-w-[200px]"
                            onChange={(e) => handleRowReceiptUpload(e, row.id, "expense")}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              </div>

              <div className="mt-6 pt-5 border-t shrink-0 pb-6">
                <Button type="submit" className="w-full shadow-sm" disabled={isSubmitting}>
                  {isSubmitting ? "Saving…" : "Save income statement"}
                </Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>
      </div>

      {/* Edit single entry dialog */}
      <Dialog
        open={editDialogOpen}
        onOpenChange={(o) => {
          setEditDialogOpen(o);
          if (!o) {
            setEditingIncomeId(null);
            setEditingExpenseId(null);
            setEditIncomeForm(null);
            setEditExpenseForm(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingIncomeId ? "Edit income" : editingExpenseId ? "Edit expense" : ""}
            </DialogTitle>
          </DialogHeader>
          {editIncomeForm && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Amount (€)</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={editIncomeForm.amount}
                  onChange={(e) =>
                    setEditIncomeForm((f) => (f ? { ...f, amount: e.target.value } : null))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <DatePicker
                  value={editIncomeForm.date}
                  onChange={(v) =>
                    setEditIncomeForm((f) => (f ? { ...f, date: v } : null))
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={editIncomeForm.category}
                    onValueChange={(v) =>
                      setEditIncomeForm((f) => (f ? { ...f, category: v } : null))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INCOME_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Contact (optional)</Label>
                  <Select
                    value={editIncomeForm.contactId}
                    onValueChange={(v) =>
                      setEditIncomeForm((f) =>
                        f ? { ...f, contactId: v as Id<"contacts"> | typeof NONE_CONTACT } : null
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE_CONTACT}>None</SelectItem>
                      {contacts?.map((c) => (
                        <SelectItem key={c._id} value={c._id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  required
                  value={editIncomeForm.description}
                  onChange={(e) =>
                    setEditIncomeForm((f) => (f ? { ...f, description: e.target.value } : null))
                  }
                />
              </div>
              <Button type="submit">Update</Button>
            </form>
          )}
          {editExpenseForm && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Amount (€)</Label>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={editExpenseForm.amount}
                  onChange={(e) =>
                    setEditExpenseForm((f) => (f ? { ...f, amount: e.target.value } : null))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <DatePicker
                  value={editExpenseForm.date}
                  onChange={(v) =>
                    setEditExpenseForm((f) => (f ? { ...f, date: v } : null))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={editExpenseForm.category}
                  onValueChange={(v) =>
                    setEditExpenseForm((f) => (f ? { ...f, category: v } : null))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  required
                  value={editExpenseForm.description}
                  onChange={(e) =>
                    setEditExpenseForm((f) => (f ? { ...f, description: e.target.value } : null))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Receipt</Label>
                {editExpenseForm.receiptUrl ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={editExpenseForm.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary underline flex items-center gap-1"
                    >
                      <FileText className="h-4 w-4" /> View receipt
                    </a>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setEditExpenseForm((f) => (f ? { ...f, receiptUrl: "" } : null))
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ) : null}
                <div className="flex items-center gap-2">
                  <Input
                    type="file"
                    accept="image/*,.pdf"
                    className="max-w-[200px]"
                    onChange={handleExpenseReceiptUpload}
                  />
                  <span className="text-xs text-muted-foreground">Image or PDF</span>
                </div>
              </div>
              <Button type="submit">Update</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Summary cards - hotel dashboard style */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-xl border shadow-sm bg-card overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total income
                </p>
                <p className="text-2xl font-bold mt-1 text-green-600 dark:text-green-400">
                  {formatCurrency(totalIncome)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Income for {periodLabel}
                </p>
              </div>
              <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-2">
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border shadow-sm bg-card overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total expenses
                </p>
                <p className="text-2xl font-bold mt-1 text-red-600 dark:text-red-400">
                  {formatCurrency(totalExpenses)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Expenses for {periodLabel}
                </p>
              </div>
              <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-2">
                <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border shadow-sm bg-card overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Net
                </p>
                <p
                  className={`text-2xl font-bold mt-1 ${
                    net >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {formatCurrency(net)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Income minus expenses
                </p>
              </div>
              <div
                className={`rounded-full p-2 ${
                  net >= 0
                    ? "bg-green-100 dark:bg-green-900/30"
                    : "bg-red-100 dark:bg-red-900/30"
                }`}
              >
                <Minus
                  className={`h-5 w-5 ${
                    net >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  }`}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Income table */}
      <Card className="rounded-xl border shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold text-green-600 dark:text-green-400">
            Income
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            {income.length} {income.length === 1 ? "entry" : "entries"}
          </span>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="font-medium">Date</TableHead>
                  <TableHead className="font-medium">Description</TableHead>
                  <TableHead className="font-medium">Category</TableHead>
                  <TableHead className="text-right font-medium">Amount</TableHead>
                  <TableHead className="w-24 font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {income.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                      No income entries yet
                    </TableCell>
                  </TableRow>
                ) : (
                  income.map((item) => (
                    <TableRow key={item._id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">
                        {format(item.date, "dd MMM yyyy")}
                      </TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className="text-muted-foreground">{item.category}</TableCell>
                      <TableCell className="text-right font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(item.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditIncome(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteIncome(item._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Expenses table */}
      <Card className="rounded-xl border shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-semibold text-red-600 dark:text-red-400">
            Expenses
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            {expenses.length} {expenses.length === 1 ? "entry" : "entries"}
          </span>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="font-medium">Date</TableHead>
                  <TableHead className="font-medium">Description</TableHead>
                  <TableHead className="font-medium">Category</TableHead>
                  <TableHead className="text-right font-medium">Amount</TableHead>
                  <TableHead className="w-24 font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-12">
                      No expenses yet
                    </TableCell>
                  </TableRow>
                ) : (
                  expenses.map((item) => (
                    <TableRow key={item._id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">
                        {format(item.date, "dd MMM yyyy")}
                      </TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell className="text-muted-foreground">{item.category}</TableCell>
                      <TableCell className="text-right font-semibold text-red-600 dark:text-red-400">
                        {formatCurrency(item.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditExpense(item)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteExpense(item._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
