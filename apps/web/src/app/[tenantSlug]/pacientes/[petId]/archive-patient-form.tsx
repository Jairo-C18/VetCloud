"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { archivePatient } from "./actions";
import { initialEditPatientState, type EditPatientState } from "./state";

export function ArchivePatientForm({ petId, tenantSlug }: { petId: string; tenantSlug?: string }) {
  const [state, action, pending] = useActionState<EditPatientState, FormData>(archivePatient, initialEditPatientState);
  const router = useRouter();
  useEffect(() => { if (state.status === "success") router.replace(tenantSlug ? `/${tenantSlug}/pacientes?baja=1` : `${window.location.pathname.replace(/\/[^/]+$/, "")}?baja=1`); }, [router, state.status, tenantSlug]);
  return <form className="archive-form" action={action} onSubmit={(event) => { if (!window.confirm("¿Dar de baja a este paciente? Se conservará su historial y podrás restaurarlo en una fase posterior.")) event.preventDefault(); }}>
    <input type="hidden" name="petId" value={petId} />
    <p>La baja es lógica: no elimina la ficha ni su historial clínico.</p>
    {state.status !== "idle" && <p className={`form-message ${state.status}`} role="status">{state.message}</p>}
    <button type="submit" disabled={pending}>{pending ? "Procesando…" : "Dar de baja"}</button>
  </form>;
}
