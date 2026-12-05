import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canAccessClinicModule, getVetCloudContext } from "@/lib/vetcloud-context";
import { createInvoice } from "./actions";
import { DEMO_MODE } from "@/lib/mock-mode";
import { DemoView } from "../demo-view";

type Pet = { id: string; name: string; guardianName: string; guardianId: string };
type Invoice = { id: string; invoiceNumber: string; description: string; petName: string; guardianName: string; total: number; status: string; createdAt: string };

export default async function BillingPage({ params, searchParams }: { params: Promise<{ tenantSlug: string }>; searchParams: Promise<{ created?: string; error?: string }> }) {
  const [{ tenantSlug }, query, context] = await Promise.all([params, searchParams, getVetCloudContext()]);
  if (!context) redirect("/ingresar");
  if (tenantSlug !== context.tenantSlug) redirect(`/${context.tenantSlug}/facturacion`);
  if (!canAccessClinicModule(context.role, "billing")) redirect(`/${tenantSlug}`);
  if (DEMO_MODE) return <DemoView tenantSlug={tenantSlug} kind="facturacion" items={[{ label: "Ventas registradas", value: "0", detail: "Sin movimientos" }, { label: "Facturación", value: "S/ 0.00", detail: "Total acumulado" }, { label: "Estado", value: "Listo", detail: "Para registrar ventas" }]} />;
  const [pets, invoices] = await Promise.all([
    getDb().query<Pet>(`select p.id,p.name,g.id as "guardianId",g.full_name as "guardianName" from clients.pets p join clients.guardians g on g.id=p.guardian_id where p.tenant_id=$1 and p.deleted_at is null order by p.name`, [context.tenantId]),
    getDb().query<Invoice>(`select i.id,i.invoice_number as "invoiceNumber",coalesce(string_agg(ii.description,', '),'Sin detalle') as description,coalesce(p.name,'Sin mascota') as "petName",coalesce(g.full_name,'Sin tutor') as "guardianName",i.total,i.status,i.created_at as "createdAt" from billing.invoices i left join billing.invoice_items ii on ii.invoice_id=i.id left join clients.pets p on p.id=i.pet_id and p.tenant_id=i.tenant_id left join clients.guardians g on g.id=i.guardian_id and g.tenant_id=i.tenant_id where i.tenant_id=$1 group by i.id,p.name,g.full_name order by i.created_at desc limit 20`, [context.tenantId]),
  ]);
  return <div className="module-page"><div className="module-heading"><div><p className="eyebrow">ADMINISTRACIÓN Y CAJA</p><h1>Facturación</h1><p>Registra ventas y comprobantes básicos de la clínica.</p></div></div>{query.created && <p className="form-message success">La venta fue registrada correctamente.</p>}<div className="module-grid"><section className="dashboard-panel"><p className="eyebrow">NUEVA VENTA</p><h2>Registrar cobro</h2><form className="module-form" action={createInvoice}><label>Paciente<select name="petId"><option value="">Sin paciente asociado</option>{pets.rows.map(p => <option value={p.id} key={p.id}>{p.name} · {p.guardianName}</option>)}</select></label><input type="hidden" name="guardianId" value="" /><label>Detalle<input name="description" placeholder="Consulta, vacuna o servicio" required /></label><label>Total (S/)<input name="total" type="number" min="0" step="0.01" required /></label><button className="button primary" type="submit">Registrar venta</button></form></section><section className="dashboard-panel"><div className="panel-heading"><div><p className="eyebrow">MOVIMIENTOS</p><h2>Ventas recientes</h2></div><span className="module-count">{invoices.rows.length}</span></div>{invoices.rows.length === 0 ? <div className="dashboard-empty"><span>▤</span><strong>No hay ventas registradas</strong><p>El primer cobro aparecerá aquí.</p></div> : <div className="product-list">{invoices.rows.map(i => <article className="product-row" key={i.id}><div><strong>{i.invoiceNumber}</strong><small>{i.petName} · {i.guardianName}</small><small>{i.description} · {new Date(i.createdAt).toLocaleDateString("es-PE")}</small></div><span><b>S/ {Number(i.total).toFixed(2)}</b><small>{i.status === "issued" ? "Emitida" : i.status}</small></span></article>)}</div>}</section></div></div>;
}
