"use client";

import React, { useState, useMemo } from "react";


// Tipos de datos
export type Species = "dog" | "cat" | "bird" | "exotic";
export type AuthRole = "super_admin" | "clinic_admin" | "veterinarian" | "receptionist" | "guardian" | null;

// Colaboradores y Gestión de Usuarios por Clínica (RBAC según schema identity)
export interface ClinicUserMock {
  id: string;
  fullName: string;
  email: string;
  role: "clinic_admin" | "veterinarian" | "receptionist";
  phone: string;
  specialtyOrTitle: string;
  status: "active" | "invited" | "suspended";
  lastLogin: string;
  avatarEmoji: string;
}

export interface WaitingPatientMock {
  id: string;
  orderNumber: number;
  petName: string;
  species: Species;
  breed: string;
  guardianName: string;
  phone: string;
  arrivalTime: string;
  reason: string;
  assignedDoctor: string;
  room: string;
  status: "waiting" | "in_triage" | "in_consultation" | "completed";
}

export interface CashierInvoiceMock {
  id: string;
  orderNumber: string;
  petName: string;
  guardianName: string;
  concept: string;
  doctorName: string;
  amountPen: number;
  method: "Yape / Plin" | "Tarjeta POS" | "Efectivo";
  status: "paid" | "pending";
  time: string;
}

export interface HospitalizedPetMock {
  id: string;
  petName: string;
  species: Species;
  breed: string;
  cage: string;
  diagnosis: string;
  doctorInCharge: string;
  fluidTherapy: string;
  vitalSigns: { temp: string; heartRate: string; weight: string };
  status: "stable" | "recovering" | "critical";
  nextMedication: string;
}

export interface PetMock {
  id: string;
  name: string;
  species: Species;
  breed: string;
  age: string;
  sex: "Macho" | "Hembra";
  weightKg: number;
  microchip: string | null;
  status: "active" | "archived";
  archiveReason?: string | undefined;
  medicalAlert?: string | undefined;
  guardian: {
    fullName: string;
    documentNumber: string;
    phone: string;
    email: string;
    address: string;
  };
  vaccines: Array<{
    name: string;
    appliedDate: string;
    nextDueDate: string;
    status: "ok" | "pending" | "overdue";
  }>;
  consultations: Array<{
    id: string;
    date: string;
    veterinarian: string;
    reason: string;
    vitalSigns: { weight: string; temp: string; heartRate: string };
    diagnosis: string;
    treatment: string;
  }>;
}

export interface AppointmentMock {
  id: string;
  time: string;
  petName: string;
  species: Species;
  guardianName: string;
  reason: string;
  veterinarian: string;
  room: string;
  status: "scheduled" | "confirmed" | "waiting_room" | "in_consultation" | "completed" | "cancelled";
}

// Representación de los tenants y sucursales según el schema identity de la BD
export interface TenantMock {
  id: string;
  slug: string;
  legalName: string;
  planCode: "free" | "basic" | "pro";
  status: "trial" | "active" | "suspended" | "cancelled";
  branchesCount: number;
  usersCount: number;
  patientsCount: number;
  createdAt: string;
  monthlyFee: number;
}

export interface AuditLogMock {
  id: string;
  action: string;
  entity: string;
  tenantSlug: string;
  detail: string;
  at: string;
}

// Datos iniciales de Clínicas / Tenants (Schema identity)
const INITIAL_TENANTS: TenantMock[] = [
  {
    id: "tenant-001",
    slug: "sanfrancisco",
    legalName: "Centro Veterinario San Francisco S.A.C.",
    planCode: "pro",
    status: "active",
    branchesCount: 2,
    usersCount: 6,
    patientsCount: 1420,
    createdAt: "12/01/2026",
    monthlyFee: 69,
  },
  {
    id: "tenant-002",
    slug: "esperanza",
    legalName: "Clínica Veterinaria La Esperanza",
    planCode: "pro",
    status: "active",
    branchesCount: 3,
    usersCount: 12,
    patientsCount: 3840,
    createdAt: "03/03/2026",
    monthlyFee: 149,
  },
  {
    id: "tenant-003",
    slug: "drmascotas",
    legalName: "Consultorio Veterinario Dr. Mascotas",
    planCode: "basic",
    status: "active",
    branchesCount: 1,
    usersCount: 2,
    patientsCount: 290,
    createdAt: "18/06/2026",
    monthlyFee: 29,
  },
  {
    id: "tenant-004",
    slug: "vetsol",
    legalName: "Hospital Veterinario del Sol 24h",
    planCode: "pro",
    status: "trial",
    branchesCount: 2,
    usersCount: 16,
    patientsCount: 520,
    createdAt: "22/10/2026",
    monthlyFee: 149,
  },
  {
    id: "tenant-005",
    slug: "vet-andina",
    legalName: "Servicios Veterinarios Andinos",
    planCode: "basic",
    status: "suspended",
    branchesCount: 1,
    usersCount: 1,
    patientsCount: 110,
    createdAt: "10/04/2026",
    monthlyFee: 29,
  },
];

// Eventos de auditoría de plataforma (Schema audit)
const INITIAL_AUDIT_LOGS: AuditLogMock[] = [
  {
    id: "aud-1",
    action: "TENANT_STATUS_UPDATED",
    entity: "identity.tenants",
    tenantSlug: "vet-andina",
    detail: "Estado cambiado a 'suspended' por pago pendiente.",
    at: "Hoy a las 14:15",
  },
  {
    id: "aud-2",
    action: "TENANT_REGISTERED",
    entity: "identity.tenants",
    tenantSlug: "vetsol",
    detail: "Nuevo tenant registrado con plan Pro.",
    at: "22/10/2026 10:30",
  },
  {
    id: "aud-3",
    action: "PLAN_UPGRADED",
    entity: "identity.tenants",
    tenantSlug: "sanfrancisco",
    detail: "Upgrade de plan: basic -> pro. Sucursal secundaria activada.",
    at: "15/09/2026 18:22",
  },
];

// Datos de pacientes
const INITIAL_PETS: PetMock[] = [
  {
    id: "pet-001",
    name: "Luna",
    species: "dog",
    breed: "Golden Retriever",
    age: "3 años 4 meses",
    sex: "Hembra",
    weightKg: 28.5,
    microchip: "981098102938475",
    status: "active",
    medicalAlert: "Alérgica a Penicilina",
    guardian: {
      fullName: "María López Fernández",
      documentNumber: "45892147",
      phone: "+51 984 123 456",
      email: "maria.lopez@example.com",
      address: "Av. Las Palmeras 412, Dpto 3B",
    },
    vaccines: [
      { name: "Séxtuple Canina", appliedDate: "15/04/2026", nextDueDate: "15/04/2027", status: "ok" },
      { name: "Antirrábica", appliedDate: "10/01/2026", nextDueDate: "10/01/2027", status: "ok" },
      { name: "Tos de las Perras (KC)", appliedDate: "02/09/2025", nextDueDate: "02/11/2026", status: "pending" },
    ],
    consultations: [
      {
        id: "c-101",
        date: "28/10/2026",
        veterinarian: "Dra. Camila Morales",
        reason: "Chequeo preventivo y control de peso",
        vitalSigns: { weight: "28.5 kg", temp: "38.6 °C", heartRate: "95 lpm" },
        diagnosis: "Paciente normopeso y clínicamente estable.",
        treatment: "Continuar con dieta balanceada y ejercicio habitual.",
      },
      {
        id: "c-100",
        date: "14/05/2026",
        veterinarian: "Dr. Mateo Silva",
        reason: "Otitis externa leve en oído derecho",
        vitalSigns: { weight: "27.8 kg", temp: "38.9 °C", heartRate: "110 lpm" },
        diagnosis: "Otitis eritematosa leve.",
        treatment: "Limpieza con solución antiséptica + gotas óticas c/12h por 7 días.",
      },
    ],
  },
  {
    id: "pet-002",
    name: "Milo",
    species: "cat",
    breed: "Siamés Tradicional",
    age: "1 año 8 meses",
    sex: "Macho",
    weightKg: 4.2,
    microchip: "981098107722100",
    status: "active",
    guardian: {
      fullName: "Carlos Eduardo Gómez",
      documentNumber: "72190344",
      phone: "+51 977 456 789",
      email: "carlos.gomez@gmail.com",
      address: "Calle Los Cedros 184",
    },
    vaccines: [
      { name: "Triple Felina", appliedDate: "12/03/2026", nextDueDate: "12/03/2027", status: "ok" },
      { name: "Leucemia Felina (FeLV)", appliedDate: "12/03/2026", nextDueDate: "12/03/2027", status: "ok" },
    ],
    consultations: [
      {
        id: "c-102",
        date: "20/09/2026",
        veterinarian: "Dra. Camila Morales",
        reason: "Desparasitación interna de rutina",
        vitalSigns: { weight: "4.2 kg", temp: "38.2 °C", heartRate: "140 lpm" },
        diagnosis: "Físico óptimo. Sin parásitos aparentes.",
        treatment: "Pasta antiparasitaria interna amplio espectro.",
      },
    ],
  },
  {
    id: "pet-003",
    name: "Rocky",
    species: "dog",
    breed: "Bulldog Francés",
    age: "4 años",
    sex: "Macho",
    weightKg: 12.1,
    microchip: null,
    status: "active",
    medicalAlert: "Síndrome braquicefálico - Evitar estrés por calor",
    guardian: {
      fullName: "Ana Sofía Fernández",
      documentNumber: "40928172",
      phone: "+51 955 889 123",
      email: "as.fernandez@outlook.com",
      address: "Jr. Independencia 720",
    },
    vaccines: [
      { name: "Polivalente Canina", appliedDate: "05/01/2026", nextDueDate: "05/01/2027", status: "ok" },
    ],
    consultations: [
      {
        id: "c-103",
        date: "10/10/2026",
        veterinarian: "Dr. Mateo Silva",
        reason: "Dermatitis por pliegues faciales",
        vitalSigns: { weight: "12.1 kg", temp: "38.7 °C", heartRate: "105 lpm" },
        diagnosis: "Intertrigo en pliegues nasales.",
        treatment: "Toallitas con clorhexidina al 2% diarias y secado riguroso.",
      },
    ],
  },
  {
    id: "pet-004",
    name: "Thor",
    species: "dog",
    breed: "Rottweiler",
    age: "5 años",
    sex: "Macho",
    weightKg: 42.0,
    microchip: "981098109988221",
    status: "archived",
    archiveReason: "Cambio de domicilio a otra provincia",
    guardian: {
      fullName: "Roberto Mendoza Silva",
      documentNumber: "10293847",
      phone: "+51 944 321 654",
      email: "roberto.mendoza@yahoo.com",
      address: "Av. Brasil 1420",
    },
    vaccines: [
      { name: "Antirrábica", appliedDate: "10/08/2025", nextDueDate: "10/08/2026", status: "overdue" },
    ],
    consultations: [
      {
        id: "c-104",
        date: "15/08/2025",
        veterinarian: "Dr. Mateo Silva",
        reason: "Evaluación traumatológica miembro posterior",
        vitalSigns: { weight: "42.0 kg", temp: "38.4 °C", heartRate: "90 lpm" },
        diagnosis: "Esguince tarsal leve.",
        treatment: "Reposo 10 días + analgésico antiinflamatorio.",
      },
    ],
  },
];

const INITIAL_APPOINTMENTS: AppointmentMock[] = [
  {
    id: "apt-1",
    time: "09:00 - 09:30",
    petName: "Luna",
    species: "dog",
    guardianName: "María López",
    reason: "Control posvacunal y revisión dental",
    veterinarian: "Dra. Camila Morales",
    room: "Consultorio 1",
    status: "in_consultation",
  },
  {
    id: "apt-2",
    time: "09:30 - 10:00",
    petName: "Milo",
    species: "cat",
    guardianName: "Carlos Gómez",
    reason: "Vacuna de refuerzo anual",
    veterinarian: "Dra. Camila Morales",
    room: "Consultorio 1",
    status: "waiting_room",
  },
  {
    id: "apt-3",
    time: "10:00 - 10:45",
    petName: "Rocky",
    species: "dog",
    guardianName: "Ana Sofía Fernández",
    reason: "Revisión dermatológica periódica",
    veterinarian: "Dr. Mateo Silva",
    room: "Consultorio 2",
    status: "confirmed",
  },
  {
    id: "apt-4",
    time: "11:00 - 11:30",
    petName: "Simba",
    species: "cat",
    guardianName: "Valeria Ponce",
    reason: "Evaluación nutricional",
    veterinarian: "Dra. Camila Morales",
    room: "Consultorio 1",
    status: "scheduled",
  },
];

// Doctores Veterinarios de la Clínica
export interface DoctorMock {
  id: string;
  fullName: string;
  collegiateNumber: string;
  specialty: string;
  email: string;
  phone: string;
  room: string;
  schedule: string;
  status: "available" | "in_consultation" | "in_surgery" | "off_duty";
  avatarEmoji: string;
  patientsToday: number;
}

const INITIAL_DOCTORS: DoctorMock[] = [
  {
    id: "doc-1",
    fullName: "Dra. Camila Morales",
    collegiateNumber: "CMVP 8412",
    specialty: "Cirugía de Tejidos Blandos & Medicina Felina",
    email: "camila.morales@sanfrancisco.vet",
    phone: "+51 984 223 344",
    room: "Consultorio 1",
    schedule: "Lun a Vie: 08:00 - 15:00",
    status: "in_consultation",
    avatarEmoji: "👩‍⚕️",
    patientsToday: 7,
  },
  {
    id: "doc-2",
    fullName: "Dr. Mateo Silva",
    collegiateNumber: "CMVP 9104",
    specialty: "Traumatología & Ortopedia Canina",
    email: "mateo.silva@sanfrancisco.vet",
    phone: "+51 977 112 233",
    room: "Consultorio 2",
    schedule: "Lun a Sáb: 09:00 - 16:30",
    status: "available",
    avatarEmoji: "👨‍⚕️",
    patientsToday: 5,
  },
  {
    id: "doc-3",
    fullName: "Dra. Sofía Valdivia",
    collegiateNumber: "CMVP 10255",
    specialty: "Dermatología & Alergología Veterinaria",
    email: "sofia.valdivia@sanfrancisco.vet",
    phone: "+51 966 889 900",
    room: "Consultorio 3",
    schedule: "Mar a Dom: 11:00 - 19:00",
    status: "in_surgery",
    avatarEmoji: "👩‍⚕️",
    patientsToday: 4,
  },
  {
    id: "doc-4",
    fullName: "Dr. Alejandro Ramos",
    collegiateNumber: "CMVP 7831",
    specialty: "Cardiología & Diagnóstico por Imágenes",
    email: "alejandro.ramos@sanfrancisco.vet",
    phone: "+51 955 443 322",
    room: "Sala de Ecografía",
    schedule: "Turno Tarde: 14:00 - 20:00",
    status: "off_duty",
    avatarEmoji: "👨‍⚕️",
    patientsToday: 2,
  },
];

const INITIAL_CLINIC_USERS: ClinicUserMock[] = [
  {
    id: "usr-1",
    fullName: "Dr. Rodrigo Valenzuela",
    email: "rodrigo.valenzuela@sanfrancisco.vet",
    role: "clinic_admin",
    phone: "+51 988 112 334",
    specialtyOrTitle: "Director General & Gestión de Clínica",
    status: "active",
    lastLogin: "Hoy, 08:15 AM",
    avatarEmoji: "👨‍💼",
  },
  {
    id: "usr-2",
    fullName: "Dra. Valeria Morales",
    email: "valeria.morales@sanfrancisco.vet",
    role: "veterinarian",
    phone: "+51 988 223 344",
    specialtyOrTitle: "CMVP 8492 · Cirugía General & Tejidos Blandos",
    status: "active",
    lastLogin: "Hoy, 08:30 AM",
    avatarEmoji: "👩‍⚕️",
  },
  {
    id: "usr-3",
    fullName: "Dr. Mateo Silva",
    email: "mateo.silva@sanfrancisco.vet",
    role: "veterinarian",
    phone: "+51 977 112 233",
    specialtyOrTitle: "CMVP 9104 · Traumatología & Ortopedia",
    status: "active",
    lastLogin: "Ayer, 18:20 PM",
    avatarEmoji: "👨‍⚕️",
  },
  {
    id: "usr-4",
    fullName: "Dra. Sofía Valdivia",
    email: "sofia.valdivia@sanfrancisco.vet",
    role: "veterinarian",
    phone: "+51 966 889 900",
    specialtyOrTitle: "CMVP 10255 · Dermatología & Alergología",
    status: "active",
    lastLogin: "Hoy, 09:12 AM",
    avatarEmoji: "👩‍⚕️",
  },
  {
    id: "usr-5",
    fullName: "Andrea Silva",
    email: "andrea.silva@sanfrancisco.vet",
    role: "receptionist",
    phone: "+51 944 556 677",
    specialtyOrTitle: "Recepción Principal & Facturación (Turno Mañana)",
    status: "active",
    lastLogin: "Hoy, 07:50 AM",
    avatarEmoji: "👩‍💼",
  },
  {
    id: "usr-6",
    fullName: "Marco Polo",
    email: "marco.polo@sanfrancisco.vet",
    role: "receptionist",
    phone: "+51 933 445 566",
    specialtyOrTitle: "Admisión & Caja (Turno Tarde / Rotativo)",
    status: "active",
    lastLogin: "Ayer, 14:00 PM",
    avatarEmoji: "👨‍💼",
  },
];

const INITIAL_WAITLIST: WaitingPatientMock[] = [
  {
    id: "wait-1",
    orderNumber: 1,
    petName: "Max",
    species: "dog",
    breed: "Golden Retriever",
    guardianName: "Juan Pérez",
    phone: "+51 987 654 321",
    arrivalTime: "09:10 AM",
    reason: "Diarrea recurrente y letargo matutino",
    assignedDoctor: "Dra. Valeria Morales",
    room: "Consultorio 1",
    status: "in_consultation",
  },
  {
    id: "wait-2",
    orderNumber: 2,
    petName: "Luna",
    species: "cat",
    breed: "Siamés",
    guardianName: "María Gonzáles",
    phone: "+51 999 888 777",
    arrivalTime: "09:35 AM",
    reason: "Revacunación Triple Felina anual",
    assignedDoctor: "Dr. Mateo Silva",
    room: "Consultorio 2",
    status: "waiting",
  },
  {
    id: "wait-3",
    orderNumber: 3,
    petName: "Rocky",
    species: "dog",
    breed: "Bulldog Francés",
    guardianName: "Carlos Ruiz",
    phone: "+51 944 332 211",
    arrivalTime: "09:50 AM",
    reason: "Retiro de puntos quirúrgicos post trauma",
    assignedDoctor: "Dra. Valeria Morales",
    room: "Consultorio 1",
    status: "waiting",
  },
];

const INITIAL_INVOICES: CashierInvoiceMock[] = [
  {
    id: "fac-101",
    orderNumber: "BOL-00451",
    petName: "Max",
    guardianName: "Juan Pérez",
    concept: "Consulta Médica General + Amoxicilina suspensión",
    doctorName: "Dra. Valeria Morales",
    amountPen: 95.0,
    method: "Tarjeta POS",
    status: "paid",
    time: "09:40 AM",
  },
  {
    id: "fac-102",
    orderNumber: "BOL-00452",
    petName: "Luna",
    guardianName: "María Gonzáles",
    concept: "Vacuna Triple Felina + Desparasitación interna",
    doctorName: "Dr. Mateo Silva",
    amountPen: 85.0,
    method: "Yape / Plin",
    status: "paid",
    time: "10:05 AM",
  },
  {
    id: "fac-103",
    orderNumber: "ORD-00453",
    petName: "Rocky",
    guardianName: "Carlos Ruiz",
    concept: "Curación de herida + Antiinflamatorio Meloxicam",
    doctorName: "Dra. Valeria Morales",
    amountPen: 60.0,
    method: "Efectivo",
    status: "pending",
    time: "10:15 AM",
  },
];

const INITIAL_HOSPITALIZED: HospitalizedPetMock[] = [
  {
    id: "hosp-1",
    petName: "Thor",
    species: "dog",
    breed: "Bulldog Francés",
    cage: "Jaula UCI #01",
    diagnosis: "Gastroenteritis hemorrágica severa con deshidratación 7%",
    doctorInCharge: "Dra. Valeria Morales (CMVP 8492)",
    fluidTherapy: "NaCl 0.9% + Cloruro de Potasio a 40 ml/h",
    vitalSigns: { temp: "38.6 °C", heartRate: "115 lpm", weight: "12.4 kg" },
    status: "stable",
    nextMedication: "Maropitant IV en 45 min",
  },
  {
    id: "hosp-2",
    petName: "Misi",
    species: "cat",
    breed: "Común Europeo",
    cage: "Sala Felina #03",
    diagnosis: "Síndrome urológico felino (FUS) - Post desobstrucción",
    doctorInCharge: "Dr. Mateo Silva (CMVP 9104)",
    fluidTherapy: "Ringer Lactato a 18 ml/h con sonda Foley permeable",
    vitalSigns: { temp: "38.2 °C", heartRate: "140 lpm", weight: "4.1 kg" },
    status: "recovering",
    nextMedication: "Buprenorfina SC en 2 horas",
  },
];

export default function MaquetaPage() {
  // Estado de sesión:
  // null = Landing Comercial Pública (SIN DASHBOARD / SIN SIDEBAR)
  // "super_admin" = Dashboard de Super Administrador de todo el SaaS
  // "clinic_admin" = Dashboard del Administrador / Gerente de la Clínica
  // "veterinarian" = Dashboard del Médico Veterinario (SOAP, Historias, Hospitalización)
  // "receptionist" = Dashboard de Recepción y Facturación (Sala de espera, Agenda, Caja)
  // "guardian" = Portal del Cliente / Tutor de Mascota
  const [currentUserRole, setCurrentUserRole] = useState<AuthRole>(null);
  
  // Vistas del Dashboard de Clínica según rol
  const [activeClinicView, setActiveClinicView] = useState<
    "usuarios" | "pacientes" | "agenda" | "consulta" | "doctores" | "metricas" | "sala_espera" | "caja" | "hospitalizacion"
  >("pacientes");

  // Vistas del Dashboard de Super Admin
  const [activeSuperAdminTab, setActiveSuperAdminTab] = useState<"tenants" | "audit">("tenants");

  // Control de sidebar estático
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Billing en la landing pública
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("yearly");

  // Formulario de Login
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Onboarding
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [selectedPlanForOnboarding, setSelectedPlanForOnboarding] = useState("Clínica Pro");
  const [onboardingSubdomain, setOnboardingSubdomain] = useState("vet-sanfrancisco");
  const [onboardingClinicName, setOnboardingClinicName] = useState("Centro Veterinario San Francisco");

  // Modales de clínica
  const [showNewPetModal, setShowNewPetModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showNewAptModal, setShowNewAptModal] = useState(false);
  const [showNewDoctorModal, setShowNewDoctorModal] = useState(false);
  const [showNewUserModal, setShowNewUserModal] = useState(false);

  // Datos reactivos
  const [pets, setPets] = useState<PetMock[]>(INITIAL_PETS);
  const [appointments, setAppointments] = useState<AppointmentMock[]>(INITIAL_APPOINTMENTS);
  const [doctors, setDoctors] = useState<DoctorMock[]>(INITIAL_DOCTORS);
  const [clinicUsers, setClinicUsers] = useState<ClinicUserMock[]>(INITIAL_CLINIC_USERS);
  const [waitlist, setWaitlist] = useState<WaitingPatientMock[]>(INITIAL_WAITLIST);
  const [invoices, setInvoices] = useState<CashierInvoiceMock[]>(INITIAL_INVOICES);
  const [hospitalizedPets, setHospitalizedPets] = useState<HospitalizedPetMock[]>(INITIAL_HOSPITALIZED);
  const [tenants, setTenants] = useState<TenantMock[]>(INITIAL_TENANTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogMock[]>(INITIAL_AUDIT_LOGS);

  const [newDoctorForm, setNewDoctorForm] = useState({
    fullName: "",
    collegiateNumber: "",
    specialty: "Medicina General & Preventiva",
    room: "Consultorio 1",
    phone: "",
    email: "",
    schedule: "Lun a Vie: 08:30 - 16:30",
  });

  const [newUserForm, setNewUserForm] = useState({
    fullName: "",
    email: "",
    role: "veterinarian" as "clinic_admin" | "veterinarian" | "receptionist",
    phone: "",
    specialtyOrTitle: "",
    collegiateNumber: "",
    shift: "Turno Mañana (08:00 - 15:00)",
  });

  const [selectedPetId, setSelectedPetId] = useState<string>("pet-001");
  const [detailTab, setDetailTab] = useState<"timeline" | "vaccines" | "guardian" | "admin">("timeline");

  // Portal del Tutor / Cliente
  const [guardianActivePet, setGuardianActivePet] = useState<"max" | "luna">("max");
  const [guardianTab, setGuardianTab] = useState<"carnet" | "recetas" | "desparasitacion" | "citas" | "contacto">("carnet");
  const [showGuardianAptModal, setShowGuardianAptModal] = useState(false);
  const [guardianAptForm, setGuardianAptForm] = useState({
    pet: "Max",
    reason: "Control post-tratamiento",
    preferredDate: "2026-11-03",
    preferredTime: "10:30",
    doctor: "Dra. Valeria Morales",
    notes: "Traer reporte de apetito y evolución del tratamiento.",
  });

  // Búsqueda y filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [archiveReason, setArchiveReason] = useState("Cambio de clínica / Traslado");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // Lectura automática de parámetros en URL (ej. /principaldemo?role=super_admin o ?role=clinic_admin o ?login=1)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const roleParam = (params.get("role") || params.get("rol") || "").toLowerCase();
      if (roleParam === "super_admin" || roleParam === "superadmin" || roleParam === "saas") {
        setCurrentUserRole("super_admin");
        showToast("✓ Sesión iniciada: Panel Global de Super Administrador SaaS.");
      } else if (roleParam === "veterinarian" || roleParam === "doctor" || roleParam === "vet") {
        setCurrentUserRole("veterinarian");
        setActiveClinicView("consulta");
        showToast("✓ Sesión iniciada: Dra. Valeria Morales (Médico Veterinario · CMVP 8492).");
      } else if (roleParam === "receptionist" || roleParam === "recepcion" || roleParam === "caja") {
        setCurrentUserRole("receptionist");
        setActiveClinicView("sala_espera");
        showToast("✓ Sesión iniciada: Andrea Silva (Recepción & Facturación).");
      } else if (roleParam === "guardian" || roleParam === "tutor" || roleParam === "cliente") {
        setCurrentUserRole("guardian");
        showToast("✓ Sesión iniciada: Portal del Tutor (Cliente de la Clínica).");
      } else if (roleParam === "clinic_admin" || roleParam === "clinic" || roleParam === "clinica" || roleParam === "admin") {
        setCurrentUserRole("clinic_admin");
        setActiveClinicView("usuarios");
        showToast("✓ Sesión iniciada: Dr. Rodrigo Valenzuela (Administrador de Clínica).");
      } else if (params.get("login") === "true" || params.get("login") === "1") {
        setShowLoginModal(true);
      }
    }
  }, []);

  const selectedPet: PetMock = useMemo(() => {
    const found = pets.find((p) => p.id === selectedPetId);
    if (found) return found;
    const first = pets[0];
    if (first) return first;
    return INITIAL_PETS[0] as PetMock;
  }, [pets, selectedPetId]);

  // Filtrado de pacientes
  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        pet.name.toLowerCase().includes(q) ||
        pet.breed.toLowerCase().includes(q) ||
        pet.guardian.fullName.toLowerCase().includes(q) ||
        pet.guardian.documentNumber.includes(q) ||
        pet.guardian.phone.includes(q) ||
        (pet.microchip && pet.microchip.includes(q));

      const matchesSpecies = speciesFilter === "all" || pet.species === speciesFilter;
      const matchesStatus = statusFilter === "all" || pet.status === statusFilter;

      return matchesSearch && matchesSpecies && matchesStatus;
    });
  }, [pets, searchQuery, speciesFilter, statusFilter]);

  // Login auténtico por datos ingresados (sin bloqueos)
  const handlePerformLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const emailTrimmed = loginEmail.trim().toLowerCase();

    // 1. Super Administrador SaaS (vetcloud.app o administradores globales del SaaS)
    if (
      emailTrimmed === "admin@vetcloud.app" ||
      emailTrimmed.endsWith("@vetcloud.app") ||
      emailTrimmed.includes("superadmin") ||
      emailTrimmed.includes("saas")
    ) {
      setCurrentUserRole("super_admin");
      setShowLoginModal(false);
      setLoginEmail("");
      setLoginPassword("");
      showToast("✓ Sesión iniciada: Panel Global de Super Administrador SaaS.");
      return;
    }

    // 2. Médico Veterinario
    if (
      emailTrimmed.includes("doctor") ||
      emailTrimmed.includes("valeria") ||
      emailTrimmed.includes("mateo") ||
      emailTrimmed.includes("sofia") ||
      (emailTrimmed.includes("vet") && !emailTrimmed.includes("admin"))
    ) {
      setCurrentUserRole("veterinarian");
      setActiveClinicView("consulta");
      setShowLoginModal(false);
      setLoginEmail("");
      setLoginPassword("");
      showToast("✓ Sesión iniciada: Dra. Valeria Morales (Médico Veterinario · CMVP 8492).");
      return;
    }

    // 3. Recepción y Facturación
    if (
      emailTrimmed.includes("recepcion") ||
      emailTrimmed.includes("caja") ||
      emailTrimmed.includes("andrea") ||
      emailTrimmed.includes("asistente")
    ) {
      setCurrentUserRole("receptionist");
      setActiveClinicView("sala_espera");
      setShowLoginModal(false);
      setLoginEmail("");
      setLoginPassword("");
      showToast("✓ Sesión iniciada: Andrea Silva (Recepción & Facturación).");
      return;
    }

    // 4. Portal Tutor / Mascota
    if (
      emailTrimmed.includes("tutor") ||
      emailTrimmed.includes("cliente") ||
      emailTrimmed.includes("gmail")
    ) {
      setCurrentUserRole("guardian");
      setShowLoginModal(false);
      setLoginEmail("");
      setLoginPassword("");
      showToast("✓ Sesión iniciada: Portal del Tutor · María Gonzáles.");
      return;
    }

    // 5. Administrador de Clínica
    setCurrentUserRole("clinic_admin");
    setActiveClinicView("usuarios");
    setShowLoginModal(false);
    setLoginEmail("");
    setLoginPassword("");
    showToast("✓ Sesión iniciada: Dr. Rodrigo Valenzuela (Administrador de Clínica).");
  };

  // Crear nuevo colaborador en la clínica (Gestión de usuarios por el clinic_admin)
  const handleCreateClinicUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.fullName.trim() || !newUserForm.email.trim()) {
      showToast("⚠️ Por favor ingresa el nombre y correo institucional del colaborador.");
      return;
    }

    let finalSpecialty = newUserForm.specialtyOrTitle;
    let emoji = "👨‍💼";
    if (newUserForm.role === "veterinarian") {
      emoji = "👩‍⚕️";
      finalSpecialty = `${newUserForm.collegiateNumber ? newUserForm.collegiateNumber + " · " : "CMVP Activo · "}${newUserForm.specialtyOrTitle || "Medicina General Veterinaria"}`;
    } else if (newUserForm.role === "receptionist") {
      emoji = "👩‍💼";
      finalSpecialty = `${newUserForm.specialtyOrTitle || "Recepción & Caja"} (${newUserForm.shift})`;
    } else {
      emoji = "👨‍💼";
      finalSpecialty = newUserForm.specialtyOrTitle || "Administrador Delegado";
    }

    const newUser: ClinicUserMock = {
      id: `usr-${Date.now()}`,
      fullName: newUserForm.fullName.trim(),
      email: newUserForm.email.trim(),
      role: newUserForm.role,
      phone: newUserForm.phone.trim() || "+51 988 000 111",
      specialtyOrTitle: finalSpecialty,
      status: "active",
      lastLogin: "Invitación enviada",
      avatarEmoji: emoji,
    };

    setClinicUsers([...clinicUsers, newUser]);

    if (newUser.role === "veterinarian") {
      const newDoc: DoctorMock = {
        id: `doc-${Date.now()}`,
        fullName: newUser.fullName,
        collegiateNumber: newUserForm.collegiateNumber || "CMVP 11200",
        specialty: newUserForm.specialtyOrTitle || "Medicina Veterinaria",
        email: newUser.email,
        phone: newUser.phone,
        room: "Consultorio Asignado",
        schedule: newUserForm.shift,
        status: "available",
        avatarEmoji: "👨‍⚕️",
        patientsToday: 0,
      };
      setDoctors([...doctors, newDoc]);
    }

    setShowNewUserModal(false);
    setNewUserForm({
      fullName: "",
      email: "",
      role: "veterinarian",
      phone: "",
      specialtyOrTitle: "",
      collegiateNumber: "",
      shift: "Turno Mañana (08:00 - 15:00)",
    });
    showToast(`✓ Colaborador ${newUser.fullName} registrado con éxito. Acceso habilitado.`);
  };

  const handleToggleClinicUserStatus = (userId: string) => {
    setClinicUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const next = u.status === "active" ? "suspended" : "active";
          showToast(`✓ Usuario ${u.fullName} ahora está: ${next === "active" ? "Activo" : "Suspendido"}.`);
          return { ...u, status: next };
        }
        return u;
      })
    );
  };

  const handleCallWaitingPatient = (waitId: string) => {
    setWaitlist((prev) =>
      prev.map((w) => {
        if (w.id === waitId) {
          showToast(`🔔 Paciente ${w.petName} llamado a ${w.room} con ${w.assignedDoctor}.`);
          return { ...w, status: "in_consultation" };
        }
        return w;
      })
    );
  };

  const handlePayInvoice = (invId: string) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invId) {
          showToast(`✓ Cobro registrado para ${inv.petName}. Comprobante fiscal emitido.`);
          return { ...inv, status: "paid" };
        }
        return inv;
      })
    );
  };

  const handleLogout = () => {
    setCurrentUserRole(null);
    showToast("✓ Has cerrado sesión. Volviendo a la página principal.");
  };

  // Acciones de Super Admin sobre Tenants (Schema identity)
  const handleToggleTenantStatus = (tenantId: string) => {
    setTenants((prev) =>
      prev.map((t) => {
        if (t.id === tenantId) {
          const newStatus = t.status === "active" ? "suspended" : "active";
          const newLog: AuditLogMock = {
            id: `aud-${Date.now()}`,
            action: "TENANT_STATUS_UPDATED",
            entity: "identity.tenants",
            tenantSlug: t.slug,
            detail: `Estado modificado a '${newStatus}' desde el panel Super Admin.`,
            at: "Ahora mismo",
          };
          setAuditLogs([newLog, ...auditLogs]);
          showToast(`✓ Clínica ${t.legalName} ahora está: ${newStatus === "active" ? "Activa" : "Suspendida"}.`);
          return { ...t, status: newStatus };
        }
        return t;
      })
    );
  };

  // Gestión de disponibilidad del staff médico veterinario
  const handleToggleDoctorStatus = (docId: string, newStatus: DoctorMock["status"]) => {
    setDoctors(doctors.map((d) => (d.id === docId ? { ...d, status: newStatus } : d)));
    showToast("✓ Estado del profesional veterinario actualizado.");
  };

  const handleCreateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoctorForm.fullName.trim()) return;
    const newDoc: DoctorMock = {
      id: `doc-${Date.now()}`,
      fullName: newDoctorForm.fullName.trim(),
      collegiateNumber: newDoctorForm.collegiateNumber.trim() || `CMVP ${Math.floor(1000 + Math.random() * 9000)}`,
      specialty: newDoctorForm.specialty,
      email: newDoctorForm.email.trim() || "doctor@sanfrancisco.vet",
      phone: newDoctorForm.phone.trim() || "+51 900 000 000",
      room: newDoctorForm.room,
      schedule: newDoctorForm.schedule,
      status: "available",
      avatarEmoji: "🩺",
      patientsToday: 0,
    };
    setDoctors([...doctors, newDoc]);
    setShowNewDoctorModal(false);
    setNewDoctorForm({
      fullName: "",
      collegiateNumber: "",
      specialty: "Medicina General & Preventiva",
      room: "Consultorio 1",
      phone: "",
      email: "",
      schedule: "Lun a Vie: 08:30 - 16:30",
    });
    showToast(`✓ Dr(a). ${newDoc.fullName} incorporado al staff de la clínica.`);
  };

  // Formulario nuevo paciente
  const [newPetForm, setNewPetForm] = useState({
    name: "",
    species: "dog" as Species,
    breed: "",
    age: "",
    sex: "Macho" as "Macho" | "Hembra",
    weightKg: 10,
    microchip: "",
    medicalAlert: "",
    guardianName: "",
    guardianDoc: "",
    guardianPhone: "",
    guardianEmail: "",
    guardianAddress: "",
  });

  const handleCreatePet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPetForm.name || !newPetForm.guardianName) return;

    const newPet: PetMock = {
      id: `pet-${Date.now().toString().slice(-4)}`,
      name: newPetForm.name,
      species: newPetForm.species,
      breed: newPetForm.breed || "Mestizo",
      age: newPetForm.age || "1 año",
      sex: newPetForm.sex,
      weightKg: Number(newPetForm.weightKg) || 5,
      microchip: newPetForm.microchip.trim() || null,
      status: "active",
      medicalAlert: newPetForm.medicalAlert ? newPetForm.medicalAlert.trim() : undefined,
      guardian: {
        fullName: newPetForm.guardianName,
        documentNumber: newPetForm.guardianDoc || "S/D",
        phone: newPetForm.guardianPhone || "S/T",
        email: newPetForm.guardianEmail || "sincorreo@example.com",
        address: newPetForm.guardianAddress || "Sin dirección",
      },
      vaccines: [],
      consultations: [
        {
          id: `c-${Date.now()}`,
          date: new Date().toLocaleDateString("es-ES"),
          veterinarian: "Dra. Camila Morales",
          reason: "Apertura de historial clínico en la clínica",
          vitalSigns: { weight: `${newPetForm.weightKg} kg`, temp: "38.5 °C", heartRate: "100 lpm" },
          diagnosis: "Registro inicial sin hallazgos clínicos adversos.",
          treatment: "Apertura de ficha digital en VetCloud.",
        },
      ],
    };

    setPets([newPet, ...pets]);
    setSelectedPetId(newPet.id);
    setShowNewPetModal(false);
    showToast(`✓ Paciente "${newPet.name}" y tutor registrados exitosamente.`);
  };

  // Baja lógica
  const handleArchivePet = () => {
    setPets(
      pets.map((p): PetMock =>
        p.id === selectedPet.id
          ? { ...p, status: "archived", archiveReason }
          : p
      )
    );
    setShowArchiveModal(false);
    showToast(`✓ Se dio de baja lógica a "${selectedPet.name}". El historial clínico se conserva intacto.`);
  };

  // Restaurar paciente
  const handleRestorePet = () => {
    setPets(
      pets.map((p): PetMock => {
        if (p.id === selectedPet.id) {
          const { archiveReason: _, ...rest } = p;
          return { ...rest, status: "active" };
        }
        return p;
      })
    );
    showToast(`✓ Paciente "${selectedPet.name}" reactivado exitosamente.`);
  };

  // Cambio de estado de turno
  const handleUpdateAptStatus = (aptId: string, newStatus: AppointmentMock["status"]) => {
    setAppointments(
      appointments.map((a) => (a.id === aptId ? { ...a, status: newStatus } : a))
    );
    showToast("✓ Estado del turno actualizado.");
  };

  // Consulta SOAP vinculada al equipo médico
  const [soapForm, setSoapForm] = useState({
    doctorId: "doc-1",
    reason: "Revisión dermatológica y control de vacuna",
    weight: "28.5",
    temp: "38.5",
    heartRate: "95",
    diagnosis: "Dermatitis alérgica por picadura de pulga (DAPP) leve",
    treatment: "Antipulgas spot-on + baño medicado con champú de avena y clorhexidina",
  });

  const handleSaveSoap = (e: React.FormEvent) => {
    e.preventDefault();

    const attendingDoc: DoctorMock =
      doctors.find((d) => d.id === soapForm.doctorId) ??
      doctors[0] ??
      (INITIAL_DOCTORS[0] as DoctorMock);

    const newConsultation = {
      id: `c-${Date.now()}`,
      date: new Date().toLocaleDateString("es-ES"),
      veterinarian: attendingDoc.fullName,
      reason: soapForm.reason,
      vitalSigns: {
        weight: `${soapForm.weight} kg`,
        temp: `${soapForm.temp} °C`,
        heartRate: `${soapForm.heartRate} lpm`,
      },
      diagnosis: soapForm.diagnosis,
      treatment: soapForm.treatment,
    };

    setPets(
      pets.map((p): PetMock =>
        p.id === selectedPet.id
          ? {
              ...p,
              weightKg: Number(soapForm.weight) || p.weightKg,
              consultations: [newConsultation, ...p.consultations],
            }
          : p
      )
    );

    // Incrementar pacientes atendidos hoy por el doctor seleccionado
    setDoctors(
      doctors.map((d) =>
        d.id === attendingDoc.id ? { ...d, patientsToday: d.patientsToday + 1 } : d
      )
    );

    showToast(`✓ Consulta médica SOAP firmada por ${attendingDoc.fullName} en la ficha de ${selectedPet.name}`);
    setActiveClinicView("pacientes");
    setDetailTab("timeline");
  };

  const handleStartOnboarding = (planName: string) => {
    void planName;
    window.location.href = "/registrarse";
  };

  const handleFinishOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    setShowOnboardingModal(false);
    const newTenant: TenantMock = {
      id: `tenant-${Date.now()}`,
      slug: onboardingSubdomain,
      legalName: onboardingClinicName,
      planCode: selectedPlanForOnboarding === "Hospital & Red" ? "pro" : selectedPlanForOnboarding === "Clínica Pro" ? "pro" : "basic",
      status: "active",
      branchesCount: 1,
      usersCount: 3,
      patientsCount: 0,
      createdAt: new Date().toLocaleDateString("es-ES"),
      monthlyFee: selectedPlanForOnboarding === "Hospital & Red" ? 149 : selectedPlanForOnboarding === "Clínica Pro" ? 69 : 29,
    };
    setTenants([newTenant, ...tenants]);
    showToast(`🎉 ¡Clínica "${onboardingClinicName}" dada de alta exitosamente!`);
    setCurrentUserRole("clinic_admin");
    setActiveClinicView("pacientes");
  };

  return (
    <>
      {toastMessage && <div className="mq-toast">{toastMessage}</div>}

      {/* =================================================================== */}
      {/* 1. VIEW PRINCIPAL DEMO PÚBLICA (ÚNICA Y SIN DASHBOARD / SIN SIDEBAR)*/}
      {/* =================================================================== */}
      {currentUserRole === null && (
        <div className="mq-public-page">
          <nav className="mq-public-nav">
            <div className="mq-public-brand">
              <div className="mq-public-brand-icon">🐾</div>
              <div className="mq-public-brand-text">
                <span className="mq-public-brand-name">VetCloud</span>
                <span className="mq-public-brand-tag">SaaS Veterinario</span>
              </div>
            </div>

            <div className="mq-public-links">
              <a href="#beneficios" className="mq-public-link">Beneficios</a>
              <a href="#planes" className="mq-public-link">Planes & Suscripciones</a>
              <button
                className="mq-btn mq-btn-primary"
                onClick={() => {
                  window.location.href = "/ingresar";
                }}
              >
                Ingresar
              </button>
            </div>
          </nav>

          <main className="mq-public-container">
            <section className="mq-hero-saas">
              <div className="mq-hero-badge">
              </div>
              <h1 className="mq-hero-title">
                El software veterinario que <span>multiplica los ingresos</span> de tu clínica y erradica el caos de citas.
              </h1>
              <p className="mq-hero-subtitle">
                Automatiza confirmaciones por WhatsApp, centraliza historias clínicas con máxima confidencialidad médica y fideliza a los tutores con su propia cartilla digital.
              </p>

              <div className="mq-onboarding-box">
                <div className="mq-subdomain-wrapper">
                  <span style={{ marginRight: 8, fontSize: 16 }}>🏥</span>
                  <input
                    type="text"
                    placeholder="nombre-de-tu-clinica"
                    value={onboardingSubdomain}
                    onChange={(e) => setOnboardingSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  />
                  <span className="mq-subdomain-suffix">.vetcloud.app</span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    className="mq-btn mq-btn-gradient"
                    onClick={() => handleStartOnboarding("Clínica Pro")}
                  >
                    Activar Clínica Gratis 🚀
                  </button>
                  <button
                    className="mq-btn mq-btn-secondary"
                    style={{
                      background: "rgba(255, 255, 255, 0.12)",
                      color: "#ffffff",
                      border: "1px solid rgba(255, 255, 255, 0.28)",
                      backdropFilter: "blur(8px)",
                    }}
                    onClick={() => {
                      window.location.href = "/ingresar";
                    }}
                  >
                    🔑 Ingresar
                  </button>
                </div>
              </div>
              <a href="https://wa.me/51947538078?text=Hola%20VetCloud" target="_blank" rel="noreferrer" style={{ display: "inline-flex", marginTop: 16, color: "#bbf7d0", fontWeight: 700 }}>
                WhatsApp de soporte: +51 947 538 078
              </a>
              <div style={{ marginTop: 14, fontSize: 13, color: "#94a3b8" }}>
                ✓ 14 días sin costo · Sin tarjeta de crédito requerida · Puesta en marcha en 2 minutos
              </div>
            </section>

            <section id="beneficios">
              <div style={{ textAlign: "center", marginBottom: 32 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#0284c7", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  IMPACTO COMPROBADO EN VETERINARIAS
                </span>
                <h2 style={{ fontSize: 32, fontWeight: 800, color: "#0c4a6e", margin: "8px 0 0 0" }}>
                  Resultados tangibles que impulsan tu negocio
                </h2>
              </div>

              <div className="mq-metrics-grid">
                <div className="mq-metric-card">
                  <div className="mq-metric-number">+48%</div>
                  <div className="mq-metric-label">Recurrencia de Visitas</div>
                  <div className="mq-metric-desc">
                    Recordatorios automáticos de vacunas y desparasitación por WhatsApp que traen a los tutores de vuelta en la fecha exacta.
                  </div>
                </div>

                <div className="mq-metric-card">
                  <div className="mq-metric-number">-60%</div>
                  <div className="mq-metric-label">Inasistencias a Citas</div>
                  <div className="mq-metric-desc">
                    Confirmación previa en 1 clic. La sala de espera se mantiene activa y la agenda aprovecha cada hora de consulta.
                  </div>
                </div>

                <div className="mq-metric-card">
                  <div className="mq-metric-number">14 hrs</div>
                  <div className="mq-metric-label">Ahorradas por Semana</div>
                  <div className="mq-metric-desc">
                    Atención clínica guiada bajo el modelo SOAP y emisión de recetas digitales legibles en segundos.
                  </div>
                </div>

                <div className="mq-metric-card">
                  <div className="mq-metric-number">100%</div>
                  <div className="mq-metric-label">Confidencialidad Médica</div>
                  <div className="mq-metric-desc">
                    Cumplimiento normativo y resguardo de historiales clínicos. Nunca se pierde un registro ante requerimientos sanitarios.
                  </div>
                </div>
              </div>
            </section>

            <section id="planes" className="mq-pricing-section">
              <div className="mq-pricing-heading">
                <span style={{ fontSize: 12, fontWeight: 800, color: "#0d9488", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  PLANES TRANSPARENTES
                </span>
                <h2>Inversión que se recupera desde el primer mes</h2>
                <p>Escoge el plan perfecto para tu clínica y acompáñate de la mejor tecnología veterinaria.</p>

                <div className="mq-pricing-toggle">
                  <button
                    className={`mq-toggle-btn ${billingCycle === "monthly" ? "active" : ""}`}
                    onClick={() => setBillingCycle("monthly")}
                  >
                    Facturación Mensual
                  </button>
                  <button
                    className={`mq-toggle-btn ${billingCycle === "yearly" ? "active" : ""}`}
                    onClick={() => setBillingCycle("yearly")}
                  >
                    Facturación Anual
                    <span className="mq-save-badge">Ahorra 20%</span>
                  </button>
                </div>
              </div>

              <div className="mq-pricing-cards">
                <div className="mq-plan-card">
                  <div className="mq-plan-name">Consultorio Básico 🐶</div>
                  <div className="mq-plan-desc">
                    Para veterinarios independientes o consultorios que buscan digitalizar fichas y citas.
                  </div>
                  <div className="mq-plan-price">
                    ${billingCycle === "yearly" ? "24" : "29"}
                    <span>/mes</span>
                  </div>

                  <ul className="mq-plan-features">
                    <li><span>✓</span> 1 Veterinario y 1 Recepcionista</li>
                    <li><span>✓</span> Hasta 500 pacientes activos</li>
                    <li><span>✓</span> Agenda médica y turnos</li>
                    <li><span>✓</span> Fichas clínicas con historial longitudinal</li>
                    <li><span>✓</span> Soporte en 24h</li>
                  </ul>

                  <button
                    className="mq-btn mq-btn-secondary"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => handleStartOnboarding("Consultorio Básico")}
                  >
                    Comenzar con Básico
                  </button>
                </div>

                <div className="mq-plan-card popular">
                  <div className="mq-popular-tag">Más Elegido por Clínicas</div>
                  <div className="mq-plan-name">Clínica Pro 🐾</div>
                  <div className="mq-plan-desc">
                    Para clínicas en crecimiento que requieren control de citas, vacunas y equipo médico.
                  </div>
                  <div className="mq-plan-price">
                    ${billingCycle === "yearly" ? "55" : "69"}
                    <span>/mes</span>
                  </div>

                  <ul className="mq-plan-features">
                    <li><span>✓</span> <strong>Hasta 6 profesionales</strong> veterinarios</li>
                    <li><span>✓</span> <strong>Pacientes y tutores ilimitados</strong></li>
                    <li><span>✓</span> <strong>Recordatorios automáticos por WhatsApp</strong></li>
                    <li><span>✓</span> Prevención de solapamientos de turnos</li>
                    <li><span>✓</span> Estación de Consulta SOAP y recetas digitales</li>
                    <li><span>✓</span> Portal para tutores de mascotas</li>
                    <li><span>✓</span> Soporte prioritario por WhatsApp</li>
                  </ul>

                  <button
                    className="mq-btn mq-btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => handleStartOnboarding("Clínica Pro")}
                  >
                    Probar Clínica Pro 14 Días Gratis
                  </button>
                </div>

                <div className="mq-plan-card">
                  <div className="mq-plan-name">Hospital & Sucursales 🏥</div>
                  <div className="mq-plan-desc">
                    Para centros de urgencias, hospitales 24 horas y cadenas veterinarias con varias sedes.
                  </div>
                  <div className="mq-plan-price">
                    ${billingCycle === "yearly" ? "119" : "149"}
                    <span>/mes</span>
                  </div>

                  <ul className="mq-plan-features">
                    <li><span>✓</span> Profesionales y recepcionistas <strong>ilimitados</strong></li>
                    <li><span>✓</span> <strong>Múltiples sucursales</strong> en un único panel</li>
                    <li><span>✓</span> Control de inventario, lotes y vencimientos</li>
                    <li><span>✓</span> Trazabilidad de atenciones clínicas</li>
                    <li><span>✓</span> Integración con facturación electrónica y API</li>
                    <li><span>✓</span> Asesor de cuenta dedicado</li>
                  </ul>

                  <button
                    className="mq-btn mq-btn-secondary"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => handleStartOnboarding("Hospital & Sucursales")}
                  >
                    Contactar Especialista
                  </button>
                </div>
              </div>
            </section>
          </main>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. DASHBOARD DEL SUPER ADMINISTRADOR DE TODO EL SAAS                */}
      {/* =================================================================== */}
      {currentUserRole === "super_admin" && (
        <div className="mq-dashboard-container">
          <aside className={`mq-sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
            <div className="mq-sidebar-header">
              <div className="mq-brand" title="VetCloud SaaS">
                <div className="mq-brand-icon">👔</div>
                {!sidebarCollapsed && (
                  <div className="mq-brand-text">
                    <span className="mq-brand-title">VetCloud</span>
                    <span className="mq-brand-sub">Super Admin Global</span>
                  </div>
                )}
              </div>
              <button
                className="mq-collapse-btn"
                title={sidebarCollapsed ? "Expandir" : "Contraer"}
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                {sidebarCollapsed ? "❯" : "❮"}
              </button>
            </div>

            {!sidebarCollapsed && (
              <div className="mq-nav-group-label">GESTIÓN SAAS (PLATAFORMA)</div>
            )}

            <nav className="mq-nav">
              <button
                className={`mq-nav-item ${activeSuperAdminTab === "tenants" ? "active" : ""}`}
                onClick={() => setActiveSuperAdminTab("tenants")}
              >
                <span className="icon">🏥</span>
                {!sidebarCollapsed && <span>Clínicas Registradas (Tenants)</span>}
                {!sidebarCollapsed && <span className="mq-nav-badge">{tenants.length}</span>}
              </button>

              <button
                className={`mq-nav-item ${activeSuperAdminTab === "audit" ? "active" : ""}`}
                onClick={() => setActiveSuperAdminTab("audit")}
              >
                <span className="icon">📋</span>
                {!sidebarCollapsed && <span>Registro de Auditoría</span>}
                {!sidebarCollapsed && <span className="mq-nav-badge">{auditLogs.length}</span>}
              </button>
            </nav>

            {!sidebarCollapsed && (
              <div className="mq-sidebar-footer">
                <div className="mq-user-pill-sidebar">
                  <div className="mq-user-avatar">👔</div>
                  <div className="mq-user-info">
                    <span className="mq-user-name">Super Administrador</span>
                    <span className="mq-user-role">SaaS Global Owner</span>
                  </div>
                </div>
                <button
                  className="mq-btn mq-btn-danger"
                  style={{ width: "100%", justifyContent: "center", fontSize: 13 }}
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </div>
            )}
          </aside>

          <div className="mq-main">
            <header className="mq-header">
              <div className="mq-header-left">
                <div className="mq-header-title">
                  <h1>
                    {activeSuperAdminTab === "tenants" && "Tenants & Clínicas Registradas en VetCloud"}
                    {activeSuperAdminTab === "audit" && "Registro de Auditoría de la Plataforma"}
                  </h1>
                  <span>Panel Global del SaaS · Administración Centralizada</span>
                </div>
              </div>
              <div className="mq-header-actions">
                <button
                  className="mq-btn mq-btn-gradient"
                  onClick={() => setShowOnboardingModal(true)}
                >
                  + Alta de Clínica
                </button>
                <button
                  className="mq-btn mq-btn-secondary"
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </div>
            </header>

            <div className="mq-body">
              {/* Pestaña Tenants */}
              {activeSuperAdminTab === "tenants" && (
                <div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>CLÍNICAS (TENANTS)</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0284c7", marginTop: 4 }}>
                        {tenants.length}
                      </div>
                      <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>4 activas · 1 suspendida</span>
                    </div>

                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>SUCURSALES EN LA RED</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0c4a6e", marginTop: 4 }}>
                        {tenants.reduce((acc, t) => acc + t.branchesCount, 0)}
                      </div>
                      <span style={{ fontSize: 12, color: "#64748b" }}>Sedes operativas</span>
                    </div>

                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>USUARIOS DEL SISTEMA</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0d9488", marginTop: 4 }}>
                        {tenants.reduce((acc, t) => acc + t.usersCount, 0)}
                      </div>
                      <span style={{ fontSize: 12, color: "#64748b" }}>Médicos y recepción</span>
                    </div>

                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>MRR ESTIMADO</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0f766e", marginTop: 4 }}>
                        ${tenants.reduce((acc, t) => (t.status === "active" ? acc + t.monthlyFee : acc), 0)}
                      </div>
                      <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>Ingresos recurrentes/mes</span>
                    </div>
                  </div>

                  <div className="mq-superadmin-grid">
                    {tenants.map((tenant) => (
                      <div key={tenant.id} className="mq-clinic-card">
                        <div className="mq-clinic-head">
                          <div>
                            <h3 className="mq-clinic-name">{tenant.legalName}</h3>
                            <span className="mq-clinic-sub">{tenant.slug}.vetcloud.app</span>
                          </div>
                          <span
                            style={{
                              padding: "4px 10px",
                              borderRadius: 20,
                              fontSize: 12,
                              fontWeight: 800,
                              background: tenant.status === "active" ? "#ecfdf5" : tenant.status === "trial" ? "#fffbeb" : "#fef2f2",
                              color: tenant.status === "active" ? "#065f46" : tenant.status === "trial" ? "#92400e" : "#991b1b",
                            }}
                          >
                            {tenant.status === "active" ? "Activo" : tenant.status === "trial" ? "Plan Free" : "Suspendido"}
                          </span>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 13, color: "#475569" }}>
                          <div>Plan: <strong style={{ textTransform: "uppercase", color: "#0284c7" }}>{tenant.planCode}</strong> <span style={{ fontSize: 11, color: "#94a3b8" }}>(Clínica)</span></div>
                          <div>Sucursales: <strong>{tenant.branchesCount}</strong></div>
                          <div>Personal: <strong>{tenant.usersCount} usuarios</strong></div>
                          <div>Pacientes: <strong>{tenant.patientsCount}</strong></div>
                        </div>

                        <div style={{ marginTop: 6, paddingTop: 12, borderTop: "1px solid #f1f5f9", display: "flex", flexDirection: "column", gap: 10 }}>
                          <div style={{ background: "#f8fafc", padding: "8px 12px", borderRadius: 8, fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
                            <span>🔒</span>
                            <span><strong>Privacidad garantizada:</strong> El SaaS no accede a fichas médicas ni altera planes (autogestionados por la clínica).</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontSize: 12, color: "#64748b" }}>
                              Tarifa mensual: <strong>${tenant.monthlyFee}/mes</strong>
                            </span>
                            <button
                              className={`mq-btn ${tenant.status === "active" ? "mq-btn-danger" : "mq-btn-success"}`}
                              style={{ fontSize: 12, padding: "6px 14px" }}
                              onClick={() => handleToggleTenantStatus(tenant.id)}
                            >
                              {tenant.status === "active" ? "Suspender Servicio" : "Reactivar Servicio"}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pestaña Auditoría */}
              {activeSuperAdminTab === "audit" && (
                <div style={{ background: "#ffffff", padding: 24, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 16px 0", fontSize: 18, color: "#0c4a6e" }}>
                    Registro de Eventos Administrativos de la Plataforma
                  </h3>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                    <thead>
                      <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                        <th style={{ padding: "10px" }}>Fecha/Hora</th>
                        <th style={{ padding: "10px" }}>Acción</th>
                        <th style={{ padding: "10px" }}>Clínica (Tenant)</th>
                        <th style={{ padding: "10px" }}>Detalle del Evento</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "12px", color: "#64748b" }}>{log.at}</td>
                          <td style={{ padding: "12px", fontWeight: 700, color: "#0f172a" }}>{log.action}</td>
                          <td style={{ padding: "12px", color: "#0284c7" }}>{log.tenantSlug}</td>
                          <td style={{ padding: "12px", color: "#334155" }}>{log.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. DASHBOARD DEL ADMINISTRADOR / GERENTE DE CLÍNICA                 */}
      {/* =================================================================== */}
      {(currentUserRole === "clinic_admin" || currentUserRole === "veterinarian" || currentUserRole === "receptionist") && (
        <div className="mq-dashboard-container">
          <aside className={`mq-sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
            <div className="mq-sidebar-header">
              <div className="mq-brand" title="Centro Veterinario San Francisco">
                <div className="mq-brand-icon">🏥</div>
                {!sidebarCollapsed && (
                  <div className="mq-brand-text">
                    <span className="mq-brand-title">San Francisco</span>
                    <span className="mq-brand-sub">Centro Veterinario</span>
                  </div>
                )}
              </div>
              <button
                className="mq-collapse-btn"
                title={sidebarCollapsed ? "Expandir" : "Contraer"}
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                {sidebarCollapsed ? "❯" : "❮"}
              </button>
            </div>

            {!sidebarCollapsed && (
              <div className="mq-nav-group-label">
                {currentUserRole === "clinic_admin" && "MÓDULOS DE ADMINISTRACIÓN"}
                {currentUserRole === "veterinarian" && "MÓDULOS MÉDICOS VETERINARIOS"}
                {currentUserRole === "receptionist" && "RECEPCIÓN, CITAS & CAJA"}
              </div>
            )}

            <nav className="mq-nav">
              {/* SUB-ROL 1: ADMINISTRADOR DE CLÍNICA (Gestión del negocio, equipo y usuarios) */}
              {currentUserRole === "clinic_admin" && (
                <>
                  <button
                    className={`mq-nav-item ${activeClinicView === "usuarios" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("usuarios")}
                  >
                    <span className="icon">👥</span>
                    {!sidebarCollapsed && <span>Usuarios & Roles</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{clinicUsers.length}</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "doctores" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("doctores")}
                  >
                    <span className="icon">🩺</span>
                    {!sidebarCollapsed && <span>Equipo Médico</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{doctors.length}</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "pacientes" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("pacientes")}
                  >
                    <span className="icon">🐶</span>
                    {!sidebarCollapsed && <span>Directorio Pacientes</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{pets.length}</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "agenda" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("agenda")}
                  >
                    <span className="icon">📅</span>
                    {!sidebarCollapsed && <span>Agenda de Clínica</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{appointments.length}</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "metricas" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("metricas")}
                  >
                    <span className="icon">📊</span>
                    {!sidebarCollapsed && <span>Métricas Clínicas</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "consulta" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("consulta")}
                  >
                    <span className="icon">📝</span>
                    {!sidebarCollapsed && <span>Supervisión SOAP</span>}
                  </button>
                </>
              )}

              {/* SUB-ROL 2: MÉDICO VETERINARIO (Clínica pura, SOAP, recetas, hospitalización) */}
              {currentUserRole === "veterinarian" && (
                <>
                  <button
                    className={`mq-nav-item ${activeClinicView === "consulta" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("consulta")}
                  >
                    <span className="icon">📝</span>
                    {!sidebarCollapsed && <span>Estación Médica SOAP</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "pacientes" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("pacientes")}
                  >
                    <span className="icon">🐶</span>
                    {!sidebarCollapsed && <span>Historias Clínicas 360°</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{pets.length}</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "agenda" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("agenda")}
                  >
                    <span className="icon">📅</span>
                    {!sidebarCollapsed && <span>Mi Agenda de Citas</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">Hoy: 7</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "hospitalizacion" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("hospitalizacion")}
                  >
                    <span className="icon">🏥</span>
                    {!sidebarCollapsed && <span>Hospitalización & UCI</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{hospitalizedPets.length}</span>}
                  </button>
                </>
              )}

              {/* SUB-ROL 3: RECEPCIÓN Y CAJA (Atención tutores, sala de espera, cobros) */}
              {currentUserRole === "receptionist" && (
                <>
                  <button
                    className={`mq-nav-item ${activeClinicView === "sala_espera" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("sala_espera")}
                  >
                    <span className="icon">⏱️</span>
                    {!sidebarCollapsed && <span>Sala de Espera (Check-in)</span>}
                    {!sidebarCollapsed && (
                      <span className="mq-nav-badge">{waitlist.filter((w) => w.status === "waiting").length}</span>
                    )}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "agenda" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("agenda")}
                  >
                    <span className="icon">📅</span>
                    {!sidebarCollapsed && <span>Agenda & Turnos</span>}
                    {!sidebarCollapsed && <span className="mq-nav-badge">{appointments.length}</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "pacientes" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("pacientes")}
                  >
                    <span className="icon">🐶</span>
                    {!sidebarCollapsed && <span>Admisión Paciente & Tutor</span>}
                  </button>

                  <button
                    className={`mq-nav-item ${activeClinicView === "caja" ? "active" : ""}`}
                    onClick={() => setActiveClinicView("caja")}
                  >
                    <span className="icon">💰</span>
                    {!sidebarCollapsed && <span>Caja & Facturación</span>}
                    {!sidebarCollapsed && (
                      <span className="mq-nav-badge" style={{ background: "#fef3c7", color: "#b45309" }}>
                        {invoices.filter((i) => i.status === "pending").length} pend.
                      </span>
                    )}
                  </button>
                </>
              )}
            </nav>

            {!sidebarCollapsed && (
              <div className="mq-sidebar-footer">
                <div className="mq-user-pill-sidebar">
                  <div className="mq-user-avatar">
                    {currentUserRole === "clinic_admin" && "👨‍💼"}
                    {currentUserRole === "veterinarian" && "👩‍⚕️"}
                    {currentUserRole === "receptionist" && "👩‍💼"}
                  </div>
                  <div className="mq-user-info">
                    <span className="mq-user-name">
                      {currentUserRole === "clinic_admin" && "Dr. Rodrigo Valenzuela"}
                      {currentUserRole === "veterinarian" && "Dra. Valeria Morales"}
                      {currentUserRole === "receptionist" && "Andrea Silva"}
                    </span>
                    <span className="mq-user-role">
                      {currentUserRole === "clinic_admin" && "Administrador de Clínica"}
                      {currentUserRole === "veterinarian" && "Médico Veterinario (CMVP 8492)"}
                      {currentUserRole === "receptionist" && "Recepción & Facturación"}
                    </span>
                  </div>
                </div>
                <button
                  className="mq-btn mq-btn-danger"
                  style={{ width: "100%", justifyContent: "center", fontSize: 13 }}
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </div>
            )}
          </aside>

          <div className="mq-main">
            <header className="mq-header">
              <div className="mq-header-left">
                <div className="mq-header-title">
                  <h1>
                    {activeClinicView === "usuarios" && "Gestión de Usuarios & Roles del Personal"}
                    {activeClinicView === "pacientes" && "Directorio de Pacientes & Ficha Clínica 360°"}
                    {activeClinicView === "agenda" && "Agenda Médica de Consultorios & Citas"}
                    {activeClinicView === "consulta" && `Estación de Consulta Clínica SOAP — ${selectedPet.name}`}
                    {activeClinicView === "doctores" && "Equipo Médico & Doctores Veterinarios"}
                    {activeClinicView === "metricas" && "Panel de Métricas & Rendimiento Clínico"}
                    {activeClinicView === "sala_espera" && "Sala de Espera & Triaje de Llegada"}
                    {activeClinicView === "caja" && "Caja & Facturación de Consultas"}
                    {activeClinicView === "hospitalizacion" && "Hospitalización & Cuidados Intensivos (UCI)"}
                  </h1>
                  <span>Centro Veterinario San Francisco · Sucursal Principal</span>
                </div>
              </div>

              <div className="mq-header-actions">
                {activeClinicView === "usuarios" && (
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => setShowNewUserModal(true)}
                  >
                    + Nuevo Colaborador / Usuario
                  </button>
                )}
                {activeClinicView === "sala_espera" && (
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => showToast("✓ Check-in rápido habilitado para el paciente.")}
                  >
                    + Registrar Llegada (Check-in)
                  </button>
                )}
                {activeClinicView === "caja" && (
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => showToast("✓ Nueva orden de cobro generada.")}
                  >
                    + Nueva Orden de Cobro
                  </button>
                )}
                {activeClinicView === "pacientes" && (
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => setShowNewPetModal(true)}
                  >
                    + Registrar Paciente & Tutor
                  </button>
                )}
                {activeClinicView === "agenda" && (
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => setShowNewAptModal(true)}
                  >
                    + Agendar Cita
                  </button>
                )}
                {activeClinicView === "doctores" && (
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => setShowNewDoctorModal(true)}
                  >
                    + Nuevo Doctor Veterinario
                  </button>
                )}
                <button
                  className="mq-btn mq-btn-secondary"
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </button>
              </div>
            </header>

            <div className="mq-body">
              {/* Vista Pacientes */}
              {activeClinicView === "pacientes" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 24, alignItems: "start" }}>
                  <div>
                    <div className="mq-toolbar">
                      <div className="mq-search-box">
                        <span>🔍</span>
                        <input
                          type="text"
                          placeholder="Buscar por nombre, tutor, chip, DNI..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>

                      <div className="mq-chips-group">
                        <button
                          className={`mq-chip ${speciesFilter === "all" ? "active" : ""}`}
                          onClick={() => setSpeciesFilter("all")}
                        >
                          Todos ({pets.length})
                        </button>
                        <button
                          className={`mq-chip ${speciesFilter === "dog" ? "active" : ""}`}
                          onClick={() => setSpeciesFilter("dog")}
                        >
                          🐶 Perros
                        </button>
                        <button
                          className={`mq-chip ${speciesFilter === "cat" ? "active" : ""}`}
                          onClick={() => setSpeciesFilter("cat")}
                        >
                          🐱 Gatos
                        </button>
                        <button
                          className={`mq-chip ${statusFilter === "archived" ? "active" : ""}`}
                          onClick={() => setStatusFilter(statusFilter === "archived" ? "all" : "archived")}
                        >
                          Bajas lógicas
                        </button>
                      </div>
                    </div>

                    <div className="mq-grid-patients" style={{ gridTemplateColumns: "1fr" }}>
                      {filteredPets.length === 0 ? (
                        <div style={{ padding: 40, textAlign: "center", background: "#fff", borderRadius: 16, border: "1px dashed #cbd5e1" }}>
                          <p style={{ color: "#64748b", margin: 0 }}>No se encontraron pacientes que coincidan.</p>
                        </div>
                      ) : (
                        filteredPets.map((pet) => {
                          const isSelected = pet.id === selectedPet.id;
                          return (
                            <div
                              key={pet.id}
                              className="mq-card-patient"
                              style={{
                                borderColor: isSelected ? "#0284c7" : undefined,
                                background: isSelected ? "#f0f9ff" : "#fff",
                              }}
                              onClick={() => setSelectedPetId(pet.id)}
                            >
                              <span className={`mq-badge-status ${pet.status}`}>
                                {pet.status === "active" ? "Activo" : "Baja Lógica"}
                              </span>

                              <div className="mq-patient-header">
                                <div className="mq-patient-avatar">
                                  {pet.species === "dog" && "🐶"}
                                  {pet.species === "cat" && "🐱"}
                                  {pet.species === "bird" && "🦜"}
                                  {pet.species === "exotic" && "🦎"}
                                </div>
                                <div className="mq-patient-title">
                                  <h3>{pet.name}</h3>
                                  <span>{pet.breed} · {pet.age}</span>
                                </div>
                              </div>

                              {pet.medicalAlert && (
                                <div className="mq-alert-pill">
                                  ⚠️ {pet.medicalAlert}
                                </div>
                              )}

                              <div className="mq-patient-info">
                                <div className="mq-info-row">
                                  <span>Tutor:</span>
                                  <strong>{pet.guardian.fullName}</strong>
                                </div>
                                <div className="mq-info-row">
                                  <span>Teléfono:</span>
                                  <span>{pet.guardian.phone}</span>
                                </div>
                                <div className="mq-info-row">
                                  <span>Microchip:</span>
                                  <span>{pet.microchip || "Sin registrar"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="mq-detail-view">
                    <div className="mq-detail-top">
                      <div className="mq-detail-hero">
                        <div className="mq-detail-avatar">
                          {selectedPet.species === "dog" && "🐶"}
                          {selectedPet.species === "cat" && "🐱"}
                          {selectedPet.species === "bird" && "🦜"}
                          {selectedPet.species === "exotic" && "🦎"}
                        </div>
                        <div>
                          <h2>{selectedPet.name}</h2>
                          <p>
                            {selectedPet.breed} · {selectedPet.sex} · {selectedPet.age} · Peso: {selectedPet.weightKg} kg
                          </p>
                          {selectedPet.medicalAlert && (
                            <div className="mq-alert-pill" style={{ marginTop: 8 }}>
                              ⚠️ Alerta: {selectedPet.medicalAlert}
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span className={`mq-badge-status ${selectedPet.status}`} style={{ position: "static" }}>
                          {selectedPet.status === "active" ? "Activo" : "Baja Lógica"}
                        </span>
                        <button
                          className="mq-btn mq-btn-secondary"
                          onClick={() => setShowEditModal(true)}
                        >
                          ✏️ Editar
                        </button>
                      </div>
                    </div>

                    <div className="mq-detail-tabs">
                      <button
                        className={`mq-tab-btn ${detailTab === "timeline" ? "active" : ""}`}
                        onClick={() => setDetailTab("timeline")}
                      >
                        Historial Longitudinal ({selectedPet.consultations.length})
                      </button>
                      <button
                        className={`mq-tab-btn ${detailTab === "vaccines" ? "active" : ""}`}
                        onClick={() => setDetailTab("vaccines")}
                      >
                        Cartilla Sanitaria ({selectedPet.vaccines.length})
                      </button>
                      <button
                        className={`mq-tab-btn ${detailTab === "guardian" ? "active" : ""}`}
                        onClick={() => setDetailTab("guardian")}
                      >
                        Datos del Tutor
                      </button>
                      <button
                        className={`mq-tab-btn ${detailTab === "admin" ? "active" : ""}`}
                        onClick={() => setDetailTab("admin")}
                      >
                        Control de Ciclo de Vida
                      </button>
                    </div>

                    <div className="mq-detail-content">
                      {detailTab === "timeline" && (
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                            <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Evolución Médica Cronológica</h4>
                            <button
                              className="mq-btn mq-btn-primary"
                              onClick={() => setActiveClinicView("consulta")}
                            >
                              + Atender en Consulta SOAP
                            </button>
                          </div>

                          <div className="mq-timeline">
                            {selectedPet.consultations.map((c) => (
                              <div key={c.id} className="mq-timeline-item">
                                <div className="mq-timeline-dot" />
                                <div className="mq-timeline-head">
                                  <strong>{c.reason}</strong>
                                  <span className="mq-timeline-date">{c.date} · {c.veterinarian}</span>
                                </div>

                                <div className="mq-vital-signs">
                                  <div className="mq-vital-tag">Peso: <span>{c.vitalSigns.weight}</span></div>
                                  <div className="mq-vital-tag">Temp: <span>{c.vitalSigns.temp}</span></div>
                                  <div className="mq-vital-tag">Pulso: <span>{c.vitalSigns.heartRate}</span></div>
                                </div>

                                <div style={{ fontSize: 13, color: "#334155", marginTop: 8 }}>
                                  <strong>Diagnóstico:</strong> {c.diagnosis}
                                </div>
                                <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                                  <strong>Plan / Prescripción:</strong> {c.treatment}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {detailTab === "vaccines" && (
                        <div>
                          <h4 style={{ margin: "0 0 16px 0", fontSize: 16, fontWeight: 700 }}>Plan de Vacunación & Desparasitación</h4>
                          {selectedPet.vaccines.length === 0 ? (
                            <p style={{ color: "#64748b" }}>No hay vacunas registradas aún.</p>
                          ) : (
                            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                              <thead>
                                <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                                  <th style={{ padding: "8px 12px" }}>Biológico / Vacuna</th>
                                  <th style={{ padding: "8px 12px" }}>Última Dosis</th>
                                  <th style={{ padding: "8px 12px" }}>Próximo Refuerzo</th>
                                  <th style={{ padding: "8px 12px" }}>Estado</th>
                                </tr>
                              </thead>
                              <tbody>
                                {selectedPet.vaccines.map((v, idx) => (
                                  <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                    <td style={{ padding: "12px", fontWeight: 700, color: "#0f172a" }}>{v.name}</td>
                                    <td style={{ padding: "12px", color: "#475569" }}>{v.appliedDate}</td>
                                    <td style={{ padding: "12px", color: "#475569" }}>{v.nextDueDate}</td>
                                    <td style={{ padding: "12px" }}>
                                      {v.status === "ok" && <span style={{ color: "#059669", background: "#ecfdf5", padding: "3px 8px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>Al día</span>}
                                      {v.status === "pending" && <span style={{ color: "#d97706", background: "#fffbeb", padding: "3px 8px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>Próximo</span>}
                                      {v.status === "overdue" && <span style={{ color: "#dc2626", background: "#fef2f2", padding: "3px 8px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>Vencida</span>}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}

                      {detailTab === "guardian" && (
                        <div style={{ display: "grid", gap: 16 }}>
                          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Información del Tutor</h4>
                          <div style={{ background: "#f8fafc", padding: 20, borderRadius: 12, border: "1px solid #e2e8f0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                            <div>
                              <span style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Nombre Completo</span>
                              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{selectedPet.guardian.fullName}</div>
                            </div>
                            <div>
                              <span style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Documento</span>
                              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{selectedPet.guardian.documentNumber}</div>
                            </div>
                            <div>
                              <span style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Teléfono</span>
                              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{selectedPet.guardian.phone}</div>
                            </div>
                            <div>
                              <span style={{ fontSize: 12, color: "#64748b", textTransform: "uppercase", fontWeight: 700 }}>Correo</span>
                              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginTop: 2 }}>{selectedPet.guardian.email}</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {detailTab === "admin" && (
                        <div style={{ display: "grid", gap: 20 }}>
                          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Control de Ciclo de Vida del Paciente</h4>

                          {selectedPet.status === "active" ? (
                            <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", padding: 20, borderRadius: 12 }}>
                              <h5 style={{ margin: "0 0 6px 0", color: "#9f1239", fontSize: 15, fontWeight: 800 }}>
                                Dar de baja lógica al paciente
                              </h5>
                              <p style={{ margin: "0 0 14px 0", fontSize: 13, color: "#881337", lineHeight: 1.5 }}>
                                La baja lógica desactiva al paciente para nuevas citas, pero <strong>nunca borra el historial clínico ni los datos físicos</strong>, protegiendo a la clínica ante cualquier requerimiento de auditoría sanitaria.
                              </p>
                              <button
                                className="mq-btn mq-btn-danger"
                                onClick={() => setShowArchiveModal(true)}
                              >
                                Proceder a la Baja Lógica
                              </button>
                            </div>
                          ) : (
                            <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", padding: 20, borderRadius: 12 }}>
                              <h5 style={{ margin: "0 0 6px 0", color: "#065f46", fontSize: 15, fontWeight: 800 }}>
                                Paciente en estado de baja lógica
                              </h5>
                              <p style={{ margin: "0 0 14px 0", fontSize: 13, color: "#047857", lineHeight: 1.5 }}>
                                Motivo: <em>"{selectedPet.archiveReason || "Sin especificar"}"</em>. Puedes reactivar al paciente de inmediato para volver a programar citas.
                              </p>
                              <button
                                className="mq-btn mq-btn-success"
                                onClick={handleRestorePet}
                              >
                                Restaurar y Activar Paciente
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Vista Agenda */}
              {activeClinicView === "agenda" && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <div>
                      <h3 style={{ margin: "0 0 4px 0" }}>Jornada de Citas de Hoy</h3>
                      <span style={{ fontSize: 13, color: "#64748b" }}>Horario de 09:00 a 18:00</span>
                    </div>
                  </div>

                  <div className="mq-calendar-grid">
                    <div className="mq-cal-time-col">
                      <div>09:00</div>
                      <div>09:30</div>
                      <div>10:00</div>
                      <div>10:30</div>
                      <div>11:00</div>
                      <div>11:30</div>
                      <div>12:00</div>
                    </div>

                    <div className="mq-cal-slots-col">
                      {appointments.map((apt) => (
                        <div key={apt.id} className="mq-slot-card">
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                              <strong style={{ fontSize: 15, color: "#0f172a" }}>
                                {apt.time} — {apt.petName} ({apt.species === "dog" ? "🐶 Perro" : "🐱 Gato"})
                              </strong>
                              <span style={{ fontSize: 12, color: "#64748b" }}>· Tutor: {apt.guardianName}</span>
                            </div>
                            <div style={{ fontSize: 13, color: "#475569" }}>
                              Motivo: <strong>{apt.reason}</strong> · {apt.veterinarian} · {apt.room}
                            </div>
                          </div>

                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <select
                              value={apt.status}
                              onChange={(e) =>
                                handleUpdateAptStatus(apt.id, e.target.value as AppointmentMock["status"])
                              }
                              style={{
                                padding: "6px 10px",
                                borderRadius: 8,
                                fontSize: 13,
                                fontWeight: 700,
                                border: "1px solid #cbd5e1",
                                background:
                                  apt.status === "in_consultation"
                                    ? "#e0f2fe"
                                    : apt.status === "waiting_room"
                                    ? "#fef3c7"
                                    : apt.status === "completed"
                                    ? "#ecfdf5"
                                    : "#ffffff",
                              }}
                            >
                              <option value="scheduled">Programada</option>
                              <option value="confirmed">Confirmada</option>
                              <option value="waiting_room">En Sala de Espera (Check-in)</option>
                              <option value="in_consultation">En Consulta Médica</option>
                              <option value="completed">Finalizada</option>
                              <option value="cancelled">Cancelada</option>
                            </select>

                            {apt.status === "waiting_room" && (
                              <button
                                className="mq-btn mq-btn-primary"
                                style={{ padding: "6px 12px", fontSize: 12 }}
                                onClick={() => {
                                  handleUpdateAptStatus(apt.id, "in_consultation");
                                  setActiveClinicView("consulta");
                                }}
                              >
                                Llamar a Consulta
                              </button>
                            )}
                          </div>
                        </div>
                      ))}

                      <div
                        className="mq-slot-card empty"
                        onClick={() => setShowNewAptModal(true)}
                      >
                        + Espacio disponible a las 11:30 — Hacer clic para agendar cita
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Vista Consulta SOAP */}
              {activeClinicView === "consulta" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 24 }}>
                  <div style={{ background: "#ffffff", padding: 24, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
                      <div className="mq-detail-avatar" style={{ width: 56, height: 56, fontSize: 30 }}>
                        {selectedPet.species === "dog" && "🐶"}
                        {selectedPet.species === "cat" && "🐱"}
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 18 }}>{selectedPet.name}</h3>
                        <span style={{ fontSize: 13, color: "#64748b" }}>{selectedPet.breed} · {selectedPet.age}</span>
                      </div>
                    </div>

                    {selectedPet.medicalAlert && (
                      <div className="mq-alert-pill" style={{ width: "100%", boxSizing: "border-box", marginBottom: 16 }}>
                        ⚠️ {selectedPet.medicalAlert}
                      </div>
                    )}

                    <div style={{ fontSize: 13, display: "grid", gap: 8, color: "#475569" }}>
                      <div><strong>Tutor:</strong> {selectedPet.guardian.fullName}</div>
                      <div><strong>Teléfono:</strong> {selectedPet.guardian.phone}</div>
                      <div><strong>Microchip:</strong> {selectedPet.microchip || "No registrado"}</div>
                      <div><strong>Último peso:</strong> {selectedPet.weightKg} kg</div>
                    </div>

                    <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#0c4a6e", textTransform: "uppercase" }}>
                        Historial de Médicos Tratantes:
                      </span>
                      <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                        {selectedPet.consultations.slice(0, 3).map((c) => (
                          <div key={c.id} style={{ background: "#f8fafc", padding: "8px 12px", borderRadius: 8, fontSize: 12, border: "1px solid #f1f5f9" }}>
                            <div style={{ fontWeight: 700, color: "#0f172a" }}>🩺 {c.veterinarian}</div>
                            <div style={{ color: "#64748b", fontSize: 11 }}>{c.date} · {c.reason}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ background: "#ffffff", padding: 28, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                    <div style={{ marginBottom: 20 }}>
                      <h3 style={{ margin: "0 0 4px 0", fontSize: 18, color: "#0c4a6e" }}>
                        Registro Clínico Estructurado (Método SOAP)
                      </h3>
                      <span style={{ fontSize: 13, color: "#64748b" }}>
                        Estación de consulta veterinaria y emisión de receta médica en consultorio.
                      </span>
                    </div>

                    <form onSubmit={handleSaveSoap} style={{ display: "grid", gap: 20 }}>
                      {/* SELECTOR DEL MÉDICO VETERINARIO TRATANTE */}
                      <div style={{ background: "#f0f9ff", border: "1.5px solid #bae6fd", borderRadius: 14, padding: "16px 18px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                          <label style={{ fontSize: 13, fontWeight: 800, color: "#0369a1", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                            🩺 Médico Veterinario Tratante (Responsable de la Atención)
                          </label>
                          <span style={{ fontSize: 11, background: "#e0f2fe", color: "#0284c7", padding: "3px 10px", borderRadius: 12, fontWeight: 800 }}>
                            Staff Clínico
                          </span>
                        </div>

                        <select
                          value={soapForm.doctorId}
                          onChange={(e) => setSoapForm({ ...soapForm, doctorId: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "11px 14px",
                            borderRadius: 10,
                            border: "1.5px solid #7dd3fc",
                            background: "#ffffff",
                            fontSize: 14,
                            fontWeight: 700,
                            color: "#0c4a6e",
                            outline: "none",
                            marginBottom: 12,
                            cursor: "pointer",
                          }}
                        >
                          {doctors.map((doc) => (
                            <option key={doc.id} value={doc.id}>
                              {doc.avatarEmoji} {doc.fullName} — {doc.collegiateNumber} ({doc.specialty} · {doc.room})
                            </option>
                          ))}
                        </select>

                        {/* Tarjeta de resumen del Doctor seleccionado */}
                        {(() => {
                          const activeDoc: DoctorMock =
                            doctors.find((d) => d.id === soapForm.doctorId) ??
                            doctors[0] ??
                            (INITIAL_DOCTORS[0] as DoctorMock);
                          return (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#ffffff", padding: "12px 16px", borderRadius: 10, border: "1px solid #e0f2fe" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <div style={{ fontSize: 26, width: 44, height: 44, borderRadius: 10, background: "#e0f2fe", display: "grid", placeItems: "center" }}>
                                  {activeDoc.avatarEmoji}
                                </div>
                                <div>
                                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{activeDoc.fullName}</div>
                                  <div style={{ fontSize: 12, color: "#64748b" }}>
                                    <strong style={{ color: "#0284c7" }}>{activeDoc.collegiateNumber}</strong> · {activeDoc.specialty}
                                  </div>
                                </div>
                              </div>
                              <div style={{ textAlign: "right" }}>
                                <div style={{ fontSize: 13, fontWeight: 800, color: "#0f766e" }}>📍 {activeDoc.room}</div>
                                <div style={{ fontSize: 11, color: "#64748b" }}>{activeDoc.schedule}</div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      <div className="mq-form-group">
                        <label>S — Subjetivo (Motivo de consulta reportado por el tutor)</label>
                        <textarea
                          rows={2}
                          value={soapForm.reason}
                          onChange={(e) => setSoapForm({ ...soapForm, reason: e.target.value })}
                          required
                        />
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                        <div className="mq-form-group">
                          <label>O — Peso (kg)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={soapForm.weight}
                            onChange={(e) => setSoapForm({ ...soapForm, weight: e.target.value })}
                            required
                          />
                        </div>
                        <div className="mq-form-group">
                          <label>Temp (°C)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={soapForm.temp}
                            onChange={(e) => setSoapForm({ ...soapForm, temp: e.target.value })}
                            required
                          />
                        </div>
                        <div className="mq-form-group">
                          <label>Frec. Cardíaca (lpm)</label>
                          <input
                            type="number"
                            value={soapForm.heartRate}
                            onChange={(e) => setSoapForm({ ...soapForm, heartRate: e.target.value })}
                            required
                          />
                        </div>
                      </div>

                      <div className="mq-form-group">
                        <label>A — Análisis & Diagnóstico (CIE-Vet / Evaluación médica)</label>
                        <textarea
                          rows={2}
                          value={soapForm.diagnosis}
                          onChange={(e) => setSoapForm({ ...soapForm, diagnosis: e.target.value })}
                          required
                        />
                      </div>

                      <div className="mq-form-group">
                        <label>P — Plan Terapéutico, Medicación & Receta Médica</label>
                        <textarea
                          rows={3}
                          value={soapForm.treatment}
                          onChange={(e) => setSoapForm({ ...soapForm, treatment: e.target.value })}
                          required
                        />
                      </div>

                      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                        <button
                          type="button"
                          className="mq-btn mq-btn-secondary"
                          onClick={() => setActiveClinicView("pacientes")}
                        >
                          Cancelar
                        </button>
                        <button type="submit" className="mq-btn mq-btn-primary">
                          ✓ Guardar Atención en Historia Clínica
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Vista Doctores Veterinarios (Staff Médico) */}
              {activeClinicView === "doctores" && (
                <div style={{ display: "grid", gap: 24 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 18, color: "#0c4a6e" }}>
                        Staff Médico Veterinario & Disponibilidad
                      </h3>
                      <span style={{ fontSize: 13, color: "#64748b" }}>
                        Control de colegiaturas (CMVP), consultorios asignados y estado en tiempo real.
                      </span>
                    </div>
                    <button
                      className="mq-btn mq-btn-primary"
                      onClick={() => setShowNewDoctorModal(true)}
                    >
                      + Nuevo Doctor Veterinario
                    </button>
                  </div>

                  <div className="mq-doctors-grid">
                    {doctors.map((doc) => (
                      <div key={doc.id} className="mq-doctor-card">
                        <div className="mq-doctor-header">
                          <div className="mq-doctor-avatar">{doc.avatarEmoji}</div>
                          <div>
                            <h4 className="mq-doctor-name">{doc.fullName}</h4>
                            <span className="mq-doctor-cmvp">{doc.collegiateNumber}</span>
                            <div className="mq-doctor-specialty">{doc.specialty}</div>
                          </div>
                        </div>

                        <div className="mq-doctor-meta">
                          <div>Consultorio: <strong>{doc.room}</strong></div>
                          <div>Horario: <strong>{doc.schedule}</strong></div>
                          <div>Celular: <strong>{doc.phone}</strong></div>
                          <div>Atenciones hoy: <strong style={{ color: "#0284c7" }}>{doc.patientsToday} pacientes</strong></div>
                        </div>

                        <div className="mq-doctor-footer">
                          <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>Disponibilidad:</span>
                          <select
                            className="mq-doctor-status-select"
                            value={doc.status}
                            onChange={(e) => handleToggleDoctorStatus(doc.id, e.target.value as DoctorMock["status"])}
                          >
                            <option value="available">🟢 Disponible</option>
                            <option value="in_consultation">🟡 En Consulta</option>
                            <option value="in_surgery">🔴 En Quirófano</option>
                            <option value="off_duty">⚪ Fuera de Turno</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vista Métricas con Gráficos Visuales */}
              {activeClinicView === "metricas" && (
                <div style={{ display: "grid", gap: 24 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>PACIENTES ACTIVOS</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0284c7", marginTop: 4 }}>
                        {pets.filter((p) => p.status === "active").length}
                      </div>
                      <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>+12% este mes</span>
                    </div>

                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>CITAS HOY</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0c4a6e", marginTop: 4 }}>
                        {appointments.length}
                      </div>
                      <span style={{ fontSize: 12, color: "#64748b" }}>1 en curso · 1 en espera</span>
                    </div>

                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>BAJAS LÓGICAS</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#991b1b", marginTop: 4 }}>
                        {pets.filter((p) => p.status === "archived").length}
                      </div>
                      <span style={{ fontSize: 12, color: "#64748b" }}>Historial resguardado</span>
                    </div>

                    <div style={{ background: "#fff", padding: 20, borderRadius: 16, border: "1px solid #e2e8f0" }}>
                      <span style={{ fontSize: 13, color: "#64748b", fontWeight: 700 }}>RECORDATORIOS WHATSAPP</span>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0d9488", marginTop: 4 }}>
                        18
                      </div>
                      <span style={{ fontSize: 12, color: "#0d9488", fontWeight: 700 }}>Enviados automáticamente</span>
                    </div>
                  </div>

                  {/* GRÁFICO 1: EVOLUCIÓN SEMANAL DE ATENCIONES (SVG) */}
                  <div className="mq-chart-card">
                    <div className="mq-chart-header">
                      <div>
                        <h4 className="mq-chart-title">Evolución Semanal de Atenciones & Consultas</h4>
                        <span className="mq-chart-subtitle">Volumen diario de pacientes recibidos en consultorios y cirugías</span>
                      </div>
                      <div className="mq-chart-badge">
                        ↑ +18.4% vs semana previa
                      </div>
                    </div>

                    <div className="mq-chart-svg-wrapper">
                      <svg viewBox="0 0 700 200" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                        <defs>
                          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.00" />
                          </linearGradient>
                        </defs>

                        {/* Líneas guía horizontales */}
                        <line x1="40" y1="30" x2="680" y2="30" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                        <line x1="40" y1="75" x2="680" y2="75" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                        <line x1="40" y1="120" x2="680" y2="120" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                        <line x1="40" y1="165" x2="680" y2="165" stroke="#e2e8f0" strokeWidth="1.5" />

                        {/* Etiquetas eje Y */}
                        <text x="10" y="34" fontSize="11" fill="#94a3b8" fontWeight="600">50</text>
                        <text x="10" y="79" fontSize="11" fill="#94a3b8" fontWeight="600">35</text>
                        <text x="10" y="124" fontSize="11" fill="#94a3b8" fontWeight="600">20</text>
                        <text x="10" y="169" fontSize="11" fill="#94a3b8" fontWeight="600">0</text>

                        {/* Área sombreada */}
                        <path
                          d="M 60 135 L 160 110 L 260 75 L 360 95 L 460 50 L 560 35 L 660 120 L 660 165 L 60 165 Z"
                          fill="url(#chartGradient)"
                        />

                        {/* Línea principal */}
                        <path
                          d="M 60 135 L 160 110 L 260 75 L 360 95 L 460 50 L 560 35 L 660 120"
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Puntos y valores */}
                        {[
                          { day: "Lun", val: 14, x: 60, y: 135 },
                          { day: "Mar", val: 22, x: 160, y: 110 },
                          { day: "Mié", val: 31, x: 260, y: 75 },
                          { day: "Jue", val: 26, x: 360, y: 95 },
                          { day: "Vie", val: 38, x: 460, y: 50 },
                          { day: "Sáb", val: 45, x: 560, y: 35 },
                          { day: "Dom", val: 19, x: 660, y: 120 },
                        ].map((pt, idx) => (
                          <g key={idx}>
                            <circle cx={pt.x} cy={pt.y} r="5" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />
                            <text x={pt.x} y={pt.y - 10} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
                              {pt.val}
                            </text>
                            <text x={pt.x} y="185" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
                              {pt.day}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>
                  </div>

                  {/* DISTRIBUCIÓN POR ESPECIALIDAD Y POBLACIÓN POR ESPECIE */}
                  <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>
                    <div className="mq-chart-card">
                      <div className="mq-chart-header">
                        <div>
                          <h4 className="mq-chart-title">Distribución por Especialidad Médica</h4>
                          <span className="mq-chart-subtitle">Consultas registradas este mes en el centro</span>
                        </div>
                      </div>

                      <div className="mq-progress-row">
                        <div className="mq-progress-label">
                          <span>Vacunación & Medicina Preventiva</span>
                          <strong style={{ color: "#0284c7" }}>38% (142 citas)</strong>
                        </div>
                        <div className="mq-progress-track">
                          <div className="mq-progress-fill" style={{ width: "38%", background: "#0284c7" }} />
                        </div>
                      </div>

                      <div className="mq-progress-row">
                        <div className="mq-progress-label">
                          <span>Dermatología & Alergología</span>
                          <strong style={{ color: "#0d9488" }}>28% (105 citas)</strong>
                        </div>
                        <div className="mq-progress-track">
                          <div className="mq-progress-fill" style={{ width: "28%", background: "#0d9488" }} />
                        </div>
                      </div>

                      <div className="mq-progress-row">
                        <div className="mq-progress-label">
                          <span>Cirugía & Traumatología</span>
                          <strong style={{ color: "#f59e0b" }}>18% (67 citas)</strong>
                        </div>
                        <div className="mq-progress-track">
                          <div className="mq-progress-fill" style={{ width: "18%", background: "#f59e0b" }} />
                        </div>
                      </div>

                      <div className="mq-progress-row">
                        <div className="mq-progress-label">
                          <span>Odontología & Limpieza</span>
                          <strong style={{ color: "#8b5cf6" }}>10% (37 citas)</strong>
                        </div>
                        <div className="mq-progress-track">
                          <div className="mq-progress-fill" style={{ width: "10%", background: "#8b5cf6" }} />
                        </div>
                      </div>

                      <div className="mq-progress-row">
                        <div className="mq-progress-label">
                          <span>Urgencias & Cuidados Críticos</span>
                          <strong style={{ color: "#ef4444" }}>6% (22 citas)</strong>
                        </div>
                        <div className="mq-progress-track">
                          <div className="mq-progress-fill" style={{ width: "6%", background: "#ef4444" }} />
                        </div>
                      </div>
                    </div>

                    <div className="mq-chart-card">
                      <div className="mq-chart-header">
                        <div>
                          <h4 className="mq-chart-title">Pacientes por Especie</h4>
                          <span className="mq-chart-subtitle">Población animal atendida en la clínica</span>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                        <div style={{ background: "#f0f9ff", padding: 14, borderRadius: 12, border: "1px solid #bae6fd" }}>
                          <span style={{ fontSize: 24 }}>🐶</span>
                          <div style={{ fontSize: 22, fontWeight: 900, color: "#0369a1", marginTop: 4 }}>64%</div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#0284c7" }}>Caninos (908)</span>
                        </div>

                        <div style={{ background: "#f0fdfa", padding: 14, borderRadius: 12, border: "1px solid #99f6e4" }}>
                          <span style={{ fontSize: 24 }}>🐱</span>
                          <div style={{ fontSize: 22, fontWeight: 900, color: "#0f766e", marginTop: 4 }}>30%</div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#0d9488" }}>Felinos (426)</span>
                        </div>

                        <div style={{ background: "#fefce8", padding: 14, borderRadius: 12, border: "1px solid #fef08a" }}>
                          <span style={{ fontSize: 24 }}>🦜</span>
                          <div style={{ fontSize: 22, fontWeight: 900, color: "#854d0e", marginTop: 4 }}>4%</div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#a16207" }}>Aves (57)</span>
                        </div>

                        <div style={{ background: "#fdf4ff", padding: 14, borderRadius: 12, border: "1px solid #f5d0fe" }}>
                          <span style={{ fontSize: 24 }}>🦎</span>
                          <div style={{ fontSize: 22, fontWeight: 900, color: "#86198f", marginTop: 4 }}>2%</div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "#a21caf" }}>Exóticos (29)</span>
                        </div>
                      </div>

                      <div style={{ marginTop: 16, background: "#f8fafc", padding: 12, borderRadius: 10, fontSize: 12, color: "#64748b", border: "1px solid #e2e8f0" }}>
                        ✓ <strong>Fidelidad clínica:</strong> 94% de tutores asisten puntualmente gracias a los recordatorios por WhatsApp.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================= */}
              {/* VISTA 1: GESTIÓN DE USUARIOS Y ROLES (ADMIN DE CLÍNICA) */}
              {/* ======================================================= */}
              {activeClinicView === "usuarios" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">Colaboradores de la Clínica</span>
                        <span className="mq-metric-icon">👥</span>
                      </div>
                      <div className="mq-metric-value">{clinicUsers.length}</div>
                      <div className="mq-metric-sub">Usuarios con acceso activo</div>
                    </div>

                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">Médicos Veterinarios</span>
                        <span className="mq-metric-icon">🩺</span>
                      </div>
                      <div className="mq-metric-value" style={{ color: "#0284c7" }}>
                        {clinicUsers.filter((u) => u.role === "veterinarian").length}
                      </div>
                      <div className="mq-metric-sub">Colegiados con firma SOAP</div>
                    </div>

                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">Recepción & Caja</span>
                        <span className="mq-metric-icon">📋</span>
                      </div>
                      <div className="mq-metric-value" style={{ color: "#b45309" }}>
                        {clinicUsers.filter((u) => u.role === "receptionist").length}
                      </div>
                      <div className="mq-metric-sub">Turno mañana y rotativo</div>
                    </div>

                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">Capacidad del Plan</span>
                        <span className="mq-metric-icon">⚡</span>
                      </div>
                      <div className="mq-metric-value" style={{ color: "#16a34a" }}>
                        {clinicUsers.length} / 10
                      </div>
                      <div className="mq-metric-sub">Licencias en Plan Pro</div>
                    </div>
                  </div>

                  <div className="mq-users-card">
                    <div style={{ padding: "20px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <h3 style={{ margin: "0 0 4px 0", fontSize: 17, color: "#0f172a" }}>
                          Equipo y Roles de Acceso — Centro Veterinario San Francisco
                        </h3>
                        <span style={{ fontSize: 13, color: "#64748b" }}>
                          Solo el Administrador de la clínica puede crear usuarios, asignar roles y gestionar permisos de acceso.
                        </span>
                      </div>
                      <button
                        className="mq-btn mq-btn-primary"
                        onClick={() => setShowNewUserModal(true)}
                      >
                        + Invitar / Nuevo Colaborador
                      </button>
                    </div>

                    <div style={{ overflowX: "auto" }}>
                      <table className="mq-table">
                        <thead>
                          <tr>
                            <th>Colaborador</th>
                            <th>Rol Institucional</th>
                            <th>Especialidad / Cargo</th>
                            <th>Contacto</th>
                            <th>Última Conexión</th>
                            <th>Estado</th>
                            <th style={{ textAlign: "right" }}>Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {clinicUsers.map((user) => (
                            <tr key={user.id}>
                              <td>
                                <div className="mq-user-cell">
                                  <div className="mq-user-avatar-sm">{user.avatarEmoji}</div>
                                  <div>
                                    <strong style={{ color: "#0f172a", display: "block" }}>{user.fullName}</strong>
                                    <span style={{ fontSize: 12, color: "#64748b" }}>{user.email}</span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                {user.role === "clinic_admin" && (
                                  <span className="mq-role-badge admin">🏥 Admin Clínica</span>
                                )}
                                {user.role === "veterinarian" && (
                                  <span className="mq-role-badge vet">🩺 Médico Vet</span>
                                )}
                                {user.role === "receptionist" && (
                                  <span className="mq-role-badge reception">📋 Recepción & Caja</span>
                                )}
                              </td>
                              <td>
                                <span style={{ fontSize: 13, color: "#334155", fontWeight: 600 }}>
                                  {user.specialtyOrTitle}
                                </span>
                              </td>
                              <td>
                                <span style={{ fontSize: 12, color: "#64748b" }}>{user.phone}</span>
                              </td>
                              <td>
                                <span style={{ fontSize: 12, color: "#475569" }}>{user.lastLogin}</span>
                              </td>
                              <td>
                                <span
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 800,
                                    padding: "3px 9px",
                                    borderRadius: 10,
                                    background: user.status === "active" ? "#ecfdf5" : "#fee2e2",
                                    color: user.status === "active" ? "#065f46" : "#b91c1c",
                                  }}
                                >
                                  {user.status === "active" ? "● Activo" : "● Suspendido"}
                                </span>
                              </td>
                              <td style={{ textAlign: "right" }}>
                                <div style={{ display: "inline-flex", gap: 6 }}>
                                  <button
                                    className="mq-btn mq-btn-secondary"
                                    style={{ padding: "4px 10px", fontSize: 12 }}
                                    onClick={() => handleToggleClinicUserStatus(user.id)}
                                    title="Modificar acceso al sistema"
                                  >
                                    {user.status === "active" ? "Suspender" : "Reactivar"}
                                  </button>
                                  <button
                                    className="mq-btn mq-btn-secondary"
                                    style={{ padding: "4px 10px", fontSize: 12 }}
                                    onClick={() => showToast(`✓ Credenciales reenviadas al correo de ${user.fullName}.`)}
                                    title="Reenviar acceso"
                                  >
                                    ✉️ Clave
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================= */}
              {/* VISTA 2: SALA DE ESPERA & TRIAJE (RECEPCIÓN Y CAJA)     */}
              {/* ======================================================= */}
              {activeClinicView === "sala_espera" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">En Sala de Espera</span>
                        <span className="mq-metric-icon">⏱️</span>
                      </div>
                      <div className="mq-metric-value" style={{ color: "#d97706" }}>
                        {waitlist.filter((w) => w.status === "waiting").length}
                      </div>
                      <div className="mq-metric-sub">Pacientes aguardando turno</div>
                    </div>

                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">Tiempo Promedio</span>
                        <span className="mq-metric-icon">⏳</span>
                      </div>
                      <div className="mq-metric-value">12 min</div>
                      <div className="mq-metric-sub">Tasa de atención óptima</div>
                    </div>

                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">En Consulta Ahora</span>
                        <span className="mq-metric-icon">🩺</span>
                      </div>
                      <div className="mq-metric-value" style={{ color: "#0284c7" }}>
                        {waitlist.filter((w) => w.status === "in_consultation").length}
                      </div>
                      <div className="mq-metric-sub">Atenciones en consultorio</div>
                    </div>

                    <div className="mq-metric-card">
                      <div className="mq-metric-head">
                        <span className="mq-metric-title">Atenciones Hoy</span>
                        <span className="mq-metric-icon">✓</span>
                      </div>
                      <div className="mq-metric-value" style={{ color: "#16a34a" }}>18</div>
                      <div className="mq-metric-sub">Consultas completadas</div>
                    </div>
                  </div>

                  <div className="mq-waitlist-grid">
                    {waitlist.map((item) => (
                      <div key={item.id} className="mq-wait-card">
                        <div className="mq-wait-header">
                          <span className="mq-wait-time">Turno #{item.orderNumber} · {item.arrivalTime}</span>
                          <span className={`mq-wait-status-tag ${item.status}`}>
                            {item.status === "waiting" && "🟡 Esperando Turno"}
                            {item.status === "in_consultation" && "🟢 En Consulta"}
                          </span>
                        </div>

                        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                          <span style={{ fontSize: 32 }}>
                            {item.species === "dog" ? "🐶" : "🐱"}
                          </span>
                          <div>
                            <h4 style={{ margin: 0, fontSize: 16, color: "#0f172a" }}>{item.petName}</h4>
                            <span style={{ fontSize: 12, color: "#64748b" }}>
                              {item.breed} · Tutor: <strong>{item.guardianName}</strong>
                            </span>
                          </div>
                        </div>

                        <div style={{ background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12, color: "#475569" }}>
                          <div><strong>Motivo:</strong> {item.reason}</div>
                          <div style={{ marginTop: 4 }}>
                            <strong>Asignado:</strong> {item.assignedDoctor} ({item.room})
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                          {item.status === "waiting" ? (
                            <button
                              className="mq-btn mq-btn-primary"
                              style={{ width: "100%", justifyContent: "center", fontSize: 13 }}
                              onClick={() => handleCallWaitingPatient(item.id)}
                            >
                              🔔 Llamar a Consultorio
                            </button>
                          ) : (
                            <button
                              className="mq-btn mq-btn-secondary"
                              style={{ width: "100%", justifyContent: "center", fontSize: 13 }}
                              onClick={() => showToast(`✓ Atención de ${item.petName} finalizada.`)}
                            >
                              ✓ Finalizar Consulta
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ======================================================= */}
              {/* VISTA 3: CAJA Y FACTURACIÓN (RECEPCIÓN Y CAJA)          */}
              {/* ======================================================= */}
              {activeClinicView === "caja" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div className="mq-cashier-summary">
                    <div className="mq-cashier-kpi">
                      <span>Total Facturado Hoy</span>
                      <h3 style={{ color: "#0284c7" }}>S/. 1,480.00</h3>
                      <div style={{ fontSize: 12, color: "#16a34a", marginTop: 4, fontWeight: 700 }}>
                        ✓ 14 comprobantes emitidos
                      </div>
                    </div>

                    <div className="mq-cashier-kpi">
                      <span>Cobros con Yape / Plin</span>
                      <h3 style={{ color: "#7c3aed" }}>S/. 620.00</h3>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                        Billeteras digitales QR
                      </div>
                    </div>

                    <div className="mq-cashier-kpi">
                      <span>Pendiente por Cobrar</span>
                      <h3 style={{ color: "#d97706" }}>
                        S/. {invoices.filter((i) => i.status === "pending").reduce((acc, i) => acc + i.amountPen, 0).toFixed(2)}
                      </h3>
                      <div style={{ fontSize: 12, color: "#d97706", marginTop: 4, fontWeight: 700 }}>
                        {invoices.filter((i) => i.status === "pending").length} orden(es) en espera
                      </div>
                    </div>
                  </div>

                  <div className="mq-users-card">
                    <div style={{ padding: "18px 24px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h3 style={{ margin: 0, fontSize: 17, color: "#0f172a" }}>
                        Órdenes de Atención Médica & Medicamentos para Cobro
                      </h3>
                      <span style={{ fontSize: 12, color: "#64748b" }}>Caja 1 · Turno Mañana</span>
                    </div>

                    <table className="mq-table">
                      <thead>
                        <tr>
                          <th>Comprobante</th>
                          <th>Mascota & Tutor</th>
                          <th>Concepto Médico / Receta</th>
                          <th>Médico Tratante</th>
                          <th>Monto</th>
                          <th>Método de Pago</th>
                          <th>Estado</th>
                          <th style={{ textAlign: "right" }}>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((inv) => (
                          <tr key={inv.id}>
                            <td>
                              <strong style={{ color: "#0284c7" }}>{inv.orderNumber}</strong>
                              <div style={{ fontSize: 11, color: "#64748b" }}>{inv.time}</div>
                            </td>
                            <td>
                              <strong>{inv.petName}</strong>
                              <div style={{ fontSize: 12, color: "#64748b" }}>Tutor: {inv.guardianName}</div>
                            </td>
                            <td style={{ fontSize: 13, color: "#334155" }}>{inv.concept}</td>
                            <td style={{ fontSize: 12, color: "#0f172a", fontWeight: 600 }}>{inv.doctorName}</td>
                            <td>
                              <strong style={{ fontSize: 15, color: "#0f172a" }}>
                                S/. {inv.amountPen.toFixed(2)}
                              </strong>
                            </td>
                            <td>
                              <span style={{ fontSize: 12, background: "#f1f5f9", padding: "3px 8px", borderRadius: 6, fontWeight: 600 }}>
                                {inv.method}
                              </span>
                            </td>
                            <td>
                              <span
                                style={{
                                  fontSize: 11,
                                  fontWeight: 800,
                                  padding: "3px 8px",
                                  borderRadius: 10,
                                  background: inv.status === "paid" ? "#dcfce7" : "#fef3c7",
                                  color: inv.status === "paid" ? "#15803d" : "#b45309",
                                }}
                              >
                                {inv.status === "paid" ? "✓ Pagado" : "⏳ Por Cobrar"}
                              </span>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              {inv.status === "pending" ? (
                                <button
                                  className="mq-btn mq-btn-primary"
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() => handlePayInvoice(inv.id)}
                                >
                                  💳 Cobrar Ahora
                                </button>
                              ) : (
                                <button
                                  className="mq-btn mq-btn-secondary"
                                  style={{ padding: "6px 12px", fontSize: 12 }}
                                  onClick={() => showToast(`✓ Imprimiendo boleta electrónica ${inv.orderNumber}.`)}
                                >
                                  🖨️ Boleta
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ======================================================= */}
              {/* VISTA 4: HOSPITALIZACIÓN Y UCI (MÉDICO VETERINARIO)     */}
              {/* ======================================================= */}
              {activeClinicView === "hospitalizacion" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", padding: "16px 20px", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <h4 style={{ margin: "0 0 4px 0", fontSize: 16, color: "#0369a1" }}>
                        Pabellón de Internamiento & Cuidados Intensivos
                      </h4>
                      <span style={{ fontSize: 13, color: "#0c4a6e" }}>
                        Monitoreo continuo de fluidoterapia, signos vitales y administración de fármacos bajo supervisión médica.
                      </span>
                    </div>
                    <button
                      className="mq-btn mq-btn-primary"
                      onClick={() => showToast("✓ Formulario de internamiento abierto.")}
                    >
                      + Internar Paciente
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(460px, 1fr))", gap: 20 }}>
                    {hospitalizedPets.map((hosp) => (
                      <div key={hosp.id} className="mq-wait-card" style={{ padding: 22 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ background: "#e0f2fe", color: "#0369a1", fontWeight: 800, padding: "3px 10px", borderRadius: 8, fontSize: 12 }}>
                            🏥 {hosp.cage}
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 800, padding: "3px 8px", borderRadius: 10, background: hosp.status === "stable" ? "#dcfce7" : "#fef3c7", color: hosp.status === "stable" ? "#166534" : "#9a3412" }}>
                            ● {hosp.status === "stable" ? "Estable" : "En Recuperación"}
                          </span>
                        </div>

                        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                          <span style={{ fontSize: 36 }}>{hosp.species === "dog" ? "🐶" : "🐱"}</span>
                          <div>
                            <h3 style={{ margin: "0 0 2px 0", fontSize: 18, color: "#0f172a" }}>{hosp.petName}</h3>
                            <span style={{ fontSize: 13, color: "#64748b" }}>{hosp.breed} · A cargo: <strong>{hosp.doctorInCharge}</strong></span>
                          </div>
                        </div>

                        <div style={{ background: "#f8fafc", padding: 12, borderRadius: 10, fontSize: 13, color: "#334155" }}>
                          <div><strong>Diagnóstico:</strong> {hosp.diagnosis}</div>
                          <div style={{ marginTop: 6 }}><strong>Fluidoterapia:</strong> {hosp.fluidTherapy}</div>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, textAlign: "center" }}>
                          <div style={{ background: "#f1f5f9", padding: 8, borderRadius: 8 }}>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>Temperatura</div>
                            <strong style={{ fontSize: 13, color: "#0f172a" }}>{hosp.vitalSigns.temp}</strong>
                          </div>
                          <div style={{ background: "#f1f5f9", padding: 8, borderRadius: 8 }}>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>Frecuencia</div>
                            <strong style={{ fontSize: 13, color: "#0f172a" }}>{hosp.vitalSigns.heartRate}</strong>
                          </div>
                          <div style={{ background: "#f1f5f9", padding: 8, borderRadius: 8 }}>
                            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>Peso actual</div>
                            <strong style={{ fontSize: 13, color: "#0f172a" }}>{hosp.vitalSigns.weight}</strong>
                          </div>
                        </div>

                        <div style={{ background: "#fef3c7", border: "1px solid #fde68a", padding: "10px 14px", borderRadius: 8, fontSize: 12, color: "#92400e", display: "flex", alignItems: "center", gap: 8 }}>
                          <span>⏰</span>
                          <strong>Próxima medicación:</strong> {hosp.nextMedication}
                        </div>

                        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                          <button
                            className="mq-btn mq-btn-primary"
                            style={{ flex: 1, justifyContent: "center", fontSize: 12 }}
                            onClick={() => showToast(`✓ Nota médica agregada a la ficha de ${hosp.petName}.`)}
                          >
                            + Evolución Médica
                          </button>
                          <button
                            className="mq-btn mq-btn-secondary"
                            style={{ flex: 1, justifyContent: "center", fontSize: 12 }}
                            onClick={() => showToast(`✓ Signos vitales actualizados.`)}
                          >
                            🩺 Actualizar Triage
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 4. PORTAL DEL TUTOR / CLIENTE (DUEÑO DE MASCOTA)                   */}
      {/* =================================================================== */}
      {currentUserRole === "guardian" && (
        <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif" }}>
          {/* Header Superior del Portal del Tutor */}
          <header style={{ background: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 26 }}>🐾</span>
              <div>
                <strong style={{ fontSize: 16, color: "#0f172a" }}>VetCloud · Portal Mi Mascota</strong>
                <span style={{ fontSize: 12, color: "#64748b", display: "block" }}>
                  Centro Veterinario San Francisco · Sede Miraflores
                </span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#fef2f2", padding: "6px 12px", borderRadius: 8, border: "1px solid #fecaca" }}>
                <span style={{ fontSize: 14 }}>🚨</span>
                <span style={{ fontSize: 12, color: "#991b1b", fontWeight: 700 }}>
                  Urgencias 24h: <strong>(01) 480-1234</strong>
                </span>
              </div>

              <div style={{ textAlign: "right" }}>
                <strong style={{ fontSize: 13, color: "#0f172a", display: "block" }}>María Gonzáles</strong>
                <span style={{ fontSize: 11, color: "#64748b" }}>Tutora Registrada</span>
              </div>
              <button
                className="mq-btn mq-btn-secondary"
                onClick={handleLogout}
                style={{ fontSize: 12, padding: "8px 14px" }}
              >
                Cerrar Sesión
              </button>
            </div>
          </header>

          <main className="mq-guardian-portal">
            {/* Banner de Bienvenida y Acceso Rápido */}
            <div className="mq-guardian-banner">
              <div>
                <span style={{ background: "rgba(255,255,255,0.2)", padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Libreta Sanitaria Digital
                </span>
                <h2 style={{ margin: "10px 0 6px 0", fontSize: 24, fontWeight: 900 }}>
                  ¡Hola María! Salud y cuidados de tus mascotas al día 🐶🐱
                </h2>
                <p style={{ margin: 0, fontSize: 14, opacity: 0.95, maxWidth: 640 }}>
                  Revisa los certificados oficiales de vacunación, recetas emitidas por los médicos de Centro Veterinario San Francisco y solicita tus controles online.
                </p>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  className="mq-btn"
                  style={{ background: "#ffffff", color: "#0369a1", fontWeight: 800, padding: "12px 20px", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                  onClick={() => setShowGuardianAptModal(true)}
                >
                  📅 + Agendar Cita Online
                </button>
                <button
                  className="mq-btn"
                  style={{ background: "#22c55e", color: "#ffffff", fontWeight: 800, padding: "12px 18px", border: "none" }}
                  onClick={() => {
                    showToast("💬 Abriendo WhatsApp directo con Recepción (+51 947 538 078)...");
                    window.open("https://wa.me/51947538078?text=Hola,%20soy%20María%20Gonzáles%20tutora%20de%20Max%20y%20Luna.%20Tengo%20una%20consulta.", "_blank");
                  }}
                >
                  💬 WhatsApp Clínica
                </button>
              </div>
            </div>

            {/* Selector de Mascota Activa */}
            <div style={{ marginBottom: 16 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 10 }}>
                Selecciona la Mascota a Consultar:
              </span>
              <div className="mq-pet-selector-bar">
                <button
                  type="button"
                  className={`mq-pet-tab-btn ${guardianActivePet === "max" ? "active" : ""}`}
                  onClick={() => setGuardianActivePet("max")}
                  style={{ flex: 1 }}
                >
                  <div style={{ fontSize: 32, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", background: "#f1f5f9", borderRadius: 12 }}>
                    🐶
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color: "#0f172a" }}>Max</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>Golden Retriever · 4 años · 28.5 kg</div>
                  </div>
                  <span style={{ marginLeft: "auto", background: "#ecfdf5", color: "#065f46", fontWeight: 800, padding: "4px 10px", borderRadius: 12, fontSize: 11 }}>
                    ● Al día
                  </span>
                </button>

                <button
                  type="button"
                  className={`mq-pet-tab-btn ${guardianActivePet === "luna" ? "active" : ""}`}
                  onClick={() => setGuardianActivePet("luna")}
                  style={{ flex: 1 }}
                >
                  <div style={{ fontSize: 32, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", background: "#f1f5f9", borderRadius: 12 }}>
                    🐱
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color: "#0f172a" }}>Luna</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>Siamés · 2 años · 4.2 kg</div>
                  </div>
                  <span style={{ marginLeft: "auto", background: "#fefce8", color: "#854d0e", fontWeight: 800, padding: "4px 10px", borderRadius: 12, fontSize: 11 }}>
                    ⏳ Refuerzo Próximo
                  </span>
                </button>
              </div>
            </div>

            {/* Ficha Resumen de la Mascota Seleccionada */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: "18px 22px", marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                <div>
                  <span style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>Microchip</span>
                  <strong style={{ fontSize: 13, color: "#0f172a" }}>
                    {guardianActivePet === "max" ? "981098102391029" : "981098102391030"}
                  </strong>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>Esterilizado</span>
                  <strong style={{ fontSize: 13, color: "#059669" }}>✓ Sí (Castrado/Esterilizada)</strong>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>Alergias Conocidas</span>
                  <strong style={{ fontSize: 13, color: guardianActivePet === "max" ? "#dc2626" : "#059669" }}>
                    {guardianActivePet === "max" ? "⚠️ Alérgica a Penicilina" : "Ninguna registrada"}
                  </strong>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>Médico de Cabecera</span>
                  <strong style={{ fontSize: 13, color: "#0f172a" }}>Dra. Valeria Morales (CMVP 8492)</strong>
                </div>
              </div>

              <button
                className="mq-btn mq-btn-secondary"
                style={{ fontSize: 12, padding: "8px 14px" }}
                onClick={() => showToast(`✓ Ficha médica completa de ${guardianActivePet === "max" ? "Max" : "Luna"} descargada en PDF.`)}
              >
                📥 Descargar Historial Completo PDF
              </button>
            </div>

            {/* Pestañas de Navegación del Portal del Tutor */}
            <div className="mq-guardian-tabs">
              <button
                type="button"
                className={`mq-guardian-tab-btn ${guardianTab === "carnet" ? "active" : ""}`}
                onClick={() => setGuardianTab("carnet")}
              >
                <span>📘</span> Carnet de Vacunación Oficial
              </button>
              <button
                type="button"
                className={`mq-guardian-tab-btn ${guardianTab === "recetas" ? "active" : ""}`}
                onClick={() => setGuardianTab("recetas")}
              >
                <span>💊</span> Recetas & Tratamientos Activos
              </button>
              <button
                type="button"
                className={`mq-guardian-tab-btn ${guardianTab === "desparasitacion" ? "active" : ""}`}
                onClick={() => setGuardianTab("desparasitacion")}
              >
                <span>🛡️</span> Desparasitación (Interna/Externa)
              </button>
              <button
                type="button"
                className={`mq-guardian-tab-btn ${guardianTab === "citas" ? "active" : ""}`}
                onClick={() => setGuardianTab("citas")}
              >
                <span>📅</span> Mis Citas & Historial
              </button>
              <button
                type="button"
                className={`mq-guardian-tab-btn ${guardianTab === "contacto" ? "active" : ""}`}
                onClick={() => setGuardianTab("contacto")}
              >
                <span>🏥</span> Clínica, Horarios & Urgencias
              </button>
            </div>

            {/* ========================================================= */}
            {/* TAB 1: CARNET DE VACUNACIÓN OFICIAL                      */}
            {/* ========================================================= */}
            {guardianTab === "carnet" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>
                      Carnet de Vacunación Oficial · {guardianActivePet === "max" ? "Max 🐶" : "Luna 🐱"}
                    </h3>
                    <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>
                      Certificado oficial con firma y colegiatura del médico veterinario tratante.
                    </p>
                  </div>
                  <button
                    className="mq-btn mq-btn-secondary"
                    onClick={() => showToast(`✓ Generando Carnet Sanitario Oficial en PDF con firma digital de San Francisco para ${guardianActivePet === "max" ? "Max" : "Luna"}...`)}
                  >
                    📄 Descargar Certificado Sanitario Oficial (PDF)
                  </button>
                </div>

                {guardianActivePet === "max" ? (
                  <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
                      <thead>
                        <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b" }}>
                          <th style={{ padding: "12px 18px" }}>Vacuna</th>
                          <th style={{ padding: "12px 18px" }}>Fecha Aplicación</th>
                          <th style={{ padding: "12px 18px" }}>Próximo Refuerzo</th>
                          <th style={{ padding: "12px 18px" }}>Laboratorio & Lote</th>
                          <th style={{ padding: "12px 18px" }}>Médico Responsable</th>
                          <th style={{ padding: "12px 18px" }}>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0f172a" }}>
                            Séxtuple Canina (DHPPI+L)
                          </td>
                          <td style={{ padding: "14px 18px" }}>15/04/2026</td>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0369a1" }}>15/04/2027</td>
                          <td style={{ padding: "14px 18px", color: "#64748b" }}>Zoetis Vanguard Plus · Lote #Z29481</td>
                          <td style={{ padding: "14px 18px" }}>Dra. Valeria Morales (CMVP 8492)</td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ background: "#ecfdf5", color: "#065f46", padding: "4px 10px", borderRadius: 12, fontWeight: 700, fontSize: 11 }}>
                              ✓ Vigente
                            </span>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0f172a" }}>
                            Antirrábica Anual
                          </td>
                          <td style={{ padding: "14px 18px" }}>10/01/2026</td>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0369a1" }}>10/01/2027</td>
                          <td style={{ padding: "14px 18px", color: "#64748b" }}>Nobivac Rabies · Lote #NB7710</td>
                          <td style={{ padding: "14px 18px" }}>Dra. Valeria Morales (CMVP 8492)</td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ background: "#ecfdf5", color: "#065f46", padding: "4px 10px", borderRadius: 12, fontWeight: 700, fontSize: 11 }}>
                              ✓ Vigente
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0f172a" }}>
                            KC / Tos de las Perreras (Bordetella)
                          </td>
                          <td style={{ padding: "14px 18px" }}>02/09/2026</td>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0369a1" }}>02/09/2027</td>
                          <td style={{ padding: "14px 18px", color: "#64748b" }}>Bronchicine CAe · Lote #BR4421</td>
                          <td style={{ padding: "14px 18px" }}>Dr. Mateo Silva (CMVP 9104)</td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ background: "#ecfdf5", color: "#065f46", padding: "4px 10px", borderRadius: 12, fontWeight: 700, fontSize: 11 }}>
                              ✓ Vigente
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
                      <thead>
                        <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b" }}>
                          <th style={{ padding: "12px 18px" }}>Vacuna</th>
                          <th style={{ padding: "12px 18px" }}>Fecha Aplicación</th>
                          <th style={{ padding: "12px 18px" }}>Próximo Refuerzo</th>
                          <th style={{ padding: "12px 18px" }}>Laboratorio & Lote</th>
                          <th style={{ padding: "12px 18px" }}>Médico Responsable</th>
                          <th style={{ padding: "12px 18px" }}>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: "1px solid #f1f5f9", background: "#fefce8" }}>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#854d0e" }}>
                            Triple Felina (Panleucopenia, Rinotraqueítis, Calicivirus)
                          </td>
                          <td style={{ padding: "14px 18px" }}>30/10/2025</td>
                          <td style={{ padding: "14px 18px", fontWeight: 800, color: "#b45309" }}>30/10/2026 (HOY)</td>
                          <td style={{ padding: "14px 18px", color: "#64748b" }}>Felocell 4 · Por asignar lote</td>
                          <td style={{ padding: "14px 18px" }}>Dr. Mateo Silva (CMVP 9104)</td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ background: "#fef08a", color: "#854d0e", padding: "4px 10px", borderRadius: 12, fontWeight: 800, fontSize: 11 }}>
                              ⏳ Refuerzo Hoy
                            </span>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0f172a" }}>
                            Leucemia Felina (FeLV)
                          </td>
                          <td style={{ padding: "14px 18px" }}>12/03/2026</td>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0369a1" }}>12/03/2027</td>
                          <td style={{ padding: "14px 18px", color: "#64748b" }}>Leucogen Virbac · Lote #VG881</td>
                          <td style={{ padding: "14px 18px" }}>Dra. Valeria Morales (CMVP 8492)</td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ background: "#ecfdf5", color: "#065f46", padding: "4px 10px", borderRadius: 12, fontWeight: 700, fontSize: 11 }}>
                              ✓ Vigente
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0f172a" }}>
                            Antirrábica Felina
                          </td>
                          <td style={{ padding: "14px 18px" }}>15/01/2026</td>
                          <td style={{ padding: "14px 18px", fontWeight: 700, color: "#0369a1" }}>15/01/2027</td>
                          <td style={{ padding: "14px 18px", color: "#64748b" }}>Defensor 3 · Lote #DF102</td>
                          <td style={{ padding: "14px 18px" }}>Dra. Valeria Morales (CMVP 8492)</td>
                          <td style={{ padding: "14px 18px" }}>
                            <span style={{ background: "#ecfdf5", color: "#065f46", padding: "4px 10px", borderRadius: 12, fontWeight: 700, fontSize: 11 }}>
                              ✓ Vigente
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB 2: RECETAS & TRATAMIENTOS ACTIVOS                    */}
            {/* ========================================================= */}
            {guardianTab === "recetas" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>
                      Recetas Médicas & Indicaciones · {guardianActivePet === "max" ? "Max 🐶" : "Luna 🐱"}
                    </h3>
                    <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>
                      Medicamentos vigentes prescritos con horario, posología exacta y cuidados especiales.
                    </p>
                  </div>
                  <button
                    className="mq-btn mq-btn-secondary"
                    onClick={() => showToast(`✓ Descargando Receta Digital Oficial en PDF con sello del CMVP...`)}
                  >
                    📥 Descargar Receta Digital Oficial (PDF)
                  </button>
                </div>

                {guardianActivePet === "max" ? (
                  <div className="mq-rx-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #e0f2fe", paddingBottom: 14 }}>
                      <div>
                        <span style={{ fontSize: 11, background: "#dbeafe", color: "#1e40af", fontWeight: 800, padding: "3px 8px", borderRadius: 6, textTransform: "uppercase" }}>
                          Tratamiento Activo
                        </span>
                        <h4 style={{ margin: "8px 0 2px 0", fontSize: 16, color: "#0f172a" }}>
                          Diagnóstico: Gastroenteritis aguda bacteriana leve
                        </h4>
                        <span style={{ fontSize: 12, color: "#64748b" }}>
                          Prescrita el 28/10/2026 · Dra. Valeria Morales (CMVP 8492)
                        </span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: 12, color: "#0369a1", fontWeight: 700 }}>
                          Válido hasta: 05/11/2026
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "grid", gap: 14 }}>
                      <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, borderLeft: "4px solid #0284c7" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <strong style={{ fontSize: 14, color: "#0f172a" }}>
                            1. Amoxicilina + Ácido Clavulánico 250mg/5ml (Suspensión oral)
                          </strong>
                          <span style={{ fontSize: 12, color: "#0284c7", fontWeight: 700 }}>Dosis: 4.5 ml</span>
                        </div>
                        <p style={{ margin: "6px 0 0 0", fontSize: 13, color: "#334155" }}>
                          <strong>Posología:</strong> Administrar 4.5 ml vía oral cada 12 horas por 7 días seguidos (8:00 AM y 8:00 PM). Dar inmediatamente después del alimento.
                        </p>
                      </div>

                      <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, borderLeft: "4px solid #10b981" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <strong style={{ fontSize: 14, color: "#0f172a" }}>
                            2. FloraPet Probióticos Caninos (Sobres monodosis)
                          </strong>
                          <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>Dosis: 1 sobre/día</span>
                        </div>
                        <p style={{ margin: "6px 0 0 0", fontSize: 13, color: "#334155" }}>
                          <strong>Posología:</strong> Espolvorear 1 sobre en el almuerzo durante 10 días continuos para restablecer flora intestinal.
                        </p>
                      </div>
                    </div>

                    <div style={{ background: "#fffbeb", border: "1px solid #fef3c7", padding: 12, borderRadius: 10, fontSize: 12, color: "#92400e" }}>
                      ⚠️ <strong>Cuidados Dietéticos:</strong> Ofrecer dieta blanda de recuperación (pechuga sancochada sin sal con arroz blanco o lata Hill's i/d) en porciones fraccionadas 3 veces al día. Agua fresca a libre disposición. Si presenta vómitos reiterados, contactar inmediatamente a urgencias.
                    </div>
                  </div>
                ) : (
                  <div className="mq-rx-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #e0f2fe", paddingBottom: 14 }}>
                      <div>
                        <span style={{ fontSize: 11, background: "#ecfdf5", color: "#065f46", fontWeight: 800, padding: "3px 8px", borderRadius: 6, textTransform: "uppercase" }}>
                          Preventivo
                        </span>
                        <h4 style={{ margin: "8px 0 2px 0", fontSize: 16, color: "#0f172a" }}>
                          Control Preventivo Anual & Suplementación
                        </h4>
                        <span style={{ fontSize: 12, color: "#64748b" }}>
                          Prescrita el 15/09/2026 · Dr. Mateo Silva (CMVP 9104)
                        </span>
                      </div>
                    </div>

                    <div style={{ background: "#f8fafc", padding: 14, borderRadius: 12, borderLeft: "4px solid #8b5cf6" }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <strong style={{ fontSize: 14, color: "#0f172a" }}>
                          1. Pasta Malte Anti Bolas de Pelo Felina
                        </strong>
                        <span style={{ fontSize: 12, color: "#8b5cf6", fontWeight: 700 }}>2 cm dos veces por semana</span>
                      </div>
                      <p style={{ margin: "6px 0 0 0", fontSize: 13, color: "#334155" }}>
                        Colocar directamente en la patita delantera o boca para prevención de tricobezoares estomacales.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB 3: CONTROL ANTIPARASITARIO                           */}
            {/* ========================================================= */}
            {guardianTab === "desparasitacion" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>
                    Control Antiparasitario Interno & Externo · {guardianActivePet === "max" ? "Max 🐶" : "Luna 🐱"}
                  </h3>
                  <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>
                    Protección contra parásitos intestinales, pulgas, garrapatas y ácaros de la sarna.
                  </p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18 }}>
                  {/* Desparasitación Interna */}
                  <div className="mq-deworm-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 28 }}>🪱</span>
                      <span style={{ background: "#ecfdf5", color: "#065f46", fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 12 }}>
                        ✓ Protegido
                      </span>
                    </div>
                    <div>
                      <h4 style={{ margin: "0 0 4px 0", fontSize: 16, color: "#0f172a" }}>Desparasitación Interna</h4>
                      <span style={{ fontSize: 13, color: "#64748b" }}>
                        {guardianActivePet === "max" ? "Drontal Plus Canino (1 pastilla y media)" : "Drontal Felino (1 tableta)"}
                      </span>
                    </div>
                    <div style={{ background: "#f8fafc", padding: 12, borderRadius: 10, fontSize: 13 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ color: "#64748b" }}>Última dosis:</span>
                        <strong>15/09/2026</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "#64748b" }}>Próxima dosis obligatoria:</span>
                        <strong style={{ color: "#0284c7" }}>15/12/2026 (en 45 días)</strong>
                      </div>
                    </div>
                    <button
                      className="mq-btn mq-btn-secondary"
                      style={{ fontSize: 12, justifyContent: "center" }}
                      onClick={() => showToast("✓ Recordatorio de desparasitación sincronizado en tu calendario.")}
                    >
                      🔔 Recordarme en mi Calendario
                    </button>
                  </div>

                  {/* Desparasitación Externa (Pulgas y Garrapatas) */}
                  <div className="mq-deworm-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 28 }}>🛡️</span>
                      <span style={{ background: guardianActivePet === "max" ? "#fefce8" : "#ecfdf5", color: guardianActivePet === "max" ? "#854d0e" : "#065f46", fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 12 }}>
                        {guardianActivePet === "max" ? "⏳ Vence en 11 días" : "✓ Cobertura Activa"}
                      </span>
                    </div>
                    <div>
                      <h4 style={{ margin: "0 0 4px 0", fontSize: 16, color: "#0f172a" }}>Antipulgas & Garrapatas (Externa)</h4>
                      <span style={{ fontSize: 13, color: "#64748b" }}>
                        {guardianActivePet === "max" ? "Simparica Trio (20 - 40 kg)" : "Revolution Plus Gatos"}
                      </span>
                    </div>
                    <div style={{ background: "#f8fafc", padding: 12, borderRadius: 10, fontSize: 13 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ color: "#64748b" }}>Última toma:</span>
                        <strong>10/10/2026</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "#64748b" }}>Vigencia de protección hasta:</span>
                        <strong style={{ color: guardianActivePet === "max" ? "#b45309" : "#0284c7" }}>
                          {guardianActivePet === "max" ? "10/11/2026" : "15/11/2026"}
                        </strong>
                      </div>
                    </div>
                    <button
                      className="mq-btn"
                      style={{ background: "#0284c7", color: "#ffffff", fontSize: 12, justifyContent: "center" }}
                      onClick={() => showToast(`✓ Se ha solicitado la reserva de ${guardianActivePet === "max" ? "Simparica Trio" : "Revolution Plus"} en farmacia de San Francisco.`)}
                    >
                      🛒 Solicitar Reposición en Farmacia
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB 4: MIS CITAS & AGENDAMIENTO                          */}
            {/* ========================================================= */}
            {guardianTab === "citas" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>
                      Mis Citas Médicas · {guardianActivePet === "max" ? "Max 🐶" : "Luna 🐱"}
                    </h3>
                    <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>
                      Próximas revisiones agendadas e histórico de atenciones en la clínica.
                    </p>
                  </div>
                  <button
                    className="mq-btn mq-btn-primary"
                    onClick={() => setShowGuardianAptModal(true)}
                  >
                    + Solicitar Nueva Cita Online
                  </button>
                </div>

                <div style={{ background: "#ffffff", border: "1.5px solid #0284c7", borderRadius: 16, padding: 22 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ background: "#dbeafe", color: "#1e40af", fontWeight: 800, padding: "4px 10px", borderRadius: 8, fontSize: 12 }}>
                      🔔 Próxima Cita Programada
                    </span>
                    <span style={{ fontSize: 12, color: "#059669", fontWeight: 700 }}>
                      ● Confirmada por Recepción
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, fontSize: 13 }}>
                    <div>
                      <span style={{ color: "#64748b", display: "block" }}>Fecha & Hora:</span>
                      <strong style={{ fontSize: 15, color: "#0f172a" }}>Martes, 03 Nov 2026 · 10:30 AM</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", display: "block" }}>Especialista:</span>
                      <strong style={{ fontSize: 14, color: "#0f172a" }}>Dra. Valeria Morales</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", display: "block" }}>Motivo de Cita:</span>
                      <strong style={{ fontSize: 14, color: "#0f172a" }}>Control post-tratamiento antibiótico</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", display: "block" }}>Consultorio:</span>
                      <strong style={{ fontSize: 14, color: "#0f172a" }}>Consultorio 1 · San Francisco</strong>
                    </div>
                  </div>
                </div>

                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 20 }}>
                  <h4 style={{ margin: "0 0 14px 0", fontSize: 15, color: "#0f172a" }}>Historial de Atenciones Anteriores</h4>
                  <div style={{ display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", background: "#f8fafc", borderRadius: 10, fontSize: 13 }}>
                      <div>
                        <strong>28/10/2026 · Consulta General & Diagnóstico</strong>
                        <div style={{ fontSize: 12, color: "#64748b" }}>Dra. Valeria Morales · Gastroenteritis aguda</div>
                      </div>
                      <span style={{ color: "#059669", fontWeight: 700 }}>Completada</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", background: "#f8fafc", borderRadius: 10, fontSize: 13 }}>
                      <div>
                        <strong>15/04/2026 · Vacunación Séxtuple Anual</strong>
                        <div style={{ fontSize: 12, color: "#64748b" }}>Dra. Valeria Morales · Carnet sellado</div>
                      </div>
                      <span style={{ color: "#059669", fontWeight: 700 }}>Completada</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* TAB 5: CONTACTO CLÍNICA, HORARIOS & URGENCIAS            */}
            {/* ========================================================= */}
            {guardianTab === "contacto" && (
              <div style={{ display: "grid", gap: 20 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>
                    Centro Veterinario San Francisco · Sede Miraflores
                  </h3>
                  <p style={{ margin: "4px 0 0 0", fontSize: 13, color: "#64748b" }}>
                    Información oficial de contacto, atención telefónica y guardia médica de emergencias.
                  </p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
                  <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <h4 style={{ margin: 0, fontSize: 16, color: "#0f172a" }}>📍 Ubicación & Canales Oficiales</h4>
                    <div style={{ fontSize: 13, display: "grid", gap: 10 }}>
                      <div>
                        <span style={{ color: "#64748b", display: "block" }}>Dirección Principal:</span>
                        <strong>Av. San Martín 450, Miraflores, Lima (a 2 cuadras del Malecón)</strong>
                      </div>
                      <div>
                        <span style={{ color: "#64748b", display: "block" }}>Central Telefónica Recepción:</span>
                        <strong>(01) 445-9800 / +51 987 654 321</strong>
                      </div>
                      <div>
                        <span style={{ color: "#64748b", display: "block" }}>Correo Electrónico:</span>
                        <strong>contacto@sanfrancisco.vet</strong>
                      </div>
                    </div>

                    <button
                      className="mq-btn mq-btn-secondary"
                      onClick={() => window.open("https://maps.google.com", "_blank")}
                      style={{ fontSize: 12, justifyContent: "center" }}
                    >
                      🗺️ Abrir en Google Maps
                    </button>
                  </div>

                  <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <h4 style={{ margin: 0, fontSize: 16, color: "#0f172a" }}>⏰ Horarios de Atención</h4>
                    <div style={{ fontSize: 13, display: "grid", gap: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 6 }}>
                        <span>Lunes a Viernes:</span>
                        <strong>08:00 hrs - 20:00 hrs</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 6 }}>
                        <span>Sábados:</span>
                        <strong>08:30 hrs - 19:00 hrs</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 6 }}>
                        <span>Domingos & Feriados:</span>
                        <strong>09:00 hrs - 14:00 hrs</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", background: "#fef2f2", padding: "8px 10px", borderRadius: 8 }}>
                        <span style={{ color: "#991b1b", fontWeight: 700 }}>Urgencias & UCI 24/7:</span>
                        <strong style={{ color: "#991b1b" }}>Abierto Todo el Año</strong>
                      </div>
                    </div>

                    <button
                      className="mq-btn"
                      style={{ background: "#22c55e", color: "#ffffff", border: "none", fontSize: 13, justifyContent: "center", fontWeight: 700 }}
                      onClick={() => {
                        showToast("💬 Conectando con WhatsApp de recepción...");
                        window.open("https://wa.me/51947538078?text=Hola,%20necesito%20comunicarme%20con%20la%20clínica%20San%20Francisco.", "_blank");
                      }}
                    >
                      💬 Chatear con Recepción por WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>

          {/* Modal para que el Tutor solicite una cita online */}
          {showGuardianAptModal && (
            <div className="mq-modal-overlay">
              <div className="mq-modal" style={{ maxWidth: 520 }}>
                <div className="mq-modal-head">
                  <h3>Agendar Cita en San Francisco 🐾</h3>
                  <button
                    style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                    onClick={() => setShowGuardianAptModal(false)}
                  >
                    ✕
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setShowGuardianAptModal(false);
                    showToast(`✓ Cita solicitada para ${guardianAptForm.pet} con ${guardianAptForm.doctor} el ${guardianAptForm.preferredDate} a las ${guardianAptForm.preferredTime}. Recepción confirmará tu reserva por WhatsApp.`);
                  }}
                >
                  <div className="mq-modal-body">
                    <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", padding: 12, borderRadius: 10, fontSize: 13, color: "#0369a1" }}>
                      Tu solicitud será enviada directamente al sistema de recepción de la clínica y recibirás confirmación instantánea.
                    </div>

                    <div className="mq-form-group">
                      <label>Selecciona tu Mascota *</label>
                      <select
                        value={guardianAptForm.pet}
                        onChange={(e) => setGuardianAptForm({ ...guardianAptForm, pet: e.target.value })}
                        required
                      >
                        <option value="Max">Max (Golden Retriever · Canino)</option>
                        <option value="Luna">Luna (Siamés · Felino)</option>
                      </select>
                    </div>

                    <div className="mq-form-group">
                      <label>Motivo de la Cita *</label>
                      <select
                        value={guardianAptForm.reason}
                        onChange={(e) => setGuardianAptForm({ ...guardianAptForm, reason: e.target.value })}
                        required
                      >
                        <option value="Control post-tratamiento">Control post-tratamiento</option>
                        <option value="Vacunación / Refuerzo Anual">Vacunación / Refuerzo Anual</option>
                        <option value="Consulta Médica General">Consulta Médica General</option>
                        <option value="Desparasitación & Chequeo">Desparasitación & Chequeo</option>
                        <option value="Dermatología / Problemas de Piel">Dermatología / Problemas de Piel</option>
                      </select>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div className="mq-form-group">
                        <label>Fecha Preferida *</label>
                        <input
                          type="date"
                          value={guardianAptForm.preferredDate}
                          onChange={(e) => setGuardianAptForm({ ...guardianAptForm, preferredDate: e.target.value })}
                          required
                        />
                      </div>
                      <div className="mq-form-group">
                        <label>Hora Sugerida *</label>
                        <input
                          type="time"
                          value={guardianAptForm.preferredTime}
                          onChange={(e) => setGuardianAptForm({ ...guardianAptForm, preferredTime: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="mq-form-group">
                      <label>Médico Veterinario Preferido</label>
                      <select
                        value={guardianAptForm.doctor}
                        onChange={(e) => setGuardianAptForm({ ...guardianAptForm, doctor: e.target.value })}
                      >
                        <option value="Dra. Valeria Morales">Dra. Valeria Morales (Medicina General & Preventiva)</option>
                        <option value="Dr. Mateo Silva">Dr. Mateo Silva (Cirugía & Felinos)</option>
                        <option value="Dra. Sofía Alarcón">Dra. Sofía Alarcón (Dermatología Veterinaria)</option>
                      </select>
                    </div>

                    <div className="mq-form-group">
                      <label>Notas Adicionales / Síntomas Observados</label>
                      <textarea
                        rows={3}
                        value={guardianAptForm.notes}
                        onChange={(e) => setGuardianAptForm({ ...guardianAptForm, notes: e.target.value })}
                        placeholder="Describe si presenta algún síntoma nuevo..."
                      />
                    </div>
                  </div>

                  <div className="mq-modal-footer">
                    <button
                      type="button"
                      className="mq-btn mq-btn-secondary"
                      onClick={() => setShowGuardianAptModal(false)}
                    >
                      Cancelar
                    </button>
                    <button type="submit" className="mq-btn mq-btn-primary">
                      Enviar Solicitud de Cita →
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL DE LOGIN (AUTÉNTICO: VALIDA CREDENCIALES Y ROL)          */}
      {/* =============================================================== */}
      {showLoginModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal mq-login-card">
            <div className="mq-login-card-header">
              <div className="mq-login-brand">
                <div className="mq-login-paw">🐾</div>
                <div>
                  <div className="mq-login-title">VetCloud</div>
                  <div className="mq-login-subtitle">Gestión Clínica Veterinaria</div>
                </div>
              </div>
              <button
                className="mq-login-close"
                onClick={() => setShowLoginModal(false)}
                aria-label="Cerrar modal"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handlePerformLogin}>
              <div className="mq-login-card-body">
                <div className="mq-login-welcome">
                  <h4>Iniciar Sesión</h4>
                  <p>Ingresa tu correo electrónico y contraseña para acceder a la plataforma.</p>
                </div>

                {loginError && (
                  <div className="mq-login-alert">
                    <span>⚠️</span>
                    <div>{loginError}</div>
                  </div>
                )}

                <div className="mq-form-group">
                  <label htmlFor="login-email">Correo Electrónico</label>
                  <div className="mq-input-with-icon">
                    <span className="mq-input-icon">✉️</span>
                    <input
                      id="login-email"
                      type="email"
                      placeholder="nombre@veterinaria.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mq-form-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label htmlFor="login-password">Contraseña</label>
                    <a
                      href="#recuperar"
                      onClick={(e) => {
                        e.preventDefault();
                        showToast("ℹ️ Para restablecer tu contraseña, contacta al administrador de tu clínica.");
                      }}
                      style={{ fontSize: 12, color: "#0284c7", textDecoration: "none", fontWeight: 600 }}
                    >
                      ¿Olvidaste tu contraseña?
                    </a>
                  </div>
                  <div className="mq-input-with-icon">
                    <span className="mq-input-icon">🔒</span>
                    <input
                      id="login-password"
                      type="password"
                      placeholder="••••••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mq-login-options">
                  <label className="mq-checkbox-label">
                    <input type="checkbox" defaultChecked />
                    <span>Mantener mi sesión activa</span>
                  </label>
                </div>

                <button type="submit" className="mq-btn mq-btn-gradient mq-btn-login-submit">
                  Ingresar a la Plataforma →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL ONBOARDING (REGISTRAR NUEVA CLÍNICA)                     */}
      {/* =============================================================== */}
      {showOnboardingModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal">
            <div className="mq-modal-head">
              <h3>Crear Cuenta para tu Veterinaria 🐾</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowOnboardingModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleFinishOnboarding}>
              <div className="mq-modal-body">
                <div style={{ background: "#f0fdfa", border: "1px solid #99f6e4", padding: 12, borderRadius: 10, fontSize: 13, color: "#0f766e" }}>
                  Plan seleccionado: <strong>{selectedPlanForOnboarding}</strong> · 14 días sin costo.
                </div>

                <div className="mq-form-group">
                  <label>Nombre de la Clínica o Centro Veterinario *</label>
                  <input
                    type="text"
                    required
                    value={onboardingClinicName}
                    onChange={(e) => setOnboardingClinicName(e.target.value)}
                    placeholder="Ej. Centro Veterinario San Francisco"
                  />
                </div>

                <div className="mq-form-group">
                  <label>Subdominio de Acceso Web *</label>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <input
                      type="text"
                      required
                      value={onboardingSubdomain}
                      onChange={(e) => setOnboardingSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                      placeholder="sanfrancisco"
                      style={{ flex: 1 }}
                    />
                    <span style={{ fontWeight: 700, color: "#64748b" }}>.vetcloud.app</span>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Tu Nombre y Apellido *</label>
                    <input type="text" required placeholder="Dra. Mariana Gómez" />
                  </div>
                  <div className="mq-form-group">
                    <label>Teléfono WhatsApp *</label>
                    <input type="tel" required placeholder="+51 912 345 678" />
                  </div>
                </div>

                <div className="mq-form-group">
                  <label>Correo Electrónico *</label>
                  <input type="email" required placeholder="contacto@veterinaria.com" />
                </div>
              </div>

              <div className="mq-modal-footer">
                <button
                  type="button"
                  className="mq-btn mq-btn-secondary"
                  onClick={() => setShowOnboardingModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="mq-btn mq-btn-gradient">
                  Activar mi Clínica Ahora 🚀
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL REGISTRO DE PACIENTE                                      */}
      {/* =============================================================== */}
      {showNewPetModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal" style={{ width: 620 }}>
            <div className="mq-modal-head">
              <h3>Registrar Paciente & Tutor (Alta Atómica)</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowNewPetModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreatePet}>
              <div className="mq-modal-body">
                <div style={{ fontWeight: 800, fontSize: 14, color: "#0284c7" }}>1. Datos de la Mascota</div>
                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Nombre del Paciente *</label>
                    <input
                      type="text"
                      placeholder="Ej. Toby"
                      value={newPetForm.name}
                      onChange={(e) => setNewPetForm({ ...newPetForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Especie *</label>
                    <select
                      value={newPetForm.species}
                      onChange={(e) => setNewPetForm({ ...newPetForm, species: e.target.value as Species })}
                    >
                      <option value="dog">🐶 Perro</option>
                      <option value="cat">🐱 Gato</option>
                      <option value="bird">🦜 Ave</option>
                      <option value="exotic">🦎 Exótico</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Raza</label>
                    <input
                      type="text"
                      placeholder="Ej. Labrador"
                      value={newPetForm.breed}
                      onChange={(e) => setNewPetForm({ ...newPetForm, breed: e.target.value })}
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Sexo</label>
                    <select
                      value={newPetForm.sex}
                      onChange={(e) => setNewPetForm({ ...newPetForm, sex: e.target.value as "Macho" | "Hembra" })}
                    >
                      <option value="Macho">Macho</option>
                      <option value="Hembra">Hembra</option>
                    </select>
                  </div>
                  <div className="mq-form-group">
                    <label>Peso (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newPetForm.weightKg}
                      onChange={(e) => setNewPetForm({ ...newPetForm, weightKg: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Microchip (Opcional)</label>
                    <input
                      type="text"
                      placeholder="15 dígitos"
                      value={newPetForm.microchip}
                      onChange={(e) => setNewPetForm({ ...newPetForm, microchip: e.target.value })}
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Alerta Médica Especial</label>
                    <input
                      type="text"
                      placeholder="Ej. Alérgico a dipirona"
                      value={newPetForm.medicalAlert}
                      onChange={(e) => setNewPetForm({ ...newPetForm, medicalAlert: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ fontWeight: 800, fontSize: 14, color: "#0284c7", marginTop: 8 }}>2. Datos del Tutor</div>
                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Nombre Completo del Tutor *</label>
                    <input
                      type="text"
                      placeholder="Ej. Juan Pérez"
                      value={newPetForm.guardianName}
                      onChange={(e) => setNewPetForm({ ...newPetForm, guardianName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Documento</label>
                    <input
                      type="text"
                      placeholder="DNI / Pasaporte"
                      value={newPetForm.guardianDoc}
                      onChange={(e) => setNewPetForm({ ...newPetForm, guardianDoc: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Teléfono Celular *</label>
                    <input
                      type="tel"
                      placeholder="+51 900 000 000"
                      value={newPetForm.guardianPhone}
                      onChange={(e) => setNewPetForm({ ...newPetForm, guardianPhone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Correo Electrónico</label>
                    <input
                      type="email"
                      placeholder="tutor@correo.com"
                      value={newPetForm.guardianEmail}
                      onChange={(e) => setNewPetForm({ ...newPetForm, guardianEmail: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="mq-modal-footer">
                <button
                  type="button"
                  className="mq-btn mq-btn-secondary"
                  onClick={() => setShowNewPetModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="mq-btn mq-btn-primary">
                  Registrar Paciente y Tutor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL BAJA LÓGICA                                               */}
      {/* =============================================================== */}
      {showArchiveModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal">
            <div className="mq-modal-head">
              <h3 style={{ color: "#991b1b" }}>Confirmar Baja Lógica</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowArchiveModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="mq-modal-body">
              <p style={{ margin: 0, fontSize: 14, color: "#334155", lineHeight: 1.5 }}>
                ¿Deseas dar de baja a <strong>{selectedPet.name}</strong>?
              </p>
              <div style={{ background: "#fef2f2", padding: 12, borderRadius: 8, fontSize: 13, color: "#991b1b" }}>
                ℹ️ <strong>Importante:</strong> Esta acción no elimina datos físicos. Su historial médico, vacunas y consultas permanecerán resguardados en el registro histórico y la auditoría.
              </div>

              <div className="mq-form-group">
                <label>Motivo de la baja:</label>
                <select
                  value={archiveReason}
                  onChange={(e) => setArchiveReason(e.target.value)}
                >
                  <option>Cambio de clínica / Traslado</option>
                  <option>Fallecimiento del paciente</option>
                  <option>Adopción por otro tutor</option>
                  <option>Solicitud expresa del tutor</option>
                </select>
              </div>
            </div>
            <div className="mq-modal-footer">
              <button
                className="mq-btn mq-btn-secondary"
                onClick={() => setShowArchiveModal(false)}
              >
                Cancelar
              </button>
              <button
                className="mq-btn mq-btn-danger"
                onClick={handleArchivePet}
              >
                Confirmar Baja Lógica
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL AGENDAR CITA                                              */}
      {/* =============================================================== */}
      {showNewAptModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal">
            <div className="mq-modal-head">
              <h3>Agendar Cita Médica</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowNewAptModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="mq-modal-body">
              <div className="mq-form-group">
                <label>Paciente:</label>
                <select defaultValue={selectedPet.id}>
                  {pets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.species === "dog" ? "Perro" : "Gato"} - Tutor: {p.guardian.fullName})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="mq-form-group">
                  <label>Horario:</label>
                  <input type="text" defaultValue="11:30 - 12:00" />
                </div>
                <div className="mq-form-group">
                  <label>Profesional:</label>
                  <select defaultValue="Dra. Camila Morales">
                    <option>Dra. Camila Morales</option>
                    <option>Dr. Mateo Silva</option>
                  </select>
                </div>
              </div>

              <div className="mq-form-group">
                <label>Motivo de Consulta:</label>
                <input type="text" placeholder="Ej. Control posquirúrgico" defaultValue="Vacunación y chequeo" />
              </div>
            </div>
            <div className="mq-modal-footer">
              <button
                className="mq-btn mq-btn-secondary"
                onClick={() => setShowNewAptModal(false)}
              >
                Cancelar
              </button>
              <button
                className="mq-btn mq-btn-primary"
                onClick={() => {
                  const newApt: AppointmentMock = {
                    id: `apt-${Date.now()}`,
                    time: "11:30 - 12:00",
                    petName: selectedPet.name,
                    species: selectedPet.species,
                    guardianName: selectedPet.guardian.fullName,
                    reason: "Vacunación y chequeo",
                    veterinarian: "Dra. Camila Morales",
                    room: "Consultorio 1",
                    status: "scheduled",
                  };
                  setAppointments([...appointments, newApt]);
                  setShowNewAptModal(false);
                  showToast("✓ Cita agendada correctamente sin solapamientos.");
                }}
              >
                Confirmar Turno
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL EDITAR PACIENTE                                           */}
      {/* =============================================================== */}
      {showEditModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal">
            <div className="mq-modal-head">
              <h3>Editar Paciente — {selectedPet.name}</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowEditModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="mq-modal-body">
              <div className="mq-form-group">
                <label>Nombre:</label>
                <input
                  type="text"
                  defaultValue={selectedPet.name}
                  id="edit-name"
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="mq-form-group">
                  <label>Peso (kg):</label>
                  <input
                    type="number"
                    step="0.1"
                    defaultValue={selectedPet.weightKg}
                    id="edit-weight"
                  />
                </div>
                <div className="mq-form-group">
                  <label>Microchip:</label>
                  <input
                    type="text"
                    defaultValue={selectedPet.microchip || ""}
                    id="edit-chip"
                  />
                </div>
              </div>
              <div className="mq-form-group">
                <label>Alerta Médica Especial:</label>
                <input
                  type="text"
                  defaultValue={selectedPet.medicalAlert || ""}
                  id="edit-alert"
                />
              </div>
            </div>
            <div className="mq-modal-footer">
              <button
                className="mq-btn mq-btn-secondary"
                onClick={() => setShowEditModal(false)}
              >
                Cancelar
              </button>
              <button
                className="mq-btn mq-btn-primary"
                onClick={() => {
                  const nameInput = (document.getElementById("edit-name") as HTMLInputElement)?.value;
                  const weightInput = (document.getElementById("edit-weight") as HTMLInputElement)?.value;
                  const chipInput = (document.getElementById("edit-chip") as HTMLInputElement)?.value;
                  const alertInput = (document.getElementById("edit-alert") as HTMLInputElement)?.value;

                  setPets(
                    pets.map((p): PetMock => {
                      if (p.id === selectedPet.id) {
                        const updated: PetMock = {
                          ...p,
                          name: nameInput || p.name,
                          weightKg: Number(weightInput) || p.weightKg,
                          microchip: chipInput && chipInput.trim() ? chipInput.trim() : null,
                        };
                        if (alertInput && alertInput.trim()) {
                          updated.medicalAlert = alertInput.trim();
                        } else {
                          delete updated.medicalAlert;
                        }
                        return updated;
                      }
                      return p;
                    })
                  );
                  setShowEditModal(false);
                  showToast("✓ Datos del paciente actualizados exitosamente.");
                }}
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL NUEVO DOCTOR VETERINARIO                                  */}
      {/* =============================================================== */}
      {showNewDoctorModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal" style={{ width: 540 }}>
            <div className="mq-modal-head">
              <h3>Incorporar Profesional al Staff Veterinario 🩺</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowNewDoctorModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateDoctor}>
              <div className="mq-modal-body">
                <div className="mq-form-group">
                  <label>Nombre y Apellidos del Médico Veterinario *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Dr. Sebastián Navarro"
                    value={newDoctorForm.fullName}
                    onChange={(e) => setNewDoctorForm({ ...newDoctorForm, fullName: e.target.value })}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Colegiatura Profesional (CMVP) *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. CMVP 11420"
                      value={newDoctorForm.collegiateNumber}
                      onChange={(e) => setNewDoctorForm({ ...newDoctorForm, collegiateNumber: e.target.value })}
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Especialidad Principal *</label>
                    <select
                      value={newDoctorForm.specialty}
                      onChange={(e) => setNewDoctorForm({ ...newDoctorForm, specialty: e.target.value })}
                    >
                      <option>Medicina General & Preventiva</option>
                      <option>Cirugía de Tejidos Blandos</option>
                      <option>Traumatología & Ortopedia</option>
                      <option>Dermatología Veterinaria</option>
                      <option>Medicina Felina Especializada</option>
                      <option>Cardiología & Ecografía</option>
                      <option>Odontología Veterinaria</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Consultorio / Sala Asignada</label>
                    <select
                      value={newDoctorForm.room}
                      onChange={(e) => setNewDoctorForm({ ...newDoctorForm, room: e.target.value })}
                    >
                      <option>Consultorio 1</option>
                      <option>Consultorio 2</option>
                      <option>Consultorio 3</option>
                      <option>Quirófano Central</option>
                      <option>Sala de Ecografía</option>
                      <option>Urgencias 24h</option>
                    </select>
                  </div>
                  <div className="mq-form-group">
                    <label>Jornada / Horario de Turno</label>
                    <input
                      type="text"
                      placeholder="Lun a Vie: 08:30 - 16:30"
                      value={newDoctorForm.schedule}
                      onChange={(e) => setNewDoctorForm({ ...newDoctorForm, schedule: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Teléfono Celular</label>
                    <input
                      type="tel"
                      placeholder="+51 987 654 321"
                      value={newDoctorForm.phone}
                      onChange={(e) => setNewDoctorForm({ ...newDoctorForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Correo Institucional</label>
                    <input
                      type="email"
                      placeholder="doctor@sanfrancisco.vet"
                      value={newDoctorForm.email}
                      onChange={(e) => setNewDoctorForm({ ...newDoctorForm, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="mq-modal-footer">
                <button
                  type="button"
                  className="mq-btn mq-btn-secondary"
                  onClick={() => setShowNewDoctorModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="mq-btn mq-btn-primary">
                  Registrar en el Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* MODAL CREAR USUARIO / COLABORADOR (ADMIN DE CLÍNICA)            */}
      {/* =============================================================== */}
      {showNewUserModal && (
        <div className="mq-modal-overlay">
          <div className="mq-modal" style={{ width: 560 }}>
            <div className="mq-modal-head">
              <h3>Dar de Alta Nuevo Colaborador 👥</h3>
              <button
                style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}
                onClick={() => setShowNewUserModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateClinicUser}>
              <div className="mq-modal-body">
                <div style={{ background: "#f0f9ff", border: "1px solid #bae6fd", padding: "12px 14px", borderRadius: 10, fontSize: 13, color: "#0369a1", marginBottom: 16 }}>
                  ℹ️ <strong>Control de Accesos (RBAC):</strong> Cada rol desbloquea exclusivamente las herramientas correspondientes a su función clínica o administrativa.
                </div>

                <div className="mq-form-group">
                  <label>Nombre y Apellidos Completos *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Dr. Sebastián Navarro / Andrea Silva"
                    value={newUserForm.fullName}
                    onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
                  <div className="mq-form-group">
                    <label>Correo Electrónico Institucional *</label>
                    <input
                      type="email"
                      required
                      placeholder="nombre@sanfrancisco.vet"
                      value={newUserForm.email}
                      onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    />
                  </div>
                  <div className="mq-form-group">
                    <label>Teléfono Móvil</label>
                    <input
                      type="tel"
                      placeholder="+51 988 123 456"
                      value={newUserForm.phone}
                      onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mq-form-group">
                  <label>Rol Asignado en la Clínica *</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) =>
                      setNewUserForm({
                        ...newUserForm,
                        role: e.target.value as "clinic_admin" | "veterinarian" | "receptionist",
                      })
                    }
                    style={{ fontWeight: 700 }}
                  >
                    <option value="veterinarian">🩺 Médico Veterinario (Estación SOAP, Fichas 360°, Recetas)</option>
                    <option value="receptionist">📋 Recepción y Facturación (Sala de Espera, Agenda, Caja)</option>
                    <option value="clinic_admin">🏥 Administrador Delegado (Gestión de Personal, Finanzas y Métricas)</option>
                  </select>
                </div>

                {newUserForm.role === "veterinarian" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="mq-form-group">
                      <label>Colegiatura Médica (CMVP)</label>
                      <input
                        type="text"
                        placeholder="Ej. CMVP 11450"
                        value={newUserForm.collegiateNumber}
                        onChange={(e) => setNewUserForm({ ...newUserForm, collegiateNumber: e.target.value })}
                      />
                    </div>
                    <div className="mq-form-group">
                      <label>Especialidad</label>
                      <input
                        type="text"
                        placeholder="Ej. Cirugía / Felinos"
                        value={newUserForm.specialtyOrTitle}
                        onChange={(e) => setNewUserForm({ ...newUserForm, specialtyOrTitle: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {newUserForm.role === "receptionist" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="mq-form-group">
                      <label>Turno de Atención</label>
                      <select
                        value={newUserForm.shift}
                        onChange={(e) => setNewUserForm({ ...newUserForm, shift: e.target.value })}
                      >
                        <option>Turno Mañana (08:00 - 15:00)</option>
                        <option>Turno Tarde (14:30 - 21:00)</option>
                        <option>Turno Rotativo / Completo</option>
                      </select>
                    </div>
                    <div className="mq-form-group">
                      <label>Cargo / Módulo</label>
                      <input
                        type="text"
                        placeholder="Recepción & Caja 1"
                        value={newUserForm.specialtyOrTitle}
                        onChange={(e) => setNewUserForm({ ...newUserForm, specialtyOrTitle: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {/* Resumen dinámico de permisos */}
                <div style={{ background: "#f8fafc", padding: 14, borderRadius: 10, border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#0f172a", display: "block", marginBottom: 6 }}>
                    Permisos que se activarán para este usuario:
                  </span>
                  <div className="mq-permission-chips">
                    {newUserForm.role === "veterinarian" && (
                      <>
                        <span className="mq-perm-chip" style={{ background: "#e0f2fe", color: "#0369a1" }}>✓ Estación Consulta SOAP</span>
                        <span className="mq-perm-chip" style={{ background: "#e0f2fe", color: "#0369a1" }}>✓ Fichas Clínicas 360°</span>
                        <span className="mq-perm-chip" style={{ background: "#e0f2fe", color: "#0369a1" }}>✓ Firma Digital CMVP</span>
                        <span className="mq-perm-chip" style={{ background: "#e0f2fe", color: "#0369a1" }}>✓ Hospitalización & UCI</span>
                      </>
                    )}
                    {newUserForm.role === "receptionist" && (
                      <>
                        <span className="mq-perm-chip" style={{ background: "#fef3c7", color: "#92400e" }}>✓ Sala de Espera (Check-in)</span>
                        <span className="mq-perm-chip" style={{ background: "#fef3c7", color: "#92400e" }}>✓ Agenda de Citas</span>
                        <span className="mq-perm-chip" style={{ background: "#fef3c7", color: "#92400e" }}>✓ Caja & Facturación</span>
                        <span className="mq-perm-chip" style={{ background: "#fef3c7", color: "#92400e" }}>✓ Admisión Pacientes</span>
                      </>
                    )}
                    {newUserForm.role === "clinic_admin" && (
                      <>
                        <span className="mq-perm-chip" style={{ background: "#f5f3ff", color: "#6d28d9" }}>✓ Gestión de Personal & Roles</span>
                        <span className="mq-perm-chip" style={{ background: "#f5f3ff", color: "#6d28d9" }}>✓ Métricas & Finanzas</span>
                        <span className="mq-perm-chip" style={{ background: "#f5f3ff", color: "#6d28d9" }}>✓ Directorio Médico</span>
                        <span className="mq-perm-chip" style={{ background: "#f5f3ff", color: "#6d28d9" }}>✓ Configuración Clínica</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mq-modal-footer">
                <button
                  type="button"
                  className="mq-btn mq-btn-secondary"
                  onClick={() => setShowNewUserModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="mq-btn mq-btn-primary">
                  Crear Colaborador & Enviar Acceso →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
