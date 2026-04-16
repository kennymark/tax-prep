import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { authComponent } from "./auth";

export const list = query({
  args: {
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    category: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const q = ctx.db
      .query("income")
      .withIndex("by_user", (q) => q.eq("userId", user._id));
    const items = await q.order("desc").take(args.limit ?? 50);
    return items.filter((item) => {
      if (args.startDate && item.date < args.startDate) return false;
      if (args.endDate && item.date > args.endDate) return false;
      if (args.category && item.category !== args.category) return false;
      return true;
    });
  },
});

export const create = mutation({
  args: {
    amount: v.number(),
    date: v.number(),
    category: v.string(),
    description: v.string(),
    contactId: v.optional(v.id("contacts")),
    receiptUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    return ctx.db.insert("income", {
      ...args,
      userId: user._id,
    });
  },
});

const incomeEntryValidator = {
  amount: v.number(),
  date: v.number(),
  category: v.string(),
  description: v.string(),
  contactId: v.optional(v.id("contacts")),
  receiptUrl: v.optional(v.string()),
};

export const createMany = mutation({
  args: {
    entries: v.array(v.object(incomeEntryValidator)),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const ids: Id<"income">[] = [];
    for (const entry of args.entries) {
      ids.push(
        await ctx.db.insert("income", {
          ...entry,
          userId: user._id,
        })
      );
    }
    return ids;
  },
});

export const update = mutation({
  args: {
    id: v.id("income"),
    amount: v.optional(v.number()),
    date: v.optional(v.number()),
    category: v.optional(v.string()),
    description: v.optional(v.string()),
    contactId: v.optional(v.id("contacts")),
    receiptUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) throw new Error("Not found");
    const { id: _unused, ...updates } = args;
    await ctx.db.patch(args.id, updates);
    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("income") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) throw new Error("Not found");
    await ctx.db.delete(args.id);
    return args.id;
  },
});
