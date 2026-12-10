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

2. Verifica la URL del backend en `src/environments/environment.ts`:

   ```ts
   export const environment = {
     apiUrl: 'http://localhost:8084',
     production: false,
   };
   ```

3. Arranca el servidor de desarrollo:

   ```bash
   npm start
   ```

4. Abre `http://localhost:4200/` en el navegador.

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

- **Opción A (directa):** edita `src/environments/environment.ts` con la URL pública de tu backend antes de compilar:

  ```ts
  export const environment = {
    apiUrl: 'https://api.tu-dominio.com',
    production: true,
  };
  ```

- **Opción B (recomendada, separando entornos):** crea `src/environments/environment.prod.ts` con la URL de producción y añade `fileReplacements` en `angular.json` dentro de `projects.ParkControl.architect.build.configurations.production`:

  ```json
  "fileReplacements": [
    {
      "replace": "src/environments/environment.ts",
      "with": "src/environments/environment.prod.ts"
    }
  ]
  ```

### 2. HTTPS (Mixed Content)

Si despliegas el frontend bajo **HTTPS** (por ejemplo, en Netlify), la API configurada en `apiUrl` también debe servirse por **HTTPS**. De lo contrario, el navegador bloqueará las peticiones HTTP por política de contenido mixto (*Mixed Content*).

### 3. CORS en el backend

Dado que el frontend se sirve como SPA estática desde su propio dominio, el servidor backend debe habilitar **CORS** permitiendo:

- **Origen:** la URL pública donde despliegues el frontend (ej. `https://tu-sitio.netlify.app`).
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

## Cómo desplegar el proyecto

Al tratarse de una SPA Angular puramente cliente (sin SSR), puedes desplegar el contenido de `dist/ParkControl/browser/` en cualquier hosting estático o servidor web que redirija todas las rutas hacia `/index.html`.

### Opción 1: Netlify (recomendada — ya preconfigurada)

El proyecto ya incluye el archivo `netlify.toml` en la raíz:

```toml
[build]
  command = "ng build"
  publish = "dist/ParkControl/browser"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

La regla `[[redirects]]` garantiza que las rutas internas de Angular (`/login`, `/precio`, `/dashboard/...`) funcionen correctamente al recargar la página o acceder directamente por URL.

#### Despliegue automático desde GitHub

1. Asegúrate de haber actualizado `apiUrl` para producción (ver sección anterior) y haz push a tu rama en GitHub.
2. En [Netlify](https://app.netlify.com/), selecciona **Add new site > Import an existing project** y conecta el repositorio `ParkControlFrontEnd`.
3. Netlify detectará automáticamente el comando `ng build` y el directorio `dist/ParkControl/browser` desde `netlify.toml`.
4. En **Site configuration > Environment variables**, añade la variable `NODE_VERSION` con una versión compatible con Angular 22 (por ejemplo `24.21.0` o `22.22.3`) para evitar errores de versión de Node en la build.
5. Lanza el despliegue (**Deploy site**).

#### Despliegue manual con Netlify CLI

```bash
npm install
npm run build
npx netlify-cli login
npx netlify-cli deploy --prod --dir=dist/ParkControl/browser
```

---

### Opción 2: Servidor web propio (Nginx)

1. Compila el proyecto en producción:

   ```bash
   npm ci
   npm run build
   ```

2. Copia el contenido de `dist/ParkControl/browser/` al directorio del servidor (por ejemplo, `/var/www/parkcontrol`).

3. Configura Nginx con fallback hacia `/index.html` para soportar el enrutado SPA de Angular:

   ```nginx
   server {
       listen 80;
       server_name tu-dominio.com;

       root /var/www/parkcontrol;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       # Caché larga para archivos estáticos con hash generado por Angular
       location ~* \.(?:js|css|png|jpg|jpeg|svg|ico)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
           try_files $uri =404;
       }
   }
   ```

4. Valida y recarga Nginx:

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

---

### Opción 3: Contenedor Docker (Nginx)

Si prefieres desplegarlo en un contenedor, puedes crear un `Dockerfile` multietapa en la raíz del proyecto (no incluido actualmente en el repositorio) junto con la configuración de Nginx de la opción anterior:

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist/ParkControl/browser /usr/share/nginx/html
# Asegúrate de incluir un nginx.conf con: try_files $uri $uri/ /index.html;
EXPOSE 80
```

Construcción y ejecución:

```bash
docker build -t parkcontrol-frontend .
docker run -d -p 8080:80 --name parkcontrol-frontend parkcontrol-frontend
```

---

### Opción 4: Otras plataformas estáticas (Vercel / Cloudflare Pages)

Si usas otra plataforma de hosting estático, configura los siguientes parámetros:

- **Build command:** `npm run build`
- **Output directory:** `dist/ParkControl/browser`
- **Node.js version:** `22.22.3+` o `24.x`
- **SPA Rewrite:** redirigir todas las rutas (`/*`) a `/index.html` con estado `200`.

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
