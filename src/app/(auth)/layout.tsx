import { getToken } from "@/lib/auth-server";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hasToken = await getToken();
  if (hasToken) {
    redirect("/dashboard");
  }
  return <>{children}</>;
}
