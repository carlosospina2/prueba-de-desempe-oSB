# HelpFlow — Documentación Técnica

**Proyecto Integrador de Desarrollo de Software**
**Institución:** RIWI
**Versión del sistema:** 1.0.0
**Repositorio:** https://github.com/carlosospina2/prueba-de-desempe-oSB

---

## Tabla de contenido

1. [Introducción y objetivo](#1-introducción-y-objetivo)
2. [Descripción general del sistema](#2-descripción-general-del-sistema)
3. [Arquitectura del proyecto](#3-arquitectura-del-proyecto)
4. [Estructura completa de carpetas y archivos](#4-estructura-completa-de-carpetas-y-archivos)
5. [Descripción de cada microservicio y módulo del frontend](#5-descripción-de-cada-microservicio-y-módulo-del-frontend)
6. [Tecnologías utilizadas](#6-tecnologías-utilizadas)
7. [Flujo de autenticación JWT](#7-flujo-de-autenticación-jwt)
8. [Flujo de creación, consulta y actualización de tickets](#8-flujo-de-creación-consulta-y-actualización-de-tickets)
9. [Comunicación entre microservicios](#9-comunicación-entre-microservicios)
10. [Modelo de datos y base de datos](#10-modelo-de-datos-y-base-de-datos)
11. [Fragmentos de código relevantes](#11-fragmentos-de-código-relevantes)
12. [Configuración de Docker Compose](#12-configuración-de-docker-compose)
13. [Endpoints reales de la API](#13-endpoints-reales-de-la-api)
14. [Instrucciones técnicas para ejecutar el proyecto](#14-instrucciones-técnicas-para-ejecutar-el-proyecto)

---

## 1. Introducción y objetivo

HelpFlow es un sistema de gestión de tickets de soporte técnico desarrollado como proyecto integrador del programa de desarrollo de software de RIWI. El sistema permite a los usuarios registrar incidencias o requerimientos tecnológicos, y a los técnicos y administradores gestionarlos desde su apertura hasta su resolución.

### Objetivo general

Construir un sistema funcional, modular y seguro que demuestre la integración de tecnologías modernas de backend, bases de datos relacionales, comunicación entre microservicios y una interfaz de usuario profesional.

### Objetivos específicos

- Implementar una arquitectura de microservicios con responsabilidades claramente delimitadas.
- Aplicar el patrón de arquitectura hexagonal en el servicio principal.
- Garantizar la seguridad mediante autenticación JWT con control de acceso basado en roles.
- Gestionar el ciclo de vida de los tickets con validación de transiciones de estado y cálculo automático de SLA.
- Proveer una interfaz web moderna, funcional y conectada al backend real.

---

## 2. Descripción general del sistema

HelpFlow consta de tres servicios independientes que se comunican en red y un frontend independiente:

| Componente | Tecnología | Puerto | Función |
|---|---|---|---|
| `support-ticket-service` | Spring Boot 3.3 / Java 17 | 8080 | API principal: tickets, usuarios, técnicos, autenticación |
| `technician-dispatch-service` | Spring Boot 3.3 / Java 17 | 8081 | Microservicio de asignación de técnicos (servicio interno) |
| `PostgreSQL 16` | Base de datos relacional | 5432 | Persistencia de todos los datos del sistema |
| `helpflow-frontend` | React + Vite + JavaScript | 5173 (dev) | Interfaz de usuario web |

El servicio principal expone una API REST protegida por JWT. El servicio de despacho es exclusivamente de uso interno y no está expuesto al usuario final. El frontend se comunica únicamente con el servicio principal a través del puerto 8080.

---

## 3. Arquitectura del proyecto

### Arquitectura general

```
┌─────────────────────────────────────────────────────────────┐
│                      USUARIO / ADMIN                        │
└────────────────────────┬────────────────────────────────────┘
                         │  HTTPS (dev: HTTP)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              helpflow-frontend  (puerto 5173)               │
│            React + Vite + JavaScript + CSS                  │
│         Proxy Vite → localhost:8080 (/auth, /api)           │
└────────────────────────┬────────────────────────────────────┘
                         │  REST / JWT
                         ▼
┌─────────────────────────────────────────────────────────────┐
│           support-ticket-service  (puerto 8080)             │
│               Spring Boot · Arquitectura Hexagonal          │
│                                                             │
│  ┌──────────┐  ┌────────────────┐  ┌───────────────────┐  │
│  │  domain  │  │  application   │  │  infrastructure   │  │
│  │  models  │  │  use cases     │  │  REST / JPA / JWT │  │
│  │  enums   │  │  ports         │  │  Flyway / Metrics │  │
│  └──────────┘  └────────────────┘  └───────────────────┘  │
└──────────────┬──────────────────────────┬───────────────────┘
               │  REST (interno)           │  JDBC / Flyway
               ▼                          ▼
┌──────────────────────────┐  ┌──────────────────────────────┐
│  technician-dispatch-    │  │     PostgreSQL 16             │
│  service  (puerto 8081)  │  │     Base de datos: helpflow  │
│  Spring Boot             │  └──────────────────────────────┘
│  Simulación determinista │
└──────────────────────────┘
```

### Arquitectura hexagonal (support-ticket-service)

El servicio principal aplica arquitectura hexagonal (también conocida como Ports & Adapters). Esta arquitectura separa el dominio del negocio de los detalles de infraestructura.

```
domain/
  └── model/          → Entidades de dominio puras (Ticket, User, Technician, TicketHistory)
  └── exception/      → Excepciones de negocio (no dependen de Spring)

application/
  └── port/in/        → Interfaces de entrada (casos de uso)
  └── port/out/       → Interfaces de salida (repositorios, dispatch)
  └── service/        → Implementaciones de los casos de uso

infrastructure/
  └── adapter/in/rest/      → Controladores REST (entrada HTTP)
  └── adapter/out/persistence/ → Adaptadores JPA (salida a base de datos)
  └── adapter/out/dispatch/    → Adaptador HTTP al servicio de despacho
  └── security/              → Filtros y servicios JWT
  └── config/                → Configuraciones de Spring, SLA, métricas
```

---

## 4. Estructura completa de carpetas y archivos

```
prueba-de-desempe-oSB/
├── .env.example                          ← Variables de entorno de ejemplo (sin secretos)
├── .gitignore                            ← Excluye .env, secrets
├── docker-compose.yml                    ← Orquestación de servicios
├── README.md                             ← Instrucciones de uso
│
├── documentacion/
│   ├── documentacion_tecnica.md          ← Este documento
│   ├── manual_usuario.md                 ← Manual de usuario
│   └── estructura_proyecto.md           ← Inventario de archivos
│
├── support-ticket-service/
│   ├── Dockerfile                        ← Multi-stage build (Maven → JRE Alpine)
│   ├── pom.xml                           ← Dependencias Maven
│   └── src/
│       └── main/
│           ├── java/com/helpflow/support/
│           │   ├── SupportTicketApplication.java
│           │   ├── domain/
│           │   │   ├── model/
│           │   │   │   ├── Ticket.java
│           │   │   │   ├── Technician.java
│           │   │   │   ├── User.java
│           │   │   │   ├── TicketHistory.java
│           │   │   │   └── enums/
│           │   │   │       ├── TicketStatus.java   (ABIERTO, ASIGNADO, EN_PROGRESO, RESUELTO, CERRADO, CANCELADO)
│           │   │   │       ├── TicketCategory.java (HARDWARE, SOFTWARE, RED, ACCESOS, OTRO)
│           │   │   │       ├── TicketPriority.java (BAJA, MEDIA, ALTA, CRÍTICA)
│           │   │   │       ├── Role.java
│           │   │   │       └── UserStatus.java
│           │   │   └── exception/
│           │   │       ├── DomainException.java
│           │   │       ├── BusinessRuleException.java
│           │   │       ├── InvalidTicketTransitionException.java
│           │   │       ├── TicketNotFoundException.java
│           │   │       ├── TechnicianNotFoundException.java
│           │   │       └── UserNotFoundException.java
│           │   ├── application/
│           │   │   ├── port/in/
│           │   │   │   ├── CreateTicketUseCase.java
│           │   │   │   ├── AssignTicketUseCase.java
│           │   │   │   ├── UpdateTicketStatusUseCase.java
│           │   │   │   ├── EscalateTicketsUseCase.java
│           │   │   │   └── RegisterUserUseCase.java
│           │   │   ├── port/out/
│           │   │   │   ├── TicketRepositoryPort.java
│           │   │   │   ├── TechnicianRepositoryPort.java
│           │   │   │   ├── UserRepositoryPort.java
│           │   │   │   ├── TicketHistoryRepositoryPort.java
│           │   │   │   └── TechnicianDispatchPort.java
│           │   │   └── service/
│           │   │       ├── CreateTicketService.java
│           │   │       ├── AssignTicketService.java
│           │   │       ├── UpdateTicketStatusService.java
│           │   │       ├── EscalateTicketsService.java
│           │   │       └── RegisterUserService.java
│           │   └── infrastructure/
│           │       ├── adapter/in/rest/
│           │       │   ├── AuthController.java
│           │       │   ├── TicketController.java
│           │       │   ├── TechnicianController.java
│           │       │   ├── UserController.java
│           │       │   └── GlobalExceptionHandler.java
│           │       ├── adapter/out/
│           │       │   ├── dispatch/TechnicianDispatchAdapter.java
│           │       │   └── persistence/
│           │       │       ├── entity/        (UserEntity, TicketEntity, TechnicianEntity, TicketHistoryEntity)
│           │       │       ├── mapper/        (UserMapper, TicketMapper, TechnicianMapper, TicketHistoryMapper)
│           │       │       ├── repository/    (JpaUserRepository, JpaTicketRepository, etc.)
│           │       │       └── *PersistenceAdapter.java
│           │       ├── security/
│           │       │   ├── JwtService.java
│           │       │   ├── JwtAuthenticationFilter.java
│           │       │   └── UserDetailsServiceImpl.java
│           │       └── config/
│           │           ├── SecurityConfig.java
│           │           ├── SlaConfig.java
│           │           ├── MetricsConfig.java
│           │           ├── OpenApiConfig.java
│           │           └── WebClientConfig.java
│           └── resources/
│               ├── application.yml
│               └── db/migration/
│                   ├── V1__schema.sql             ← Tablas base
│                   ├── V2__asignaciones_historial_sla.sql
│                   ├── V3__datos_iniciales.sql    ← Usuarios y técnico de prueba
│                   └── V4__fix_seed_passwords.sql ← Corrección de contraseñas seed
│
├── technician-dispatch-service/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/helpflow/dispatch/
│       ├── TechnicianDispatchApplication.java
│       ├── controller/TechnicianDispatchController.java
│       ├── service/DispatchService.java
│       └── dto/
│           ├── DispatchRequest.java
│           └── DispatchResponse.java
│
└── helpflow-frontend/
    ├── vite.config.js                    ← Proxy /auth y /api → localhost:8080
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                       ← Rutas y estructura de navegación
        ├── api/
        │   ├── axios.js                  ← Interceptores JWT
        │   ├── auth.js
        │   ├── tickets.js
        │   ├── technicians.js
        │   └── users.js
        ├── context/
        │   └── AuthContext.jsx           ← Estado global de sesión
        ├── components/
        │   ├── Layout.jsx
        │   ├── Sidebar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── StatusBadge.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   ├── Tickets.jsx
        │   ├── TicketDetail.jsx
        │   ├── NewTicket.jsx
        │   ├── Technicians.jsx
        │   └── Users.jsx
        └── styles/
            ├── global.css
            ├── Sidebar.css
            ├── Login.css
            ├── Dashboard.css
            ├── Tickets.css
            ├── TicketDetail.css
            ├── NewTicket.css
            ├── Technicians.css
            └── Users.css
```

---

## 5. Descripción de cada microservicio y módulo del frontend

### 5.1 support-ticket-service

Este es el servicio principal del sistema. Gestiona toda la lógica de negocio relacionada con tickets, usuarios y técnicos. Implementa arquitectura hexagonal, lo que significa que el dominio del negocio no depende de ningún framework externo.

**Responsabilidades:**
- Registro e inicio de sesión de usuarios con generación de JWT.
- Creación de tickets con asignación automática de SLA según prioridad.
- Intento de asignación automática de técnico al crear el ticket, consultando el servicio de despacho.
- Actualización del estado de los tickets con validación de transiciones permitidas.
- Registro histórico de cada cambio de estado en la tabla `ticket_history`.
- Escalada automática de prioridad para tickets próximos a vencer su SLA (tarea programada cada 60 segundos).
- Exposición de API REST protegida por JWT con control de acceso por rol.
- Métricas expuestas en `/actuator/metrics` y `/actuator/prometheus`.
- Documentación OpenAPI disponible en `/swagger-ui.html`.

### 5.2 technician-dispatch-service

Microservicio interno sin acceso directo desde el frontend. Simula de forma determinista la disponibilidad de técnicos para un ticket dado.

**Responsabilidades:**
- Recibir una solicitud de despacho con `ticketId`, `categoria` y `prioridad`.
- Calcular de forma determinista un técnico disponible (hash del input) entre 20 posibles.
- Devolver un identificador de técnico, nivel de disponibilidad y tiempo estimado en horas.
- El algoritmo garantiza que para los mismos datos de entrada siempre devuelve el mismo resultado.

**Nota:** Este servicio no tiene base de datos propia. No conoce el modelo de dominio del servicio principal. Su única responsabilidad es la simulación de despacho.

### 5.3 helpflow-frontend

Aplicación web desarrollada con React y Vite. Se comunica exclusivamente con `support-ticket-service` a través del proxy configurado en `vite.config.js`.

**Módulos:**

| Módulo | Archivo | Función |
|---|---|---|
| Configuración API | `api/axios.js` | Instancia de Axios con interceptores para inyectar JWT y manejar 401 |
| Autenticación | `api/auth.js`, `context/AuthContext.jsx` | Login, estado de sesión, signIn/signOut |
| Tickets | `api/tickets.js`, `pages/Tickets.jsx`, `pages/TicketDetail.jsx`, `pages/NewTicket.jsx` | CRUD de tickets conectado al backend |
| Técnicos | `api/technicians.js`, `pages/Technicians.jsx` | Consulta de técnicos (solo ADMIN) |
| Usuarios | `api/users.js`, `pages/Users.jsx` | Consulta de usuarios (solo ADMIN) |
| Dashboard | `pages/Dashboard.jsx` | Estadísticas y actividad reciente con datos reales |
| Navegación | `components/Sidebar.jsx`, `components/Layout.jsx` | Barra lateral con rutas protegidas por rol |
| Rutas protegidas | `components/ProtectedRoute.jsx` | Redirige al login si no hay sesión activa |
| Insignias | `components/StatusBadge.jsx` | Visualización de estados y prioridades con color |

---

## 6. Tecnologías utilizadas

### Backend

| Tecnología | Versión | Función |
|---|---|---|
| Java | 17 | Lenguaje principal del backend |
| Spring Boot | 3.3.0 | Framework base para los dos microservicios |
| Spring Security | (incluido en Boot 3.3) | Control de acceso, filtros de autenticación |
| Spring Data JPA | (incluido en Boot 3.3) | Abstracción de persistencia sobre PostgreSQL |
| Spring Web | (incluido en Boot 3.3) | Exposición de endpoints REST |
| Spring Actuator | (incluido en Boot 3.3) | Health checks, métricas, liveness/readiness probes |
| Spring Validation | (incluido en Boot 3.3) | Validación de DTOs de entrada |
| Flyway | (incluido en Boot 3.3) | Migraciones versionadas de base de datos |
| PostgreSQL Driver | (runtime) | Conectividad JDBC con PostgreSQL |
| jjwt | 0.12.6 | Generación y validación de tokens JWT |
| MapStruct | 1.5.5.Final | Mapeo entre entidades JPA y modelos de dominio |
| SpringDoc OpenAPI | 2.5.0 | Generación automática de Swagger UI |
| Micrometer + Prometheus | (incluido en Boot 3.3) | Métricas de aplicación |
| Testcontainers | 1.19.8 | Tests de integración con PostgreSQL en Docker |
| Maven | 3.9 | Gestión de dependencias y ciclo de build |

### Base de datos

| Tecnología | Versión | Función |
|---|---|---|
| PostgreSQL | 16 (Alpine) | Base de datos relacional principal |

### Frontend

| Tecnología | Versión | Función |
|---|---|---|
| React | 19 | Biblioteca de interfaz de usuario |
| Vite | 8 | Bundler y servidor de desarrollo |
| JavaScript (ES2022+) | — | Lenguaje del frontend |
| React Router DOM | 7 | Navegación entre páginas (SPA) |
| Axios | 1.x | Cliente HTTP con interceptores |
| CSS moderno | — | Estilos propios sin frameworks de CSS |

### Infraestructura

| Tecnología | Función |
|---|---|
| Docker | Contenedorización de servicios |
| Docker Compose | Orquestación local de los tres servicios |
| eclipse-temurin:17-jre-alpine | Imagen base para los contenedores Java (producción) |
| maven:3.9-eclipse-temurin-17 | Imagen para la etapa de compilación (multi-stage) |

---

## 7. Flujo de autenticación JWT

### 7.1 Descripción del flujo

```
Cliente                    support-ticket-service
  │                                │
  │  POST /auth/login              │
  │  { email, password }           │
  │──────────────────────────────► │
  │                                │  AuthenticationManager.authenticate()
  │                                │  ├── Busca usuario por email (UserDetailsServiceImpl)
  │                                │  ├── Verifica BCrypt(password) == hash en BD
  │                                │  └── Lanza BadCredentialsException si falla
  │                                │
  │                                │  JwtService.generate(email, role)
  │                                │  ├── Crea claims: sub=email, role=ROLE_X
  │                                │  ├── Firma con HMAC-SHA256 usando JWT_SECRET
  │                                │  └── Expira en 120 minutos (configurable)
  │                                │
  │  200 OK                        │
  │  { token, tokenType, email, role } │
  │◄──────────────────────────────  │
  │                                │
  │  GET /api/tickets              │
  │  Authorization: Bearer <token> │
  │──────────────────────────────► │
  │                                │  JwtAuthenticationFilter (OncePerRequestFilter)
  │                                │  ├── Extrae token del header Authorization
  │                                │  ├── JwtService.extractUsername(token)
  │                                │  ├── UserDetailsServiceImpl.loadUserByUsername()
  │                                │  ├── JwtService.isValid(token, userDetails)
  │                                │  └── Establece autenticación en SecurityContext
  │                                │
  │                                │  @PreAuthorize("hasRole('ADMIN')") evaluado
  │                                │
  │  200 OK / 403 Forbidden        │
  │◄──────────────────────────────  │
```

### 7.2 Configuración de seguridad (SecurityConfig.java)

Las rutas públicas (sin JWT) son:

- `POST /auth/**` — registro y login
- `GET /actuator/**` — health checks del Docker Compose
- `GET /v3/api-docs/**`, `/swagger-ui/**` — documentación OpenAPI

Todas las demás rutas requieren autenticación. Los permisos adicionales por rol se definen mediante `@PreAuthorize` en cada controlador.

### 7.3 Roles y permisos

| Rol | Valor en BD | Permisos |
|---|---|---|
| Administrador | `ROLE_ADMIN` | Acceso total: todos los tickets, usuarios, técnicos, cambio de estado |
| Técnico | `ROLE_TECNICO` | Consultar su información, actualizar estado de tickets asignados |
| Usuario | `ROLE_USUARIO` | Crear tickets, consultar sus propios tickets |

### 7.4 Gestión del token en el frontend

El token recibido del backend se almacena en `localStorage` bajo la clave `hf_token`. El interceptor de Axios (`src/api/axios.js`) lo inyecta automáticamente en el encabezado `Authorization: Bearer <token>` de cada solicitud. Si el backend responde con HTTP 401, el interceptor elimina el token del `localStorage` y redirige al usuario a `/login`.

---

## 8. Flujo de creación, consulta y actualización de tickets

### 8.1 Creación de un ticket

```
Frontend (NewTicket.jsx)
  │
  │  POST /api/tickets
  │  { title, description, category, priority, sede, affectedAsset }
  │  Authorization: Bearer <token>
  │
  ▼
TicketController.create()
  ├── Extrae email del principal autenticado
  ├── Busca el User en BD (userRepo.findByEmail)
  │
  ▼
CreateTicketService.create()
  ├── Verifica que el usuario esté ACTIVO
  ├── Crea objeto Ticket con status = ABIERTO
  ├── Calcula slaDeadline según prioridad (SlaConfig):
  │   BAJA=72h, MEDIA=24h, ALTA=8h, CRÍTICA=2h
  ├── Persiste el ticket (ticketRepo.save)
  ├── Registra en ticket_history: "Ticket creado"
  ├── Llama al technician-dispatch-service (HTTP POST /technician-dispatch)
  │   └── Si hay técnico disponible con la especialidad correcta:
  │       ├── Transiciona ticket a ASIGNADO
  │       ├── Asigna el ID del técnico
  │       └── Registra en ticket_history: "Asignado a ... via dispatch"
  │   └── Si el servicio falla: el ticket queda en estado ABIERTO (no bloquea)
  │
  └── Devuelve Ticket (HTTP 201 Created)
```

### 8.2 Consulta de tickets

| Endpoint | Lógica | Acceso |
|---|---|---|
| `GET /api/tickets` | Devuelve todos los tickets del sistema | Solo ADMIN |
| `GET /api/tickets/my` | Busca el usuario por email del JWT, devuelve solo sus tickets | USUARIO, ADMIN |
| `GET /api/tickets/{id}` | Devuelve un ticket por ID | Cualquier usuario autenticado |

### 8.3 Actualización de estado

```
Frontend (TicketDetail.jsx)
  │
  │  PATCH /api/tickets/{id}/status
  │  { newStatus, observation }
  │
  ▼
TicketController.updateStatus()
  │
  ▼
UpdateTicketStatusService.updateStatus()
  ├── Busca el ticket por ID
  ├── Llama ticket.transitionTo(newStatus)
  │   └── Valida contra la tabla de transiciones permitidas:
  │       ABIERTO     → ASIGNADO, CANCELADO
  │       ASIGNADO    → EN_PROGRESO, CANCELADO
  │       EN_PROGRESO → RESUELTO, CANCELADO
  │       RESUELTO    → CERRADO
  │       CERRADO     → (ninguna)
  │       CANCELADO   → (ninguna)
  │   └── Si la transición no está permitida: lanza InvalidTicketTransitionException (HTTP 422)
  ├── Persiste el ticket actualizado
  └── Registra en ticket_history el cambio con observación y usuario responsable
```

### 8.4 Escalada automática de SLA

El servicio `EscalateTicketsService` ejecuta una tarea programada cada 60 segundos. Busca tickets cuyo `sla_deadline` venza en menos de 60 minutos (configurable) y que no estén en estado terminal. Para cada ticket encontrado, escala su prioridad un nivel hacia arriba (BAJA→MEDIA, MEDIA→ALTA, ALTA→CRÍTICA). Los tickets con prioridad CRÍTICA no se escalan. Cada escalada queda registrada en `ticket_history` con el agente "SYSTEM".

---

## 9. Comunicación entre microservicios

La comunicación entre `support-ticket-service` y `technician-dispatch-service` ocurre de la siguiente forma:

```
support-ticket-service
  │
  │  Interfaz TechnicianDispatchPort (puerto de salida en application/port/out)
  │
  ▼
TechnicianDispatchAdapter
  │  RestTemplate.postForObject(dispatchUrl + "/technician-dispatch", body, Map.class)
  │  URL configurada: ${helpflow.dispatch.url} → http://technician-dispatch-service:8081
  │
  ▼
technician-dispatch-service
  │  POST /technician-dispatch
  │  { ticketId, categoria, prioridad }
  │
  ▼
DispatchService.dispatch()
  ├── Calcula un hash determinista de los parámetros de entrada
  ├── Selecciona un técnico (techIndex = hash % 20 + 1)
  ├── Calcula tiempo estimado (hours = hash % 12 + 1)
  └── Devuelve { ticketId, tecnicoId, disponibilidad, tiempoEstimadoHoras }
```

**Resiliencia:** Si el servicio de despacho no está disponible, `TechnicianDispatchAdapter` lanza una excepción que `CreateTicketService` captura silenciosamente. El ticket se crea de todas formas en estado `ABIERTO`, sin bloquear la operación del usuario.

La URL del servicio de despacho se configura mediante la variable de entorno `DISPATCH_URL`. En Docker Compose, se establece como `http://technician-dispatch-service:8081`, aprovechando la red interna de Docker.

---

## 10. Modelo de datos y base de datos

La base de datos se llama `helpflow`. Las migraciones son administradas por **Flyway**, que las aplica en orden al iniciar el servicio.

### Diagrama de relaciones

```
users (1) ────────────────── (N) tickets
                                      │
technicians (1) ──────────── (N) tickets (via technician_id)
                                      │
                              ticket_history (N) ── (1) tickets
technician_specialties (N) ── (1) technicians
```

### Tabla: users

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | BIGSERIAL | PK | Identificador autoincremental |
| document | VARCHAR(20) | UNIQUE NOT NULL | Documento de identidad |
| name | VARCHAR(100) | NOT NULL | Nombre completo |
| email | VARCHAR(150) | UNIQUE NOT NULL | Correo electrónico (usado para login) |
| password | VARCHAR(255) | NOT NULL | Hash BCrypt de la contraseña |
| sede | VARCHAR(100) | NOT NULL | Sede o ciudad del usuario |
| area | VARCHAR(100) | NOT NULL | Área o departamento |
| status | VARCHAR(10) | NOT NULL | ACTIVO / INACTIVO |
| role | VARCHAR(20) | NOT NULL | ROLE_ADMIN / ROLE_TECNICO / ROLE_USUARIO |

### Tabla: technicians

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | BIGSERIAL | PK | Identificador autoincremental |
| document | VARCHAR(20) | UNIQUE NOT NULL | Documento de identidad |
| name | VARCHAR(100) | NOT NULL | Nombre completo |
| salary | NUMERIC(15,2) | NOT NULL | Salario del técnico |
| affiliation_date | DATE | NOT NULL | Fecha de vinculación |
| status | VARCHAR(10) | NOT NULL | ACTIVO / INACTIVO |
| sede | VARCHAR(100) | NOT NULL | Sede asignada |
| support_profile | VARCHAR(500) | — | Descripción del perfil de soporte |

### Tabla: technician_specialties

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| technician_id | BIGINT | FK → technicians(id), PK compuesta | Técnico al que pertenece |
| specialty | VARCHAR(20) | PK compuesta | HARDWARE / SOFTWARE / RED / ACCESOS / OTRO |

### Tabla: tickets

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | BIGSERIAL | PK | Identificador autoincremental |
| user_id | BIGINT | FK → users(id) NOT NULL | Usuario que creó el ticket |
| title | VARCHAR(200) | NOT NULL | Título del requerimiento |
| description | VARCHAR(1000) | NOT NULL | Descripción detallada |
| category | VARCHAR(20) | NOT NULL | HARDWARE / SOFTWARE / RED / ACCESOS / OTRO |
| priority | VARCHAR(10) | NOT NULL | BAJA / MEDIA / ALTA / CRÍTICA |
| sede | VARCHAR(100) | NOT NULL | Sede desde donde se reporta |
| affected_asset | VARCHAR(200) | — | Equipo o activo afectado (opcional) |
| created_at | TIMESTAMPTZ | NOT NULL | Fecha y hora de creación (UTC) |
| sla_deadline | TIMESTAMPTZ | — | Fecha límite de resolución según SLA |
| status | VARCHAR(20) | NOT NULL | Estado actual del ticket |
| technician_id | BIGINT | FK → technicians(id) | Técnico asignado (puede ser null) |

### Tabla: ticket_history

| Columna | Tipo | Restricción | Descripción |
|---|---|---|---|
| id | BIGSERIAL | PK | Identificador autoincremental |
| ticket_id | BIGINT | FK → tickets(id) NOT NULL | Ticket al que pertenece el registro |
| previous_status | VARCHAR(20) | — | Estado anterior (null en creación) |
| new_status | VARCHAR(20) | NOT NULL | Nuevo estado |
| observation | VARCHAR(500) | — | Observación del cambio |
| changed_by | VARCHAR(150) | — | Email del responsable del cambio |
| changed_at | TIMESTAMPTZ | NOT NULL | Fecha y hora del cambio (UTC) |

### Índices creados

```sql
idx_ticket_history_ticket_id  → ticket_history(ticket_id)
idx_tickets_user_id           → tickets(user_id)
idx_tickets_technician_id     → tickets(technician_id)
idx_tickets_status            → tickets(status)
idx_tickets_sla_deadline      → tickets(sla_deadline)
```

---

## 11. Fragmentos de código relevantes

### 11.1 Generación del token JWT (JwtService.java)

```java
// JwtService.java — genera un token firmado con HMAC-SHA256
public String generate(String email, String role) {
    Instant now = Instant.now();
    return Jwts.builder()
        .subject(email)                       // Sujeto del token: el email del usuario
        .claim("role", role)                  // Claim personalizado con el rol
        .issuedAt(Date.from(now))             // Fecha de emisión
        .expiration(Date.from(now.plus(expirationMinutes, ChronoUnit.MINUTES))) // Expiración: 120 min
        .signWith(key)                        // Firma HMAC-SHA256 con la clave secreta
        .compact();                           // Serializa a String compacto (header.payload.signature)
}
```

**Notas:** El secret debe tener al menos 32 caracteres (validado en el constructor). Los tokens expiran a los 120 minutos por defecto, configurable vía `app.jwt.expiration-minutes`.

---

### 11.2 Validación de transiciones de estado (Ticket.java)

```java
// Tabla de transiciones válidas definida como constante inmutable
private static final Map<TicketStatus, Set<TicketStatus>> VALID_TRANSITIONS = Map.of(
    TicketStatus.ABIERTO,     EnumSet.of(TicketStatus.ASIGNADO, TicketStatus.CANCELADO),
    TicketStatus.ASIGNADO,    EnumSet.of(TicketStatus.EN_PROGRESO, TicketStatus.CANCELADO),
    TicketStatus.EN_PROGRESO, EnumSet.of(TicketStatus.RESUELTO, TicketStatus.CANCELADO),
    TicketStatus.RESUELTO,    EnumSet.of(TicketStatus.CERRADO),
    TicketStatus.CERRADO,     EnumSet.noneOf(TicketStatus.class),    // Estado terminal
    TicketStatus.CANCELADO,   EnumSet.noneOf(TicketStatus.class)     // Estado terminal
);

// Al intentar cambiar el estado, se valida contra la tabla
public void transitionTo(TicketStatus newStatus) {
    Set<TicketStatus> allowed = VALID_TRANSITIONS.getOrDefault(this.status, EnumSet.noneOf(TicketStatus.class));
    if (!allowed.contains(newStatus)) {
        throw new InvalidTicketTransitionException(
            "Cannot transition from " + this.status + " to " + newStatus);
        // → HTTP 422 Unprocessable Entity
    }
    this.status = newStatus;
}
```

---

### 11.3 Creación de ticket con SLA y despacho (CreateTicketService.java — fragmento)

```java
// Cálculo del SLA según prioridad configurada en application.yml
int slaHours = slaConfig.getHoursPerPriority().getOrDefault(priority.name(), 24);
ticket.setSlaDeadline(Instant.now().plus(slaHours, ChronoUnit.HOURS));

Ticket saved = ticketRepo.save(ticket);

// Intento de asignación automática — si falla, el ticket queda en ABIERTO sin error
try {
    TechnicianDispatchPort.DispatchResult dispatch = dispatchPort.dispatch(
        saved.getId(), category.name(), priority.name());

    technicianRepo.findActiveBySpecialty(category).stream()
        .filter(t -> ticketRepo.countActiveByTechnicianId(t.getId()) < slaConfig.getMaxActiveTicketsPerTechnician())
        .findFirst()
        .ifPresent(technician -> {
            saved.transitionTo(TicketStatus.ASIGNADO);
            saved.setAssignedTechnicianId(technician.getId());
            ticketRepo.save(saved);
            // Se registra la asignación en el historial
        });
} catch (Exception e) {
    // El servicio de despacho no está disponible: el ticket se crea igualmente
}
```

---

### 11.4 Interceptor Axios en el frontend (api/axios.js)

```javascript
// Inyección automática del JWT en cada solicitud saliente
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('hf_token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Manejo global de respuestas 401: sesión expirada o token inválido
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('hf_token')
            localStorage.removeItem('hf_user')
            window.location.href = '/login'   // Redirige automáticamente al login
        }
        return Promise.reject(error)
    }
)
```

---

### 11.5 Escalada automática de SLA (EscalateTicketsService.java)

```java
// Se ejecuta automáticamente cada 60 segundos
@Scheduled(fixedDelayString = "${helpflow.sla.escalation-check-ms:60000}")
@Transactional
public int escalateNearDeadline() {
    // Busca tickets activos cuyo SLA vence en menos de 60 minutos
    var tickets = ticketRepo.findNearSlaDeadline(slaConfig.getEscalationThresholdMinutes());
    for (var ticket : tickets) {
        if (ticket.getPriority() != TicketPriority.CRÍTICA) {   // No escala los que ya son críticos
            TicketPriority prev = ticket.getPriority();
            TicketPriority escalated = escalate(prev);  // BAJA→MEDIA, MEDIA→ALTA, ALTA→CRÍTICA
            ticket.setPriority(escalated);
            ticketRepo.save(ticket);
            // Registra la escalada en el historial con changedBy = "SYSTEM"
        }
    }
    return count;
}
```

---

## 12. Configuración de Docker Compose

```yaml
services:
  db:
    image: postgres:16-alpine              # PostgreSQL 16 en imagen Alpine (ligera)
    restart: unless-stopped
    environment:
      POSTGRES_DB: helpflow
      POSTGRES_USER: helpflow
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}  # Tomado del archivo .env
    volumes:
      - postgres_data:/var/lib/postgresql/data  # Persistencia de datos
    healthcheck:                           # Docker espera a que PostgreSQL esté listo
      test: ["CMD-SHELL", "pg_isready -U helpflow"]
      interval: 10s
      timeout: 5s
      retries: 5

  technician-dispatch-service:
    build: ./technician-dispatch-service   # Build desde Dockerfile local
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:8081/actuator/health || exit 1"]
      interval: 15s
      retries: 3

  support-ticket-service:
    build: ./support-ticket-service
    restart: unless-stopped
    ports:
      - "8080:8080"                        # Único servicio expuesto al host
    environment:
      DATABASE_URL: jdbc:postgresql://db:5432/helpflow
      DATABASE_USER: helpflow
      DATABASE_PASSWORD: ${POSTGRES_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
      DISPATCH_URL: http://technician-dispatch-service:8081  # Nombre interno de Docker
    depends_on:
      db:
        condition: service_healthy         # Espera a que PostgreSQL pase el healthcheck
      technician-dispatch-service:
        condition: service_healthy

volumes:
  postgres_data:                           # Volumen nombrado para persistencia de datos
```

**Observaciones importantes:**
- Solo el puerto 8080 del `support-ticket-service` está expuesto al host. El servicio de despacho y la base de datos son internos.
- Los health checks garantizan el orden correcto de arranque.
- El volumen `postgres_data` persiste los datos entre reinicios del contenedor.
- Las variables `POSTGRES_PASSWORD` y `JWT_SECRET` deben estar definidas en el archivo `.env`.

---

## 13. Endpoints reales de la API

### Autenticación (sin JWT)

| Método | Ruta | Descripción | Body |
|---|---|---|---|
| POST | `/auth/register` | Registra un nuevo usuario | `{ document, name, email, password, sede, area, role }` |
| POST | `/auth/login` | Inicia sesión y devuelve JWT | `{ email, password }` |

**Respuesta de `/auth/login`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "email": "admin@helpflow.com",
  "role": "ROLE_ADMIN"
}
```

### Tickets (requiere JWT)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| POST | `/api/tickets` | USUARIO, ADMIN | Crea un nuevo ticket |
| GET | `/api/tickets/my` | USUARIO, ADMIN | Lista los tickets del usuario autenticado |
| GET | `/api/tickets` | ADMIN | Lista todos los tickets del sistema |
| GET | `/api/tickets/{id}` | Autenticado | Consulta el detalle de un ticket |
| PATCH | `/api/tickets/{id}/status` | TECNICO, ADMIN | Actualiza el estado de un ticket |

**Body `POST /api/tickets`:**
```json
{
  "title": "Computador no enciende",
  "description": "El equipo de escritorio del área de contabilidad no prende desde esta mañana.",
  "category": "HARDWARE",
  "priority": "ALTA",
  "sede": "Bogotá",
  "affectedAsset": "PC-CONT-004"
}
```

**Body `PATCH /api/tickets/{id}/status`:**
```json
{
  "newStatus": "EN_PROGRESO",
  "observation": "Se inició revisión del equipo en sitio."
}
```

### Técnicos (requiere JWT)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/technicians` | ADMIN | Lista todos los técnicos |
| GET | `/api/technicians/{id}` | ADMIN, TECNICO | Consulta un técnico por ID |

### Usuarios (requiere JWT)

| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| GET | `/api/users` | ADMIN | Lista todos los usuarios |
| GET | `/api/users/{id}` | ADMIN | Consulta un usuario por ID |

### Dispatch (interno, sin exposición al host)

| Método | Ruta | Descripción | Body |
|---|---|---|---|
| POST | `/technician-dispatch` | Solicita disponibilidad de técnico | `{ ticketId, categoria, prioridad }` |

### Actuator / Monitoreo

| Ruta | Descripción |
|---|---|
| `GET /actuator/health` | Estado general del servicio |
| `GET /actuator/health/liveness` | Probe de liveness (usado por Docker Compose) |
| `GET /actuator/health/readiness` | Probe de readiness |
| `GET /actuator/metrics` | Métricas de la aplicación |
| `GET /actuator/prometheus` | Métricas en formato Prometheus |

### Documentación interactiva

| Ruta | Descripción |
|---|---|
| `http://localhost:8080/swagger-ui.html` | Interfaz Swagger del servicio principal |
| `http://localhost:8081/swagger-ui.html` | Interfaz Swagger del servicio de despacho |

---

## 14. Instrucciones técnicas para ejecutar el proyecto

### Requisitos previos

- Docker Desktop o Docker Engine instalado (versión 24+)
- Docker Compose versión 2.x o superior
- Node.js 20+ y npm (solo para el frontend en modo desarrollo)
- Git

### Paso 1: Clonar el repositorio

```bash
git clone https://github.com/carlosospina2/prueba-de-desempe-oSB.git
cd prueba-de-desempe-oSB
```

### Paso 2: Configurar variables de entorno

```bash
cp .env.example .env
```

Editar el archivo `.env` y establecer valores seguros:

```env
POSTGRES_PASSWORD=una_contraseña_segura
JWT_SECRET=un_secreto_de_al_menos_32_caracteres_de_longitud
```

### Paso 3: Levantar el backend con Docker Compose

```bash
docker-compose up --build
```

Esto ejecuta en orden:
1. Construye las imágenes de ambos servicios Java.
2. Levanta PostgreSQL y espera a que pase el healthcheck.
3. Levanta `technician-dispatch-service` y espera su healthcheck.
4. Levanta `support-ticket-service`, que ejecuta las migraciones Flyway al arrancar.

El primer arranque puede tomar entre 3 y 5 minutos (compilación de Maven). Los arranques posteriores son más rápidos porque Docker cachea las capas.

### Paso 4: Verificar que el backend está operativo

```bash
curl http://localhost:8080/actuator/health
# Respuesta esperada: {"status":"UP","groups":["liveness","readiness"]}
```

### Paso 5: Levantar el frontend

```bash
cd helpflow-frontend
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

### Paso 6: Iniciar sesión

Navegar a `http://localhost:5173` e ingresar con alguno de los usuarios del seed de la base de datos. Las credenciales se encuentran en el archivo `V3__datos_iniciales.sql` y no deben incluirse en la documentación pública.

### Ejecución de pruebas del backend

```bash
# Solo pruebas unitarias (no requieren Docker)
cd support-ticket-service
mvn test -Dtest="CreateTicketServiceTest,TicketTransitionTest"

# Pruebas de integración completas (requieren Docker para Testcontainers)
cd support-ticket-service
mvn verify
```

### Detener los servicios

```bash
docker-compose down         # Detiene los contenedores, preserva datos
docker-compose down -v      # Detiene y elimina el volumen de datos (reset completo)
```

---

*Documento generado a partir del código fuente del proyecto. Versión 1.0.0 — HelpFlow.*
