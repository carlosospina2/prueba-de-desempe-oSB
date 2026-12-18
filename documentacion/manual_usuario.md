# HelpFlow — Manual de Usuario

**Sistema de Gestión de Tickets de Soporte Técnico**
**Versión:** 1.0.0
**Dirigido a:** Usuarios finales, técnicos y administradores del sistema

---

## Tabla de contenido

1. [Introducción](#1-introducción)
2. [Requisitos de hardware y software](#2-requisitos-de-hardware-y-software)
3. [Instalación y ejecución del sistema](#3-instalación-y-ejecución-del-sistema)
4. [Cómo abrir HelpFlow](#4-cómo-abrir-helpflow)
5. [Cómo iniciar sesión](#5-cómo-iniciar-sesión)
6. [El panel principal (Dashboard)](#6-el-panel-principal-dashboard)
7. [Cómo consultar tickets](#7-cómo-consultar-tickets)
8. [Cómo crear un ticket](#8-cómo-crear-un-ticket)
9. [Cómo consultar el detalle de un ticket](#9-cómo-consultar-el-detalle-de-un-ticket)
10. [Cómo actualizar el estado de un ticket](#10-cómo-actualizar-el-estado-de-un-ticket)
11. [Cómo consultar los técnicos](#11-cómo-consultar-los-técnicos)
12. [Cómo cerrar sesión](#12-cómo-cerrar-sesión)
13. [Solución de errores frecuentes](#13-solución-de-errores-frecuentes)

---

## 1. Introducción

HelpFlow es un sistema para gestionar tickets de soporte técnico dentro de una organización. Permite a los empleados reportar problemas o requerimientos tecnológicos, y a los técnicos y administradores hacer seguimiento y resolución de cada caso.

Este manual está escrito para personas que utilizan el sistema sin necesidad de conocer el código. No se requieren conocimientos técnicos para seguir las instrucciones.

### ¿Para quién es este manual?

| Perfil | Qué puede hacer en HelpFlow |
|---|---|
| **Usuario** | Crear tickets, consultar sus propios tickets |
| **Técnico** | Consultar tickets asignados, actualizar el estado de un ticket |
| **Administrador** | Acceso completo: todos los tickets, usuarios, técnicos, cambio de estado |

---

## 2. Requisitos de hardware y software

### Para el administrador del sistema (quien instala el servidor)

| Requisito | Mínimo | Recomendado |
|---|---|---|
| Memoria RAM | 4 GB | 8 GB |
| Espacio en disco | 5 GB | 10 GB |
| Sistema operativo | Linux, macOS o Windows 10/11 | Ubuntu 22.04 LTS |
| Software | Docker + Docker Compose, Node.js 20+ | Docker Desktop |
| Conexión a internet | Necesaria para la primera instalación | — |

### Para el usuario final (quien usa la aplicación web)

| Requisito | Descripción |
|---|---|
| Navegador web | Google Chrome, Mozilla Firefox, Microsoft Edge o Safari (versiones actuales) |
| Conexión de red | Acceso a la red donde está instalado el servidor HelpFlow |
| Resolución de pantalla | Mínimo 1024 × 768. Funciona en dispositivos móviles y tabletas |

No se requiere instalar ninguna aplicación en el dispositivo del usuario. HelpFlow funciona completamente desde el navegador web.

---

## 3. Instalación y ejecución del sistema

> **Esta sección es para el administrador del sistema.** Si usted solo va a usar la aplicación, puede ir directamente a la sección 4.

### Paso 1: Obtener el código fuente

Abrir una terminal y ejecutar:

```bash
git clone https://github.com/carlosospina2/prueba-de-desempe-oSB.git
cd prueba-de-desempe-oSB
```

### Paso 2: Configurar las variables de entorno

```bash
cp .env.example .env
```

Abrir el archivo `.env` con un editor de texto y completar los valores:

```
POSTGRES_PASSWORD=contraseña_que_usted_elija
JWT_SECRET=una_cadena_larga_de_al_menos_32_caracteres
```

> **Importante:** No comparta estos valores con nadie. No los publique en repositorios públicos.

### Paso 3: Iniciar el backend

Con Docker instalado, ejecutar desde la carpeta raíz del proyecto:

```bash
docker-compose up --build
```

La primera vez puede tardar entre 3 y 5 minutos. El sistema estará listo cuando vea en la consola el mensaje de Spring Boot indicando que el servicio inició en el puerto 8080.

Para verificar que el backend está activo, abrir en el navegador:
`http://localhost:8080/actuator/health`

Debe aparecer el texto: `{"status":"UP"...}`

### Paso 4: Iniciar el frontend

Abrir una segunda terminal, ir a la carpeta del frontend e instalar las dependencias:

```bash
cd helpflow-frontend
npm install
npm run dev
```

La aplicación estará disponible en: **http://localhost:5173**

---

## 4. Cómo abrir HelpFlow

Una vez que el sistema esté en ejecución, abrir el navegador web y escribir la dirección:

```
http://localhost:5173
```

Si el sistema está instalado en un servidor de red, el administrador le proporcionará la dirección IP o el nombre del dominio correspondiente.

Al ingresar, el sistema mostrará automáticamente la pantalla de inicio de sesión.

---

> 📸 **[INSERTAR CAPTURA: Pantalla de inicio de sesión de HelpFlow con el formulario de correo y contraseña visible]**

---

## 5. Cómo iniciar sesión

La pantalla de inicio de sesión tiene dos campos:

- **Correo electrónico:** ingrese la dirección de correo con la que fue registrado en el sistema.
- **Contraseña:** ingrese su contraseña.

Haga clic en el botón **"Ingresar al sistema"**.

---

> 📸 **[INSERTAR CAPTURA: Formulario de login con los campos completados (usar datos de prueba no sensibles en la captura)]**

---

### Qué ocurre al iniciar sesión correctamente

El sistema verifica sus credenciales, genera un token de seguridad y lo redirige automáticamente al **panel principal (Dashboard)**.

### Mensajes de error en el inicio de sesión

| Mensaje | Causa | Solución |
|---|---|---|
| "Credenciales incorrectas. Verifica tu correo y contraseña." | El correo o la contraseña no son correctos | Revise que no haya errores tipográficos. Las contraseñas distinguen mayúsculas y minúsculas |
| "Datos inválidos. Revisa el formato del correo." | El correo no tiene el formato correcto (ej. falta el @) | Escriba el correo completo con el formato usuario@dominio.com |
| "No se pudo conectar con el servidor. Intenta más tarde." | El servidor backend no está disponible | Contacte al administrador del sistema |

---

## 6. El panel principal (Dashboard)

Después de iniciar sesión, verá el panel principal. Esta pantalla muestra:

### Saludo y fecha

En la parte superior aparece su nombre de usuario y la fecha actual.

---

> 📸 **[INSERTAR CAPTURA: Panel principal mostrando el saludo, la fecha y las tarjetas de estadísticas]**

---

### Tarjetas de estadísticas

Las tarjetas resumen el estado de los tickets a los que tiene acceso:

| Tarjeta | Qué muestra |
|---|---|
| **Total tickets** | Cantidad total de tickets (suyos si es usuario, todos si es admin) |
| **Abiertos** | Tickets en estado ABIERTO |
| **En progreso** | Tickets en estado ASIGNADO o EN_PROGRESO |
| **Resueltos** | Tickets en estado RESUELTO o CERRADO |

### Actividad reciente

Debajo de las tarjetas hay una tabla con los 5 tickets más recientes, mostrando su ID, título, categoría, prioridad, estado y fecha de creación.

---

> 📸 **[INSERTAR CAPTURA: Sección de actividad reciente con la tabla de tickets]**

---

### Barra lateral de navegación

En el lado izquierdo de la pantalla encontrará el menú de navegación con las siguientes opciones:

| Ícono | Sección | Disponible para |
|---|---|---|
| ▦ | Dashboard | Todos |
| 🎫 | Tickets | Todos |
| 🔧 | Técnicos | Administradores |
| 👥 | Usuarios | Administradores |

La opción actualmente seleccionada aparece resaltada en color azul celeste.

---

## 7. Cómo consultar tickets

Haga clic en **"Tickets"** en el menú lateral.

Los usuarios ven únicamente sus propios tickets. Los administradores ven todos los tickets del sistema.

---

> 📸 **[INSERTAR CAPTURA: Pantalla de lista de tickets con la tabla y los filtros de estado visibles]**

---

### Filtrar por estado

En la parte superior de la tabla aparecen botones de filtro para cada estado posible:

- **Todos** — muestra todos los tickets sin filtro
- **ABIERTO** — tickets recién creados, sin asignar
- **ASIGNADO** — tickets con técnico asignado
- **EN_PROGRESO** — tickets en atención activa
- **RESUELTO** — tickets con solución aplicada
- **CERRADO** — tickets cerrados definitivamente
- **CANCELADO** — tickets anulados

Haga clic en cualquier botón para filtrar la lista.

### Buscar tickets

En el campo de búsqueda puede escribir el número de ID, parte del título o palabras de la descripción. La tabla se actualiza mientras escribe.

### Columnas de la tabla

| Columna | Descripción |
|---|---|
| # | Número de identificación del ticket |
| Título | Resumen del requerimiento |
| Descripción | Primeros caracteres de la descripción |
| Categoría | Tipo de problema: HARDWARE, SOFTWARE, RED, ACCESOS u OTRO |
| Prioridad | BAJA, MEDIA, ALTA o CRÍTICA |
| Sede | Ubicación desde donde se reportó |
| Estado | Estado actual del ticket con color indicativo |
| Fecha | Fecha de creación |
| Acciones | Botón para ver el detalle completo |

---

## 8. Cómo crear un ticket

Puede crear un ticket desde dos lugares:
- El botón **"+ Nuevo ticket"** en la pantalla de tickets.
- El botón **"+ Nuevo ticket"** en el panel principal (Dashboard).

---

> 📸 **[INSERTAR CAPTURA: Formulario de creación de ticket con todos los campos visibles]**

---

### Campos del formulario

| Campo | ¿Obligatorio? | Descripción |
|---|---|---|
| **Título** | Sí | Un resumen breve del problema. Máximo 200 caracteres |
| **Descripción** | Sí | Explicación detallada del problema: qué ocurrió, cuándo, qué equipos están involucrados. Máximo 1000 caracteres |
| **Categoría** | Sí | Seleccione el tipo de problema según la tabla siguiente |
| **Prioridad** | Sí | Nivel de urgencia del problema |
| **Sede** | Sí | Ciudad o sede desde donde se reporta el problema |
| **Activo afectado** | No | Nombre o código del equipo o sistema afectado (ej. PC-001, Impresora-03) |

### Categorías disponibles

| Categoría | Cuándo usarla |
|---|---|
| HARDWARE | Problemas físicos: equipos, impresoras, cables, periféricos |
| SOFTWARE | Problemas con programas, aplicaciones o sistemas operativos |
| RED | Problemas de conectividad, internet, VPN, Wi-Fi |
| ACCESOS | Contraseñas, permisos, bloqueos de cuenta |
| OTRO | Requerimientos que no encajan en las categorías anteriores |

### Prioridades disponibles

| Prioridad | SLA (tiempo máximo de resolución) | Cuándo usarla |
|---|---|---|
| BAJA | 72 horas | El problema no afecta el trabajo diario |
| MEDIA | 24 horas | El problema afecta parcialmente las labores |
| ALTA | 8 horas | El problema impide realizar trabajo importante |
| CRÍTICA | 2 horas | El problema detiene operaciones críticas del negocio |

Una vez completados los campos, haga clic en **"✔ Crear ticket"**. El sistema lo redirigirá automáticamente al detalle del ticket recién creado.

> **Nota:** Al crear un ticket, el sistema intentará asignarle un técnico automáticamente según la categoría del problema. Si no hay técnicos disponibles en ese momento, el ticket quedará en estado **ABIERTO** y será asignado posteriormente.

---

> 📸 **[INSERTAR CAPTURA: Formulario con un ejemplo de ticket completado antes de enviarlo]**

---

## 9. Cómo consultar el detalle de un ticket

Desde la lista de tickets, haga clic en el botón **"Ver detalle"** del ticket que desea consultar. También puede hacer clic en el número **#ID** del ticket.

---

> 📸 **[INSERTAR CAPTURA: Pantalla de detalle de ticket mostrando la información completa y el panel lateral de estado]**

---

La pantalla de detalle muestra dos secciones:

### Sección principal (izquierda)

**Descripción completa del ticket:** el texto completo del requerimiento reportado.

**Información del ticket:**

| Campo | Descripción |
|---|---|
| ID | Número de identificación único |
| Estado | Estado actual con color indicativo |
| Prioridad | Nivel de urgencia actual (puede cambiar si el SLA está por vencer) |
| Categoría | Tipo de problema |
| Sede | Ubicación del reporte |
| Activo afectado | Equipo o sistema involucrado (si se indicó al crear) |
| Creado | Fecha y hora de creación |
| Vencimiento SLA | Fecha y hora límite para resolver el ticket (en rojo si ya venció) |
| Técnico asignado | ID del técnico que atiende el caso (si fue asignado) |

### Sección lateral (derecha)

Si su rol le permite actualizar el estado del ticket, verá un formulario en este panel (consulte la sección 10).

Si su rol no permite cambiar el estado, verá únicamente el estado actual con una nota informativa.

---

## 10. Cómo actualizar el estado de un ticket

> **Esta función está disponible solo para Técnicos y Administradores.**

En la pantalla de detalle del ticket, el panel lateral derecho muestra el formulario de actualización de estado.

---

> 📸 **[INSERTAR CAPTURA: Panel lateral de actualización de estado con el selector y el campo de observación]**

---

### Pasos para actualizar el estado

1. En el selector **"Nuevo estado"**, elija el estado al que desea mover el ticket.
2. En el campo **"Observación"** (opcional), escriba una nota sobre la acción realizada.
3. Haga clic en **"Guardar cambio"**.

### Transiciones de estado permitidas

El sistema solo permite avanzar el estado siguiendo el ciclo de vida establecido. No es posible saltar pasos ni retroceder:

```
ABIERTO → ASIGNADO o CANCELADO
ASIGNADO → EN_PROGRESO o CANCELADO
EN_PROGRESO → RESUELTO o CANCELADO
RESUELTO → CERRADO
CERRADO → (no permite más cambios)
CANCELADO → (no permite más cambios)
```

El selector mostrará únicamente los estados válidos para la situación actual del ticket. Si el ticket está en estado **CERRADO** o **CANCELADO**, no aparecerá el formulario de actualización porque el ticket es definitivo.

### Significado de cada estado

| Estado | Color | Significado |
|---|---|---|
| ABIERTO | Azul | Ticket recién creado, pendiente de asignación |
| ASIGNADO | Morado | Técnico identificado y asignado al ticket |
| EN_PROGRESO | Amarillo | El técnico está atendiendo el problema activamente |
| RESUELTO | Verde | El problema fue solucionado, pendiente de confirmación |
| CERRADO | Gris | El ticket se cerró definitivamente |
| CANCELADO | Rojo | El ticket fue anulado antes de resolverse |

### Qué ocurre si el cambio no es permitido

Si intenta asignar un estado que no está permitido desde el estado actual (por ejemplo, pasar directamente de ABIERTO a RESUELTO), el sistema mostrará un mensaje de error explicando que la transición no es válida.

---

> 📸 **[INSERTAR CAPTURA: Mensaje de confirmación verde después de actualizar el estado correctamente]**

---

## 11. Cómo consultar los técnicos

> **Esta sección está disponible solo para Administradores.**

Haga clic en **"Técnicos"** en el menú lateral.

---

> 📸 **[INSERTAR CAPTURA: Pantalla de técnicos mostrando las tarjetas con la información de cada técnico]**

---

La pantalla muestra tarjetas con la información de cada técnico registrado:

| Dato | Descripción |
|---|---|
| Nombre | Nombre completo del técnico |
| Documento | Número de documento de identidad |
| Sede | Ciudad o sede asignada |
| Perfil de soporte | Descripción del área de especialización |
| Especialidades | Categorías de tickets que el técnico puede atender |
| Estado | ACTIVO (en color verde) o INACTIVO (en gris) |
| Fecha de vinculación | Mes y año en que se vinculó al sistema |

### Buscar un técnico

Use el campo de búsqueda en la parte superior para filtrar por nombre, sede o perfil. La lista se actualiza mientras escribe.

---

## 12. Cómo cerrar sesión

Para cerrar sesión de forma segura, haga clic en el botón **"🚪 Cerrar sesión"** ubicado en la parte inferior del menú lateral izquierdo.

---

> 📸 **[INSERTAR CAPTURA: Botón de cerrar sesión en la parte inferior de la barra lateral]**

---

Al hacer clic, el sistema:
1. Elimina el token de seguridad de su navegador.
2. Lo redirige automáticamente a la pantalla de inicio de sesión.

> **Recomendación:** Cierre siempre su sesión cuando deje de usar el sistema, especialmente si está en un equipo compartido.

---

## 13. Solución de errores frecuentes

### Al iniciar sesión

| Problema | Posible causa | Solución |
|---|---|---|
| Aparece "Credenciales incorrectas" aunque el correo y contraseña parecen correctos | La contraseña tiene mayúsculas o caracteres especiales ingresados incorrectamente | Verifique que el bloqueo de mayúsculas (Caps Lock) no esté activado. Intente escribir la contraseña lentamente |
| La página no carga y el navegador muestra un error de conexión | El servidor backend no está disponible | Contacte al administrador del sistema |
| La página carga pero el botón de ingresar no hace nada | El campo de correo tiene un formato inválido | Asegúrese de que el correo tenga el formato usuario@dominio.com |

---

### Al consultar tickets

| Problema | Posible causa | Solución |
|---|---|---|
| Aparece "No tienes permisos para ver todos los tickets" | Su rol no es ADMIN | Esto es normal. Los usuarios solo ven sus propios tickets en la sección "Mis tickets" |
| La tabla aparece vacía | No tiene tickets creados aún, o ningún ticket coincide con el filtro | Elimine el filtro de estado o el texto de búsqueda y vuelva a consultar |
| El sistema lo lleva al login inesperadamente mientras navega | El token de sesión expiró (los tokens expiran a las 2 horas) | Inicie sesión nuevamente. Es normal, es una medida de seguridad |

---

### Al crear un ticket

| Problema | Posible causa | Solución |
|---|---|---|
| Aparece el error "No se pudo crear el ticket" | Algún campo obligatorio está vacío o tiene formato incorrecto | Revise que el título, la descripción, la categoría, la prioridad y la sede estén completados |
| Aparece "No tienes permisos para crear tickets" | Su cuenta tiene el rol de Técnico, que no puede crear tickets | Contacte al administrador para verificar su rol |
| El ticket se crea pero queda en estado ABIERTO sin técnico asignado | No hay técnicos disponibles con la especialidad requerida en ese momento | Es el comportamiento normal. El ticket será asignado por un administrador |

---

### Al actualizar el estado de un ticket

| Problema | Posible causa | Solución |
|---|---|---|
| No aparece el panel de actualización de estado | Su rol no permite actualizar estados | Solo los Técnicos y Administradores pueden cambiar el estado de un ticket |
| El selector de estados muestra pocas opciones | Solo se permiten transiciones válidas desde el estado actual | Consulte la tabla de transiciones permitidas en la sección 10 |
| Aparece mensaje de error "Invalid State Transition" | Intentó una transición no permitida | Revise el flujo de estados y seleccione una opción válida |

---

### Errores generales

| Problema | Posible causa | Solución |
|---|---|---|
| Pantalla en blanco al abrir la aplicación | El servidor frontend no está corriendo | Verifique que el comando `npm run dev` esté activo en la terminal |
| Las imágenes o estilos no cargan correctamente | Problema de caché del navegador | Presione `Ctrl + Shift + R` (Windows/Linux) o `Cmd + Shift + R` (Mac) para forzar la recarga |
| Formulario no responde al hacer clic | El navegador tiene bloqueado JavaScript | Habilite JavaScript en la configuración de su navegador |

---

> **¿Tiene un problema no listado aquí?** Contacte al administrador del sistema y proporcione:
> - El mensaje de error exacto que aparece en pantalla.
> - Los pasos que realizó antes de que ocurriera el error.
> - La hora aproximada en que ocurrió.

---

*Manual de Usuario — HelpFlow v1.0.0*
*Proyecto Integrador — RIWI*
