# Arquitectura

Este documento separa lo que ya existe de lo planificado. Las reglas de trabajo están en [AGENTS.md](../AGENTS.md) y los términos, en el [glosario](glosario.md).

## Estado actual

El repositorio contiene un esqueleto de Next.js 15 con App Router y TypeScript en modo estricto. La única página es `/`, que muestra el nombre de la aplicación. Todavía no hay endpoints, base de datos, autenticación ni lógica de dominio.

| Ruta       | Contenido actual                                                                |
| ---------- | ------------------------------------------------------------------------------- |
| `app/`     | Layout raíz y página de inicio.                                                 |
| `lib/`     | `app-info.ts`, con el nombre de la aplicación. Aquí irán también los servicios. |
| `tests/`   | Pruebas de Vitest.                                                              |
| `docs/`    | Arquitectura y glosario.                                                        |
| `.github/` | Workflow de GitHub Actions que ejecuta `verify`.                                |

La configuración de las herramientas está en la raíz. `npm run verify` ejecuta typecheck, lint y pruebas. GitHub Actions también lo ejecuta, después de `npm ci`, al abrir, actualizar con commits o reabrir un PR hacia `dev`.

## Flujo planificado

Este flujo aún no está implementado:

```text
route handler -> Zod -> servicio en lib/ -> acceso a datos con alcance limitado
```

1. El route handler recibe la solicitud y valida la entrada con Zod.
2. Si la entrada es válida, llama al servicio, que contiene la lógica de negocio.
3. El servicio usa un acceso a datos que inyecta el filtro por equipo.
4. El route handler responde con el resultado.

La identidad y el alcance salen de la sesión. `teamId` y `organizationId` nunca se toman del body, query ni headers para definir ese alcance. Validar una entrada con Zod no autoriza el acceso a un recurso.

## Modelo de aislamiento planificado

- Cada usuario pertenece a uno o más equipos dentro de una organización. Solo puede ver y modificar las tareas de sus equipos.
- Cada tabla de dominio tendrá `organizationId` y `teamId`.
- Toda consulta de dominio filtrará por `teamId` u `organizationId` obtenido de la sesión.
- Un recurso de otro equipo u organización devolverá 404.
- Los jobs también deberán respetar el aislamiento: ninguno podrá devolver datos de otro equipo u organización.
- Cada endpoint nuevo incluirá una prueba de autorización cruzada.

## Decisiones registradas

Estas decisiones orientan el trabajo futuro; todavía no están implementadas.

| Decisión                                                                                                | Motivo                                                                 |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| PostgreSQL en vez de MySQL.                                                                             | Alineado con el estándar de Mentora (D-013 y D-015).                   |
| Aislamiento por `organizationId` + `teamId` en cada tabla de dominio, en vez de un esquema por cliente. | Más simple para el piloto y replica el modelo multi-tenant de Mentora. |
| 404 en vez de 403 para recursos ajenos.                                                                 | Evita enumerar IDs.                                                    |
| Prisma Client Extension o helper `scopedDb(session)` que inyecta el filtro por equipo.                  | El filtro no depende de que cada desarrollador lo recuerde.            |

La cuarta decisión deja abierta la elección entre las dos opciones.

## Pendiente

- Instalar y configurar Prisma y PostgreSQL, y definir el esquema de datos.
- Elegir e implementar Prisma Client Extension o `scopedDb(session)`.
- Implementar con NextAuth la autenticación con email y contraseña, y la sesión.
- Definir cómo elige equipo un usuario que pertenece a varios.
- Incorporar Zod con las primeras entradas.
- Crear los servicios y endpoints de tareas, equipos y membresías, con sus pruebas de autorización cruzada.
- Definir los permisos de cada rol.
- Crear la lista de tareas por equipo, con filtros por estado y responsable.
