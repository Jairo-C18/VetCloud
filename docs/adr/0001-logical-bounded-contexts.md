# ADR 0001: Contextos delimitados lógicos antes de microservicios físicos

- Estado: aceptado
- Fecha: 2026-10-11

## Contexto

VetCloud necesita límites claros entre dominios, pero desplegar procesos y bases de datos separados desde el inicio añade operación sin validar todavía el producto.

## Decisión

Cada bounded context tendrá paquete, contratos y schema PostgreSQL propios. La comunicación entre contextos será por funciones de aplicación o eventos, nunca por acceso SQL directo a tablas ajenas. Inicialmente se despliegan juntos en Next.js sobre Neon PostgreSQL; la tabla `integration.domain_outbox` permite publicar eventos de forma asíncrona cuando exista un worker. Notificaciones y reportes podrán extraerse a servicios independientes cuando aparezca una necesidad operativa real.

## Consecuencias

Se preserva la posibilidad de extracción futura y se reduce el coste operativo inicial. A cambio, se deben vigilar las reglas de importación, mantener pruebas de contrato y validar el aislamiento por `tenant_id` en cada repositorio y transacción.
