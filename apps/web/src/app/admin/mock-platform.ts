"use client";

import { useSyncExternalStore } from "react";

export type DemoClinic = {
  id: string;
  name: string;
  slug: string;
  adminEmail: string;
  temporaryPassword: string;
  plan: "free" | "basic" | "pro";
  status: "trial" | "active" | "suspended";
  patients: number;
  revenue: number;
  createdAt: string;
  renewal: string;
};

// Only manual demo entries live here. Clinics loaded from Neon are seeded by the page.
let clinics: DemoClinic[] = [];
const listeners = new Set<() => void>();
function emit() { listeners.forEach((listener) => listener()); }
function subscribe(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); }
function snapshot() { return clinics; }

export function seedDemoClinics(initial: DemoClinic[]) {
  const uniqueIncoming = Array.from(new Map(initial.map((clinic) => [clinic.id, clinic])).values());
  const existingIds = new Set(clinics.map((clinic) => clinic.id));
  const incoming = uniqueIncoming.filter((clinic) => !existingIds.has(clinic.id));
  if (incoming.length) { clinics = [...incoming, ...clinics]; emit(); }
}

export function useDemoClinics() { return useSyncExternalStore(subscribe, snapshot, snapshot); }

export function createDemoClinic(name: string, adminEmail: string, temporaryPassword: string, plan: DemoClinic["plan"]) {
  const id = `demo-${Date.now()}`;
  const clinic: DemoClinic = {
    id,
    name,
    adminEmail,
    temporaryPassword,
    slug: name.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    plan,
    status: plan === "free" ? "trial" : "active",
    patients: 0,
    revenue: plan === "basic" ? 29 : plan === "pro" ? 69 : 0,
    createdAt: new Date().toLocaleDateString("es-PE"),
    renewal: plan === "free" ? "Sin cobro" : "30 días",
  };
  clinics = [clinic, ...clinics];
  const raw = document.cookie.split("; ").find((part) => part.startsWith("vetcloud_demo_clinics="))?.split("=").slice(1).join("=");
  let stored: DemoClinic[] = [];
  if (raw) { try { stored = JSON.parse(decodeURIComponent(raw)); } catch { stored = []; } }
  document.cookie = `vetcloud_demo_clinics=${encodeURIComponent(JSON.stringify([clinic, ...stored.filter((item) => item.id !== clinic.id)]))}; Path=/; SameSite=Lax`;
  emit();
}

export function updateDemoClinic(id: string, change: Partial<DemoClinic>) {
  clinics = clinics.map((clinic) => clinic.id === id ? { ...clinic, ...change } : clinic);
  emit();
}
