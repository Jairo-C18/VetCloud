"use client";

import { updateDemoClinic, useDemoClinics } from "./mock-platform";

export function PlansDemo() {
  const clinics = useDemoClinics();
  const total = clinics.reduce((sum, clinic) => sum + clinic.revenue, 0);

  return <section className="platform-view">
    <p className="eyebrow">SUSCRIPCIONES Y COBROS</p>
    <h1>Planes y pagos</h1>
    <p className="platform-subtitle">Administra planes, renovaciones y estados de pago de las clínicas.</p>
    <div className="platform-stats admin-kpis">
      <article><span>Ingresos mensuales</span><strong>S/ {total.toFixed(2)}</strong><small>Ingresos estimados</small></article>
      <article><span>Suscripciones activas</span><strong>{clinics.filter((clinic) => clinic.status === "active").length}</strong><small>Basic y Pro</small></article>
      <article><span>Plan Free</span><strong>{clinics.filter((clinic) => clinic.status === "trial").length}</strong><small>Sin costo</small></article>
      <article><span>Requieren atención</span><strong>{clinics.filter((clinic) => clinic.status === "suspended").length}</strong><small>Suspensiones</small></article>
    </div>
    <div className="platform-card">
      <div className="card-heading"><div><p className="eyebrow">CONTROL DE CUENTAS</p><h2>Suscripciones de clínicas</h2></div></div>
      <div className="billing-list">{clinics.map((clinic) => <article className="billing-row" key={clinic.id}>
        <div><strong>{clinic.name}</strong><small>{clinic.plan.toUpperCase()} · Próxima revisión: {clinic.renewal}</small></div>
        <select value={clinic.plan} onChange={(event) => {
          const plan = event.target.value as typeof clinic.plan;
          updateDemoClinic(clinic.id, {
            plan,
            status: plan === "free" ? "trial" : "active",
            revenue: plan === "basic" ? 29 : plan === "pro" ? 69 : 0,
            renewal: plan === "free" ? "Sin cobro" : "30 días",
          });
        }}>
          <option value="free">Free · Sin costo</option>
          <option value="basic">Basic · S/ 29</option>
          <option value="pro">Pro · S/ 69</option>
        </select>
        <button className="admin-action" onClick={() => updateDemoClinic(clinic.id, { status: clinic.status === "suspended" ? "active" : "suspended" })}>
          {clinic.status === "suspended" ? "Reactivar" : "Suspender"}
        </button>
      </article>)}</div>
    </div>
  </section>;
}
