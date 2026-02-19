import { TaxClient } from "./TaxClient";

export default function TaxPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Tax Preparation</h1>
      <p className="text-muted-foreground">
        Modelo 130 (Quarterly IRPF) and IVA (Modelo 303) summary for Spanish autónomos
      </p>
      <TaxClient />
    </div>
  );
}
