import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  income: defineTable({
    amount: v.number(),
    date: v.number(),
    category: v.string(),
    description: v.string(),
    contactId: v.optional(v.id("contacts")),
    receiptUrl: v.optional(v.string()),
    userId: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"]),

  expenses: defineTable({
    amount: v.number(),
    date: v.number(),
    category: v.string(),
    description: v.string(),
    userId: v.string(),
    receiptUrl: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"])
    .index("by_user_category", ["userId", "category"]),

  contacts: defineTable({
    name: v.string(),
    email: v.string(),
    taxId: v.optional(v.string()),
    address: v.optional(v.string()),
    userId: v.string(),
  }).index("by_user", ["userId"]),

  invoices: defineTable({
    number: v.string(),
    contactId: v.id("contacts"),
    subtotal: v.number(),
    ivaAmount: v.number(),
    total: v.number(),
    status: v.union(
      v.literal("draft"),
      v.literal("sent"),
      v.literal("paid")
    ),
    date: v.number(),
    userId: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"])
    .index("by_contact", ["contactId"]),

  invoiceItems: defineTable({
    invoiceId: v.id("invoices"),
    description: v.string(),
    quantity: v.number(),
    unitPrice: v.number(),
  }).index("by_invoice", ["invoiceId"]),

  counters: defineTable({
    name: v.string(),
    value: v.number(),
    userId: v.string(),
  }).index("by_user_name", ["userId", "name"]),

  settings: defineTable({
    userId: v.string(),
    businessName: v.optional(v.string()),
    nie: v.optional(v.string()),
    address: v.optional(v.string()),
    city: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    country: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  savedReports: defineTable({
    userId: v.string(),
    month: v.number(),
    year: v.number(),
    incomeTotal: v.number(),
    expenseTotal: v.number(),
    netProfit: v.number(),
    incomeByCategory: v.record(v.string(), v.number()),
    expenseByCategory: v.record(v.string(), v.number()),
    createdAt: v.number(),
    shareToken: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"])
    .index("by_share_token", ["shareToken"]),
});
