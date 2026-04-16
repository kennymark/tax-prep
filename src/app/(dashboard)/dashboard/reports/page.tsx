import { ReportsList } from "./ReportsList";
import { getTranslations } from "next-intl/server";

export default async function ReportsPage() {
  const t = await getTranslations("reports");
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <ReportsList />
    </div>
  );
}
