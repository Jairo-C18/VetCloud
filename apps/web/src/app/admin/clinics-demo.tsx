"use client";

import { useEffect, useState } from "react";
import { createDemoClinic, seedDemoClinics, useDemoClinics, type DemoClinic } from "./mock-platform";
import { persistDemoClinic } from "./clinicas/actions";

export function ClinicsDemo({ initialClinics = [] }: { initialClinics?: DemoClinic[] }) {
  const clinics = useDemoClinics();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [plan, setPlan] = useState<DemoClinic["plan"]>("free");

  useEffect(() => { seedDemoClinics(initialClinics); }, [initialClinics]);

  return <section className="platform-view">
    <p className="eyebrow">ADMINISTRACIÓN GLOBAL</p>
    <h1>Clínicas y tenants</h1>
    <p className="platform-subtitle">Registra clínicas contactadas por VetCloud y consulta el estado general de sus cuentas.</p>
    <div className="admin-grid clinic-admin-grid">
      <form className="platform-card demo-form" onSubmit={async (event) => {
        event.preventDefault();
        if (!name || !email || !password) return;
        await persistDemoClinic(name, email, password, plan);
        createDemoClinic(name, email, password, plan);
        setName(""); setEmail(""); setPassword("");
      }}>
        <p className="eyebrow">NUEVO TENANT</p><h2>Crear clínica</h2>
        <label>Nombre<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Clínica San Martín" /></label>
        <label>Correo del administrador<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@clinica.com" /></label>
        <label>Contraseña temporal<input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo 8 caracteres" /></label>
        <label>Plan<select value={plan} onChange={(event) => setPlan(event.target.value as DemoClinic["plan"])}><option value="free">Free · sin costo</option><option value="basic">Basic · S/ 29</option><option value="pro">Pro · S/ 69</option></select></label>
        <button className="admin-action primary" type="submit">Crear clínica y credencial</button>
        <small>Registra los datos de la clínica y crea su acceso de administrador.</small>
      </form>
      <div className="platform-card demo-summary"><span className="summary-number">{clinics.length}</span><strong>Clínicas registradas</strong><p>Clínicas disponibles en la administración de VetCloud.</p></div>
    </div>
    <div className="clinic-cards">{clinics.map((clinic) => <article className="clinic-card" key={clinic.id}>
      <div className="clinic-card-head"><div className="clinic-avatar">{clinic.name[0]}</div><div><h3>{clinic.name}</h3><small>/{clinic.slug} · {clinic.createdAt}</small></div><b className={`tenant-status ${clinic.status}`}>{clinic.status}</b></div>
      <div className="clinic-card-data"><span><b>{clinic.adminEmail || "Sin correo visible"}</b><small>Administrador</small></span><span><b>{clinic.plan.toUpperCase()}</b><small>Plan actual</small></span><span><b>S/ {clinic.revenue.toFixed(2)}</b><small>Último cobro</small></span></div>
      {clinic.temporaryPassword && <div className="clinic-credential"><span>Contraseña temporal:</span><code>{clinic.temporaryPassword}</code></div>}
    </article>)}</div>
  </section>;
}
