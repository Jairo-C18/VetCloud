import Link from "next/link";
import { SignInForm } from "./sign-in-form";

export default function SignInPage() {
  return (
    <main className="sign-in-page">
      <section className="sign-in-card">
        <Link className="back-link" href="/">← Volver</Link>
        <h1>Ingresa a tu clínica</h1>
        <p>Introduce tu correo institucional y contraseña para acceder a la gestión de tu centro veterinario.</p>
        <SignInForm />
        <p className="form-help">¿Primera vez? <Link href="/registrarse">Crear cuenta de clínica</Link></p>
      </section>
    </main>
  );
}
