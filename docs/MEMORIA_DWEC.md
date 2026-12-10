# Memoria Técnica del Proyecto — ParkControl (DWEC)

**Módulo:** Desarrollo Web en Entorno Cliente (2º CFGS DAW · Curso 2026–2027)  
**Proyecto:** ParkControl — Aplicación cliente SPA en Angular para gestión de aparcamiento  
**Repositorio:** `ParkControlFrontEnd` (`https://github.com/cfernandezsuarez/ParkControlFrontEnd.git`)  
**Fecha de elaboración y pruebas:** 10 de diciembre de 2026  

---

## Índice

1. [Resumen del sistema y origen de los datos (API real vs. datos simulados)](#1-resumen-del-sistema-y-origen-de-los-datos-api-real-vs-datos-simulados)
2. [Evidencias de pruebas de comunicación cliente-servidor (Pestaña Red)](#2-evidencias-de-pruebas-de-comunicación-cliente-servidor-pestaña-red)
3. [Herramientas de depuración utilizadas](#3-herramientas-de-depuración-utilizadas)
4. [Pruebas de compatibilidad en dos navegadores distintos](#4-pruebas-de-compatibilidad-en-dos-navegadores-distintos)
5. [Evaluación de la comunicación asíncrona y mecanismos disponibles](#5-evaluación-de-la-comunicación-asíncrona-y-mecanismos-disponibles)
6. [Clasificación y análisis de librerías para actualizaciones dinámicas](#6-clasificación-y-análisis-de-librerías-para-actualizaciones-dinámicas)
7. [Justificación de las decisiones técnicas](#7-justificación-de-las-decisiones-técnicas)

---

## 1. Resumen del sistema y origen de los datos (API real vs. datos simulados)

**ParkControl** es una aplicación web de página única (*Single Page Application*, SPA) construida con **Angular `^22.2.0`**, **TypeScript `~6.0.2`**, **Tailwind CSS `^4.3.3`**, **RxJS `~7.8.0`** y **`@lucide/angular` `^1.65.0`**.

### Conexión con la API real

Toda la lógica operativa de ParkControl se conecta directamente contra la **API REST real del backend en Spring Boot** configurada en `src/environments/environment.ts` (`http://localhost:8084`). **No se utiliza `json-server` ni servidor simulado en Express.**

- **Funcionalidades conectadas a la API real:**
  - **Zona pública:** disponibilidad global, por planta y por tipo de plaza en `/` (`Landing`, mediante 5 peticiones paralelas) y consulta de la tarifa vigente en `/precio` (`Precio`).
  - **Autenticación y perfil:** inicio de sesión (`POST /auth/login`), registro (`POST /auth/register`) y actualización de nombre/contraseña (`PATCH /auth/perfil`).
  - **Operativa de aparcamiento (`ABONADO`, `OPERADOR`, `ADMIN`):**
    - Consulta de mis tickets y tarifa (`MisTickets`, `TarifaDashboard`).
    - Registro de entrada por matrícula y tipo de plaza (`Entrada`).
    - Listado paginado y filtrado de tickets, edición y eliminación (`Tickets` + `EditarTicketModal`).
    - Mapa de plazas por planta y bloqueo/desbloqueo (`Plazas`).
    - Cálculo en vivo de importe con actualización periódica y cobro (`Cajero`).
    - Gestión CRUD de plazas (`PlazasAdmin`), tarifas (`TarifaAdmin`), abonados (`Abonados`) e informes de recaudación y ocupación (`Informes`).
- **Contenido estático de presentación (no procedente de API):**
  - La vista informativa `/promociones` (`Promociones`) muestra las condiciones fijas de comercios asociados (Cine Centro `-2,50 €` y Gimnasio Urbano `-1,50 €`).
  - En la portada (`/`, `src/app/pages/landing/landing.html`), los textos descriptivos del bloque amarillo de tarifa y el subtítulo de desglose por tipo en cada tarjeta de planta son texto informativo de maquetación, mientras que los contadores principales de plazas totales y plazas libres por planta se cargan en tiempo real desde la API.

---

## 2. Evidencias de pruebas de comunicación cliente-servidor (Pestaña Red)

Las pruebas reales de red se ejecutaron sobre el entorno completo en funcionamiento:
- **Frontend:** `ng serve` sirviendo en `http://localhost:4200`
- **Backend:** API REST Java / Spring Boot escuchando en `http://localhost:8084`
- **Inspección de red:** captura de eventos del protocolo *Network* mediante Chrome DevTools (`Google Chrome 156.0.8078.79`), analizando métodos HTTP, URLs, códigos de estado, cabeceras CORS, tiempos de respuesta, tamaño transferido y cuerpos JSON.

### 2.1. Registro real de peticiones HTTP capturadas

Durante la navegación por las rutas `/`, `/precio`, `/promociones`, la redirección protegida desde `/dashboard` hacia `/login?returnUrl=%2Fdashboard%2Finicio` y una prueba de autenticación errónea en `/login`, se registraron las siguientes **8 peticiones de red contra `http://localhost:8084`**:

| Orden | Método | Endpoint (`http://localhost:8084`) | Estado | Tiempo | Tamaño | Tipo MIME | Flujo origen |
| :---: | :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| 1 | `GET` | `/plazas/ocupacion` | `200 OK` | `6 ms` | `1621 B` | `application/json` | `Landing` (`forkJoin`) |
| 2 | `GET` | `/plazas/total` | `200 OK` | `5 ms` | `507 B` | `application/json` | `Landing` (`forkJoin`) |
| 3 | `GET` | `/plazas/total/planta?planta=0` | `200 OK` | `4 ms` | `506 B` | `application/json` | `Landing` (`forkJoin`) |
| 4 | `GET` | `/plazas/total/planta?planta=-1` | `200 OK` | `4 ms` | `506 B` | `application/json` | `Landing` (`forkJoin`) |
| 5 | `GET` | `/plazas/total/planta?planta=-2` | `200 OK` | `4 ms` | `506 B` | `application/json` | `Landing` (`forkJoin`) |
| 6 | `GET` | `/tarifas/vigente` | `200 OK` | `5 ms` | `635 B` | `application/json` | `Precio` (`ngOnInit`) |
| 7 | `OPTIONS` | `/auth/login` | `200 OK` | `1 ms` | `0 B` | *(Preflight CORS)* | Navegador previo al `POST` |
| 8 | `POST` | `/auth/login` | `404 Not Found` | `15 ms` | `702 B` | `application/problem+json` | `Login.entrar()` (prueba de error) |

### 2.2. Detalle de cabeceras, CORS y cargas útiles (*payloads*) verificados

1. **Petición paralela de ocupación (`GET /plazas/ocupacion`):**
   - **Cabeceras de petición relevantes:**
     - `Referer: http://localhost:4200/`
     - `Accept: application/json, text/plain, */*`
   - **Cabeceras de respuesta relevantes:**
     - `Access-Control-Allow-Origin: http://localhost:4200`
     - `Access-Control-Allow-Credentials: true`
     - `Content-Type: application/json`
     - `Cache-Control: no-cache, no-store, max-age=0, must-revalidate`
   - **Cuerpo JSON recibido (real):**
     ```json
     {
       "total": { "libres": 146, "ocupadas": 40, "bloqueadas": 14, "capacidad": 200 },
       "tipo": {
         "normal": { "libres": 100, "ocupadas": 32, "bloqueadas": 8, "capacidad": 140 },
         "pmr": { "libres": 24, "ocupadas": 4, "bloqueadas": 2, "capacidad": 30 },
         "electrica": { "libres": 22, "ocupadas": 4, "bloqueadas": 4, "capacidad": 30 }
       },
       "planta": {
         "primera": { "libres": 50, "ocupadas": 16, "bloqueadas": 4, "capacidad": 70 },
         "segunda": { "libres": 51, "ocupadas": 14, "bloqueadas": 5, "capacidad": 70 },
         "tercera": { "libres": 45, "ocupadas": 10, "bloqueadas": 5, "capacidad": 60 }
       }
     }
     ```
   - **Peticiones paralelas complementarias:** `/plazas/total` devolvió `200`, y `/plazas/total/planta` con `HttpParams` (`planta=0`, `-1`, `-2`) devolvió `70`, `70` y `60` respectivamente en tiempos de `4–5 ms`, disparándose concurrentemente gracias a `forkJoin`.

2. **Consulta de tarifa vigente (`GET /tarifas/vigente`):**
   - **Respuesta JSON recibida:**
     ```json
     {
       "id": 1,
       "nombre": "Básica",
       "topeMaximo": 60,
       "fecha": "2026-11-17T19:01:41.263523",
       "minCortesia": 15,
       "precio": 0.05
     }
     ```
   - La vista `/precio` actualiza dinámicamente el precio por minuto (`0.05 €`), los minutos de cortesía (`15 min`) y el tope diario (`60 €`) sin recargar la página.

3. **Negociación CORS (*Preflight*) y gestión de error de negocio (`OPTIONS` + `POST /auth/login`):**
   - Al enviar JSON (`Content-Type: application/json`) desde `http://localhost:4200` hacia `http://localhost:8084`, el navegador lanza primero una petición `OPTIONS` con `Access-Control-Request-Method: POST` y `Access-Control-Request-Headers: content-type`.
   - El servidor responde `200 OK` con:
     - `Access-Control-Allow-Origin: http://localhost:4200`
     - `Access-Control-Allow-Methods: GET,POST,PUT,PATCH,DELETE,OPTIONS`
     - `Access-Control-Allow-Headers: content-type`
   - A continuación, el `POST /auth/login` envía `{"nombre":"usuario_test_dwec","password":"clave_incorrecta"}`. El backend responde `404` con formato RFC 7807 (`application/problem+json`):
     ```json
     {
       "detail": "No existe un usuario con ese nombre.",
       "instance": "/auth/login",
       "status": 404,
       "title": "Regla de negocio no cumplida",
       "timestamp": "2026-12-10T16:40:27.182649909"
     }
     ```
   - El componente `Login` captura el error en el callback `error` de `.subscribe()`, desactiva `cargando` y muestra en pantalla el aviso `"Usuario o contraseña incorrectos"` sin romper ni recargar la SPA.

### 2.3. Mapa completo de endpoints implementados en servicios

En los siete servicios de `src/app/services/` se implementan **24 llamadas HTTP** repartidas entre los métodos `GET`, `POST`, `PATCH` y `DELETE`:

| Servicio | Archivo | Métodos y endpoints consumidos |
| :--- | :--- | :--- |
| `AuthService` | `src/app/services/authService.ts` | `POST /auth/login`, `POST /auth/register` |
| `UsuarioService` | `src/app/services/usuarioService.ts` | `PATCH /auth/perfil` |
| `PlazaService` | `src/app/services/plazaService.ts` | `GET /plazas/admin` (paginado), `POST /plazas`, `PATCH /plazas/{id}`, `DELETE /plazas/{id}`, `GET /plazas/total`, `GET /plazas/total/bloqueada`, `GET /plazas/total/planta`, `GET /plazas/ocupacion`, `GET /plazas/planta/{planta}`, `PATCH /plazas/{id}/estado` |
| `TicketService` | `src/app/services/ticketService.ts` | `POST /tickets/entrada`, `GET /tickets` (paginado y filtros), `GET /tickets/{matricula}/importe`, `POST /tickets/pagar`, `PATCH /tickets/{id}`, `DELETE /tickets/{id}` |
| `TarifaService` | `src/app/services/tarifaService.ts` | `GET /tarifas/vigente`, `GET /tarifas/total`, `POST /tarifas`, `PATCH /tarifas/{id}`, `DELETE /tarifas/{id}/eliminar` |
| `AbonadoService` | `src/app/services/abonadoService.ts` | `GET /abonados` (paginado), `POST /abonados`, `PATCH /abonados/{id}`, `DELETE /abonados/{id}` |
| `InformeService` | `src/app/services/informeService.ts` | `GET /informes/recaudacion` (`desde`, `hasta`), `GET /informes/ocupacion` |

---

## 3. Herramientas de depuración utilizadas

Durante el desarrollo y la verificación final del cliente se emplearon las siguientes herramientas de depuración:

### 3.1. Herramientas de desarrollo del navegador (Chrome DevTools y Firefox Developer Tools)

- **Pestaña Red (*Network*):**
  - Filtrado por peticiones `Fetch/XHR` para separar las llamadas JSON a `localhost:8084` de los recursos estáticos (`HeroImg.jpg`, `Logo.png`, scripts de Vite/Angular).
  - Verificación de ejecución en paralelo en `Landing` e `Inicio` mediante `forkJoin` (las 5 peticiones de la portada completan en `4–6 ms` en cascada paralela).
  - Comprobación de que el interceptor `authInterceptor` solo añade la cabecera `Authorization: Bearer <token>` en peticiones cuyo destino coincide con `environment.apiUrl`.
  - Inspección de respuestas de error `application/problem+json` del backend para extraer `err.error?.detail`, y detección de endpoints que devuelven `text/plain` (`responseType: 'text'`), como `POST /tickets/entrada`, donde un error serializado en texto requiere `JSON.parse(err.error)` (implementado en `Entrada` y en `extraerMensajeError` de `EditarPlazaModal`).

- **Pestaña Consola (*Console*):**
  - Verificación de ausencia de excepciones JS no capturadas durante la navegación y el renderizado.
  - Seguimiento de mensajes de entorno de desarrollo (`[vite] connecting...`, `[vite] connected.`, `Angular is running in development mode.`).
  - Detección de avisos de red esperados en pruebas negativas (`Failed to load resource: the server responded with a status of 404 ()` en `/auth/login`) y recomendaciones DOM de accesibilidad (p. ej. la advertencia en Chrome sobre añadir el atributo `autocomplete="current-password"` en el `<input id="password">` de la vista de login).

- **Pestaña Aplicación / Almacenamiento (*Application / Storage*):**
  - Inspección de `sessionStorage` para comprobar la presencia o ausencia de la clave `parkcontrol_token`.
  - Validación de `authGuard`: al intentar abrir `http://localhost:4200/dashboard` sin clave en `sessionStorage`, la aplicación redirige automáticamente a `http://localhost:4200/login?returnUrl=%2Fdashboard%2Finicio`.
  - Validación de expiración JWT (`payload.exp * 1000 < Date.now()` en `leerSesion()`): si el token caduca o el interceptor recibe `401`, se elimina la clave de `sessionStorage` y se limpia la sesión reactiva.

- **Inspector DOM y Fuentes (*Elements / Sources*):**
  - Verificación de las clases de Tailwind CSS v4 aplicadas dinámicamente (como los indicadores verde/naranja/rojo de disponibilidad en `Landing` o el estado deshabilitado `[disabled]` durante peticiones activas).
  - Uso de *breakpoints* en las suscripciones `.subscribe({ next, error })` y en `decodificarToken()` para validar el parseo Base64URL del JWT.

### 3.2. Angular DevTools

- Inspección del árbol de componentes *standalone* (`App` → `PublicLayout` / `Dashboard` → páginas y modales hijos).
- Supervisión del estado reactivo de **Angular Signals** (`cargando`, `error`, `exito`, `plazasOcupacion`, `tickets`, `tarifa`, `usuario`) y señales derivadas (`computed`), comprobando que las plantillas se actualizan de forma granular sin necesidad de invocaciones manuales a `ChangeDetectorRef`.

### 3.3. Herramientas de compilación, testing y editor

- **Compilador Angular (`ng build` / `ng serve`):** empleado para verificar el tipado estricto de TypeScript (`tsconfig.json`) y detectar avisos de plantillas. Al ejecutar `npm run build` sobre la versión actual se obtuvo una compilación exitosa en `dist/ParkControl/browser/` y se identificaron dos advertencias útiles de mejora:
  - Avisos `NG8113` por imports declarados en `@Component.imports` sin uso en plantilla (`LucideCircleGauge`, `LucideLockKeyhole`, `LucideUserGroup` en `Landing`; `DatePipe` en `Informes`; `Header` y `Footer` en `App`).
  - Aviso de presupuesto de bundle inicial: `631.32 kB` totales (`main` + `styles`) frente al `maximumWarning` de `500.00 kB` definido en `angular.json` (por debajo del `maximumError` de `1 MB`).
- **Vitest (`ng test` con `jsdom`) y tareas de VS Code / WebStorm:** scripts configurados en `package.json` y `.vscode/tasks.json` / `.vscode/launch.json` para arranque de desarrollo y pruebas unitarias.

---

## 4. Pruebas de compatibilidad en dos navegadores distintos

Se realizaron pruebas funcionales y visuales reales sobre la aplicación conectada al backend en dos navegadores distintos de escritorio (resolución `1440×900` px):

1. **Google Chrome `156.0.8078.79`** (motor **Blink** / JavaScript **V8**)
2. **Mozilla Firefox `157.0.1`** (motor **Gecko** / JavaScript **SpiderMonkey**)

### 4.1. Tabla comparativa de resultados

| Caso de prueba | Ruta | Google Chrome `156.0.8078.79` | Mozilla Firefox `157.0.1` | Observaciones |
| :--- | :--- | :--- | :--- | :--- |
| Carga de portada y 5 peticiones `forkJoin` | `/` | Correcto (`40 / 200`, libres `50 / 51 / 45`) | Correcto (`40 / 200`, libres `50 / 51 / 45`) | Layout flex/grid, imagen `HeroImg.jpg` y badges idénticos |
| Consulta dinámica de tarifa vigente | `/precio` | Correcto (`0.05 €/min`, `60 €`, `15 min`) | Correcto (`0.05 €/min`, `60 €`, `15 min`) | Tarjetas responsivas y SVG de Lucide nítidos |
| Renderizado de promociones y navegación SPA | `/promociones` | Correcto (`-2,50 €`, `-1,50 €`) | Correcto (`-2,50 €`, `-1,50 €`) | Enlace activo resaltado con `RouterLinkActive` |
| Formulario de acceso y estilos Tailwind | `/login` | Correcto | Correcto | Centrado, sombras y foco de inputs consistentes |
| Redirección de ruta privada sin sesión (`authGuard`) | `/dashboard` | Redirige a `/login?returnUrl=%2Fdashboard%2Finicio` | *(Comportamiento SPA equivalente)* | `sessionStorage` vacío bloquea el acceso privado |
| Gestión de error HTTP `404` en login | `/login` | Muestra `"Usuario o contraseña incorrectos"` | — | Probado envío con manejo de error sin recarga |

### 4.2. Evidencias visuales capturadas

#### Vista principal `/` (datos reales de ocupación por planta)

| Google Chrome `156.0.8078.79` | Mozilla Firefox `157.0.1` |
| :---: | :---: |
| ![Landing en Chrome](evidencias/chrome-landing.png) | ![Landing en Firefox](evidencias/firefox-landing.png) |

#### Vista `/precio` (datos reales de `GET /tarifas/vigente`)

| Google Chrome `156.0.8078.79` | Mozilla Firefox `157.0.1` |
| :---: | :---: |
| ![Precio en Chrome](evidencias/chrome-precio.png) | ![Precio en Firefox](evidencias/firefox-precio.png) |

#### Vista `/promociones`

| Google Chrome `156.0.8078.79` | Mozilla Firefox `157.0.1` |
| :---: | :---: |
| ![Promociones en Chrome](evidencias/chrome-promociones.png) | ![Promociones en Firefox](evidencias/firefox-promociones.png) |

#### Autenticación `/login`, redirección de `authGuard` y control de error

| Redirección desde `/dashboard` (Chrome) | Error `404` controlado en `/login` (Chrome) | Formulario `/login` (Firefox) |
| :---: | :---: | :---: |
| ![Login redirect Chrome](evidencias/chrome-login-redirect.png) | ![Login error Chrome](evidencias/chrome-login-error.png) | ![Login Firefox](evidencias/firefox-login.png) |

### 4.3. Observaciones de las pruebas cruzadas

- La compatibilidad visual y de CSS (Tailwind CSS v4 con `@theme` y variables personalizadas `--color-brand-*`) es consistente entre **Blink** y **Gecko** sin desajustes de alineación, solapamientos ni iconos rotos.
- Como hallazgo funcional menor detectado al contrastar la vista `/` con `/precio`, el cuadro amarillo de tarifa de `Landing` muestra un texto fijo (`0,04 €/min · 5 min cortesía · tope 18 €/24 h`), mientras que `/precio` muestra los datos reales de la API (`0.05 €/min`, `15 min`, `60 €`), por lo que conviene unificarlo conectando también ese bloque a `TarifaService.getTarifaVigente()`.

---

## 5. Evaluación de la comunicación asíncrona y mecanismos disponibles

### 5.1. Ventajas e inconvenientes de la comunicación asíncrona

Frente al modelo clásico síncrono (donde cada formulario, filtro o cambio de página exige recargar todo el HTML desde el servidor y bloquea la interacción), la arquitectura asíncrona utilizada en ParkControl presenta el siguiente balance:

#### Ventajas

1. **Experiencia de usuario fluida sin recargas de página:** operaciones frecuentes como cambiar de planta en `Plazas`, paginar o filtrar por matrícula en `Tickets`, editar una tarifa en modal o cobrar un ticket en `Cajero` actualizan únicamente los datos necesarios de la vista.
2. **Paralelismo en la carga inicial:** mediante `forkJoin` (`Landing` e `Inicio`), el cliente dispara 5 o 6 peticiones HTTP simultáneas en lugar de esperar secuencialmente una tras otra, reduciendo el tiempo total de carga al de la petición más lenta (~6 ms en entorno local).
3. **Actualización optimista o parcial del estado:** al bloquear/desbloquear una plaza en `Plazas.bloquearDesbloquear()`, tras la confirmación del `PATCH /plazas/{id}/estado`, se actualiza inmutablemente el array local con `this.plazasDeLaPlanta.update(plazas => plazas.map(...))` sin tener que volver a descargar toda la planta.
4. **Control claro del ciclo de vida de la petición:** cada operación expone señales `cargando`, `error` y `exito` que permiten mostrar indicadores de espera, deshabilitar botones (`[disabled]="cargando() || cobrando()"`) para evitar envíos duplicados y presentar mensajes de negocio procedentes del backend.

#### Inconvenientes y retos técnicos

1. **Mayor complejidad de estado y concurrencia:** hay que coordinar estados intermedios (carga, éxito, error), prevenir dobles envíos y gestionar respuestas heterogéneas (JSON vs. texto plano).
2. **Riesgo de fugas de memoria o peticiones huérfanas:** en vistas con temporizadores periódicos como `Cajero` (`setInterval` cada 10 s), es imprescindible limpiar el intervalo en `ngOnDestroy()` (`clearInterval`) o ante errores/cobro completado para evitar llamadas en segundo plano cuando el usuario abandona la vista.
3. **Dependencia de CORS y seguridad en cliente:** al separar dominio de frontend y backend, el servidor debe gestionar peticiones *preflight* `OPTIONS` y cabeceras `Access-Control-Allow-*`, y el cliente debe interceptar códigos `401` de tokens expirados.
4. **Indexación y recarga directa de rutas SPA:** requiere configurar redirecciones en el servidor (`netlify.toml` o `try_files` en Nginx) para que recargar `/dashboard/tickets` no devuelva un `404`.

### 5.2. Comparativa de los mecanismos disponibles en cliente

| Mecanismo | Naturaleza | Ventajas principales | Inconvenientes | Adecuación a ParkControl |
| :--- | :--- | :--- | :--- | :--- |
| **`XMLHttpRequest` (XHR)** | Basado en eventos / callbacks | Soporte universal antiguo, progreso de subida nativo y `abort()` directo | Sintaxis verbosa, difícil composición de múltiples llamadas (*callback hell*) | Baja (solo útil como capa interna de bajo nivel) |
| **`Fetch API` (`Promise` / `async-await`)** | Basado en Promesas | Estándar nativo del navegador, sintaxis limpia con `async/await`, sin dependencias | Emite un solo valor, sin interceptores globales nativos, cancelación manual con `AbortController` | Media (válida para clientes ligeros, pero requiere envoltorios para auth global) |
| **Angular `HttpClient` + `RxJS Observables`** | Flujos reactivos cancelables | Tipado genérico, **interceptores HTTP** (`authInterceptor`), operadores declarativos (`pipe`, `map`, `catchError`, `forkJoin`), cancelación automática | Curva de aprendizaje de RxJS; requiere suscripción para ejecutarse | **Elegida** — idónea para API REST con JWT, paralelismo y manejo centralizado de errores |
| **Short Polling (`setInterval` / `interval()`)** | Consultas periódicas HTTP | Muy simple de implementar sobre REST sin cambios en backend | Genera tráfico periódico aunque no cambien los datos; con `setInterval` exige limpieza manual | **Usada en `Cajero`** (cada 10 s para actualizar el importe en curso sin complicar el backend) |
| **Long Polling** | Petición retenida hasta cambio | Reduce peticiones vacías respecto al *short polling* | Mantiene conexiones abiertas en servidor y mayor complejidad de timeouts | No necesaria para el volumen del proyecto |
| **Server-Sent Events (`EventSource`)** | Flujo unidireccional servidor → cliente | Reconexión automática nativa sobre HTTP, ideal para paneles informativos en vivo | Solo unidireccional (servidor a cliente); requiere endpoint `text/event-stream` en Spring | Alternativa recomendada a futuro para actualizar en vivo la ocupación de `/` o `Inicio` |
| **WebSockets (`ws://` / `wss://`)** | Canal bidireccional full-duplex | Latencia mínima en tiempo real y comunicación en ambos sentidos | Mayor complejidad en backend/balanceadores, gestión manual de reconexión y estado | Excesiva para operaciones CRUD; útil solo si se conectara telemetría de barreras en tiempo real |

> **Nota de mejora detectada sobre `Cajero`:** actualmente el refresco automático cada `10000 ms` se implementa con `setInterval()` dentro de `src/app/pages/dashboard/cajero/cajero.ts` junto a `ngOnDestroy()`. Sustituirlo por RxJS `interval(10000).pipe(switchMap(...), takeUntilDestroyed())` evitaría que una petición lenta se solape con la siguiente y automatizaría la desuscripción al destruir el componente.

---

## 6. Clasificación y análisis de librerías para actualizaciones dinámicas

Las librerías y módulos disponibles en el ecosistema Angular/web para actualizar dinámicamente la interfaz pueden clasificarse en cuatro categorías:

### 6.1. Transporte asíncrono y programación reactiva (utilizadas en el proyecto)

- **`@angular/common/http` (`HttpClient`) + `RxJS` (`~7.8.0`):**
  - **Función:** gestionar todas las peticiones REST (`GET`, `POST`, `PATCH`, `DELETE`), serialización JSON, `HttpParams`, interceptores funcionales (`provideHttpClient(withInterceptors([authInterceptor]))`) y composición asíncrona (`forkJoin`, `map`, `catchError`).
  - **Valoración:** es el estándar idiomático en Angular. Centraliza la seguridad (inyección de JWT y cierre de sesión ante `401`) sin repetir lógica en cada componente.

### 6.2. Reactividad de estado y actualización del DOM (utilizadas en el proyecto)

- **Angular Signals (`signal()`, `computed()`) + Control Flow (`@if`, `@for`) + `@angular/forms` (`FormsModule`):**
  - **Función:** mantener el estado local de cada vista (`cargando`, `error`, `exito`, listados paginados, contadores calculados por planta en `Inicio` y `Landing`) y enlazar formularios con `[(ngModel)]`.
  - **Valoración:** frente al enfoque clásico de `BehaviorSubject` + `async pipe`, los Signals reducen código repetitivo, evitan fugas por suscripciones abiertas en plantilla y permiten recalcular valores derivados (`primeraPlantaLibre`, `autenticado`) de forma síncrona y eficiente.

### 6.3. Librerías de interfaz, estilos e iconografía

- **Tailwind CSS v4 (`^4.3.3`) + `@tailwindcss/postcss`:**
  - Compila en tiempo de construcción las clases utilizadas (`styles.css` ocupa `34.40 kB` sin comprimir / `5.94 kB` estimados en transferencia), sin añadir JavaScript en ejecución. Permite cambios dinámicos de estilo mediante binding de clases (`[class.bg-green-500]="..."`, `[disabled]`) para reflejar ocupación y estados de carga.
- **`@lucide/angular` (`^1.65.0`):**
  - Librería de iconos SVG ligeros importados individualmente en cada componente *standalone*, aprovechando el *tree-shaking* de Angular.
- **Comparativa frente a otras librerías del ecosistema (Angular Material / Bootstrap):**
  - *Angular Material* o *ng-bootstrap* proporcionan componentes complejos ya hechos (tablas paginadas, diálogos, datepickers) con accesibilidad integrada, pero imponen un diseño rígido y mayor peso de código. En ParkControl se priorizó **Tailwind CSS + modales propios** (`ConfirmModal`, `EditarTicketModal`, `EditarPlazaModal`, `EditarAbonadoModal`, `EditarTarifaModal`), logrando una estética totalmente personalizada a costa de programar manualmente cada modal y paginador.

### 6.4. Librerías avanzadas de sincronización, estado global y tiempo real (alternativas evaluadas)

- **TanStack Query (`@tanstack/angular-query-experimental`):**
  - Gestiona automáticamente caché de peticiones, reintentos, estado `isPending`/`isError` y `refetchInterval`. Podría sustituir el polling manual de `Cajero` y cachear la tarifa vigente entre páginas, pero añadiría una dependencia adicional innecesaria para el tamaño actual de ParkControl.
- **NgRx (`@ngrx/store` / `@ngrx/signals`):**
  - Recomendado cuando múltiples módulos desconectados mutan un estado global complejo. En ParkControl el único estado global compartido es la sesión del usuario (`AuthService`), resuelta limpiamente con `signal` y `computed`.
- **Socket.IO / `@stomp/stompjs` (sobre Spring WebSocket) / `EventSource` (SSE):**
  - Indicadas si en futuras versiones el backend enviara eventos *push* cada vez que entra o sale un coche para actualizar el mapa de `Plazas` o `Landing` instantáneamente sin recargar ni hacer *polling*.

---

## 7. Justificación de las decisiones técnicas

### 7.1. Estructura de carpetas y arquitectura modular

El proyecto sigue la arquitectura *standalone* de Angular 22 sin `NgModule`, organizada por responsabilidad dentro de `src/app/` y `src/environments/`:

- `src/environments/environment.ts`: centraliza la URL base de la API (`apiUrl: 'http://localhost:8084'`), evitando dispersar URLs fijas por los servicios.
- `src/app/app.config.ts`: registra `provideRouter(routes)` y `provideHttpClient(withInterceptors([authInterceptor]))`.
- `src/app/app.routes.ts`: separa claramente las **rutas públicas** (bajo `PublicLayout`) de las **rutas privadas** bajo `/dashboard` (componente `Dashboard`), protegiendo el acceso con `authGuard` y `rolGuard` según `data: { roles: [...] }`.
- `src/app/layouts/public-layout/`: mejora respecto al árbol base del enunciado para compartir `Header` y `Footer` en las páginas públicas sin repetirlos en `Landing`, `Precio`, `Promociones`, `Auth` y `AccesoDenegado`.
- `src/app/services/`: encapsula las llamadas HTTP en 7 servicios especializados (`AuthService`, `UsuarioService`, `PlazaService`, `TicketService`, `TarifaService`, `AbonadoService`, `InformeService`), evitando que ningún componente importe `HttpClient` directamente.
- `src/app/components/`: agrupa componentes reutilizables (formularios `Login`, `Register`, `RegistroPlaza`, `RegistroTarifa`, `RegistroAbonado`, y modales `ConfirmModal` y `Editar*Modal`) comunicados con sus páginas padre.
- `src/app/pages/`: una carpeta por vista pública y subcarpetas dentro de `dashboard/` por módulo funcional.
- `src/app/guards/` e `src/app/interceptors/`: desacoplan la lógica transversal de autenticación, autorización por rol e inyección de token.
- `src/app/utils/jwt.ts`: aísla la decodificación y validación temporal del JWT (`decodificarToken`, `tokenCaducado`).

### 7.2. Decisiones sobre modelado de datos (Interfaces, DTOs y Enums frente a clases)

Al revisar `src/app/models/` y `src/app/models/dto/`, el modelado se implementó mediante:
- **Interfaces de dominio** (`Tarifa`, `Plazas`, `Abonado`, `Page<T>`),
- **DTOs tipados de petición y respuesta** (`TicketDTO`, `TicketEntradaRequest`, `ImporteTicketDTO`, `TicketPagadoDTO`, `PlazasOcupacionDTO`, `LoginRequest`, `RegisterRequest`, etc., incluyendo composición mediante herencia de interfaces como `ResumenPlantaDTO extends EstadisticaPlazasDTO`),
- **Enumeraciones estrictas** (`TipoPlaza`, `EstadoPlaza`, `EstadoTicket` en `enums.ts`) y **tipos unión** (`Rol = 'ADMIN' | 'OPERADOR' | 'ABONADO'`).

**Justificación técnica:**
1. **Deserialización directa sin sobrecoste:** `HttpClient` devuelve objetos literales JSON ya conformes a las interfaces TypeScript, sin necesidad de instanciar clases manualmente en cada `.pipe(map(...))` ni generar código JS extra en el bundle final.
2. **Coherencia con el backend Spring Boot:** los nombres de propiedades y valores de `enum` coinciden exactamente con el contrato JSON de la API (`ABIERTO`/`CERRADO`, `LIBRE`/`OCUPADA`/`BLOQUEADA`, `NORMAL`/`PMR`/`ELECTRICA`, `Page<T>` de Spring Data).
3. **Lógica de negocio en utilidades, servicios y componentes:** las transformaciones de datos se resuelven mediante funciones puras (`decodificarToken`), métodos de arrays (`map`, `filter`, `reduce`, `find` en `Plazas`, `TarifaAdmin`, `Informes`) y validaciones de fechas (`estaVigente`, `esVigente`).
4. **Compromiso identificado (punto de mejora):** al optar por interfaces en lugar de clases instanciables con herencia y polimorfismo, el código es más conciso para un cliente REST, aunque si en el futuro se quisiera encapsular lógica compleja por entidad (por ejemplo cálculo de importes o reglas diferenciadas por tipo de usuario/plaza en cliente), sería recomendable introducir clases de dominio con métodos polimórficos.

### 7.3. Gestión y almacenamiento de la sesión (`sessionStorage` + JWT)

En `src/app/services/authService.ts` la sesión se gestiona de la siguiente manera:

1. **Dónde se guarda:** el JWT devuelto por `POST /auth/login` se almacena en **`sessionStorage`** bajo la clave `parkcontrol_token`.
2. **Justificación de `sessionStorage` frente a `localStorage` y cookies:**
   - **Frente a `localStorage`:** `sessionStorage` limita la persistencia de la sesión a la pestaña/ventana abierta. En un entorno real de aparcamiento, donde los perfiles `OPERADOR` y `ADMIN` utilizan puestos compartidos (barrera de entrada o terminal de cajero), cerrar la pestaña o el navegador cierra automáticamente la sesión y evita accesos indebidos por parte del siguiente usuario.
   - **Frente a cookies `HttpOnly`:** como la API entrega el token en el cuerpo JSON (`{ token }`) y frontend/backend residen en orígenes distintos (`localhost:4200` / Netlify frente a dominio de API), `sessionStorage` evita problemas de cookies *cross-site* (`SameSite=None; Secure`), previene ataques CSRF al no enviarse automáticamente en peticiones ajenas y permite al cliente leer los claims del JWT (`sub`, `rol`, `exp`) desde `decodificarToken()` sin peticiones adicionales al servidor.
   - **Riesgo conocido y mitigación:** cualquier almacenamiento accesible por JavaScript requiere proteger la aplicación frente a XSS; Angular aplica saneado automático en las interpolaciones de plantilla, `authInterceptor` restringe el envío del encabezado `Authorization: Bearer <token>` únicamente a URLs que empiezan por `environment.apiUrl`, y tanto `leerSesion()` como el propio interceptor eliminan el token si ha caducado o si el backend responde `401`.
3. **Reactividad y actualización de sesión:** el estado `usuario` es un `signal<UsuarioSession | null>` y `autenticado` es un `computed`. Cuando un usuario cambia su nombre o contraseña en `Settings`, el backend emite un nuevo JWT y `AuthService.actualizarToken(nuevoToken)` actualiza `sessionStorage` y la señal `usuario` al instante sin obligar a cerrar sesión.

### 7.4. Comunicación entre componentes y gestión uniforme de errores

- **Comunicación padre-hijo:** los modales y formularios reutilizables (`ConfirmModal`, `EditarTicketModal`, `EditarPlazaModal`, `EditarAbonadoModal`, `EditarTarifaModal`, `RegistroPlaza`, `RegistroAbonado`, `RegistroTarifa`) reciben datos mediante `@Input()` y notifican cierre/recarga mediante `@Output()` (`EventEmitter`), mientras que `Login` y `Register` emplean la API moderna `output<void>()` basada en Signals. Unificar todos los componentes hacia `input()` / `output()` queda como mejora de homogeneización de código.
- **Control de errores HTTP:** la mayoría de endpoints de lectura/edición devuelven JSON RFC 7807 (`err.error?.detail`), mientras que otros endpoints devuelven texto plano (`responseType: 'text'`). Los componentes manejan ambos casos para mostrar siempre un mensaje comprensible al usuario en lugar de fallos silenciosos.
