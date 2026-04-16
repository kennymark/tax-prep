import { mutation, query } from "./_generated/server";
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

// ----- Saved reports (created reports table) -----

export const listSaved = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    return ctx.db
      .query("savedReports")
      .withIndex("by_user_created", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(100);
  },
});

export const createSaved = mutation({
  args: {
    month: v.number(),
    year: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const d = new Date(args.year, args.month - 1);
    const start = startOfMonth(d).getTime();
    const end = endOfMonth(d).getTime();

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

    return ctx.db.insert("savedReports", {
      userId: user._id,
      month: args.month,
      year: args.year,
      incomeTotal,
      expenseTotal,
      netProfit: incomeTotal - expenseTotal,
      incomeByCategory,
      expenseByCategory,
      createdAt: Date.now(),
    });
  },
});

export const getByShareToken = query({
  args: { shareToken: v.string() },
  handler: async (ctx, args) => {
    if (!args.shareToken) return null;
    return ctx.db
      .query("savedReports")
      .withIndex("by_share_token", (q) => q.eq("shareToken", args.shareToken))
      .unique();
  },
});

export const setShareToken = mutation({
  args: {
    reportId: v.id("savedReports"),
    shareToken: v.union(v.string(), v.null()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const report = await ctx.db.get(args.reportId);
    if (!report || report.userId !== user._id) throw new Error("Not found");
    const value = args.shareToken === null ? undefined : args.shareToken;
    await ctx.db.patch(args.reportId, { shareToken: value });
    return value ?? null;
  },
});
