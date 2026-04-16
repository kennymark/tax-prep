"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Plus, Pencil, Trash2, Filter } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function ExpenseList() {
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

  const expenses = useQuery(api.expenses.list, {
    limit: 100,
    ...dateRange,
  });
  const createExpense = useMutation(api.expenses.create);
  const updateExpense = useMutation(api.expenses.update);
  const removeExpense = useMutation(api.expenses.remove);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"expenses"> | null>(null);
  const [form, setForm] = useState<{
    amount: string;
    date: string;
    category: string;
    description: string;
  }>({
    amount: "",
    date: format(new Date(), "yyyy-MM-dd"),
    category: EXPENSE_CATEGORIES[0],
    description: "",
  });

  const resetForm = () => {
    setForm({
      amount: "",
      date: format(new Date(), "yyyy-MM-dd"),
      category: EXPENSE_CATEGORIES[0],
      description: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateExpense({
          id: editingId,
          amount: parseFloat(form.amount),
          date: new Date(form.date).getTime(),
          category: form.category,
          description: form.description,
        });
        toast.success("Expense updated");
      } else {
        await createExpense({
          amount: parseFloat(form.amount),
          date: new Date(form.date).getTime(),
          category: form.category,
          description: form.description,
        });
        toast.success("Expense added");
      }
      setOpen(false);
      resetForm();
    } catch {
      toast.error("Failed to save expense");
    }
  };

  const handleEdit = (item: {
    _id: Id<"expenses">;
    amount: number;
    date: number;
    category: string;
    description: string;
  }) => {
    setForm({
      amount: String(item.amount),
      date: format(item.date, "yyyy-MM-dd"),
      category: item.category,
      description: item.description,
    });
    setEditingId(item._id);
    setOpen(true);
  };

  const handleDelete = async (id: Id<"expenses">) => {
    if (!confirm("Delete this expense?")) return;
    try {
      await removeExpense({ id });
      toast.success("Expense deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (expenses === undefined)
    return <div className="animate-pulse">{tCommon("loading")}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select
            value={filterMonth === "all" ? "all" : String(filterMonth)}
            onValueChange={(v) => setFilterMonth(v === "all" ? "all" : parseInt(v))}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Month" />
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
        </div>
        <Select
          value={String(filterYear)}
          onValueChange={(v) => setFilterYear(parseInt(v))}
        >
          <SelectTrigger className="w-24">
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
      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) resetForm();
        }}
      >
        <DialogTrigger asChild>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Expense" : "Add Expense"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Amount (€)</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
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
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <Button type="submit">{editingId ? "Update" : "Add"}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  No expenses yet
                </TableCell>
              </TableRow>
            ) : (
              expenses.map((item) => (
                <TableRow key={item._id}>
                  <TableCell>{format(item.date, "dd MMM yyyy")}</TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className="text-right text-red-600 dark:text-red-400">
                    {formatCurrency(item.amount)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(item._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
