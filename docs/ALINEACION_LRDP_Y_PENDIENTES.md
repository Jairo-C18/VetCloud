# Alineación VetCloud con el informe LRDP

## Estado actual

La aplicación ya cuenta con un MVP funcional conectado a Neon:

- Landing pública y registro/login con Neon Auth.
- Dashboard protegido por tenant.
- Tutores, mascotas, búsqueda y ficha individual.
- Historia clínica SOAP y constantes básicas.
- Agenda con estados de cita.
- Restricción de solapamiento para la misma mascota.
- Inventario con entradas, salidas, pérdidas y ajustes.
- Facturación básica y ventas recientes.
- Reportes operativos.
- Migraciones SQL versionadas en `database/migrations`.

## Diferencias que deben corregirse en el informe

El documento original todavía menciona Supabase Auth, Custom Access Token Hook, RLS, RPCs y Supabase Pro. La implementación actual usa:

- Neon Auth para autenticación.
- PostgreSQL Serverless de Neon para persistencia.
- Server Actions de Next.js para operaciones de negocio.
- Netlify como destino previsto del frontend.

El informe debe actualizar el diagrama de arquitectura, la descripción de seguridad, la tabla de costos y la sección de tecnologías para no afirmar que Supabase sigue siendo parte del sistema.

## Pendientes de documentación

1. Completar resultados con evidencias: capturas de landing, registro, login, dashboard, pacientes, agenda, historia, inventario, facturación y reportes.
2. Añadir casos de prueba y resultados: registro, aislamiento por tenant, cita solapada, cambio de estado, SOAP, movimiento de stock y facturación.
3. Documentar el esquema real de Neon y sus migraciones `001`, `002` y `003`.
4. Explicar la limitación del MVP: RBAC avanzado, auditoría forense completa, comprobantes tributarios, WhatsApp automático, almacenamiento de archivos y pagos todavía requieren una iteración posterior.
5. Sustituir las imágenes de maqueta por capturas del sistema ejecutándose.
6. Actualizar el Gantt: las fases 1.5 y 1.6 ya no deben figurar como 0%; deben reflejar implementación parcial y dejar explícitos los entregables todavía no realizados.
7. Revisar costos: el documento calcula Supabase Pro y Vercel; debe recalcularse usando Neon y Netlify, indicando qué servicios quedan en plan gratuito.
8. Añadir instrucciones de instalación local, variables de entorno, ejecución de migraciones y despliegue.

## Contacto de demostración

WhatsApp de demostración: `+51 947 538 078`.

Este número se usa en los enlaces de contacto de la maqueta y debe reemplazarse por un número institucional antes de publicar el sistema.
