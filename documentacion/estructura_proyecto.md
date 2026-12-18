# HelpFlow — Estructura e Inventario del Proyecto

**Proyecto Integrador — RIWI**
**Versión:** 1.0.0

---

## Inventario de entregables

### ✅ Verificado — código fuente completo

| Componente | Ubicación | Estado |
|---|---|---|
| Microservicio principal | `support-ticket-service/` | ✅ Presente y compilable |
| Microservicio de despacho | `technician-dispatch-service/` | ✅ Presente y compilable |
| Frontend React | `helpflow-frontend/` | ✅ Presente y compilable |
| Docker Compose | `docker-compose.yml` | ✅ Presente |
| Variables de entorno ejemplo | `.env.example` | ✅ Presente (sin secretos) |
| Migraciones SQL | `support-ticket-service/src/main/resources/db/migration/` | ✅ 4 archivos Flyway |
| Dependencias backend | `support-ticket-service/pom.xml`, `technician-dispatch-service/pom.xml` | ✅ Presentes |
| Dependencias frontend | `helpflow-frontend/package.json` | ✅ Presente |
| Configuraciones | `application.yml` en cada servicio | ✅ Presentes |
| Dockerfiles | Uno por cada servicio Java | ✅ Multi-stage build |
| README principal | `README.md` | ✅ Actualizado |
| Documentación técnica | `documentacion/documentacion_tecnica.md` | ✅ Este entregable |
| Manual de usuario | `documentacion/manual_usuario.md` | ✅ Este entregable |

---

## Migraciones de base de datos

La base de datos se construye automáticamente a través de **Flyway** al iniciar el servicio. Los archivos se ejecutan en orden numérico:

| Archivo | Descripción |
|---|---|
| `V1__schema.sql` | Crea las tablas: `users`, `technicians`, `technician_specialties`, `tickets` |
| `V2__asignaciones_historial_sla.sql` | Crea la tabla `ticket_history` y los índices de rendimiento |
| `V3__datos_iniciales.sql` | Inserta tres usuarios de prueba y un técnico de prueba |
| `V4__fix_seed_passwords.sql` | Corrige el hash BCrypt de los usuarios del seed |

> Para reconstruir la base de datos desde cero, ejecutar:
> ```bash
> docker-compose down -v
> docker-compose up --build
> ```
> Flyway aplicará todas las migraciones en orden automáticamente.

---

## Script SQL completo para reconstrucción manual

Si se necesita reconstruir la base de datos sin Docker, el siguiente script acumula todas las migraciones en orden:

```sql
-- ============================================================
-- HelpFlow — Script de reconstrucción de base de datos
-- Versión: acumula V1 + V2 + V3 + V4
-- Base de datos: helpflow
-- Motor: PostgreSQL 16
-- ============================================================

-- V1: Esquema base
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    document VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    sede VARCHAR(100) NOT NULL,
    area VARCHAR(100) NOT NULL,
    status VARCHAR(10) NOT NULL,
    role VARCHAR(20) NOT NULL
);

CREATE TABLE technicians (
    id BIGSERIAL PRIMARY KEY,
    document VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    salary NUMERIC(15,2) NOT NULL,
    affiliation_date DATE NOT NULL,
    status VARCHAR(10) NOT NULL,
    sede VARCHAR(100) NOT NULL,
    support_profile VARCHAR(500)
);

CREATE TABLE technician_specialties (
    technician_id BIGINT NOT NULL REFERENCES technicians(id),
    specialty VARCHAR(20) NOT NULL,
    PRIMARY KEY (technician_id, specialty)
);

CREATE TABLE tickets (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    category VARCHAR(20) NOT NULL,
    priority VARCHAR(10) NOT NULL,
    sede VARCHAR(100) NOT NULL,
    affected_asset VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    sla_deadline TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) NOT NULL,
    technician_id BIGINT REFERENCES technicians(id)
);

-- V2: Historial e índices
CREATE TABLE ticket_history (
    id BIGSERIAL PRIMARY KEY,
    ticket_id BIGINT NOT NULL REFERENCES tickets(id),
    previous_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    observation VARCHAR(500),
    changed_by VARCHAR(150),
    changed_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_ticket_history_ticket_id ON ticket_history(ticket_id);
CREATE INDEX idx_tickets_user_id ON tickets(user_id);
CREATE INDEX idx_tickets_technician_id ON tickets(technician_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_sla_deadline ON tickets(sla_deadline);

-- V3: Datos iniciales (el hash corresponde a la contraseña Admin1234!)
INSERT INTO users (document, name, email, password, sede, area, status, role)
VALUES
    ('ADMIN001', 'Administrador HelpFlow', 'admin@helpflow.com',
     '$2a$10$gyrcA2eF9AzC8v8kr1IXm.nCED9e5rP8LckwnoSaCqAU2WF8sxA8e',
     'Bogotá', 'TI', 'ACTIVO', 'ROLE_ADMIN'),
    ('TEC001', 'Carlos Técnico', 'tecnico@helpflow.com',
     '$2a$10$gyrcA2eF9AzC8v8kr1IXm.nCED9e5rP8LckwnoSaCqAU2WF8sxA8e',
     'Bogotá', 'Soporte', 'ACTIVO', 'ROLE_TECNICO'),
    ('USR001', 'María Usuario', 'usuario@helpflow.com',
     '$2a$10$gyrcA2eF9AzC8v8kr1IXm.nCED9e5rP8LckwnoSaCqAU2WF8sxA8e',
     'Medellín', 'Contabilidad', 'ACTIVO', 'ROLE_USUARIO');

INSERT INTO technicians (document, name, salary, affiliation_date, status, sede, support_profile)
VALUES ('TEC001', 'Carlos Técnico', 3500000, '2023-01-15', 'ACTIVO', 'Bogotá',
        'Especialista en redes y hardware');

INSERT INTO technician_specialties (technician_id, specialty)
VALUES (1, 'RED'), (1, 'HARDWARE');

-- V4: Corrección de contraseñas (asegura el hash correcto)
UPDATE users
SET password = '$2a$10$gyrcA2eF9AzC8v8kr1IXm.nCED9e5rP8LckwnoSaCqAU2WF8sxA8e'
WHERE email IN ('admin@helpflow.com', 'tecnico@helpflow.com', 'usuario@helpflow.com');
```

---

## Árbol de archivos del proyecto

```
prueba-de-desempe-oSB/
│
├── .env.example                              ← Variables de entorno (sin valores reales)
├── .gitignore                                ← Excluye .env y secretos del repositorio
├── docker-compose.yml                        ← Orquestación de los 3 servicios
├── README.md                                 ← Instrucciones principales del proyecto
│
├── documentacion/
│   ├── documentacion_tecnica.md              ← Documento técnico completo
│   ├── manual_usuario.md                     ← Manual de usuario final
│   └── estructura_proyecto.md               ← Este archivo
│
├── support-ticket-service/                   ← Microservicio principal
│   ├── Dockerfile                            ← Multi-stage: Maven build + JRE Alpine
│   ├── pom.xml                               ← Dependencias Maven (Spring Boot 3.3, JWT, Flyway, etc.)
│   └── src/
│       ├── main/
│       │   ├── java/com/helpflow/support/
│       │   │   ├── SupportTicketApplication.java
│       │   │   ├── domain/
│       │   │   │   ├── model/
│       │   │   │   │   ├── Ticket.java
│       │   │   │   │   ├── Technician.java
│       │   │   │   │   ├── User.java
│       │   │   │   │   ├── TicketHistory.java
│       │   │   │   │   └── enums/
│       │   │   │   │       ├── TicketStatus.java
│       │   │   │   │       ├── TicketCategory.java
│       │   │   │   │       ├── TicketPriority.java
│       │   │   │   │       ├── Role.java
│       │   │   │   │       └── UserStatus.java
│       │   │   │   └── exception/
│       │   │   │       ├── DomainException.java
│       │   │   │       ├── BusinessRuleException.java
│       │   │   │       ├── InvalidTicketTransitionException.java
│       │   │   │       ├── TicketNotFoundException.java
│       │   │   │       ├── TechnicianNotFoundException.java
│       │   │   │       └── UserNotFoundException.java
│       │   │   ├── application/
│       │   │   │   ├── port/
│       │   │   │   │   ├── in/
│       │   │   │   │   │   ├── CreateTicketUseCase.java
│       │   │   │   │   │   ├── AssignTicketUseCase.java
│       │   │   │   │   │   ├── UpdateTicketStatusUseCase.java
│       │   │   │   │   │   ├── EscalateTicketsUseCase.java
│       │   │   │   │   │   └── RegisterUserUseCase.java
│       │   │   │   │   └── out/
│       │   │   │   │       ├── TicketRepositoryPort.java
│       │   │   │   │       ├── TechnicianRepositoryPort.java
│       │   │   │   │       ├── UserRepositoryPort.java
│       │   │   │   │       ├── TicketHistoryRepositoryPort.java
│       │   │   │   │       └── TechnicianDispatchPort.java
│       │   │   │   └── service/
│       │   │   │       ├── CreateTicketService.java
│       │   │   │       ├── AssignTicketService.java
│       │   │   │       ├── UpdateTicketStatusService.java
│       │   │   │       ├── EscalateTicketsService.java
│       │   │   │       └── RegisterUserService.java
│       │   │   └── infrastructure/
│       │   │       ├── adapter/
│       │   │       │   ├── in/rest/
│       │   │       │   │   ├── AuthController.java
│       │   │       │   │   ├── TicketController.java
│       │   │       │   │   ├── TechnicianController.java
│       │   │       │   │   ├── UserController.java
│       │   │       │   │   └── GlobalExceptionHandler.java
│       │   │       │   └── out/
│       │   │       │       ├── dispatch/
│       │   │       │       │   └── TechnicianDispatchAdapter.java
│       │   │       │       └── persistence/
│       │   │       │           ├── entity/
│       │   │       │           │   ├── UserEntity.java
│       │   │       │           │   ├── TicketEntity.java
│       │   │       │           │   ├── TechnicianEntity.java
│       │   │       │           │   └── TicketHistoryEntity.java
│       │   │       │           ├── mapper/
│       │   │       │           │   ├── UserMapper.java
│       │   │       │           │   ├── TicketMapper.java
│       │   │       │           │   ├── TechnicianMapper.java
│       │   │       │           │   └── TicketHistoryMapper.java
│       │   │       │           ├── repository/
│       │   │       │           │   ├── JpaUserRepository.java
│       │   │       │           │   ├── JpaTicketRepository.java
│       │   │       │           │   ├── JpaTechnicianRepository.java
│       │   │       │           │   └── JpaTicketHistoryRepository.java
│       │   │       │           ├── UserPersistenceAdapter.java
│       │   │       │           ├── TicketPersistenceAdapter.java
│       │   │       │           ├── TechnicianPersistenceAdapter.java
│       │   │       │           └── TicketHistoryPersistenceAdapter.java
│       │   │       ├── security/
│       │   │       │   ├── JwtService.java
│       │   │       │   ├── JwtAuthenticationFilter.java
│       │   │       │   └── UserDetailsServiceImpl.java
│       │   │       └── config/
│       │   │           ├── SecurityConfig.java
│       │   │           ├── SlaConfig.java
│       │   │           ├── MetricsConfig.java
│       │   │           ├── OpenApiConfig.java
│       │   │           └── WebClientConfig.java
│       │   └── resources/
│       │       ├── application.yml
│       │       └── db/migration/
│       │           ├── V1__schema.sql
│       │           ├── V2__asignaciones_historial_sla.sql
│       │           ├── V3__datos_iniciales.sql
│       │           └── V4__fix_seed_passwords.sql
│       └── test/java/com/helpflow/support/
│           ├── application/service/CreateTicketServiceTest.java
│           ├── domain/model/TicketTransitionTest.java
│           └── infrastructure/TicketIntegrationTest.java
│
├── technician-dispatch-service/              ← Microservicio de despacho (interno)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/helpflow/dispatch/
│       │   ├── TechnicianDispatchApplication.java
│       │   ├── controller/TechnicianDispatchController.java
│       │   ├── service/DispatchService.java
│       │   └── dto/
│       │       ├── DispatchRequest.java
│       │       └── DispatchResponse.java
│       └── resources/application.yml
│
└── helpflow-frontend/                        ← Aplicación web React
    ├── .gitignore
    ├── vite.config.js
    ├── package.json
    ├── package-lock.json
    ├── index.html
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── api/
        │   ├── axios.js
        │   ├── auth.js
        │   ├── tickets.js
        │   ├── technicians.js
        │   └── users.js
        ├── context/
        │   └── AuthContext.jsx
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
            ├── Layout.css
            ├── Login.css
            ├── Dashboard.css
            ├── Tickets.css
            ├── TicketDetail.css
            ├── NewTicket.css
            ├── Technicians.css
            └── Users.css
```

---

## Dependencias principales por servicio

### support-ticket-service (pom.xml)

| Dependencia | Versión | Propósito |
|---|---|---|
| spring-boot-starter-parent | 3.3.0 | Base del proyecto Spring Boot |
| spring-boot-starter-web | — | API REST |
| spring-boot-starter-data-jpa | — | ORM con Hibernate |
| spring-boot-starter-security | — | Autenticación y autorización |
| spring-boot-starter-validation | — | Validación de beans |
| spring-boot-starter-actuator | — | Health checks y métricas |
| spring-boot-starter-aop | — | Programación orientada a aspectos |
| micrometer-registry-prometheus | — | Métricas en formato Prometheus |
| postgresql | runtime | Driver JDBC |
| flyway-core + flyway-database-postgresql | — | Migraciones de BD |
| jjwt-api/impl/jackson | 0.12.6 | JWT |
| mapstruct + mapstruct-processor | 1.5.5.Final | Mapeo de objetos |
| springdoc-openapi-starter-webmvc-ui | 2.5.0 | Swagger UI |
| testcontainers (junit-jupiter + postgresql) | 1.19.8 | Tests de integración |

### technician-dispatch-service (pom.xml)

| Dependencia | Versión | Propósito |
|---|---|---|
| spring-boot-starter-web | — | API REST |
| spring-boot-starter-validation | — | Validación de beans |
| spring-boot-starter-actuator | — | Health checks |
| springdoc-openapi-starter-webmvc-ui | 2.5.0 | Swagger UI |

### helpflow-frontend (package.json)

| Dependencia | Propósito |
|---|---|
| react + react-dom | Biblioteca de UI |
| react-router-dom | Navegación entre páginas |
| axios | Cliente HTTP con interceptores |
| vite + @vitejs/plugin-react | Bundler y servidor de desarrollo |

---

*Inventario generado a partir del código fuente del proyecto. Versión 1.0.0 — HelpFlow.*
