"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { assertAppointmentTransition, type AppointmentStatus } from "@vetcloud/appointments";
import type { ClinicRole } from "@/lib/role-permissions";
import { allowedNextAppointmentStatuses, isAssignedToDoctor, normalizeAppointmentStatus } from "./appointment-utils";
import { guardianAccountPhone, guardianOwnedPets, recordsForPets } from "./guardian-scope";

export type DemoPatient = { id: string; pet: string; guardian: string; species: string; phone: string; email: string; status: "Activo" | "Baja" };
export type DemoUser = { id: string; name: string; email: string; role: string; phone: string };
type NewDemoUser = Omit<DemoUser, "id"> & { password: string };
export type DemoAppointment = { id: string; patientId: string; doctor: string; doctorEmail: string | null; date: string; reason: string; status: AppointmentStatus };
export type DemoConsultation = { id: string; patientId: string; doctor: string; subjective: string; objective: string; assessment: string; plan: string; weight: string; temperature: string; createdAt: string };
export type DemoProduct = { id: string; name: string; category: string; stock: number; minimum: number; unit: string; expiration: string };
export type DemoInvoice = { id: string; patientId: string; description: string; amount: number; status: string; date: string };
export type TenantRole = ClinicRole;

type DemoStore = {
  role: TenantRole;
  email: string;
  displayName: string;
  accountPhone: string;
  patients: DemoPatient[];
  visiblePatients: DemoPatient[];
  users: DemoUser[];
  appointments: DemoAppointment[];
  visibleAppointments: DemoAppointment[];
  consultations: DemoConsultation[];
  products: DemoProduct[];
  invoices: DemoInvoice[];
  addPatient: (item: Omit<DemoPatient, "id" | "status">) => void;
  addUser: (item: NewDemoUser) => void;
  addAppointment: (item: Omit<DemoAppointment, "id" | "status">) => void;
  assignAppointmentDoctor: (appointmentId: string, doctorEmail: string) => void;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  addConsultation: (item: Omit<DemoConsultation, "id" | "createdAt">) => void;
  addProduct: (item: Omit<DemoProduct, "id">) => void;
  addInvoice: (item: Omit<DemoInvoice, "id" | "status" | "date">) => void;
};

const DemoContext = createContext<DemoStore | null>(null);

export function DemoProvider({
  children,
  tenantSlug,
  tenantId,
  tenantName,
  displayName,
  phone,
  role,
  email,
}: {
  children: React.ReactNode;
  tenantSlug: string;
  tenantId: string;
  tenantName: string;
  displayName: string;
  phone: string;
  role: TenantRole;
  email: string;
}) {
  const [patients, setPatients] = useState<DemoPatient[]>([]);
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [appointments, setAppointments] = useState<DemoAppointment[]>([]);
  const [consultations, setConsultations] = useState<DemoConsultation[]>([]);
  const [products, setProducts] = useState<DemoProduct[]>([]);
  const [invoices, setInvoices] = useState<DemoInvoice[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const storageKey = `vetcloud-demo-${tenantSlug}`;
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw);
        setPatients(saved.patients || []);
        setUsers((saved.users || []).map((user: DemoUser) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        })));
        setAppointments((saved.appointments || []).map((appointment: Partial<DemoAppointment> & { status?: string }) => ({
          id: appointment.id || crypto.randomUUID(),
          patientId: appointment.patientId || "",
          doctor: appointment.doctor || "",
          doctorEmail: appointment.doctorEmail || null,
          date: appointment.date || "",
          reason: appointment.reason || "",
          status: normalizeAppointmentStatus(appointment.status || ""),
        })));
        setConsultations((saved.consultations || []).map((consultation: Partial<DemoConsultation>) => ({
          id: consultation.id || crypto.randomUUID(),
          patientId: consultation.patientId || "",
          doctor: consultation.doctor || "",
          subjective: consultation.subjective || "",
          objective: consultation.objective || "",
          assessment: consultation.assessment || "",
          plan: consultation.plan || "",
          weight: consultation.weight || "",
          temperature: consultation.temperature || "",
          createdAt: consultation.createdAt || "",
        })));
        setProducts(saved.products || []);
        setInvoices(saved.invoices || []);
      }
    } catch {
      // La maqueta puede continuar sin almacenamiento del navegador.
    }
    loaded.current = true;
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated || !loaded.current) return;
    sessionStorage.setItem(storageKey, JSON.stringify({ patients, users, appointments, consultations, products, invoices }));
  }, [hydrated, storageKey, patients, users, appointments, consultations, products, invoices]);

  const value = useMemo<DemoStore>(() => {
    const accountPhone = guardianAccountPhone(phone, users, email);
    const visiblePatients = role === "guardian"
      ? guardianOwnedPets(patients, email)
      : patients;
    const patientIds = new Set(visiblePatients.map((patient) => patient.id));
    const activeDoctor = users.find((user) => user.role === "Doctor veterinario" && user.email.toLowerCase() === email.toLowerCase());
    const visibleAppointments = role === "guardian"
      ? recordsForPets(appointments, patientIds)
      : role === "veterinarian"
        ? appointments.filter((appointment) => {
          return activeDoctor !== undefined && isAssignedToDoctor(appointment, email, users.filter((user) => user.role === "Doctor veterinario"));
        })
        : appointments;
    const visibleConsultations = role === "guardian"
      ? recordsForPets(consultations, patientIds)
      : role === "receptionist"
        ? []
        : consultations;
    const visibleProducts = role === "clinic_admin" || role === "receptionist" ? products : [];
    const visibleInvoices = role === "clinic_admin" || role === "receptionist" ? invoices : [];

    return {
      role,
      email,
      displayName,
      accountPhone,
      patients: visiblePatients,
      visiblePatients,
      users: role === "guardian" ? [] : users,
      appointments: visibleAppointments,
      visibleAppointments,
      consultations: visibleConsultations,
      products: visibleProducts,
      invoices: visibleInvoices,
      addPatient: (item) => setPatients((current) => [{
        ...item,
        guardian: role === "guardian" ? displayName : item.guardian,
        email: role === "guardian" ? email : item.email,
        phone: role === "guardian" ? accountPhone || item.phone : item.phone,
        id: crypto.randomUUID(),
        status: "Activo",
      }, ...current]),
      addUser: (item) => setUsers((current) => {
        const { password, ...userDetails } = item;
        const user = { ...userDetails, id: crypto.randomUUID() };
        const roleMap: Record<string, TenantRole> = {
          "Doctor veterinario": "veterinarian",
          "Secretaría": "receptionist",
          "Tutor": "guardian",
        };
        const cookieName = `vetcloud_demo_staff_${tenantSlug}`;
        const savedCookie = document.cookie.split("; ").find((cookie) => cookie.startsWith(`${cookieName}=`));
        let staffUsers: Array<{ id: string; name: string; email: string; password: string; role: TenantRole; tenantId: string; tenantSlug: string; tenantName: string; phone: string }> = [];
        if (savedCookie) {
          try {
            staffUsers = JSON.parse(decodeURIComponent(savedCookie.slice(cookieName.length + 1)));
          } catch {
            staffUsers = [];
          }
        }
        staffUsers.push({
          id: user.id,
          name: user.name,
          email: user.email,
          password,
          role: roleMap[user.role] ?? "guardian",
          tenantId,
          tenantSlug,
          tenantName,
          phone: user.phone,
        });
        document.cookie = `${cookieName}=${encodeURIComponent(JSON.stringify(staffUsers))}; path=/; SameSite=Lax`;
        return [user, ...current];
      }),
      addAppointment: (item) => {
        if (role === "guardian" && !visiblePatients.some((patient) => patient.id === item.patientId)) {
          throw new Error("Solo puedes solicitar citas para tus mascotas.");
        }
        setAppointments((current) => [{
          ...item,
          doctor: role === "guardian" ? "Por asignar" : item.doctor,
          doctorEmail: role === "guardian" ? null : item.doctorEmail,
          id: crypto.randomUUID(),
          status: "scheduled",
        }, ...current]);
      },
      assignAppointmentDoctor: (appointmentId, doctorEmail) => {
        if (role !== "clinic_admin" && role !== "receptionist") throw new Error("No tienes permiso para asignar profesionales.");
        const appointment = appointments.find((item) => item.id === appointmentId);
        if (!appointment) throw new Error("No se encontró la cita que quieres asignar.");
        const doctor = users.find((user) => user.role === "Doctor veterinario" && user.email.toLowerCase() === doctorEmail.toLowerCase());
        if (doctorEmail && !doctor) throw new Error("Selecciona un veterinario registrado en esta clínica.");
        setAppointments((current) => current.map((item) => item.id === appointmentId
          ? { ...item, doctor: doctor?.name || "Sin asignar", doctorEmail: doctor?.email || null }
          : item));
      },
      updateAppointmentStatus: (appointmentId, status) => {
        const appointment = appointments.find((item) => item.id === appointmentId);
        if (!appointment) throw new Error("No se encontró la cita que quieres actualizar.");
        if (role === "guardian") throw new Error("Los tutores no pueden cambiar el estado de una cita.");
        if (role === "veterinarian" && !isAssignedToDoctor(appointment, email, users.filter((user) => user.role === "Doctor veterinario"))) {
          throw new Error("Solo puedes actualizar citas asignadas a tu cuenta.");
        }
        if (!allowedNextAppointmentStatuses(role, appointment.status).includes(status)) {
          throw new Error("Tu rol no puede realizar este cambio de estado.");
        }
        assertAppointmentTransition(appointment.status, status);
        setAppointments((current) => current.map((item) => item.id === appointmentId ? { ...item, status } : item));
      },
      addConsultation: (item) => {
        if (role !== "clinic_admin" && role !== "veterinarian") throw new Error("No tienes permiso para registrar historias clínicas.");
        setConsultations((current) => [{ ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...current]);
      },
      addProduct: (item) => setProducts((current) => [{ ...item, id: crypto.randomUUID() }, ...current]),
      addInvoice: (item) => setInvoices((current) => [{ ...item, id: crypto.randomUUID(), status: "Emitida", date: new Date().toLocaleDateString("es-PE") }, ...current]),
    };
  }, [role, email, displayName, phone, tenantId, tenantName, tenantSlug, patients, users, appointments, consultations, products, invoices]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemoStore() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemoStore debe usarse dentro de DemoProvider");
  return value;
}
