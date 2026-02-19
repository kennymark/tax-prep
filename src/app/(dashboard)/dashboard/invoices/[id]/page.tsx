import { InvoiceDetail } from "../InvoiceDetail";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="p-6 md:p-8">
      <InvoiceDetail id={id} />
    </div>
  );
}
