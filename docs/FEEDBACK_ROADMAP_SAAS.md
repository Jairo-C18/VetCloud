# Feedback Estratégico y Técnico — Desarrollo SaaS VetCloud

**Fecha:** 30 de Octubre de 2026  
**Proyecto:** VetCloud (SaaS Veterinario Multi-Tenant)  
**Rama activa:** `develop`  
**Referencia:** Informe de avance de arquitectura y Fase 1A

---

## 1. Diagnóstico General y Evaluación Arquitectónica

### Aciertos Clave en el Diseño Actual
1. **Monolito Modular vs. Microservicios Prematuros ([ADR 0001](file:///c:/Users/marco/Documents/VetCloud/docs/adr/0001-logical-bounded-contexts.md)):**
   - La decisión de organizar la solución mediante esquemas lógicos en PostgreSQL (`identity`, `clients`, `audit`, futuros `clinical`, `appointments`, `billing`) y paquetes en monorepo (`shared-kernel`, `contracts`, `ui`, `client-management`, `web`) es óptima para la etapa del producto. Evita la sobrecarga de red, serialización y orquestación distribuida, manteniendo límites limpios (*bounded contexts*) que facilitan extraer servicios pesados a Supabase Edge Functions únicamente cuando exista justificación operativa o de carga.
2. **Seguridad en la Capa de Datos (Defense in Depth):**
   - El uso de **Custom Access Token Hook** para inyectar `tenant_id` y `role` en los claims JWT de Supabase Auth, complementado con políticas RLS obligatorias y `SECURITY INVOKER` en funciones SQL, garantiza que la seguridad no dependa únicamente del front-end o de un middleware web.
   - El principio de exponer la lógica de negocio mediante funciones RPC con validaciones estrictas y mantener las tablas base (`clients.guardians`, `clients.pets`) protegidas sin exposición directa en la Data API minimiza la superficie de ataque y previene consultas maliciosas o filtraciones entre tenants.
3. **Auditoría Append-Only y Soft-Delete:**
   - La prohibición de eliminación física de tutores y mascotas (`deleted_at` / `status = 'archived'`) junto al esquema `audit` preserva la trazabilidad legal y clínica de los pacientes, fundamental ante auditorías sanitarias o reclamos de tutores.

---

## 2. Análisis Crítico de Pendientes y Advertencias de Supabase

| Advertencia / Observación | Diagnóstico | Solución Recomendada |
| :--- | :--- | :--- |
| **`pg_trgm` en schema `public`** | Supabase Advisor señala que instalar extensiones en `public` contamina el espacio de nombres expuesto a la API y puede generar colisiones. | Mover la extensión a un esquema exclusivo `extensions` (`CREATE EXTENSION pg_trgm SCHEMA extensions;`). En las funciones de búsqueda trigram, referenciar explícitamente `extensions.similarity()` o asegurar que `extensions` esté en el `search_path` de la base de datos. |
| **`public.rls_auto_enable()` ejecutable** | Esta función trigger es útil durante desarrollo para no olvidar activar RLS en nuevas tablas, pero debe protegerse para que roles anónimos o no autorizados no la ejecuten indebidamente. | Restringir el privilegio de ejecución: `REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM public, anon, authenticated;` y asegurar que pertenezca a `postgres` o `supabase_admin`. |
| **Protección contra contraseñas filtradas (HIBP) desactivada en Free Tier** | Supabase reserva la verificación nativa contra contraseñas filtradas para planes de pago Pro+. | **Mitigación a nivel de aplicación (Zero Cost):** En el paquete `@vetcloud/contracts` (Zod), incorporar un validador en el esquema de registro/cambio de contraseña que rechace las 10,000 contraseñas más comunes o verifique mediante la API pública y anónima de k-anonymity de HaveIBeenPwned (`api.pwnedpasswords.com/range/{hash5}`) en Server Actions, sin exponer datos del usuario. |
| **Exposición en Data API de las 3 RPCs** | Faltan `clients.patient_detail`, `clients.update_patient` y `clients.archive_patient`. | Habilitar únicamente el permiso `GRANT EXECUTE` de estas tres funciones para el rol `authenticated`, manteniendo `clients.guardians` y `clients.pets` sin `SELECT`, `INSERT`, `UPDATE` directo para `anon` ni `authenticated`. |

---

## 3. Hoja de Ruta para Cierre de Pacientes (Fase 1A)

Para cerrar este incremento y versionarlo limpiamente en `develop`:

1. **Habilitación y Migración de RPCs:**
   - Ejecutar la migración `supabase/migrations/20261011070455_patient_detail_lifecycle.sql`.
   - Verificar que las tres funciones RPC retornen tipos consistentes con el contrato Zod en `@vetcloud/contracts`.
2. **Acción de Restauración de Paciente:**
   - Crear la función `clients.restore_patient(p_pet_id uuid)` con registro en `audit.logs` indicando el motivo de reactivación.
   - Añadir el botón "Restaurar paciente" en la UI cuando el paciente esté en estado inactivo/archivado.
3. **Ampliación de Atributos Clínicos de la Ficha:**
   - Actualmente se recogen datos esenciales (especie, nombre, tutor). La siguiente iteración de la ficha debe incluir:
     - **Campos Médicos Clave:** Raza, fecha de nacimiento estimada o exacta (con cálculo de edad en años/meses), sexo (macho, hembra, castrado/esterilizado), color, peso de referencia y microchip/tatuaje.
     - **Alertas Críticas:** Alergias conocidas (ej. medicamentosas), agresividad/temperamento especial y enfermedades crónicas.
4. **Validación y Commit:**
   - Ejecutar suite de pruebas (`vitest` y `typecheck`).
   - Crear commit estructurado: `feat(clients): complete patient detail, edit, and soft-delete lifecycle with rpc security`.

---

## 4. Diseño Arquitectónico para Módulos Futuros

### A. Agenda y Prevención de Solapamientos (Próximo Gran Hito)
- **Problema:** En clínicas con múltiples veterinarios y salas de atención, dos recepcionistas o tutores pueden agendar simultáneamente a la misma hora para el mismo profesional.
- **Solución a nivel PostgreSQL (Garantía ACID):**
  Utilizar la extensión `btree_gist` con una restricción de exclusión (*Exclusion Constraint*) usando rangos de tiempo `tstzrange`:
  ```sql
  CREATE EXTENSION IF NOT EXISTS btree_gist;

  ALTER TABLE appointments.appointments
  ADD CONSTRAINT exclude_overlapping_appointments
  EXCLUDE USING gist (
    tenant_id WITH =,
    veterinarian_id WITH =,
    tstzrange(starts_at, ends_at) WITH &&
  ) WHERE (status NOT IN ('cancelled', 'no_show'));
  ```
- **Flujo de Estados de Citas:**
  `programada` $\rightarrow$ `confirmada` $\rightarrow$ `sala_espera` (check-in) $\rightarrow$ `en_consulta` $\rightarrow$ `finalizada` (o `cancelada` / `no_asistio`).

### B. Historia Clínica Longitudinal (Método SOAP)
- Separar la consulta clínica del acto de cobro para evitar acoplamiento contable:
  - **S (Subjetivo):** Anamnesis, motivo de visita reportado por el tutor.
  - **O (Objetivo):** Examen clínico (constantes vitales: temperatura, frecuencia cardíaca, respiratoria, peso, condición corporal 1-9).
  - **A (Análisis/Evaluación):** Diagnóstico presuntivo o definitivo (CIE-Vet / SNOMED-CT).
  - **P (Plan):** Indicaciones terapéuticas, estudios complementarios solicitados, recetas y vacunas aplicadas.
- **Documentos e Imágenes:** Utilizar Supabase Storage con carpetas organizadas por `/{tenant_id}/{pet_id}/{document_id}` con RLS y acceso mediante URLs prefirmadas de 15 minutos.

### C. Operación Comercial e Inventario Multi-Sucursal
- El inventario debe asociarse a `branch_id` (sucursal), no solo a `tenant_id`.
- Control de lotes y fechas de caducidad para fármacos y vacunas para alertar cuando un medicamento esté próximo a expirar.

---

## 5. Espacio de Maquetación Funcional (Showroom Interactivo)

Para responder a la necesidad de **visualizar y validar los flujos de diseño y experiencia de usuario (UX) sin depender del backend ni alterar las rutas en producción**, se implementó el **Showroom de Maquetación Funcional de VetCloud** en la ruta:

👉 **`/maqueta`** (accesible también mediante el botón del sidebar y encabezado de la web)

### Características del Espacio de Maquetación:
- **100% Interactivo y Reactivo en Memoria:** Permite navegar, filtrar, crear y transicionar estados de pacientes, citas y consultas clínicas sin consultar la base de datos real.
- **Vistas Incluidas:**
  1. **Directorio y Ficha 360° del Paciente:** Filtro en tiempo real por búsqueda y especie, visualización de historial clínico timeline, cartilla de vacunación, ficha de datos, modal de edición, baja lógica con confirmación y restauración.
  2. **Agenda Médica Inteligente:** Grilla de turnos por veterinario, selector de estado en tiempo real (Programada $\rightarrow$ Confirmada $\rightarrow$ Sala de Espera $\rightarrow$ En Consulta $\rightarrow$ Finalizada) y formulario de nueva cita.
  3. **Estación de Consulta Clínica SOAP:** Simulación de atención veterinaria con constantes vitales (peso, temp, pulso), diagnóstico y plan de tratamiento con guardado reactivo.
  4. **Panel de Métricas Operativas:** KPIs clínicos de la jornada para el administrador.
- **Alineación Visual:** Aplica la identidad visual corporativa de VetCloud (paleta de azules clínicos, tipografía moderna, micro-interacciones fluidas, estados de carga y avisos accesibles).
