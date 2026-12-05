"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canManageBilling, getVetCloudContext } from "@/lib/vetcloud-context";
import { appendToOutbox } from "@/lib/outbox";
import { createDomainEvent } from "@vetcloud/shared-kernel";

export async function createInvoice(formData: FormData) {
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (!canManageBilling(context.role)) redirect(`/${context.tenantSlug}/facturacion?error=forbidden`);
  const description = String(formData.get("description") ?? "").trim();
  const total = Number(formData.get("total") ?? 0);
  if (!description || !Number.isFinite(total) || total < 0) redirect(`/${context.tenantSlug}/facturacion?error=missing`);
  const db = getDb();
  const number = `VC-${Date.now().toString().slice(-8)}`;
  const client = await db.connect();
  try {
    await client.query("begin");
    const invoice = await client.query<{ id: string }>(`insert into billing.invoices (tenant_id,guardian_id,pet_id,invoice_number,status,subtotal,total,issued_at,created_by) select $1,coalesce(nullif($2,'')::uuid,(select guardian_id from clients.pets where id=nullif($3,'')::uuid and tenant_id=$1)),nullif($3,'')::uuid,$4,'issued',$5,$5,now(),$6 returning id`, [context.tenantId, String(formData.get("guardianId") || ""), String(formData.get("petId") || ""), number, total, context.userId]);
    if (!invoice.rows[0]) throw new Error("No se pudo crear la factura");
    await client.query(`insert into billing.invoice_items (invoice_id,description,quantity,unit_price,total) values ($1,$2,1,$3,$3)`, [invoice.rows[0].id, description, total]);
    await appendToOutbox(client, createDomainEvent("billing.invoice_issued", context.tenantId, { invoiceId: invoice.rows[0].id, total }));
    await client.query("commit");
  } catch (error) { await client.query("rollback"); throw error; } finally { client.release(); }
  redirect(`/${context.tenantSlug}/facturacion?created=1`);
}
