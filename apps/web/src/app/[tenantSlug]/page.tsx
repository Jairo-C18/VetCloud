import { redirect } from "next/navigation";
import { getVetCloudContext } from "@/lib/vetcloud-context";
import { DashboardDemo } from "./dashboard-demo";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}) {
  const [{ tenantSlug }, context] = await Promise.all([
    params,
    getVetCloudContext(),
  ]);

  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}`);

  return <DashboardDemo tenantSlug={tenantSlug} />;
}
