import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { DEMO_MODE, getMockSessionUser } from "@/lib/mock-mode";

export async function requireSuperAdmin() {
  if (DEMO_MODE) {
    const user = await getMockSessionUser();
    if (!user || user.role !== "super_admin") redirect("/ingresar");
    return user;
  }
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect("/ingresar");
  const result = await getDb().query<{ role: string }>(`select role from identity.profiles where user_id = $1`, [session.user.id]);
  if (result.rows[0]?.role !== "super_admin") redirect("/demo");
  return session.user;
}
