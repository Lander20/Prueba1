# Guía para agentes: Task Teams

API y app web interna para que varias organizaciones gestionen tareas por equipo. El riesgo principal es la fuga de datos entre equipos u organizaciones: **el aislamiento es un requisito no negociable**.

Documentos relacionados:

- [Arquitectura](docs/arquitectura.md): estado actual, flujo planificado y decisiones.
- [Glosario](docs/glosario.md): términos del dominio.

## Stack

### Instalado

- Next.js 15 (App Router) y React 19.
- TypeScript 5.9 en modo `strict`.
- ESLint 9 y Prettier.
- Vitest 3 y Vite 7.
- Node.js `^20.19.0 || >=22.12.0`.

`package.json` define las versiones y `package-lock.json` las fija. Límites vigentes:

- Next.js y `eslint-config-next` se mantienen en la línea 15 y con la misma versión.
- ESLint se mantiene en la versión 9: la configuración de Next.js 15 no admite la 10.
- TypeScript se mantiene en 5.9.3. Antes de actualizarlo, comprueba el rango que admite `typescript-eslint`.
- Vitest se mantiene en la versión 3. Antes de actualizarlo, comprueba qué versiones de Node.js admite.
- No uses `--force` ni `--legacy-peer-deps` para instalar dependencias.

### Planificado, aún no instalado

- Prisma y PostgreSQL para los datos.
- NextAuth para la autenticación con email y contraseña, con sesión.
- Zod para validar entradas.

## Comandos

| Comando             | Uso                                                     |
| ------------------- | ------------------------------------------------------- |
| `npm install`       | Instala las dependencias.                               |
| `npm ci`            | Instala exactamente lo que indica el lockfile.          |
| `npm run dev`       | Inicia el servidor de desarrollo.                       |
| `npm run build`     | Compila la aplicación.                                  |
| `npm run start`     | Inicia la aplicación compilada.                         |
| `npm run typecheck` | Genera los tipos de Next.js y ejecuta TypeScript.       |
| `npm run lint`      | Ejecuta ESLint sin admitir avisos y comprueba Prettier. |
| `npm run format`    | Da formato a los archivos con Prettier.                 |
| `npm run test`      | Ejecuta las pruebas una vez, sin modo watch.            |
| `npm run verify`    | Ejecuta typecheck, lint y pruebas, en ese orden.        |

## Reglas de aislamiento por equipo

Estas reglas son obligatorias desde la primera funcionalidad con datos de dominio. El esqueleto aún no tiene datos, sesiones ni endpoints.

1. Toda consulta a datos de dominio filtra por `teamId` u `organizationId` obtenido de la **sesión**, nunca del body, query ni headers.
2. Cada tabla de dominio tiene `organizationId` y `teamId`.
3. Un usuario solo puede ver y modificar las tareas de sus equipos.
4. Un recurso de otro equipo u organización devuelve **404, no 403**, para evitar que se puedan enumerar IDs.
5. Ninguna consulta, endpoint ni job devuelve datos de otro equipo u organización.
6. Cada endpoint nuevo incluye una prueba de autorización cruzada: un usuario del equipo A recibe 404 al pedir un recurso del equipo B.

El acceso a datos inyectará el filtro por equipo mediante **Prisma Client Extension o `scopedDb(session)`**. Ninguna de las dos opciones está implementada y la elección sigue abierta. Tampoco está definido cómo elige equipo un usuario que pertenece a varios. Las tarjetas de autenticación y datos deben resolver ambos puntos; no los des por decididos.

## Convenciones de código

- La lógica de negocio vive en `lib/` (servicios).
- Los route handlers solo validan, llaman al servicio y responden.
- Toda entrada se valida con Zod antes de llegar al servicio.
- Las pruebas van en `tests/` y terminan en `.test.ts`.
- El alias `@/` apunta a la raíz del repositorio. Está definido en `tsconfig.json` y `vitest.config.mts`; si cambia, actualiza ambos.

## Idioma

- Todo texto para personas se escribe en español: planes, notas, veredictos de revisión, y comentarios y descripciones de PR.
- El código, los nombres de variables y las claves del JSON de salida (`status`, `summary`, `decision`, `findings`) se mantienen en inglés.

## Entrega

- `npm run verify` debe quedar en verde antes de abrir un PR.
- GitHub Actions ejecuta `npm ci` y `npm run verify` en los PR hacia `dev`. Esto no reemplaza el `verify` local antes de abrir el PR.
- Los PR apuntan a `dev`, nunca a `main`. **Ningún agente fusiona.**
- Las migraciones de Prisma van en un PR propio o claramente marcadas en el título.
- No se guardan secretos en el código. Las variables van en `.env`, que nunca se incluye en un commit.
- Si cambian las variables de entorno, actualiza `.env.example` sin incluir secretos.

## Exclusiones del proyecto

- Integraciones externas (Slack, correo, calendarios).
- Notificaciones en tiempo real (websockets).
- Facturación y planes.
- App móvil.
- SSO corporativo (Entra ID, Google).
