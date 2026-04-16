import { PublicReportView } from "./PublicReportView";

type Props = { params: Promise<{ token: string }> };

export default async function PublicReportPage({ params }: Props) {
  const { token } = await params;
  return (
    <div className="min-h-screen bg-background p-6 md:p-10">
      <PublicReportView token={token} />
    </div>
  );
}
