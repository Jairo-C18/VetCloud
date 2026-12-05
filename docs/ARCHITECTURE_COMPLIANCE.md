# Cumplimiento arquitectónico de VetCloud

## Decisión

VetCloud es un monolito modular multi-tenant. Cada módulo tiene un schema PostgreSQL y una frontera funcional, pero todos se despliegan inicialmente como una aplicación Next.js. Esto demuestra separación de dominios sin afirmar que ya existen microservicios físicos.

## Arquitectura hexagonal

- Dominio y casos de uso: `packages/client-management`.
- Puertos de salida: `ClientRepository`.
- Adaptador actual: PostgreSQL en `apps/web`.
- Entrada: Server Actions de Next.js.
- Evolución pendiente: extraer repositorios PostgreSQL de las acciones de cada módulo.

## DDD

Los bounded contexts actuales son `identity`, `clients`, `appointments`, `clinical`, `inventory`, `billing` e `integration`. Los tipos de dominio viven en paquetes independientes y las migraciones conservan las fronteras de datos.

## Patrones aplicados

- Repository y Dependency Injection: `ClientRepository`.
- Observer: `EventBus` e `InMemoryEventBus`.
- State: transiciones válidas de `AppointmentStatus`.
- Strategy: política de etiquetas de estado y cálculo de movimientos.
- Outbox: `integration.domain_outbox` para publicar eventos sin perderlos durante una transacción.

## EDA y microservicios

Los eventos se registran en Outbox, pero el worker o broker externo todavía no forma parte del MVP. Para extraer notificaciones, reportes o facturación como microservicios se necesitará un consumidor independiente y contratos de eventos versionados.

## Seguridad y RBAC

Las rutas validan el rol además de filtrar la navegación; las acciones de escritura aplican permisos por módulo. `clinic_admin` administra todos los módulos; `veterinarian` opera agenda e historias clínicas; `receptionist` opera pacientes, agenda, inventario y facturación. En modo maqueta, los flujos operativos usan `sessionStorage` por tenant y no persisten en Neon ni en la base de datos. Fuera de ese modo, las operaciones de escritura también deben filtrar por `tenant_id`.

## Evidencia

- TypeScript y build de Next.js deben ejecutarse antes de cada entrega.
- Las pruebas unitarias cubren el caso de uso de clientes, el bus de eventos y la máquina de estados de citas.
- Toda consulta de aplicación debe filtrar por `tenant_id` y toda operación multi-escritura debe usar transacción.
