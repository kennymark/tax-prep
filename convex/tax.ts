import { query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";
import { startOfQuarter, endOfQuarter } from "date-fns";

const MODELO_130_DEADLINES: Record<string, string> = {
  "1": "April 20",
  "2": "July 20",
  "3": "October 20",
  "4": "January 30 (following year)",
};

const IRPF_RATE = 0.2;
const IRPF_RATE_NEW = 0.07;
const IVA_RATE = 0.21;

export const quarterlySummary = query({
  args: {
    year: v.number(),
    quarter: v.number(),
    irpfRate: v.optional(v.union(v.literal(0.2), v.literal(0.07))),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const d = new Date(args.year, (args.quarter - 1) * 3);
    const start = startOfQuarter(d).getTime();
    const end = endOfQuarter(d).getTime();

    const incomeItems = await ctx.db
      .query("income")
      .withIndex("by_user_date", (q) => q.eq("userId", user._id))
      .collect();
    const expenseItems = await ctx.db
      .query("expenses")
      .withIndex("by_user_date", (q) => q.eq("userId", user._id))
      .collect();
    const invoices = await ctx.db
      .query("invoices")
      .withIndex("by_user_date", (q) => q.eq("userId", user._id))
      .collect();

    const incomeTotal = incomeItems
      .filter((i) => i.date >= start && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);
    const expenseTotal = expenseItems
      .filter((i) => i.date >= start && i.date <= end)
      .reduce((s, i) => s + i.amount, 0);
    const netProfit = incomeTotal - expenseTotal;

    const ivaCharged = invoices
      .filter((i) => i.date >= start && i.date <= end && i.status !== "draft")
      .reduce((s, i) => s + i.ivaAmount, 0);
    const ivaDeductible = expenseTotal * (IVA_RATE / (1 + IVA_RATE));
    const ivaToPay = Math.max(0, ivaCharged - ivaDeductible);

    const rate = args.irpfRate ?? IRPF_RATE;
    const modelo130Payment = Math.max(0, netProfit * rate);

    const deadline =
      args.quarter === 4
        ? MODELO_130_DEADLINES["4"]
        : MODELO_130_DEADLINES[String(args.quarter)];

    return {
      incomeTotal,
      expenseTotal,
      netProfit,
      modelo130Payment,
      irpfRate: rate,
      deadline,
      ivaCharged,
      ivaDeductible,
      ivaToPay,
      start,
      end,
    };
  },
});
