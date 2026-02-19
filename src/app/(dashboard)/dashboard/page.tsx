import Link from "next/link";
import { preloadAuthQuery } from "@/lib/auth-server";
import { api } from "convex/_generated/api";
import { DashboardClient } from "./DashboardClient";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function DashboardPage() {
  const preloadedSummary = await preloadAuthQuery(api.reports.dashboardSummary);
  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link href="/dashboard/income-statement">
              <Plus className="h-4 w-4 mr-2" />
              Report income & expenses
            </Link>
          </Button>
        </div>
      </div>
      <DashboardClient preloadedSummary={preloadedSummary} />
    </div>
  );
}
