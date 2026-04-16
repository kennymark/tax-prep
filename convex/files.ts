import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await authComponent.getAuthUser(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const getUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    await authComponent.getAuthUser(ctx);
    return await ctx.storage.getUrl(args.storageId);
  },
});

export const getUrlFromStorageId = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    await authComponent.getAuthUser(ctx);
    return await ctx.storage.getUrl(args.storageId);
  },
});
