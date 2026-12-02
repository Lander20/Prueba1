# Glosario

Estos términos describen el dominio planificado; el esqueleto aún no los implementa. Los identificadores se mantienen en inglés en el código. Consulta también la [arquitectura](arquitectura.md).

## Personas y grupos

- **Organización:** entidad que agrupa equipos. Sus datos están aislados de los de otras organizaciones. Se identifica con `organizationId`.
- **Equipo:** grupo de usuarios dentro de una organización que gestiona sus propias tareas. Se identifica con `teamId`.
- **Usuario:** persona que accede a la aplicación y pertenece a uno o más equipos dentro de una organización.
- **Membresía:** relación entre un usuario y un equipo.
- **Roles:** `owner`, `admin` y `member` son los roles previstos para gestionar equipos y membresías. Los permisos de cada uno aún no están definidos.
  - **`owner`:** rol de propietario.
  - **`admin`:** rol de administrador.
  - **`member`:** rol de miembro.

## Tareas

- **Tarea:** unidad de trabajo que pertenece a un equipo. Se puede crear, editar, asignar, cambiar de estado y comentar.
- **Estado:** situación de una tarea. Los valores son:
  - **`todo`:** por hacer.
  - **`in_progress`:** en curso.
  - **`done`:** terminada.
- **Responsable:** usuario al que se asigna una tarea.
- **Comentario:** texto que se agrega a una tarea. Está sujeto al mismo aislamiento que el resto de los datos de dominio.

## Seguridad

- **Sesión:** contexto autenticado del usuario. De ella se obtienen la identidad y el alcance de acceso, nunca del body, query ni headers.
- **Aislamiento:** garantía de que ninguna consulta, endpoint ni job devuelve datos de otro equipo u organización.
- **Recurso ajeno:** recurso de un equipo al que el usuario no pertenece o de otra organización. Al pedirlo, la respuesta es 404, no 403.
- **Prueba de autorización cruzada:** prueba en la que un usuario del equipo A pide un recurso del equipo B y recibe 404. Es obligatoria en cada endpoint nuevo.
