import { ExpenseList } from "./ExpenseList";

export default function ExpensesPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Expenses</h1>
      <ExpenseList />
    </div>
  );
}
