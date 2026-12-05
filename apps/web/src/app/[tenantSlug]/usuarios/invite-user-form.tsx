"use client";
import { useActionState } from "react";
import { inviteClinicUser, type InviteState } from "./actions";
const initialState: InviteState = { status: "idle" };
export function InviteUserForm() { const [state, action, pending] = useActionState(inviteClinicUser, initialState); return <form className="invite-form" action={action}><label>Nombre<input name="displayName" required placeholder="Nombre completo" /></label><label>Correo<input name="email" type="email" required placeholder="correo@ejemplo.com" /></label><label>Rol<select name="role" defaultValue="veterinarian"><option value="veterinarian">Doctor veterinario</option><option value="receptionist">Secretaria</option><option value="guardian">Tutor</option></select></label>{state.message && <p className={`form-message ${state.status === "error" ? "error" : "success"}`}>{state.message}</p>}<button type="submit" disabled={pending}>{pending ? "Creando invitación…" : "Crear invitación"}</button></form>; }
