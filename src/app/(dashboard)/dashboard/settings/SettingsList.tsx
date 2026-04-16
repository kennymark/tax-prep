"use client";

import { useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const settingsSchema = z.object({
  businessName: z.string().optional(),
  nie: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export function SettingsList() {
  const settings = useQuery(api.settings.get);
  const upsertSettings = useMutation(api.settings.upsert);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      businessName: "",
      nie: "",
      address: "",
      city: "",
      postalCode: "",
      country: "Spain",
    },
  });

  useEffect(() => {
    if (settings === undefined) return;
    if (settings === null) return;
    form.reset({
      businessName: settings.businessName ?? "",
      nie: settings.nie ?? "",
      address: settings.address ?? "",
      city: settings.city ?? "",
      postalCode: settings.postalCode ?? "",
      country: settings.country ?? "Spain",
    });
  }, [settings, form]);

  const onSubmit = async (values: SettingsFormValues) => {
    try {
      await upsertSettings({
        businessName: values.businessName || undefined,
        nie: values.nie || undefined,
        address: values.address || undefined,
        city: values.city || undefined,
        postalCode: values.postalCode || undefined,
        country: values.country || undefined,
      });
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  if (settings === undefined) return <div className="animate-pulse">Loading...</div>;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Business information</CardTitle>
        <p className="text-sm text-muted-foreground">
          This appears on your PDF exports and invoices.
        </p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your business or trading name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nie"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>NIE / NIF</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. X1234567L" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Street and number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="City" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Postal code</FormLabel>
                    <FormControl>
                      <Input placeholder="Postal code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input placeholder="Country" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Save settings"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
