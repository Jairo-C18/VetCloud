import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../demo-view";

type Metrics = { pets: number; guardians: number; appointments: number; consultations: number; products: number; lowStock: number; billingTotal: number };

export default async function ReportsPage({ params }: { params: Promise<{ tenantSlug: string }> }) {
  const [{ tenantSlug }, context] = await Promise.all([params, getVetCloudContext()]);
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/reportes`);
  if (!canAccessClinicModule(context.role, "reports")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE) return <DemoView tenantSlug={tenantSlug} kind="reportes" items={[{ label: "Pacientes", value: "0", detail: "Registrados" }, { label: "Citas", value: "0", detail: "Para hoy" }, { label: "Facturación", value: "S/ 0.00", detail: "Acumulado de hoy" }]} />;
  const result = await getDb().query<Metrics>(`select
    (select count(*)::int from clients.pets where tenant_id=$1 and deleted_at is null) as pets,
    (select count(*)::int from clients.guardians where tenant_id=$1 and deleted_at is null) as guardians,
    (select count(*)::int from appointments.appointments where tenant_id=$1 and starts_at::date=current_date and status not in ('cancelled','no_show')) as appointments,
    (select count(*)::int from clinical.consultations where tenant_id=$1 and created_at::date=current_date) as consultations,
    (select count(*)::int from inventory.products where tenant_id=$1 and active=true) as products,
    (select count(*)::int from inventory.products where tenant_id=$1 and active=true and current_stock <= minimum_stock) as "lowStock",
    (select coalesce(sum(total),0)::numeric from billing.invoices where tenant_id=$1 and status in ('issued','paid') and created_at::date=current_date) as "billingTotal"`, [context.tenantId]);
  const metrics = result.rows[0] ?? { pets: 0, guardians: 0, appointments: 0, consultations: 0, products: 0, lowStock: 0, billingTotal: 0 };
  return <div className="module-page"><div className="module-heading"><div><p className="eyebrow">VISIÓN DEL NEGOCIO</p><h1>Reportes</h1><p>Indicadores operativos para tomar mejores decisiones en tu clínica.</p></div></div><section className="report-hero"><div><p className="eyebrow">RESUMEN DE HOY</p><h2>Tu clínica en números</h2><p>Estos indicadores se actualizan con la información registrada en VetCloud.</p></div><span className="report-date">{new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" })}</span></section><section className="report-grid"><article><span>🐾</span><p>Pacientes activos</p><strong>{metrics.pets}</strong><small>+ tutores: {metrics.guardians}</small></article><article><span>▣</span><p>Citas de hoy</p><strong>{metrics.appointments}</strong><small>agenda operativa</small></article><article><span>♡</span><p>Consultas realizadas</p><strong>{metrics.consultations}</strong><small>historias registradas hoy</small></article><article className={metrics.lowStock > 0 ? "report-alert" : ""}><span>▤</span><p>Productos en inventario</p><strong>{metrics.products}</strong><small>{metrics.lowStock} con stock bajo</small></article><article><span>S/</span><p>Facturación de hoy</p><strong>S/ {Number(metrics.billingTotal).toFixed(2)}</strong><small>ventas emitidas</small></article></section><section className="dashboard-tip"><span>✦</span><div><strong>Próximo paso recomendado</strong><p>Registra las consultas de hoy y revisa los productos con stock bajo para mantener la atención sin interrupciones.</p></div></section></div>;
}
