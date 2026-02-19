import { ReportsClient } from "./ReportsClient";

export default function ReportsPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Financial Reports</h1>
      <ReportsClient />
    </div>
  );
}
