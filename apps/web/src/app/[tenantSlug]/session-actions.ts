"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DEMO_MODE, MOCK_SESSION_COOKIE } from "@/lib/mock-mode";

export async function signOut() {
  if (DEMO_MODE) (await cookies()).delete(MOCK_SESSION_COOKIE);
  else await auth.signOut();
  redirect("/");
}
