"use client";

import { useState } from "react";
import { canManageModule } from "@/lib/role-permissions";
import { useDemoStore } from "./demo-store";

export function PatientDemoView() {
  const { visiblePatients, role, email, displayName, accountPhone, addPatient } = useDemoStore();
  const canRegister = canManageModule(role, "patients", true);
  const [form, setForm] = useState({ pet: "", guardian: "", species: "", phone: "", email: "" });
  const [notice, setNotice] = useState("");
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    addPatient({
      ...form,
      guardian: role === "guardian" ? displayName : form.guardian,
      email: role === "guardian" ? email : form.email,
    });
    setForm({ pet: "", guardian: "", species: "", phone: "", email: "" });
    setNotice("Mascota registrada correctamente.");
  };
  const fields = role === "guardian"
    ? accountPhone ? (["pet", "species"] as const) : (["pet", "species", "phone"] as const)
    : (["pet", "guardian", "species", "phone", "email"] as const);
  const labels = { pet: "Nombre de la mascota", guardian: "Nombre del tutor", species: "Especie", phone: "Teléfono", email: "Correo del tutor" };
  const placeholders = { pet: "Luna", guardian: "Andrea Silva", species: "Perro o gato", phone: "+51 999 999 999", email: "tutor@correo.com" };
  return <section className="demo-module-grid">{canRegister && <form className="dashboard-panel module-form" onSubmit={submit}><p className="eyebrow">NUEVA FICHA</p><h2>{role === "guardian" ? "Registrar una mascota" : "Registrar paciente"}</h2>{role === "guardian" && <p className="form-help">Se registrará bajo tu cuenta: {displayName} · {email}</p>}{role === "guardian" && accountPhone && <label>Teléfono registrado<input type="tel" value={accountPhone} readOnly /></label>}{fields.map((key) => <label key={key}>{labels[key]}<input required={key !== "phone" || (role === "guardian" && !accountPhone)} type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} placeholder={placeholders[key]} value={form[key]} onChange={(event) => update(key, event.target.value)} /></label>)}<button className="button primary" type="submit">Guardar mascota</button>{notice && <p className="form-message success">{notice}</p>}</form>}<section className="dashboard-panel"><p className="eyebrow">{role === "guardian" ? "TUS MASCOTAS" : "PACIENTES DE LA CLÍNICA"}</p><h2>{visiblePatients.length} registrados</h2><div className="demo-record-list">{visiblePatients.map((patient) => <article key={patient.id}><strong>{patient.pet} · {patient.species}</strong><small>{role === "guardian" ? "Tu mascota" : `Tutor: ${patient.guardian} · ${patient.phone} · ${patient.email}`}</small></article>)}</div>{visiblePatients.length === 0 && <p className="form-help">{role === "guardian" ? "Aún no tienes mascotas registradas." : "Aún no hay pacientes registrados."}</p>}</section></section>;
}
