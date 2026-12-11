# ParkControl — Frontend

Aplicación web SPA desarrollada con **Angular 22** para la gestión integral de un aparcamiento: consulta de ocupación en tiempo real, tarifas, promociones, control de entradas y cobros en cajero, gestión de plazas, abonados e informes.

> **Nota sobre la arquitectura:** Este repositorio contiene únicamente el **frontend** de ParkControl y consume una API REST externa mediante HTTP + autenticación JWT.

---

## Stack tecnológico

- **Framework:** Angular `^22.2.0` (`@angular/cli` `^22.2.5`, builder `@angular/build:application`)
- **Lenguaje:** TypeScript `~6.0.2`
- **Estilos:** Tailwind CSS v4 (`tailwindcss` `^4.3.3` + `@tailwindcss/postcss`)
- **Iconos:** `@lucide/angular` `^1.65.0`
- **Reactividad:** RxJS `~7.8.0` y Angular Signals
- **Tests:** Vitest `^5.0.0` + `jsdom`
- **Formateo:** Prettier `^3.8.1`

---

## Requisitos previos

- **Node.js:** versión compatible con Angular 22 (`^22.22.3`, `^24.15.0` o `>=26.0.0`, según `engines` de `@angular/cli`).
- **npm:** gestor de paquetes configurado (`npm@11.19.0` en `package.json`).
- **Backend de ParkControl:** API REST en ejecución (por defecto esperada en `http://localhost:8084`).

---

## Instalación y ejecución en local

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/cfernandezsuarez/ParkControlFrontEnd.git
   cd ParkControlFrontEnd
   npm install
   ```
   
2. Clona el servidor de github:

```bash
   git clone https://github.com/cfernandezsuarez/parkcontrol.git
   cd parkcontrol
   npm install
   ```

3. Verifica la URL del backend en `src/environments/environment.ts`:

   ```ts
   export const environment = {
     apiUrl: 'http://localhost:8084',
     production: false,
   };
   ```

4. Arranca el servidor de desarrollo:

   ```bash
   npm start
   ```
   
En el servidor, inserta estas variables:

   ```env
   DB_PASSWORD=contraseña_de_la_base_de_datos;
   DB_URL=url_de_la_base_de_datos;
   DB_USER=usuario_de_la_base_de_datos;
   ```

5. Abre `http://localhost:4200/` en el navegador.

6. La base de datos se encuentra en el backend en `parkcontrol/src/main/resources/sql/parkcontrol_script.sql`

---

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm start` | Inicia el servidor de desarrollo (`ng serve`) en `http://localhost:4200/`. |
| `npm run build` | Compila la aplicación en configuración `production` dentro de `dist/ParkControl/browser/`. |
| `npm run watch` | Compila en modo `development` escuchando cambios en los archivos. |
| `npm test` | Ejecuta las pruebas unitarias con Vitest (`ng test`). |

---

## Configuración previa al despliegue

Antes de compilar y subir el frontend a un entorno de producción, revisa estos **tres puntos clave**:

### 1. URL del backend (`environment.ts`)

Todos los servicios (`authService`, `plazaService`, `ticketService`, `tarifaService`, `abonadoService`, `informeService`, `usuarioService`) y el interceptor `src/app/interceptors/authInterceptor.ts` utilizan `environment.apiUrl`.

Actualmente el proyecto **solo cuenta con `src/environments/environment.ts`** (apuntando a `http://localhost:8084`) y `angular.json` **no tiene configurado `fileReplacements`** para producción. Antes de desplegar, elige una de estas dos opciones:

- **Implementación backend:** 

  ```ts
  export const environment = {
    apiUrl: 'http://localhost:8084',
    production: true,
  };
  ```

### 2. HTTPS (Mixed Content)

Si despliegas el frontend bajo **HTTPS** (por ejemplo, en Netlify), la API configurada en `apiUrl` también debe servirse por **HTTPS**. De lo contrario, el navegador bloqueará las peticiones HTTP por política de contenido mixto (*Mixed Content*).

### 3. CORS en el backend

Dado que el frontend se sirve como SPA estática desde su propio dominio, el servidor backend debe habilitar **CORS** permitiendo:

- **Origen:** la URL pública donde despliegues el frontend.
- **Métodos:** `GET`, `POST`, `PATCH`, `DELETE`, `OPTIONS`.
- **Cabeceras:** `Authorization`, `Content-Type` (el interceptor envía `Authorization: Bearer <token>` en las peticiones dirigidas a `environment.apiUrl`).

---

## Compilación para producción

Ejecuta:

```bash
npm run build
```

Este comando usa la configuración `production` por defecto (definida en `angular.json`) y genera los archivos estáticos listos para servir en:

```text
dist/ParkControl/browser/
```

> **Nota sobre budgets:** En `angular.json` el presupuesto de advertencia inicial (`maximumWarning`) es `500kB` y el de error (`maximumError`) es `1MB`. Con el tamaño actual del bundle inicial (~631 kB), `ng build` mostrará una advertencia (*warning*), pero generará el build de producción sin errores.

---

## Rutas y roles de la aplicación

La autenticación utiliza JWT almacenado en `sessionStorage` (`parkcontrol_token`) y está protegida mediante `authGuard` y `rolGuard` en `src/app/app.routes.ts`:

| Ruta | Acceso | Descripción |
| :--- | :--- | :--- |
| `/` | Público | Página principal y ocupación de plazas por planta en tiempo real. |
| `/precio` | Público | Consulta de la tarifa vigente. |
| `/promociones` | Público | Información sobre promociones y descuentos. |
| `/login` | Público | Inicio de sesión y registro de usuarios. |
| `/acceso-denegado` | Público | Página mostrada cuando el rol no tiene permisos. |
| `/dashboard/inicio` | `ABONADO`, `OPERADOR`, `ADMIN` | Panel principal del área privada. |
| `/dashboard/mis-tickets` | `ABONADO` | Consulta de tickets del abonado. |
| `/dashboard/tarifa` | `ABONADO` | Consulta de tarifa en el panel de abonado. |
| `/dashboard/entrada` | `OPERADOR`, `ADMIN` | Registro de entrada de vehículos. |
| `/dashboard/tickets` | `OPERADOR`, `ADMIN` | Listado, filtrado y gestión de tickets. |
| `/dashboard/plazas` | `OPERADOR`, `ADMIN` | Visualización y estado de plazas por planta. |
| `/dashboard/cajero` | `OPERADOR`, `ADMIN` | Cálculo de importe y cobro de tickets. |
| `/dashboard/informes` | `ADMIN` | Informes de recaudación y ocupación. |
| `/dashboard/tarifas-total` | `ADMIN` | Gestión completa de tarifas. |
| `/dashboard/abonados` | `ADMIN` | Administración de abonados. |
| `/dashboard/plazas-admin` | `ADMIN` | Administración CRUD de plazas. |
| `/dashboard/settings` | `ABONADO`, `OPERADOR`, `ADMIN` | Actualización de nombre y contraseña del usuario. |

---

## Estructura principal del proyecto

```text
ParkControl/
├── angular.json              # Configuración de Angular CLI y build de producción
├── netlify.toml              # Configuración de build y redirecciones SPA para Netlify
├── package.json              # Dependencias y scripts npm
├── public/                   # Recursos estáticos (HeroImg.jpg, Logo.png)
└── src/
    ├── environments/
    │   └── environment.ts    # URL base de la API (apiUrl)
    └── app/
        ├── components/       # Modales, formularios, header, footer, login/register
        ├── guards/           # authGuard, rolGuard, dashboardRedirect
        ├── interceptors/     # authInterceptor (Bearer JWT y manejo de 401)
        ├── layouts/          # PublicLayout
        ├── models/           # Modelos y DTOs de la API
        ├── pages/            # Páginas públicas y vistas del dashboard
        ├── services/         # Servicios HTTP hacia el backend
        └── utils/            # Utilidades JWT
```
