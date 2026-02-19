import { IncomeStatementClient } from "./IncomeStatementClient";

export default function IncomeStatementPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Income Statement</h1>
        <p className="text-sm text-muted-foreground">
          Track income and expenses for your tax preparation
        </p>
      </div>
      <IncomeStatementClient />
    </div>
  );
}
