# DashboardApp

[![CI](https://github.com/14BryanEspinoza/dashboard-app/actions/workflows/ci.yml/badge.svg)](https://github.com/14BryanEspinoza/dashboard-app/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://dashboard-app-eight-blond.vercel.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Panel de inventario y ventas construido con **React 19**, **TypeScript** y **Tailwind CSS v4**: KPIs, ingresos por mes, inventario con reposición, órdenes con deshacer, vista de clientes, exportación CSV/JSON, tema claro/oscuro y persistencia en `localStorage` validada con **Zod**.

![Preview](public/og-image.png)

---

## 🌐 Demo

**<https://dashboard-app-eight-blond.vercel.app/>**

---

## 🚀 Inicio rápido

```bash
pnpm install   # instalar dependencias
pnpm dev       # desarrollo local → http://localhost:5173
pnpm preview   # previsualizar el build
```

**Verificación** — los checks de CI deben pasar en `0`:

```bash
pnpm exec tsc -b      # Type check (TypeScript)
pnpm exec vp check    # Formato + lint + tipos
pnpm exec vp test     # Tests (Vitest + Testing Library)
pnpm build            # Build de producción (tsc -b + vp build)
```

> **Entorno requerido:** Node 26 (el CI lo fija) y pnpm 12.25 (`packageManager` en `package.json`).

---

## ✨ Características

- **Panel con KPIs** — productos totales, stock total, órdenes del mes e ingresos del mes con tendencia porcentual contra el mes anterior.
- **Ingresos por mes** — gráfico de línea con selector de rango **3 / 6 / 12 meses** (default 3), etiquetas de mes en `es-NI`, tooltips en `NIO`, ejes temáticos y estado vacío sin ingresos.
- **Inventario completo** — alta, edición y borrado de productos, reposición de stock, búsqueda por nombre, filtro por categoría y orden por nombre, stock o precio.
- **Órdenes de venta** — creación con descuento de stock y validación de disponibilidad, borrado con **deshacer** desde un toast, búsqueda por cliente o producto y orden por fecha o total.
- **Vista de clientes** — agregado derivado de las órdenes (cantidad, ingresos y última compra), con búsqueda por nombre. Solo lectura, sin CRUD.
- **Datos y respaldos** — exportación e importación JSON validadas con Zod, exportación **CSV** de órdenes y productos (BOM UTF-8, CRLF, quoting RFC-4180), reinicio de datos demo y borrado total con confirmación.
- **Persistencia segura** — almacenamiento versionado en `localStorage` (`dashboard-app/inventory:v1`) con migración automática del formato legacy `{ products, orders }` y validación estricta con **Zod**.
- **Sincronización entre pestañas** — actualización en tiempo real mediante el evento `storage`.
- **Primera ejecución** — pantalla de bienvenida para arrancar con datos demo o con el panel vacío.
- **Tema claro y oscuro** — detección de `prefers-color-scheme` aplicada antes del primer render para evitar parpadeos, con **JetBrains Mono self-hosteada**.
- **UX cuidada** — skeleton mientras carga el dashboard, toasts con acción de deshacer, focus trap en diálogos, `inert` en el drawer cerrado de mobile y respeto por `prefers-reduced-motion`.

---

## 📁 Estructura del proyecto

```text
src/
├── components/
│   ├── Atoms/          # Button, FloatingInput, Select, SidebarToggle, ThemeToggle
│   ├── Molecules/      # Cards, formularios, charts, DataMenu, KpiCard, ScreenHeader
│   └── Organisms/      # AppShell, Sidebar, secciones, WelcomeScreen, DashboardSkeleton, ErrorBoundary
├── context/            # Theme, Toast e Inventory (provider y hook en archivos separados)
├── hooks/              # useInventory, useFocusTrap, useMediaQuery
├── models/             # Tipos TypeScript y esquemas Zod (product, order, inventory, demo)
├── reducers/           # inventoryReducer: función pura y exhaustiva con acciones tipadas
├── utils/              # Stats, CSV, descarga, storage, búsqueda, formatos y datos demo
├── App.tsx             # Rutas, gate de bienvenida y error boundary
├── main.tsx            # Punto de entrada + BrowserRouter
└── style.css           # Tokens de Tailwind CSS v4, fuentes y micro-animaciones
public/
├── icon.png
├── favicon.svg
├── og-image.png        # Imagen Open Graph / Twitter Card
└── fonts/              # JetBrains Mono self-hosteada (OFL)
```

---

## 🛠️ Comandos

```bash
# Instalar dependencias (pnpm)
pnpm install

# Desarrollo local
pnpm dev

# Build de producción (tsc -b + vp build)
pnpm build

# Preview del build local
pnpm preview

# Linter
pnpm lint

# Formato + lint + tipos
pnpm exec vp check

# Tests
pnpm exec vp test
```

---

## 🌐 Despliegue y CI

- **CI** (`.github/workflows/ci.yml`) — ejecuta `vp check`, `vp test` y `vp build` en cada PR y en cada push a `main` o `develop`, con Node 26 y cancelación de runs obsoletos.
- **Vercel** — despliegue continuo conectado al repositorio con `vercel.json` que define el rewrite de SPA (`/(.*) → /index.html`) y headers de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

URL final: **<https://dashboard-app-eight-blond.vercel.app/>**

---

## 🧠 Decisiones de diseño

- **Estado en reducer puro (`inventoryReducer`)**: acciones `product/add`, `product/restock`, `product/update`, `product/remove`, `order/add`, `order/remove` e `inventory/replace`, con verificación exhaustiva en TypeScript.
- **Escrituras contra una ref, no contra el render**: `useInventory.commit` calcula el próximo estado desde `inventoryRef`, y los caminos de storage y borrado total sincronizan la ref para evitar perder cambios.
- **Persistencia versionada con migración**: el payload guarda `{ version: 1, state }`; el formato legacy `{ products, orders }` se migra al leer y todo se valida con Zod.
- **React Compiler sin memoización manual**: no se usa `useMemo`, `useCallback` ni `memo`; el compiler optimiza.
- **Tipos a mano + Zod**: sin `z.infer`; cada modelo declara su tipo y lo valida con `.satisfies(z.ZodType<T>)`.
- **Lógica de negocio pura y testeada**: series de ingresos, filtros, ordenamientos, agregados de clientes y serialización CSV viven en `src/utils/` con tests unitarios.
- **Charts en el chunk lazy**: `chart.js` y `DashboardSection` se cargan aparte, así el entry no paga el costo del dashboard.
- **Contexto nicaragüense**: moneda `NIO`, locale `es-NI` y zona horaria `America/Managua` en formatos y cálculos de mes.

---

## ♿ Accesibilidad

- **Anillos de enfoque visibles** (`:focus-visible`) en toda la interfaz y retorno automático del foco al cerrar diálogos y el drawer.
- **Focus trap** en el menú de datos y en la navegación mobile; el drawer cerrado por debajo de `lg` queda `inert`, así no es tabulable.
- **Lectores de pantalla**: toasts con `role="status"` y `aria-live`, y gráficos con `role="img"` más un `aria-label` que resume los datos.
- **`prefers-reduced-motion`**: animaciones y transiciones se reducen automáticamente si el sistema lo solicita.
- **Responsive**: layout fluido con sidebar colapsable y drawer con overlay en mobile.

---

## 🔧 Stack técnico

| Herramienta              | Versión  | Uso                                                         |
| ------------------------ | -------- | ----------------------------------------------------------- |
| React                    | 19.3     | Interfaz de usuario y estado                                |
| TypeScript               | 6.0      | Tipado estricto                                             |
| Vite (vite-plus)         | 8.3      | Servidor de desarrollo, bundler, lint y tests (`vp`)        |
| Tailwind CSS             | 4.3      | Estilos utility-first y design tokens (`@tailwindcss/vite`) |
| Zod                      | 4.6      | Validación de formularios, respaldos y `localStorage`       |
| chart.js                 | 4.6      | Gráficos de línea, barras y doughnut                        |
| react-chartjs-2          | 6.0      | Bindings de chart.js para React                             |
| react-router             | 8.5      | Rutas del panel, inventario, órdenes y clientes             |
| react-icons              | 5.7      | Iconografía                                                 |
| JetBrains Mono           | Variable | Tipografía self-hosteada (SIL OFL)                          |
| Vitest + Testing Library | 5.1      | Tests de utils, hooks, componentes y flujos                 |

---

## 👤 Autor

Hecho por [@14BryanEspinoza](https://github.com/14BryanEspinoza).

---

## 📝 Licencia

MIT — libre para uso personal y educativo. Ver [LICENSE](LICENSE).
