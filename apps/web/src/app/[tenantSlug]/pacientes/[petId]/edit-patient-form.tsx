"use client";

import { useActionState } from "react";
import { updatePatient } from "./actions";
import { initialEditPatientState, type EditPatientState } from "./state";

export type PatientDetail = {
  guardian: { id: string; full_name: string; document_number: string | null; phone: string | null; email: string | null; preferred_channel: "whatsapp" | "phone" | "email" };
  pet: { id: string; name: string; species: "dog" | "cat" | "bird" | "exotic" | "other"; sex: "female" | "male" | "unknown" | null; microchip: string | null; status: string; created_at: string };
};

export function EditPatientForm({ patient }: { patient: PatientDetail }) {
  const [state, action, pending] = useActionState<EditPatientState, FormData>(updatePatient, initialEditPatientState);
  return <form className="patient-form" action={action}>
    <input type="hidden" name="petId" value={patient.pet.id} />
    <fieldset><legend>Tutor</legend>
      <label>Nombre completo<input name="fullName" required minLength={2} defaultValue={patient.guardian.full_name} /></label>
      <div className="field-row"><label>Documento<input name="documentNumber" defaultValue={patient.guardian.document_number ?? ""} /></label><label>Teléfono<input name="phone" type="tel" defaultValue={patient.guardian.phone ?? ""} /></label></div>
      <div className="field-row"><label>Correo<input name="email" type="email" defaultValue={patient.guardian.email ?? ""} /></label><label>Canal preferido<select name="preferredChannel" defaultValue={patient.guardian.preferred_channel}><option value="whatsapp">WhatsApp</option><option value="phone">Teléfono</option><option value="email">Correo</option></select></label></div>
    </fieldset>
    <fieldset><legend>Mascota</legend>
      <div className="field-row"><label>Nombre<input name="petName" required defaultValue={patient.pet.name} /></label><label>Especie<select name="species" required defaultValue={patient.pet.species}><option value="dog">Perro</option><option value="cat">Gato</option><option value="bird">Ave</option><option value="exotic">Exótico</option><option value="other">Otro</option></select></label></div>
      <div className="field-row"><label>Sexo<select name="sex" defaultValue={patient.pet.sex ?? ""}><option value="">No especificado</option><option value="female">Hembra</option><option value="male">Macho</option><option value="unknown">Desconocido</option></select></label><label>Microchip<input name="microchip" defaultValue={patient.pet.microchip ?? ""} /></label></div>
    </fieldset>
    <p className="form-help">Documento, teléfono o correo son obligatorios para el tutor.</p>
    {state.status !== "idle" && <p className={`form-message ${state.status}`} role="status">{state.message}</p>}
    <button type="submit" disabled={pending}>{pending ? "Guardando…" : "Guardar cambios"}</button>
  </form>;
}
