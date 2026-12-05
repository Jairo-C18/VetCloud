import { redirect } from "next/navigation";
import { getVetCloudContext, canAccessClinicModule } from "@/lib/vetcloud-context";
import { DEMO_MODE } from "@/lib/mock-mode";
import { AttentionRoom } from "./room-view";

export default async function AttentionRoomPage({ params }: { params: Promise<{ tenantSlug: string }> }) {
  const [{ tenantSlug }, context] = await Promise.all([params, getVetCloudContext()]);
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/atencion`);
  if (!canAccessClinicModule(context.role, "care")) redirect(`/${tenantSlug}`);
  if (!DEMO_MODE) redirect(`/${tenantSlug}/agenda`);
  return <AttentionRoom />;
}
