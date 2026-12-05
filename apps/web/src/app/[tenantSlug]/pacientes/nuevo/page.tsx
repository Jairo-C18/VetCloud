import { RegisterPatientForm } from "./register-patient-form";
import { redirect } from "next/navigation";
import { canManagePatients, getVetCloudContext } from "@/lib/vetcloud-context";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../../demo-view";
import { PatientDemoView } from "../../patient-demo";

export default async function NewPatientPage({ params }: { params: Promise<{ tenantSlug: string }> }) {
  const { tenantSlug } = await params;
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/pacientes/nuevo`);
  const canGuardianRegister = DEMO_MODE && context.role === "guardian";
  if (!canManagePatients(context.role) && !canGuardianRegister) redirect(`/${tenantSlug}/pacientes`);
  if (DEMO_MODE) return <div className="module-page"><div className="module-heading"><div><p className="eyebrow">{canGuardianRegister ? "TUS MASCOTAS" : "REGISTRO CLÍNICO"}</p><h1>{canGuardianRegister ? "Registrar una mascota" : "Registrar paciente"}</h1><p>{canGuardianRegister ? "Agrega una mascota a tu cuenta dentro de esta clínica." : "Completa la ficha del tutor y de su mascota."}</p></div></div><PatientDemoView /></div>;
  return <main className="patient-page"><a className="back-link" href={`/${tenantSlug}/pacientes`}>← Ver pacientes</a><p className="eyebrow">FASE 1A · RECEPCIÓN</p><h1>Registrar tutor y mascota</h1><p className="page-intro">Los registros se asociarán a la clínica activa.</p><RegisterPatientForm /></main>;
}
