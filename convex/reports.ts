import { query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";
import {
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
} from "date-fns";

export const incomeStatement = query({
  args: {
    period: v.union(
      v.literal("month"),
      v.literal("quarter"),
      v.literal("year")
    ),
    year: v.number(),
    month: v.optional(v.number()),
    quarter: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    let start: number, end: number;
    if (args.period === "month" && args.month !== undefined) {
      const d = new Date(args.year, args.month - 1);
      start = startOfMonth(d).getTime();
      end = endOfMonth(d).getTime();
    } else if (args.period === "quarter" && args.quarter !== undefined) {
      const d = new Date(args.year, (args.quarter - 1) * 3);
      start = startOfQuarter(d).getTime();
      end = endOfQuarter(d).getTime();
    } else {
      const d = new Date(args.year, 0);
      start = startOfYear(d).getTime();
      end = endOfYear(d).getTime();
    }

    const incomeItems = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", user._id))
      .collect();
    const expenseItems = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", user._id))
      .collect();

    const incomeTotal = incomeItems
      .filter((i) => i.date >= start && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);
    const expenseTotal = expenseItems
      .filter((i) => i.date >= start && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);

    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};

    for (const i of incomeItems.filter((i) => i.date >= start && i.date <= end)) {
      incomeByCategory[i.category] = (incomeByCategory[i.category] ?? 0) + i.amount;
    }
    for (const i of expenseItems.filter((i) => i.date >= start && i.date <= end)) {
      expenseByCategory[i.category] = (expenseByCategory[i.category] ?? 0) + i.amount;
    }

    return {
      incomeTotal,
      expenseTotal,
      netProfit: incomeTotal - expenseTotal,
      incomeByCategory,
      expenseByCategory,
      start,
      end,
    };
  },
});

export const dashboardSummary = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const now = new Date();
    const mtdStart = startOfMonth(now).getTime();
    const ytdStart = startOfYear(now).getTime();
    const end = Date.now();

    const incomeItems = await ctx.db
      .query("income")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    const expenseItems = await ctx.db
      .query("expenses")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    const incomeMTD = incomeItems
      .filter((i) => i.date >= mtdStart && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);
    const incomeYTD = incomeItems
      .filter((i) => i.date >= ytdStart && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);
    const expenseMTD = expenseItems
      .filter((i) => i.date >= mtdStart && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);
    const expenseYTD = expenseItems
      .filter((i) => i.date >= ytdStart && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);

    const recentIncome = incomeItems
      .sort((a, b) => b.date - a.date)
      .slice(0, 5);
    const recentExpenses = expenseItems
      .sort((a, b) => b.date - a.date)
      .slice(0, 5);

    return {
      incomeMTD,
      incomeYTD,
      expenseMTD,
      expenseYTD,
      netProfitMTD: incomeMTD - expenseMTD,
      netProfitYTD: incomeYTD - expenseYTD,
      recentIncome,
      recentExpenses,
    };
  },
});
