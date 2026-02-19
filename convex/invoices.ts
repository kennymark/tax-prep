import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

const IVA_RATE = 0.21;

export const list = query({
  args: {
    status: v.optional(v.union(v.literal("draft"), v.literal("sent"), v.literal("paid"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    let q = ctx.db
      .query("invoices")
      .withIndex("by_user", (q) => q.eq("userId", user._id));
    const invoices = await q.order("desc").take(args.limit ?? 50);
    if (args.status) {
      return invoices.filter((i) => i.status === args.status);
    }
    return invoices;
  },
});

export const get = query({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const inv = await ctx.db.get(args.id);
    if (!inv || inv.userId !== user._id) return null;
    const items = await ctx.db
      .query("invoiceItems")
      .withIndex("by_invoice", (q) => q.eq("invoiceId", args.id))
      .collect();
    return { ...inv, items };
  },
});

export const getNextNumber = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const year = new Date().getFullYear();
    const counter = await ctx.db
      .query("counters")
      .withIndex("by_user_name", (q) =>
        q.eq("userId", user._id).eq("name", `invoice_${year}`)
      )
      .first();
    const next = (counter?.value ?? 0) + 1;
    return `INV-${year}-${String(next).padStart(3, "0")}`;
  },
});

export const create = mutation({
  args: {
    contactId: v.id("contacts"),
    items: v.array(
      v.object({
        description: v.string(),
        quantity: v.number(),
        unitPrice: v.number(),
      })
    ),
    status: v.optional(
      v.union(v.literal("draft"), v.literal("sent"), v.literal("paid"))
    ),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const contact = await ctx.db.get(args.contactId);
    if (!contact || contact.userId !== user._id) throw new Error("Contact not found");

    const year = new Date().getFullYear();
    const counter = await ctx.db
      .query("counters")
      .withIndex("by_user_name", (q) =>
        q.eq("userId", user._id).eq("name", `invoice_${year}`)
      )
      .first();

    const nextVal = (counter?.value ?? 0) + 1;
    const number = `INV-${year}-${String(nextVal).padStart(3, "0")}`;

    const subtotal = args.items.reduce(
      (sum, i) => sum + i.quantity * i.unitPrice,
      0
    );
    const ivaAmount = subtotal * IVA_RATE;
    const total = subtotal + ivaAmount;

    const invoiceId = await ctx.db.insert("invoices", {
      number,
      contactId: args.contactId,
      subtotal,
      ivaAmount,
      total,
      status: args.status ?? "draft",
      date: Date.now(),
      userId: user._id,
    });

    for (const item of args.items) {
      await ctx.db.insert("invoiceItems", {
        invoiceId,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      });
    }

    if (counter) {
      await ctx.db.patch(counter._id, { value: nextVal });
    } else {
      await ctx.db.insert("counters", {
        name: `invoice_${year}`,
        value: nextVal,
        userId: user._id,
      });
    }

    return invoiceId;
  },
});

export const update = mutation({
  args: {
    id: v.id("invoices"),
    status: v.optional(
      v.union(v.literal("draft"), v.literal("sent"), v.literal("paid"))
    ),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) throw new Error("Not found");
    if (existing.status !== "draft") throw new Error("Can only edit draft invoices");
    if (args.status) await ctx.db.patch(args.id, { status: args.status });
    return args.id;
  },
});

export const remove = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) throw new Error("Not found");
    if (existing.status !== "draft") throw new Error("Can only delete draft invoices");
    const items = await ctx.db
      .query("invoiceItems")
      .withIndex("by_invoice", (q) => q.eq("invoiceId", args.id))
      .collect();
    for (const item of items) await ctx.db.delete(item._id);
    await ctx.db.delete(args.id);
    return args.id;
  },
});
