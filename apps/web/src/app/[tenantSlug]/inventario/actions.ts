"use server";

import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { canManageInventory, getVetCloudContext } from "@/lib/vetcloud-context";
import { appendToOutbox } from "@/lib/outbox";
import { createDomainEvent } from "@vetcloud/shared-kernel";

export async function createProduct(formData: FormData) {
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (!canManageInventory(context.role)) redirect(`/${context.tenantSlug}/inventario?error=forbidden`);
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect(`/${context.tenantSlug}/inventario?error=missing`);
  await getDb().query(`insert into inventory.products (tenant_id,name,sku,category,unit,current_stock,minimum_stock,expiration_date) values ($1,$2,nullif($3,''),$4,$5,coalesce(nullif($6,'')::numeric,0),coalesce(nullif($7,'')::numeric,0),nullif($8,'')::date)`, [context.tenantId,name,String(formData.get("sku")||""),String(formData.get("category")||"general"),String(formData.get("unit")||"unidad"),String(formData.get("stock")||""),String(formData.get("minimum")||""),String(formData.get("expiration")||"")]);
  redirect(`/${context.tenantSlug}/inventario?created=1`);
}

export async function createStockMovement(formData: FormData) {
  const context = await getVetCloudContext();
  if (!context) redirect("/ingresar");
  if (!canManageInventory(context.role)) redirect(`/${context.tenantSlug}/inventario?error=forbidden`);
  const productId = String(formData.get("productId") ?? "");
  const quantity = Number(formData.get("quantity") ?? 0);
  const movementType = String(formData.get("movementType") ?? "purchase");
  if (!productId || !Number.isFinite(quantity) || quantity <= 0) redirect(`/${context.tenantSlug}/inventario?error=movement`);
  const db = getDb();
  const client = await db.connect();
  try {
    await client.query("begin");
    const delta = movementType === "sale" || movementType === "loss" ? -quantity : quantity;
    const movement = await client.query<{ id: string }>(`insert into inventory.stock_movements (tenant_id,product_id,quantity,movement_type,reason,created_by) select $1,$2,$3,$4,$5,$6 where exists (select 1 from inventory.products where id=$2 and tenant_id=$1) returning id`, [context.tenantId, productId, quantity, movementType, String(formData.get("reason") || "") || null, context.userId]);
    if (!movement.rows[0]) throw new Error("Producto no encontrado");
    await client.query(`update inventory.products set current_stock=greatest(0,current_stock+$1), updated_at=now() where id=$2 and tenant_id=$3`, [delta, productId, context.tenantId]);
    await appendToOutbox(client, createDomainEvent("inventory.stock_movement_created", context.tenantId, { movementId: movement.rows[0].id, productId, quantity, movementType }));
    await client.query("commit");
  } catch (error) { await client.query("rollback"); throw error; } finally { client.release(); }
  redirect(`/${context.tenantSlug}/inventario?movement=1`);
}
