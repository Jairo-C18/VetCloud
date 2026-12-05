"use client";

import { useDemoClinics } from "./mock-platform";

export function MetricsDemo() {
  const clinics = useDemoClinics();
  const totalRevenue = clinics.reduce((sum, clinic) => sum + clinic.revenue, 0);
  const totalPatients = clinics.reduce((sum, clinic) => sum + clinic.patients, 0);
  const plans = ["free", "basic", "pro"] as const;

  return <section className="platform-view">
    <p className="eyebrow">VISIÓN EJECUTIVA</p>
    <h1>Métricas globales</h1>
    <p className="platform-subtitle">Indicadores agregados para tomar decisiones sobre crecimiento, conversión y sostenibilidad.</p>
    <div className="platform-stats admin-kpis">
      <article><span>Clínicas</span><strong>{clinics.length}</strong><small>Total registrado</small></article>
      <article><span>Conversión a pago</span><strong>{clinics.length ? Math.round(clinics.filter((clinic) => clinic.plan !== "free").length / clinics.length * 100) : 0}%</strong><small>Basic y Pro</small></article>
      <article><span>Ingresos mensuales</span><strong>S/ {totalRevenue.toFixed(2)}</strong><small>Ingresos estimados</small></article>
      <article><span>Pacientes</span><strong>{totalPatients}</strong><small>En todas las clínicas</small></article>
    </div>
    <div className="admin-grid">
      <section className="platform-card chart-card">
        <div className="card-heading"><div><p className="eyebrow">CONVERSIÓN</p><h2>Distribución por plan</h2></div></div>
        <div className="plan-chart">{plans.map((plan) => {
          const count = clinics.filter((clinic) => clinic.plan === plan).length;
          return <div className="plan-chart-row" key={plan}>
            <div><b>{plan.toUpperCase()}</b><span>{count} clínicas · {clinics.length ? Math.round(count / clinics.length * 100) : 0}%</span></div>
            <div className="chart-track"><i style={{ width: `${clinics.length ? count / clinics.length * 100 : 0}%` }} /></div>
          </div>;
        })}</div>
      </section>
      <section className="platform-card chart-card">
        <p className="eyebrow">INGRESOS</p>
        <h2>Estimación por plan</h2>
        <div className="revenue-bars">{plans.map((plan) => {
          const amount = clinics.filter((clinic) => clinic.plan === plan).reduce((sum, clinic) => sum + clinic.revenue, 0);
          return <div key={plan}>
            <span>{plan.toUpperCase()}</span>
            <i style={{ height: `${Math.max(amount / Math.max(totalRevenue, 1) * 100, amount ? 14 : 3)}%` }} />
            <b>S/ {amount}</b>
          </div>;
        })}</div>
      </section>
    </div>
  </section>;
}
