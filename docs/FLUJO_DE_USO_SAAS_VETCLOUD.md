# Flujo de uso del SaaS VetCloud

## 1. Objetivo del sistema

VetCloud es un SaaS académico para la gestión operativa de clínicas veterinarias. Cada clínica funciona como un tenant independiente dentro de la misma plataforma. La información clínica pertenece a la clínica y debe estar aislada de las demás.

El sistema tiene tres niveles principales:

1. Sitio público de VetCloud.
2. Espacio privado de cada clínica veterinaria.
3. Portal privado del superadministrador de la plataforma.

## 2. Flujo completo del cliente

### 2.1. Visita de la página pública

El usuario entra a:

```text
http://localhost:3000
```

La página pública se encuentra en `apps/web/src/app/maqueta/page.tsx` y muestra:

- Propuesta de valor de VetCloud.
- Beneficios para clínicas veterinarias.
- Información de funcionalidades.
- Planes y suscripciones.
- Botón de ingreso.
- Botón de creación de cuenta.
- Contacto por WhatsApp: `+51 947 538 078`.

Esta página no muestra información privada de ninguna clínica.

### 2.2. Consulta de planes

La portada contiene la sección de planes. También existe la ruta:

```text
http://localhost:3000/planes
```

Los planes académicos disponibles actualmente son:

| Plan | Precio mostrado | Uso previsto |
|---|---:|---|
| Basic | S/ 29 por mes | Consultorios pequeños |
| Pro | S/ 69 por mes | Clínicas en crecimiento |

### 2.3. Selección del plan y pago

Al seleccionar un plan se abre un checkout de demostración en modo de prueba. Se muestra la tarjeta de prueba de Stripe:

```text
4242 4242 4242 4242
```

Para la simulación se utiliza:

- Cualquier fecha futura.
- Cualquier código CVC.
- Botón `Simular pago exitoso`.

El resultado visualiza el pago como exitoso y marca el plan como activo dentro de la demostración.

### Importante sobre los pagos

La implementación actual es una simulación académica. No realiza cargos reales, no crea una suscripción real en Stripe y no procesa tarjetas reales. Para producción todavía habría que implementar:

- Cuenta Stripe real.
- Variables `STRIPE_SECRET_KEY` y `STRIPE_PUBLISHABLE_KEY`.
- Creación de Checkout Sessions desde el servidor.
- Webhook de Stripe para confirmar pagos.
- Tabla de suscripciones y eventos de facturación.
- Actualización segura de `identity.tenants.plan_code` después del webhook.

## 3. Creación de cuenta

El usuario selecciona `Crear cuenta` y entra a:

```text
http://localhost:3000/registrarse
```

El formulario solicita:

- Nombre del administrador o clínica.
- Correo electrónico.
- Contraseña de mínimo ocho caracteres.

El servidor ejecuta `auth.signUp.email(...)` mediante Neon Auth. La contraseña no se guarda manualmente en las tablas de VetCloud; la administra Neon Auth.

Después del registro, el usuario es enviado a:

```text
http://localhost:3000/ingresar
```

Cuando una cuenta nueva entra por primera vez, el contexto de VetCloud crea automáticamente su perfil como `clinic_admin` en el tenant académico `demo`.

## 4. Inicio de sesión y tokens

El usuario ingresa desde:

```text
http://localhost:3000/ingresar
```

El proceso es:

1. El formulario envía correo y contraseña al servidor.
2. Neon Auth valida las credenciales.
3. Neon Auth crea o recupera la sesión autenticada.
4. VetCloud consulta `auth.getSession()`.
5. Se obtiene el usuario autenticado.
6. Se busca su perfil y su rol en `identity.profiles`.
7. Se redirige al tenant autorizado.

Los tokens y cookies de sesión son gestionados por Neon Auth. Las rutas privadas no deben confiar solamente en el frontend: vuelven a validar la sesión en el servidor antes de renderizar información.

Para cerrar sesión se utiliza el botón `Cerrar sesión`. Este ejecuta `auth.signOut()`, elimina la sesión vigente y redirige al sitio público.

## 5. Espacio privado de la clínica

Después de iniciar sesión, el usuario llega a:

```text
http://localhost:3000/demo
```

`demo` es el slug del tenant académico actual. En un SaaS real cada clínica tendría su propio slug, por ejemplo:

```text
http://localhost:3000/clinica-san-francisco
```

El layout privado se encuentra en `apps/web/src/app/[tenantSlug]/layout.tsx`.

El layout verifica:

- Que exista una sesión.
- Que el usuario tenga un perfil.
- Que el tenant de la URL coincida con el tenant permitido para el usuario.
- Que la navegación se ejecute dentro del espacio correcto.

## 6. Dashboard de la clínica

La vista principal muestra:

- Pacientes registrados.
- Tutores registrados.
- Pacientes activos.
- Últimos pacientes.
- Accesos rápidos.
- Registro de paciente.
- Búsqueda de pacientes.
- Acceso a agenda.

El menú lateral contiene:

| Vista | Ruta | Función |
|---|---|---|
| Resumen | `/{tenantSlug}` | Indicadores generales de la clínica |
| Pacientes | `/{tenantSlug}/pacientes` | Buscar, registrar y consultar mascotas |
| Agenda | `/{tenantSlug}/agenda` | Crear y administrar citas |
| Sala de atención | `/{tenantSlug}/atencion` | Revisar las citas del día, asignar veterinario y avanzar el estado de atención |
| Historias clínicas | `/{tenantSlug}/historia` | Registrar consultas y evolución |
| Inventario | `/{tenantSlug}/inventario` | Controlar productos y movimientos |
| Facturación | `/{tenantSlug}/facturacion` | Registrar ventas y comprobantes internos |
| Reportes | `/{tenantSlug}/reportes` | Consultar indicadores operativos |

El elemento activo del menú se calcula usando la ruta actual, por lo que ya no queda siempre seleccionado `Resumen`.

## 7. Módulo de pacientes

Ruta:

```text
/{tenantSlug}/pacientes
```

Permite:

- Buscar por nombre de mascota.
- Buscar por nombre del tutor.
- Buscar por documento.
- Buscar por teléfono.
- Buscar por correo.
- Buscar por microchip.
- Ver el estado de la mascota.
- Abrir la ficha individual.
- Registrar un nuevo tutor y una nueva mascota.

Registro:

```text
/{tenantSlug}/pacientes/nuevo
```

Ficha individual:

```text
/{tenantSlug}/pacientes/{petId}
```

En la ficha se puede consultar y editar información de la mascota y del tutor. También se puede ejecutar una baja lógica, conservando el registro histórico sin eliminar físicamente la información.

## 8. Agenda

Ruta:

```text
/{tenantSlug}/agenda
```

Permite:

- Registrar citas.
- Asociar la cita con una mascota.
- Indicar veterinario, fecha, hora y motivo.
- Consultar citas programadas.
- Cambiar el estado de la cita.
- Consultar y asignar el veterinario responsable.
- Evitar que una mascota tenga dos citas superpuestas.

La sala de atención muestra únicamente las citas de la fecha seleccionada. El veterinario ve solo las citas asignadas a su cuenta; administración y recepción pueden asignar el responsable y actualizar los estados permitidos.

La base de datos contiene una restricción de exclusión para bloquear horarios duplicados. La aplicación debe transformar ese error técnico en un mensaje comprensible para el usuario.

## 9. Historias clínicas

Ruta:

```text
/{tenantSlug}/historia
```

Está orientado al registro de consultas veterinarias, incluyendo información como:

- Motivo de consulta.
- Signos vitales.
- Diagnóstico.
- Tratamiento.
- Veterinario responsable.
- Observaciones.

Esta información pertenece al tenant y no debe estar disponible para otros tenants ni para el portal público.

## 10. Inventario

Ruta:

```text
/{tenantSlug}/inventario
```

Permite trabajar con:

- Productos veterinarios.
- Stock.
- Entradas.
- Salidas.
- Ajustes.
- Alertas de inventario bajo.

## 11. Facturación

Ruta:

```text
/{tenantSlug}/facturacion
```

Permite registrar ventas internas de la clínica, asociadas a pacientes y conceptos. Esta facturación corresponde a la operación de la veterinaria, no al cobro de suscripciones de VetCloud.

Debe diferenciarse entre:

1. Facturación interna de la clínica a sus clientes.
2. Suscripción que la clínica paga a VetCloud.

## 12. Reportes

Ruta:

```text
/{tenantSlug}/reportes
```

El módulo presenta indicadores operativos como:

- Pacientes.
- Citas.
- Consultas.
- Inventario.
- Facturación interna, cuando el indicador se encuentre habilitado.

Los reportes deben filtrarse siempre por `tenant_id` para impedir cruces de información entre clínicas.

## 13. Roles dentro de una clínica

El esquema de datos define los siguientes roles. En la maqueta, los módulos disponibles se filtran en la navegación y se vuelven a validar al abrir una ruta directamente:

| Rol | Puede consultar | Puede crear o administrar |
|---|---|---|
| `clinic_admin` | Todos los módulos, incluidos sala, reportes y usuarios | Pacientes, agenda, sala de atención, historias clínicas, inventario, facturación y accesos |
| `veterinarian` | Resumen, pacientes, agenda, sus citas en sala e historias clínicas | Sus citas e historias clínicas |
| `receptionist` | Resumen, pacientes, agenda, sala, inventario y facturación | Pacientes, agenda, asignación de veterinario y recepción de citas, inventario y facturación |
| `guardian` | Resumen, sus mascotas, sus citas y sus historias clínicas | Registrar mascotas, solicitar citas y consultar historias clínicas propias |

En modo maqueta, los registros operativos se conservan en `sessionStorage` separados por tenant; no requieren Neon ni la base de datos. El portal de tutor filtra mascotas por el correo de su credencial y citas e historias por los identificadores de esas mascotas.

### 13.1. `clinic_admin`

Es el administrador de una clínica veterinaria y puede usar todos los módulos de su propio tenant, incluidos reportes y administración de usuarios. No debe acceder a la información de otras clínicas.

### 13.2. `veterinarian`

Es el profesional veterinario.

Puede consultar el resumen, los pacientes, la agenda y las historias clínicas; además puede gestionar citas y registrar consultas. No tiene acceso a facturación, inventario, reportes ni usuarios, ni a información de otros tenants.

### 13.3. `receptionist`

Es el personal de recepción.

Puede registrar y buscar pacientes, gestionar la agenda, el inventario y la facturación. No puede abrir historias clínicas, reportes ni administrar usuarios.

### 13.4. `guardian`

Es el tutor o propietario de una mascota.

Puede consultar únicamente las mascotas vinculadas al correo de su cuenta, sus citas y las historias clínicas asociadas a esas mascotas. En la maqueta puede registrar mascotas que se asocian a su cuenta y solicitar citas para ellas. Al registrar una mascota se reutiliza el teléfono guardado en el acceso del tutor; solo se solicita manualmente si la cuenta no tiene uno. El historial es de solo lectura; el tutor no puede consultar información de otros tutores, mascotas ni áreas administrativas.

### 13.5. `super_admin`

Es el administrador global de VetCloud, no el administrador de una veterinaria.

Puede consultar únicamente información operativa de la plataforma:

- Número de clínicas registradas.
- Nombre legal o nombre comercial de la clínica.
- Slug del tenant.
- Plan contratado.
- Estado de la suscripción.
- Fecha de registro.
- Conteos agregados no clínicos.

No puede:

- Entrar al dashboard de una clínica.
- Consultar historias clínicas.
- Ver tutores, teléfonos o documentos.
- Consultar diagnósticos o tratamientos.
- Editar pacientes.
- Ver información confidencial.

El portal está disponible en:

```text
http://localhost:3000/admin
```

## 14. Separación de datos y privacidad

La separación lógica utiliza `tenant_id`. Las tablas operativas contienen el tenant al que pertenecen. Toda consulta de negocio debe filtrar por el tenant obtenido desde la sesión y no por un valor enviado libremente por el navegador.

La política esperada es:

```text
Usuario autenticado → perfil → rol → tenant permitido → consulta filtrada por tenant_id
```

El superadministrador utiliza consultas agregadas de plataforma y no debe recibir datos clínicos detallados.

## 15. Flujo resumido completo

```text
Página pública
   ↓
Consulta de beneficios y planes
   ↓
Selección de plan
   ↓
Checkout académico tipo Stripe
   ↓
Crear cuenta
   ↓
Neon Auth crea usuario y sesión
   ↓
Crear perfil clinic_admin en tenant demo
   ↓
Inicio de sesión
   ↓
Dashboard de la clínica
   ↓
Pacientes → Agenda → Historias → Inventario → Facturación → Reportes
   ↓
Cerrar sesión
```

Flujo administrativo separado:

```text
Inicio de sesión del super_admin
   ↓
/admin
   ↓
Consulta de tenants y métricas operativas
   ↓
Sin acceso a datos clínicos ni navegación interna de clínicas
```

## 16. Credenciales académicas disponibles

Superadministrador:

```text
Correo: superadmin@vetcloud.academico
Contraseña: VetCloud.Super2026!Demo
Ruta: http://localhost:3000/admin
```

Administrador de clínica demo:

```text
Correo: admin.general@vetcloud.academico
Contraseña: VetCloud.Admin2026!Demo
Ruta: http://localhost:3000/demo
```

Estas credenciales son únicamente para la demostración académica y deben cambiarse o eliminarse antes de cualquier uso real.

## 17. Estado actual y pendientes para producción

### 17.1. Gestión de usuarios de la clínica

El administrador de una clínica dispone ahora de la vista:

```text
/{tenantSlug}/usuarios
```

Desde esta vista puede consultar los usuarios asociados a su clínica y crear invitaciones para:

- Doctor veterinario.
- Secretaria.
- Tutor.

Las invitaciones se guardan en `identity.clinic_invitations` con estado `pending`, correo, nombre, rol, fecha y usuario que realizó la invitación. Esta operación no permite que el administrador vea usuarios de otra clínica.

La entrega automática del correo y la aceptación de la invitación para crear la cuenta Neon Auth todavía deben completarse para producción. Actualmente la vista y la persistencia de invitaciones están implementadas para la demostración local.

Implementado en la versión académica:

- Página pública.
- Registro e inicio de sesión con Neon Auth.
- Tenant demo.
- Dashboard de clínica.
- Roles definidos en el esquema.
- Portal de superadministrador.
- Cierre de sesión.
- Pacientes.
- Agenda.
- Historias clínicas.
- Inventario.
- Facturación interna.
- Reportes.
- Simulación de checkout.

Pendiente para un SaaS productivo:

- Alta real de una clínica y generación automática de slug.
- Invitaciones de usuarios por clínica.
- Pantallas de administración de roles.
- Implementación completa de permisos por acción.
- Stripe Checkout real y webhooks.
- Persistencia de suscripciones y estados de pago.
- Recuperación y cambio de contraseña visibles para el usuario.
- Confirmación de correo electrónico.
- Auditoría completa de acciones.
- Rate limiting y protección contra abuso.
- Despliegue y configuración de secretos en Netlify/Neon.
- Pruebas automatizadas de flujos críticos.

