import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const params = await searchParams;
  const selectedPlan = params.plan === "basic" || params.plan === "pro" ? params.plan : "free";
  const copy = selectedPlan === "free"
    ? "Comienza con 14 días sin costo."
    : `Has elegido el plan ${selectedPlan.toUpperCase()}. El pago se confirmará antes de activar la cuenta.`;
  return <main className="sign-in-page signup-page"><section className="sign-in-card signup-card"><Link className="back-link" href="/ingresar">← Volver</Link><h1>Crear cuenta de clínica</h1><p>{copy}</p><SignUpForm selectedPlan={selectedPlan} /></section></main>;
}
