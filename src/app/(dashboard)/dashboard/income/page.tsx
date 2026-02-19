import { IncomeList } from "./IncomeList";

export default function IncomePage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Income</h1>
      <IncomeList />
    </div>
  );
}
