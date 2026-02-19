import { InvoiceList } from "./InvoiceList";

export default function InvoicesPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Invoices</h1>
      <InvoiceList />
    </div>
  );
}
