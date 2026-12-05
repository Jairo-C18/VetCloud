"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DEMO_MODE, findMockUserForCredentials, MOCK_SESSION_COOKIE } from "@/lib/mock-mode";
import { getVetCloudContext } from "@/lib/vetcloud-context";

export type SignInState = { status: "idle" | "error"; message?: string };

export async function signIn(_: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { status: "error", message: "Ingresa tu correo y contraseña." };
  if (DEMO_MODE) {
    const user = await findMockUserForCredentials(email, password);
    if (!user) return { status: "error", message: "Correo o contraseña incorrectos." };
    (await cookies()).set(MOCK_SESSION_COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/" });
    redirect(user.role === "super_admin" ? "/admin" : `/${user.tenantSlug}`);
  }
  try {
    const result = await auth.signIn.email({ email, password });
    if (result.error) return { status: "error", message: "Correo o contraseña incorrectos." };
  } catch { return { status: "error", message: "No se pudo iniciar sesión. Intenta nuevamente." }; }
  const context = await getVetCloudContext();
  redirect(context?.role === "super_admin" ? "/admin" : `/${context?.tenantSlug ?? "demo"}`);
}
