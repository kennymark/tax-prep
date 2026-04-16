import { IncomeStatementList } from "./IncomeStatementList";
import { getTranslations } from "next-intl/server";

export default async function IncomeStatementPage() {
  const t = await getTranslations("incomeStatement");
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>
      <IncomeStatementList />
    </div>
  );
}
