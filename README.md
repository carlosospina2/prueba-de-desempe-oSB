# HelpFlow — Sistema de Gestión de Tickets de Soporte Técnico

Proyecto integrador desarrollado en RIWI. Sistema completo de gestión de soporte técnico empresarial con arquitectura de microservicios, autenticación JWT y frontend React.

---

## Servicios del sistema

| Servicio | Puerto | Descripción |
|---|---|---|
| `support-ticket-service` | 8080 | API principal: tickets, usuarios, técnicos, autenticación JWT |
| `technician-dispatch-service` | 8081 (interno) | Microservicio de asignación de técnicos |
| `PostgreSQL 16` | 5432 (interno) | Base de datos relacional |
| `helpflow-frontend` | 5173 (dev) | Interfaz web React + Vite |

---

## Inicio rápido

### Requisitos previos

- Docker y Docker Compose instalados
- Node.js 20+ y npm (solo para el frontend)

### 1. Clonar el repositorio

```bash
git clone https://github.com/carlosospina2/prueba-de-desempe-oSB.git
cd prueba-de-desempe-oSB
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` y establecer valores reales:

```env
POSTGRES_PASSWORD=contraseña_segura
JWT_SECRET=secreto_de_minimo_32_caracteres_de_longitud
```

### 3. Levantar el backend

```bash
docker-compose up --build
```

La primera compilación tarda entre 3 y 5 minutos. El sistema está listo cuando el actuator responde:

```bash
curl http://localhost:8080/actuator/health
# {"status":"UP","groups":["liveness","readiness"]}
```

### 4. Levantar el frontend

```bash
cd helpflow-frontend
npm install
npm run dev
```

Abrir en el navegador: **http://localhost:5173**

---

## Usuarios de prueba

Los usuarios están precargados mediante migraciones Flyway en `V3__datos_iniciales.sql`.

| Email | Rol | Permisos |
|---|---|---|
| `admin@helpflow.com` | ROLE_ADMIN | Acceso total |
| `tecnico@helpflow.com` | ROLE_TECNICO | Actualizar estado de tickets |
| `usuario@helpflow.com` | ROLE_USUARIO | Crear y consultar sus tickets |

> Las contraseñas no se publican en este archivo. Consulte con el administrador del sistema.

---

## Endpoints principales

### Autenticación (sin JWT)

```
POST /auth/login      { email, password }  →  { token, tokenType, email, role }
POST /auth/register   { document, name, email, password, sede, area, role }
```

### Tickets (requiere Bearer token)

```
POST   /api/tickets               Crear ticket           (USUARIO, ADMIN)
GET    /api/tickets/my            Mis tickets            (USUARIO, ADMIN)
GET    /api/tickets               Todos los tickets      (ADMIN)
GET    /api/tickets/{id}          Detalle de ticket      (Autenticado)
PATCH  /api/tickets/{id}/status   Actualizar estado      (TECNICO, ADMIN)
```

### Técnicos y usuarios

```
GET  /api/technicians      Lista de técnicos   (ADMIN)
GET  /api/users            Lista de usuarios   (ADMIN)
```

### Documentación interactiva

```
http://localhost:8080/swagger-ui.html   →  Swagger del servicio principal
http://localhost:8081/swagger-ui.html   →  Swagger del servicio de despacho
```

---

## Arquitectura

### Patrón hexagonal (support-ticket-service)

```
domain/        →  Modelos de negocio puros, sin dependencias de frameworks
application/   →  Casos de uso e interfaces de puertos (entrada/salida)
infrastructure →  Adaptadores: REST, JPA, JWT, HTTP hacia el servicio de despacho
```

### SLA por prioridad (configurable en application.yml)

| Prioridad | Tiempo límite |
|---|---|
| BAJA | 72 horas |
| MEDIA | 24 horas |
| ALTA | 8 horas |
| CRÍTICA | 2 horas |

Los tickets próximos a vencer su SLA son escalados automáticamente en prioridad cada 60 segundos.

### Transiciones de estado de tickets

```
ABIERTO → ASIGNADO | CANCELADO
ASIGNADO → EN_PROGRESO | CANCELADO
EN_PROGRESO → RESUELTO | CANCELADO
RESUELTO → CERRADO
```

---

## Base de datos

La estructura de la base de datos se crea automáticamente mediante Flyway al iniciar el servicio. Los archivos de migración se encuentran en:

```
support-ticket-service/src/main/resources/db/migration/
├── V1__schema.sql                  ← Tablas base
├── V2__asignaciones_historial_sla.sql  ← Historial e índices
├── V3__datos_iniciales.sql         ← Usuarios y técnico de prueba
└── V4__fix_seed_passwords.sql      ← Corrección de contraseñas seed
```

Para reiniciar la base de datos completamente:

```bash
docker-compose down -v && docker-compose up --build
```

---

## Pruebas del backend

```bash
# Pruebas unitarias (sin Docker)
cd support-ticket-service
mvn test -Dtest="CreateTicketServiceTest,TicketTransitionTest"

# Pruebas de integración completas (requieren Docker para Testcontainers)
mvn verify
```

---

## Desarrollo local sin Docker

### technician-dispatch-service

```bash
cd technician-dispatch-service
mvn spring-boot:run
# http://localhost:8081
```

### support-ticket-service

Requiere PostgreSQL corriendo. Puede levantarse solo la base de datos:

```bash
docker-compose up db -d
```

```bash
cd support-ticket-service
export JWT_SECRET=un_secreto_de_minimo_32_caracteres
mvn spring-boot:run
# http://localhost:8080
```

---

## Documentación del proyecto

La carpeta `documentacion/` contiene:

| Archivo | Contenido |
|---|---|
| `documentacion_tecnica.md` | Arquitectura, endpoints, modelo de datos, flujos, fragmentos de código |
| `manual_usuario.md` | Guía paso a paso para usuarios finales con espacios para capturas de pantalla |
| `estructura_proyecto.md` | Inventario completo de archivos, dependencias y script SQL de reconstrucción |

---

## Detener los servicios

```bash
docker-compose down         # Detiene y preserva datos
docker-compose down -v      # Detiene y elimina datos (reset completo)
```
