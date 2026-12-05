import Link from "next/link";

const plans = [
  { code: "basic", name: "Basic", price: 29, description: "Para consultorios pequeños" },
  { code: "pro", name: "Pro", price: 69, description: "Para clínicas en crecimiento" },
];

export default function PlansPage() {
  return <main className="plans-page">
    <div className="plans-intro">
      <p className="eyebrow">VETCLOUD · PLANES</p>
      <h1>Elige el plan de tu clínica</h1>
      <p>Selecciona la opción que mejor se adapte al ritmo de tu clínica.</p>
    </div>
    <div className="plans-grid">
      {plans.map((plan) => <article className="plan-card" key={plan.code}>
        <p className="eyebrow">PLAN {plan.name.toUpperCase()}</p>
        <h2>S/ {plan.price}<small>/mes</small></h2>
        <p>{plan.description}</p>
        <Link className="vc-btn vc-btn-primary" href={`/registrarse?plan=${plan.code}`}>Elegir plan</Link>
      </article>)}
    </div>
  </main>;
}
