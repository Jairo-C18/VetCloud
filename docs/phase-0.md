# Fase 0 — Fundacional

## Objetivo

Crear una base que permita añadir módulos sin comprometer el aislamiento entre clínicas ni acoplar el dominio a Next.js o Neon.

## Entregado

- Monorepo pnpm + Turborepo y TypeScript estricto.
- Paquetes independientes para kernel compartido, contratos, UI, clientes y citas.
- Aplicación Next.js con identidad visual SaaS.
- Neon Auth y migraciones PostgreSQL versionadas.
- Aislamiento explícito por `tenant_id` desde el contexto de autenticación y consultas parametrizadas.
- Puertos de repositorio y eventos versionados preparados para una futura extracción.

## Estado del MVP

La primera versión incluye pacientes, agenda, consultas, inventario y facturación básica. RBAC avanzado, notificaciones automáticas, facturación electrónica y un broker externo permanecen fuera del MVP.

## Prueba de aceptación

1. Levantar el sitio localmente con `pnpm dev`.
2. Aplicar las migraciones 001 a 004 en Neon.
3. Verificar que Neon Auth resuelve el usuario autenticado.
4. Confirmar que el contexto de sesión resuelve `tenant_id` y `role`.
5. Confirmar que un usuario no puede leer ni modificar datos de otro `tenant_id`.
6. Ejecutar typecheck, build y pruebas unitarias.
