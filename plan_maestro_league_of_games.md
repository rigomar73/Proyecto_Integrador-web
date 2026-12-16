# Plan Maestro de Desarrollo Local — League of Games

Este documento guía la implementación paso a paso del prototipo web funcional de **League of Games** para **Proyecto Integrador I** (Univalle Tuluá). Está diseñado para ejecutarse de forma **100 % local** (vía `localhost`, ej. Live Server en VS Code) sin necesidad de backend ni servicios en la nube, priorizando **usabilidad, accesibilidad y control de negocio**.

---

## 1. Contexto y Reglas Estrictas para Antigravity

Copia o referencia estas reglas en cada fase:

* **Proyecto:** *League of Games* ("Jugar solo no es un problema").
* **Alcance funcional exacto:**
  * **Minecraft (Único juego funcional):** Ventana/vista dedicada con servidores y salas ficticias donde el usuario puede buscar, filtrar, copiar la IP y hacer clic en **«Unirme»** para entrar a una sala ficticia (actualizando cupos y simulando el flujo completo).
  * **Otros juegos (League of Legends, Valorant, CS:GO):** Se muestran únicamente como tarjetas o pestañas bloqueadas con etiqueta clara de **«Próximamente»**. No programar lógica de lobbies para ellos.
  * **Sin e-commerce:** No implementar carrito de compras, pagos, precios ni facturación.
  * **100 % Local:** Toda la persistencia de datos (usuarios, salas ficticias, métricas) se maneja en `localStorage`. No integrar bases de datos en la nube.
* **Stack obligatorio:** HTML5 semántico, CSS3, JavaScript Vanilla (ES6+), Materialize CSS 1.0.0 y Material Icons. Tipografías: **Rubik** (títulos) y **Open Sans** (texto).
* **Assets existentes que NO deben eliminarse ni renombrarse:**
  * `img/logo-LoG-espada.png`
  * `img/banner.jpg`
  * `img/foto-miguel.jpg`, `img/foto-rigoberto.jpg`, `img/foto-jose.jpg`
* **Páginas académicas existentes a conservar:** `index.html`, `nosotros.html`, `objetivos.html`, `avances.html`, `wireframe.html`, `contacto.html` (todas deben mantener el footer institucional: *League of Games - Proyecto Integrador I - Grupo 50 - Univalle Tuluá*).
* **Forma de trabajo:** Ejecutar **una fase a la vez**, verificando que no haya errores en consola antes de pasar a la siguiente.

---

## 2. Mapeo con Requisitos de `Proyecto_final_2.md`

| Req. | Criterio del Proyecto | Implementación en Código |
|---|---|---|
| **8** | Accesibilidad e inclusión | Landmarks semánticos (`<header>`, `<main>`, `<footer>`), *skip-link*, navegación por teclado, `aria-label`, atributos `alt` y contraste WCAG AA (modo claro/oscuro). |
| **9** | Desarrollo técnico responsivo | Menú móvil (`sidenav` de Materialize), vista funcional de **Minecraft** con salas ficticias y bloque **«Próximamente»** para LoL, Valorant y CS:GO. |
| **11** | Guía de estilo de diseño | `css/style.css` con variables `:root` (paleta oficial, tipografías Rubik y Open Sans, espaciados y tarjetas consistentes). |
| **14** | Seguridad básica | Registro/Login local con roles (`admin` / `player`), contraseñas hasheadas con **SHA-256** (`crypto.subtle`) y sanitización contra **XSS** (`escapeHTML`). |
| **15** | Optimización y rendimiento | Extracción de imágenes Base64 pesadas de `wireframe.html` a `img/wireframes/` y uso de `loading="lazy"`. |
| **17** | Multiplataforma | Diseño adaptable a móvil (`375px`), tablet (`768px`) y escritorio (`1280px`) compatible con Chrome, Edge y Firefox. |
| **18** | Internacionalización (i18n) | Selector de idioma dinámico **ES / EN** en el navbar (`js/i18n.js`) persistido en `localStorage`. |
| **19** | Optimización SEO | Metaetiquetas (`description`, `keywords`, Open Graph), jerarquía `h1-h3`, `robots.txt` y `sitemap.xml`. |
| **21** | Integración con API externa | Consulta en vivo a `https://api.mcsrvstat.us/3/{ip}` para estado de servidores de Minecraft, con respaldo ficticio automático si no hay conexión. |
| **22** | Notificaciones Push | `manifest.json`, Service Worker básico (`sw.js`) y Web Notifications API al unirse a una sala ficticia o activar alertas. |
| **23 + Obj. 6** | Control de negocio y métricas | Panel `admin.html` para moderar usuarios/salas de Minecraft + dashboard con **Chart.js** y 3 métricas clave. |

---

## 3. Arquitectura de Carpetas Objetivo

```text
league-of-games/
├── index.html              # Inicio + acceso rápido a la ventana de Minecraft y tarjetas "Próximamente"
├── minecraft.html          # Núcleo funcional: Servidores y salas ficticias de Minecraft + bloque "Próximamente"
├── auth.html               # Registro, inicio de sesión y perfil de usuario (local)
├── admin.html              # Control de negocio: gestión de usuarios/salas y 3 métricas clave (Chart.js)
├── nosotros.html           # Misión, visión e integrantes (con fotos actuales)
├── objetivos.html          # Objetivos del proyecto
├── avances.html            # Fases del desarrollo
├── wireframe.html          # Galería de wireframes (sin Base64 inline)
├── contacto.html           # Formulario de contacto validado y sanitizado
├── manifest.json           # Configuración PWA básica para soporte local
├── sw.js                   # Service Worker básico para notificaciones
├── robots.txt              # SEO
├── sitemap.xml             # SEO
├── css/
│   └── style.css           # Guía de estilo (paleta, Rubik/Open Sans, accesibilidad, modo oscuro)
├── js/
│   ├── main.js             # Navbar móvil, modo oscuro global, sesión activa
│   ├── i18n.js             # Traductor dinámico ES / EN
│   ├── minecraft.js        # Salas ficticias, buscador, filtros, botón "Unirme", copiar IP y API mcsrvstat.us
│   ├── auth.js             # Registro/Login con SHA-256, roles y sanitización XSS
│   ├── admin.js            # Gestión de usuarios/salas y gráficas Chart.js
│   └── notifications.js    # Permisos y disparo de notificaciones push locales
└── img/
    ├── logo-LoG-espada.png
    ├── banner.jpg
    ├── foto-miguel.jpg
    ├── foto-rigoberto.jpg
    ├── foto-jose.jpg
    └── wireframes/         # Imágenes extraídas de wireframe.html
```

---

## 4. Plan de Ejecución por Fases para Antigravity

### Fase 1: Guía de Estilo, Responsividad, Accesibilidad, SEO y Rendimiento
**Objetivo:** Unificar la identidad visual, hacer el sitio 100 % responsivo/accesible y optimizar la carga.
1. Crear `css/style.css` con variables CSS (`:root`) para la paleta oficial (modo claro y modo oscuro con contraste WCAG AA), tipografías `Rubik` (`h1-h6`) y `Open Sans` (cuerpo), y *sticky footer*.
2. Actualizar la barra de navegación en **todos** los archivos HTML para incluir:
   * Enlaces: `Inicio`, `Minecraft`, `Nosotros`, `Objetivos`, `Avances`, `Wireframes`, `Contacto`, `Ingresar / Perfil`, botón de modo oscuro y selector `ES | EN`.
   * Menú hamburguesa (`sidenav-trigger`) + `<ul class="sidenav" id="mobile-nav">` inicializado en `js/main.js`.
3. Aplicar HTML5 semántico (`<header>`, `<main>`, `<footer>`), enlace "Saltar al contenido" (*skip-link*), foco visible para teclado y atributos `aria-label` en botones de íconos.
4. Extraer las imágenes en Base64 de `wireframe.html` a archivos `.jpg` en `img/wireframes/`, actualizar sus rutas `src` y añadir `loading="lazy"` a imágenes secundarias.
5. Agregar metaetiquetas SEO (`description`, `keywords`, `og:title`, `og:description`) en cada página y crear `robots.txt` y `sitemap.xml`.

### Fase 2: Ventana Funcional de Minecraft y Bloque «Próximamente» (`minecraft.html`)
**Objetivo:** Implementar el flujo principal de usabilidad sin agregar funciones innecesarias.
1. Crear `minecraft.html` y `js/minecraft.js` con un catálogo inicial precargado en `localStorage` de al menos **6 servidores/salas ficticias de Minecraft** (variando entre Survival, SkyWars, BedWars, Creativo, Técnico y PvP).
2. Implementar barra de herramientas con:
   * **Buscador en tiempo real** por nombre o modo de juego.
   * **Filtros combinables:** Modo de juego y Estado (Con cupos disponibles / Todos).
3. Renderizar tarjetas accesibles que muestren: nombre del servidor/sala, modo, versión, cupos actuales (`4/10`), IP ficticia o pública y etiqueta de estado.
4. Implementar las acciones principales:
   * **Copiar IP:** Copia la dirección al portapapeles (`navigator.clipboard.writeText`) con notificación *toast* de Materialize y suma 1 al contador de métricas.
   * **Botón «Unirme a la sala»:** Abre un modal de sala ficticia mostrando los jugadores conectados, incrementa el cupo ocupado (`5/10`), permite escribir un mensaje rápido ficticio en la sala o salir de ella, y registra la interacción para las métricas.
   * **Botón «Crear Sala Ficticia»:** Modal validado (requiere sesión iniciada) para agregar una nueva sala de Minecraft a `localStorage`.
5. Al final de `minecraft.html` (y en un bloque destacado en `index.html`), mostrar una sección de **«Próximamente»** con tarjetas deshabilitadas/informativas para **League of Legends**, **Valorant** y **CS:GO**.

### Fase 3: Cuentas de Usuario y Seguridad Básica (`auth.html`)
**Objetivo:** Cumplir el Requisito 14 (seguridad y autenticación en cliente).
1. Crear `auth.html` y `js/auth.js` con pestañas de **Iniciar Sesión** y **Registro** (incluyendo un CAPTCHA matemático simple en cliente).
2. Implementar medidas de seguridad:
   * **Hashing SHA-256:** Encriptar contraseñas con `crypto.subtle.digest('SHA-256', ...)` antes de guardarlas en `localStorage` (nunca en texto plano).
   * **Sanitización XSS:** Función `escapeHTML()` aplicada a nombres de usuario, títulos de salas ficticias y formulario de `contacto.html`.
   * **Roles precargados:** Crear automáticamente un usuario administrador de prueba (`admin@leagueofgames.com` / `Admin123*`) y permitir registro de usuarios estándar (`player`).
3. Mostrar vista de **Perfil** dentro de `auth.html` cuando hay sesión activa (datos del usuario, salas ficticias creadas y botón de cerrar sesión).

### Fase 4: API Externa, Internacionalización (i18n) y Notificaciones Push
**Objetivo:** Cumplir los Requisitos 18, 21 y 22.
1. **API Externa (`js/minecraft.js`):** Conectar al menos 2 servidores de prueba (ej. `mc.hypixel.net` o IP configurable) a `https://api.mcsrvstat.us/3/{ip}` usando `fetch` con `try/catch` para mostrar estado **Online/Offline**, versión y jugadores en vivo. Si no hay conexión o la API falla, mostrar un estado simulado limpio sin romper la interfaz.
2. **Internacionalización (`js/i18n.js`):** Añadir `data-i18n="clave"` en navegación, inicio, ventana de Minecraft y contacto para alternar dinámicamente entre **Español (ES)** e **Inglés (EN)**.
3. **Notificaciones Push (`js/notifications.js`, `sw.js`, `manifest.json`):**
   * Registrar `sw.js` y enlazar `manifest.json`.
   * Botón de campana en el navbar para pedir permiso (`Notification.requestPermission()`).
   * Disparar una notificación real del navegador cuando el usuario se une a una sala ficticia de Minecraft o crea una nueva.

### Fase 5: Control de Negocio y Métricas Clave (`admin.html`)
**Objetivo:** Cumplir el Objetivo Específico 6 y el Requisito 23.
1. Crear `admin.html` y `js/admin.js`, accesible para el rol `admin` (incluir un botón rápido de **"Acceso Demo Admin"** en la pantalla de login para facilitar la sustentación).
2. **Gestión básica:** Tablas para listar/eliminar usuarios registrados y moderar/eliminar salas ficticias de Minecraft.
3. **Dashboard de Métricas (Chart.js vía CDN):** Mostrar **3 gráficas alimentadas con datos reales de `localStorage`**:
   * **Métrica 1 (Adopción):** Total de usuarios registrados por rol y nuevos registros.
   * **Métrica 2 (Ocupación):** Cupos ocupados vs. cupos disponibles en salas de Minecraft.
   * **Métrica 3 (Interacción / Engagement):** Total de clics en «Unirme a la sala» y copias de IP por modo de juego.

### Fase 6: Pulido Final y Verificación en Local
**Objetivo:** Asegurar cero errores antes de la sustentación.
1. Refactorizar el botón `cambiarFondo()` inline de `avances.html` para que use el **Modo Oscuro global** de `js/main.js`.
2. Verificar que `contacto.html` valide campos, sanitice entradas y muestre confirmación accesible sin recargar la página.
3. Comprobar en **VS Code Live Server (`http://localhost:5500`)**:
   * Cero errores en consola.
   * Navegación completa con teclado (`Tab`, `Enter`, `Escape`).
   * Funcionamiento de SHA-256, Service Worker y Notificaciones Push en `localhost`.

---

## 5. Prompt para Iniciar con Antigravity

Guarda este archivo como `PLAN_MAESTRO.md` en la raíz de tu proyecto y dale esta instrucción a Antigravity:

> Lee `PLAN_MAESTRO.md` y revisa mis archivos HTML actuales, `js/main.js` y la carpeta `img/`. Respeta todas mis imágenes y páginas académicas existentes. Recuerda que es un proyecto 100 % local: solo Minecraft tendrá funcionalidad de salas ficticias y los demás juegos irán como "Próximamente". Ejecuta únicamente la **Fase 1** completa, muéstrame un resumen de los cambios y espera mi confirmación para pasar a la Fase 2.