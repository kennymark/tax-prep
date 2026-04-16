"use client";

import { useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "convex/_generated/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");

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
      toast.success(t("saved"));
    } catch {
      toast.error(t("failed"));
    }
  };

  if (settings === undefined)
    return <div className="animate-pulse">{tCommon("loading")}</div>;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>{t("businessInfoTitle")}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {t("businessInfoSubtitle")}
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
                  <FormLabel>{t("businessName")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("businessNamePlaceholder")} {...field} />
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
                  <FormLabel>{t("nie")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("niePlaceholder")} {...field} />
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
                  <FormLabel>{t("address")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("addressPlaceholder")} {...field} />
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
                    <FormLabel>{t("city")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("city")} {...field} />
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
                    <FormLabel>{t("postalCode")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("postalCode")} {...field} />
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
                  <FormLabel>{t("country")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("country")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? tCommon("saving") : t("saveSettings")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
