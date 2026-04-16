"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const locales = [
  { value: "en" as const, label: "EN" },
  { value: "es" as const, label: "ES" },
];

export function LocaleSwitcher() {
  const router = useRouter();
  const locale = useLocale();

  const setLocale = (newLocale: "en" | "es") => {
    document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
    router.refresh();
  };

  return (
    <div className="flex rounded-md border border-input bg-background p-0.5">
      {locales.map(({ value, label }) => (
        <Button
          key={value}
          variant="ghost"
          size="sm"
          className={cn(
            "h-8 px-2 text-xs font-medium",
            locale === value
              ? "bg-accent text-accent-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setLocale(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
