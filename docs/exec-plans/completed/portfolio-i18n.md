# ExecPlan: Reorientación del Portfolio (Full Stack Developer | AI Engineer) e i18n con `next-intl`

## 1. Objetivo

Reorientar el portfolio personal (`noir-portfolio`, Next.js `16.5.1` + React `19.3.1` + Tailwind `4`) hacia el rol **Full Stack Developer | AI Engineer**, incorporando el copy definitivo en español (idioma por defecto en `/`) e inglés (`/en`), un nuevo footer inspirado en Agendoxa, optimización integral de imágenes/media y una arquitectura de internacionalización y SEO basada en `next-intl@4.x` con negociación de idioma segura para Googlebot.

## 2. Alcance y fuera de alcance

### En alcance
- Aplicación literal (verbatim) de los textos definitivos en español (`portfolio-textos-es.md`) e inglés (`portfolio-texts-en.md`), sin reescrituras ni métricas inventadas.
- Reordenamiento y reestructuración de proyectos: **01 Agendoxa → 02 EntrenAR → 03 GymPoint (unificado, sin métricas) → 04 Butaca**, con URLs live y stacks verificados en GitHub.
- Eliminación del texto `"Respuesta en menos de 24 h"` / `"< 24h response"` en la sección de contacto y reemplazo de `"Resumen"` por `"CV"` (ES) / `"Resume"` (EN) en sus 3 ubicaciones.
- Rediseño del footer estilo Agendoxa (4 columnas superiores, 4 íconos circulares con borde amarillo, línea de stack, wordmark gigante `noir.` con punto `#facc15` y barra final), adaptable a tema claro/oscuro con contraste WCAG AA.
- Optimización de imágenes a WebP (`1600×900` desktop + `800×450` mobile, relación `16:9`), blur en pósters con actores de Butaca, optimización del retrato del Hero y carga diferida de videos con `poster` + `IntersectionObserver` (incluyendo `butaca-video.mp4` autorizado).
- Migración de la capa manual de copy (`src/lib/i18n.ts`) a `next-intl` con estructura en TypeScript y textos en JSON por feature bajo `messages/{es,en}/*.json`, más mensajes de cliente acotados.
- Registro único de rutas (`/` y `/en`), `src/proxy.ts` con redirect `301` `/es → /`, `/en/ → /en` y negociación Googlebot-safe en `/` (`307` a `/en` + cookie `NEXT_LOCALE` `HttpOnly`), SEO completo (`hreflang` recíproco + `x-default`, canonical propio, sitemap limpio sin `xhtml:link`, OG dinámico por idioma, JSON-LD localizado, `/llms.txt` y `/en/llms.txt`).
- Preservación del switcher actual (`LanguageToggle` + `.language-transition-overlay`), adaptado internamente a `next-intl` y a la cookie `NEXT_LOCALE` para evitar bucles de redirección.
- Suite de tests en Vitest (paridad de claves/argumentos ES-EN, validez ICU, registro de rutas, negociación Googlebot-safe e invariante de extracción en ES) y Playwright acotado (desktop/mobile en `/` y `/en`, footer, switcher, SEO head y `axe-core`).

### Fuera de alcance
- Localización o migración a `[locale]` de las páginas privadas `/meetings/*` (permanecen en su root layout independiente `src/app/meetings/layout.tsx`).
- Cambios en contratos backend de `/api/leads`, `/api/meeting`, tokens firmados o emails de Resend (`src/lib/meet/*`, `src/lib/leads/*`).
- Activación de `cacheComponents: true` o `experimental.rootParams` (al mantener 1 solo root layout para marketing no se requiere el spike de dos root layouts).
- Slugs traducidos (el marketing es single-page) y rediseño visual del switcher a cápsula `"ES · EN"` o Cross-Document View Transitions.
- Operaciones remotas de Git (`git push`, PRs, deploys) o modificación de credenciales/archivos `.env*`.

## 3. Decisiones cerradas

| # | Tema | Decisión adoptada |
|---|---|---|
| A1 | CTA de Contacto | Reemplaza `meeting.contact.title` en la banda de llamada; `"Construyamos algo útil."` permanece como H2 y se elimina `"Respuesta en menos de 24 h"` / `"< 24h response"`. |
| A2 | Datos verificados | URLs live: Agendoxa `https://agendoxa.onflowlabs.com/`, EntrenAR `https://entrenar.shop/`, GymPoint `https://gympoint-landing.vercel.app/`, Butaca `https://butaca.lat`. Stacks verificados desde GitHub (`nanonoir/entrenAR`, `gonzaloogv/GymPoint`, `nanonoir/butaca`) respetando el núcleo de los `.md`. Video `public/projectButaca/butaca-video.mp4` autorizado. |
| A3 | Textos extra y Hero emphasis | Se conservan textos estructurales/modales sin destino en `.md`; `hero.descriptionEmphasis` se actualiza a frases reales del copy nuevo (`["agentes de IA", "criterio de producto", "software real"]` / `["AI agents", "product thinking", "real software"]`). |
| A4 | Footer tema y WCAG | Footer adaptable a tema claro/oscuro: `#facc15` en dark y ámbar accesible (`#855800`, 5.62:1 WCAG AA sobre `#f5f4ef`) en light para bordes y CTA `Descargar CV →`; el punto decorativo de `noir.` (`aria-hidden="true"`) conserva `#facc15`. |
| A5 | Footer interacciones | Columna Proyectos scrollea a `#projects` y activa el tab del proyecto clickeado; `Descargar CV →` / `Download Resume →` descarga el PDF del idioma activo; wordmark `noir.` estático (sin parallax pesado). |
| A6 | Imágenes y video | Contenedor de proyectos desktop unificado en `16:9` (WebP `1600×900` + `800×450` mobile); blur en los pósters con actores de Butaca (descartando `profileButaca.png`); retrato del Hero en WebP; `VideoFrame` con `poster` WebP + `IntersectionObserver`. |
| A7 | Limpieza de assets | Solo se commitean los assets optimizados efectivamente referenciados por el sitio; duplicados/temporales (`shots/`, `retrato-devlights.png`, carpetas duplicadas) quedan fuera del historial. |
| A8 | Slugs y `/es` | Sin slugs traducidos (`/` ES, `/en` EN). Se mantiene el redirect `301` actual `/es` / `/es/` → `/` y `/en/` → `/en`. |
| A9 | Detección de idioma | Negociación automática Googlebot-safe solo en `/` (`GET`/`HEAD` de documento, nunca prefetch/Flight/POST): `307` a `/en` solo sin cookie `NEXT_LOCALE` y cuando el mejor `q` de `en-*` es estrictamente mayor que el mejor `q` de `es-*`; nunca redirige sin header, con wildcard, empate, `q=0` o header malformado. Emite `Vary: Accept-Language, Cookie` y `Cache-Control: private, no-store` en redirect/escritura de cookie; cookie `NEXT_LOCALE` (`HttpOnly`, `Path=/`, `SameSite=Lax`, `Secure` en HTTPS). |
| A10 | Root layout y `/meetings/*` | 1 solo root layout para marketing bajo `src/app/[locale]/layout.tsx`; `/meetings/*` y APIs/emails quedan fuera de `[locale]`. |
| A11 | SEO multilingüe | OG dinámico por idioma (`/og/es.png`, `/og/en.png`), JSON-LD localizado con `inLanguage`, sitemap sin `xhtml:link` duplicado, corrección de warning `metadataBase`, y `/llms.txt` + `/en/llms.txt` generados desde el registro. |
| A12 | Switcher de idioma | Se mantiene el switcher actual (`LanguageToggle` + `.language-transition-overlay` en header/floating/mobile) sin rediseño visual, conectado a `next-intl` y a la cookie `NEXT_LOCALE`. |
| A13 | Tests | Vitest (paridad ES/EN, validez ICU, registro, negociación Googlebot-safe e invariante ES) + Playwright acotado (desktop/mobile en `/` y `/en`, footer, switcher, SEO head y `axe-core`). |
| A14 | Ramas | Base en `develop` con las 8 ramas locales encadenadas. |
| A15 | Commits | Atómicos por unidad lógica (2–4 commits por rama), Conventional Commits en inglés, sin trailers ni menciones a herramientas automáticas, cada commit compilando. |

### Tabla consolidada de proyectos (fuente de verdad + GitHub)

| Orden | ID | Nombre | Etiqueta ES / EN | Stack | Estado | Links |
|---|---|---|---|---|---|---|
| 01 | `agendoxa` | Agendoxa | `Agente de IA · CRM de turnos` / `AI agent · Booking CRM` | `Next.js / NestJS / PostgreSQL / pg-boss / LangGraph` | `En producción` / `In production` | Live: `https://agendoxa.onflowlabs.com/` |
| 02 | `entrenar` | EntrenAR | `E-commerce` / `E-commerce` | `Next.js / TypeScript / Tailwind CSS / NestJS / Prisma / PostgreSQL` | `En producción` / `In production` | Live: `https://entrenar.shop/` · GitHub: `https://github.com/nanonoir/entrenAR` |
| 03 | `gympoint` | GymPoint | `App mobile` / `Mobile app` | `React Native / Node.js / Express / MySQL / Docker` | — | Live: `https://gympoint-landing.vercel.app/` · GitHub: `https://github.com/gonzaloogv/GymPoint` |
| 04 | `butaca` | Butaca | `IA · Recomendaciones con RAG` / `AI · RAG recommendations` | `Next.js / TypeScript / Drizzle / Vercel AI SDK / RAG / pgvector / Supabase` | — | Live: `https://butaca.lat` · GitHub: `https://github.com/nanonoir/butaca` |

## 4. Invariante de extracción

Al migrar el copy desde `src/lib/i18n.ts` y `src/data/content.ts` hacia `messages/es/*.json` en la Etapa 5 (`feat/i18n-foundation`), la salida renderizada de la ruta `/` en español debe coincidir **exactamente** con los textos definitivos aprobados en `portfolio-textos-es.md` (títulos, bajadas, pie de foto, proyectos en orden `01..04`, párrafos de Sobre mí, educación, capacidades, comunidad, categorías y herramientas del stack, CTA de contacto, ausencia de `"Respuesta en menos de 24 h"`, `"CV"` en los 3 lugares, footer completo y atributos accesibles/hrefs). Un test dedicado en Vitest valida esta invariante automáticamente contra los valores canónicos en español.

## 5. Plan por etapas (ramas encadenadas desde `develop`)

### Etapa 1 — `docs/portfolio-i18n-plan` (base: `develop`)
- **Archivos**: `docs/execplan-portfolio-i18n.md`.
- **Criterio de aceptación**: El documento cubre objetivo, alcance, decisiones A1–A15, etapas verificables, invariante de extracción, riesgos, rollback y checklist SEO.
- **Validación**: Revisión de `git status --short` y `git log -n 1 --oneline`.

### Etapa 2 — `feat/copy-es` (base: `docs/portfolio-i18n-plan`)
- **Archivos**:
  - `src/lib/i18n.ts` (copy ES definitivo verbatim en SEO, header, hero, projects, about, community, stack, contact, modals y footer)
  - `src/data/content.ts` (orden `01 Agendoxa → 02 EntrenAR → 03 GymPoint → 04 Butaca`, `Project.tag` localizado, `Project.status?: "inProduction"`, stacks y links verificados, 4 nuevas categorías de stack y exclusiones)
  - `src/features/portfolio/sections/projects-section.tsx` (soporte para `tag[language]`, estado `En producción` / `In production` y selección externa por evento para el footer)
  - `src/features/portfolio/sections/contact-section.tsx` (eliminación del bloque `"Respuesta en menos de 24 h"` / `"< 24h response"`)
  - `src/features/portfolio/sections/stack-section.tsx` (actualización de IDs de categoría)
  - `tests/e2e/seo-foundation.spec.ts` (alineación del headline ES esperado)
- **Criterio de aceptación**: `/` renderiza literalmente los textos definitivos de `portfolio-textos-es.md`, proyectos en orden `01..04`, `"CV"` en los 3 lugares, sin `"Respuesta en menos de 24 h"`, y `lint`, `typecheck`, `vitest` y `build` en verde.
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build`, revisión visual desktop (`1440×900`) y mobile (`390×844`) en `localhost:3000`.

### Etapa 3 — `feat/footer` (base: `feat/copy-es`)
- **Archivos**:
  - `src/features/portfolio/sections/footer-section.tsx`
  - `src/features/portfolio/sections/projects-section.tsx` (escucha de evento custom `portfolio:select-project` para activar el tab al clickear desde el footer)
  - `src/app/theme.css` (tokens de contraste accesible para acento en light/dark y estilos del footer/wordmark)
  - `src/lib/i18n.ts` (textos estructurados del nuevo footer en ES y base EN)
- **Criterio de aceptación**: Grilla 4 columnas (Marca + 4 íconos redondos con borde amarillo, Navegación 6 ítems, Proyectos 4 ítems que activan el tab correspondiente, Contacto con Email, WhatsApp y `Descargar CV →`), línea de stack, wordmark gigante `noir.` con punto `#facc15` sin overflow horizontal, barra final `© 2026 Nahuel Nicolás Noir · Corrientes, Argentina`, contraste WCAG AA en light y dark, landmarks y `aria-label` completos.
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build`, revisión visual en light/dark desktop y mobile en `localhost:3000` + verificación `axe-core`.

### Etapa 4 — `feat/images` (base: `feat/footer`)
- **Archivos**:
  - `public/projects/{agendoxa,entrenar,gympoint,butaca}/*.webp` (`1600×900` desktop + `800×450` mobile, más posters de video y capturas de Butaca con pósters de actores difuminados)
  - `public/community/speaking-at-tech-event.webp` (Hero optimizado)
  - `public/projectButaca/butaca-video.mp4` (autorizado)
  - `next.config.ts` (`images: { formats: ["image/avif", "image/webp"] }`)
  - `src/data/content.ts` (referencias actualizadas con dimensiones exactas `1600×900` y posters de video)
  - `src/features/portfolio/sections/projects-section.tsx` (contenedor `16:9` consistente para desktop/landscape, `sizes` preciso, `poster` + `IntersectionObserver` en `VideoFrame`)
  - `src/components/ui/raw/silhouette.tsx` + `src/features/portfolio/sections/hero.tsx` (uso de WebP optimizado con `fetchPriority="high"` / `next/image` compatible con la máscara SVG)
- **Criterio de aceptación**: Todas las capturas desktop de proyectos son WebP `1600×900` (+ versión mobile `800×450`), los pósters con actores de Butaca están difuminados (`profileButaca.png` excluida), Hero pesa <250 KB WebP, `VideoFrame` tiene `poster` y solo reproduce en viewport, sin saltos de layout en mobile ni desktop, y sin duplicados en el commit.
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build`, inspección visual de cada proyecto (incluido blur de Butaca y reproducción de video) en desktop y mobile en `localhost:3000`.

### Etapa 5 — `feat/i18n-foundation` (base: `feat/images`)
- **Archivos**:
  - `package.json`, `pnpm-lock.yaml` (instalación de `next-intl`)
  - `next.config.ts` (`createNextIntlPlugin("./src/i18n/request.ts")`)
  - `src/i18n/{locales.ts,routing.ts,navigation.ts,messages.ts,request.ts,routes.ts}`
  - `messages/es/{seo,nav,hero,projects,about,community,stack,contact,footer,modals,meeting,forms}.json`
  - `messages/en/{seo,nav,hero,projects,about,community,stack,contact,footer,modals,meeting,forms}.json`
  - `src/global.d.ts` (augmentación `AppConfig` para `Locale` y `Messages` sin tipos literales)
  - Migración progresiva de secciones y `NextIntlClientProvider` con mensajes acotados (excluyendo catálogos no necesarios en cliente)
  - `tests/unit/i18n/{messages-parity.test.ts,icu-validity.test.ts,es-extraction-invariant.test.ts,route-registry.test.ts}`
- **Criterio de aceptación**: `next-intl` instalado y configurado, 100% del copy migrado a JSON por feature, invariante de extracción en ES verificada por test, tests de paridad de claves/argumentos e ICU en verde, sin fugas de catálogos de otro idioma al cliente.
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm test:service`, `pnpm test:api`, `pnpm build`.

### Etapa 6 — `feat/i18n-routing-seo` (base: `feat/i18n-foundation`)
- **Archivos**:
  - `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx` (árbol unificado `[locale]` con 1 root layout para marketing, `setRequestLocale`, `<html lang="es-AR">` / `<html lang="en">`) y remoción de `src/app/(es)/`
  - `src/proxy.ts` (combinación de `next-intl` con `localePrefix: "as-needed"`, `localeDetection: false`, `localeCookie: false`, `alternateLinks: false` + redirect `301` `/es`→`/` y `/en/`→`/en` + negociación Googlebot-safe en `/` con `307`, `Vary: Accept-Language, Cookie`, `Cache-Control: private, no-store` y cookie `NEXT_LOCALE` `HttpOnly` + soporte del flag acotado de cambio de idioma)
  - `src/lib/locale-routing.ts` (negociador puro testeable según matriz del playbook §4)
  - `src/lib/seo.ts`, `src/app/sitemap.ts` (sin `xhtml:link`), `src/app/robots.ts`, `src/app/meetings/layout.tsx` (corrección de `metadataBase`)
  - `src/app/og/[locale]/route.tsx` (OG dinámico por idioma `/og/es.png` y `/og/en.png` con tipografía cargada en servidor y nuevo rol) y remoción/redirect de `src/app/opengraph-image.tsx`
  - `src/components/seo/json-ld.tsx` (localizado por idioma con `inLanguage`, `jobTitle` actualizado y `knowsAbout` actualizado)
  - `src/app/llms.txt/route.ts` y `src/app/en/llms.txt/route.ts` (generados desde el registro)
  - `tests/unit/lib/locale-routing.test.ts` (matriz completa Googlebot-safe)
  - `tests/e2e/seo-foundation.spec.ts` (validación integral de SEO, negociación, OG y `llms.txt`)
- **Criterio de aceptación**: `/` (200 sin `Accept-Language`, 307 a `/en` con `Accept-Language: en` sin cookie, 200 con cookie `NEXT_LOCALE`), `/es` → 301 `/`, `/en` → 200, `/fr` → 404, `/meetings/*` intacto y `noindex`, `<head>` con canonical propio y `hreflang` recíproco + `x-default`, `sitemap.xml` limpio sin `xhtml:link`, `/og/es.png` y `/og/en.png` válidos (200 `image/png`), `/llms.txt` y `/en/llms.txt` válidos (200 `text/plain`), 0 warnings de `metadataBase` en `pnpm build`.
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm test:service`, `pnpm test:api`, `pnpm build`, verificación HTTP/curl de matriz Googlebot-safe + Playwright `seo-foundation.spec.ts`.

### Etapa 7 — `feat/i18n-en-content` (base: `feat/i18n-routing-seo`)
- **Archivos**:
  - `messages/en/{seo,nav,hero,projects,about,community,stack,contact,footer,modals}.json` (revisión exhaustiva y aplicación verbatim de `portfolio-texts-en.md`)
  - `tests/unit/i18n/en-content-invariant.test.ts` (verificación contra textos definitivos en inglés)
  - `tests/e2e/seo-foundation.spec.ts` (headline definitivo en inglés)
- **Criterio de aceptación**: `/en` renderiza 100% en inglés sin fugas de español, aplicando literalmente `portfolio-texts-en.md` (incluyendo `Resume` en los 3 lugares apuntando a `Noir_Nahuel_Nicolas_EN.pdf`, `Podium finishes in two hackathons`, `Download Resume →` y `AI Agents` / `RAG`).
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build`, revisión visual desktop y mobile de `/en` en `localhost:3000`.

### Etapa 8 — `feat/lang-switcher` (base: `feat/i18n-en-content`)
- **Archivos**:
  - `src/components/providers/language-provider.tsx` (adaptado a `next-intl`, preservando exactamente el overlay `.language-transition-overlay` y la UX del botón actual)
  - `src/features/portfolio/navigation/portfolio-navigation.tsx` (preservando el diseño actual del `LanguageToggle`, enviando el handshake de preferencia `NEXT_LOCALE` al proxy para que cambiar EN→ES nunca vuelva a redirigir a `/en`)
  - `src/proxy.ts` (manejo limpio del cambio explícito de idioma con escritura de cookie `NEXT_LOCALE` `HttpOnly` sin ensuciar canonical/sitemap)
  - `tests/e2e/seo-foundation.spec.ts`, `tests/e2e/accessibility.spec.ts`, `tests/e2e/frontend-foundation.spec.ts`
- **Criterio de aceptación**: El switcher actual funciona bidireccionalmente (`/` ↔ `/en`), conserva query/hash y la animación `.language-transition-overlay` (respetando `prefers-reduced-motion`), persiste `NEXT_LOCALE` `HttpOnly` evitando redirección inmediata al volver a `/` con navegador en inglés, y pasan Vitest + Playwright (desktop/mobile, `/` y `/en`, footer, switcher, SEO y `axe-core`) + `pnpm build`.
- **Validación**: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm test:service`, `pnpm test:api`, `pnpm build`, Playwright (`seo-foundation`, `frontend-foundation`, `accessibility`) y revisión visual final en `localhost:3000`.

## 6. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Contraste de `#facc15` en modo claro del footer | Falla WCAG AA y `axe-core` | Usar token accesible `#855800` (5.62:1 WCAG AA) en light para texto/bordes y mantener `#facc15` en dark y en el punto decorativo (`aria-hidden="true"`). |
| Bucle de redirección al volver a `/` con navegador EN | Usuario queda atrapado en `/en` | Al cambiar de idioma desde el switcher, fijar `NEXT_LOCALE=es` (`HttpOnly`) mediante el proxy antes de servir `/` en `200`; cubrir con test unitario y E2E. |
| Regresión sobre `/meetings/*` o APIs de reservas | Fallan los 155 tests existentes | Mantener `/meetings/*` y `/api/*` fuera de `[locale]` y excluirlos del matcher de `next-intl`; correr `test:unit`, `test:service` y `test:api` tras cada cambio de routing. |
| Exposición de pósters con actores o datos de prueba en Butaca | Riesgo de derechos de imagen / privacidad | Aplicar blur gaussiano fuerte sobre cada póster con rostros/actores en las capturas seleccionadas y descartar `profileButaca.png`. |
| Archivos sin trackear/duplicados colados en commits | Historial inflado con >15 MB innecesarios | Usar siempre `git add <rutas-explícitas>` y verificar `git diff --cached --stat` antes de cada commit. |
| Pérdida de cambios locales preexistentes del usuario (`Noir_Nahuel_Nicolas_*.pdf`) | Pérdida de CVs actualizados | Nunca usar `git restore` ni `git reset --hard`; mantener ambos PDFs intactos. |

## 7. Rollback por etapa

Al estar cada etapa en su propia rama local encadenada y con commits atómicos:
- **Rollback dentro de una etapa**: revertir el commit puntual con `git revert <sha>` sin reescribir historia.
- **Rollback de una etapa completa**: volver a la rama anterior (`git checkout <rama-previa>`) o crear una rama nueva desde ella; ninguna rama anterior se destruye hasta la aprobación final y merge a `develop`.
- **Antes del merge final**: `develop` permanece intacta en su commit original hasta recibir confirmación explícita tras la revisión final.

## 8. Checklist final de SEO (pre-merge a `develop`)

- [x] `curl -sI http://localhost:3000/` (sin `Accept-Language`) → `200`, `<html lang="es-AR">`, copy definitivo en español.
- [x] `curl -sI -H "Accept-Language: en-US,en;q=0.9" http://localhost:3000/` (sin cookie) → `307` a `/en`, `Vary: Accept-Language, Cookie`, `Cache-Control: private, no-store`, `Set-Cookie: NEXT_LOCALE=en; ... HttpOnly`.
- [x] `curl -sI -H "Accept-Language: en-US,en;q=0.9" -H "Cookie: NEXT_LOCALE=es" http://localhost:3000/` → `200` en español sin redirect.
- [x] `curl -sI http://localhost:3000/es` → `301` a `/` conservando query string.
- [x] `curl -sI http://localhost:3000/en` → `200`, `<html lang="en">`, copy definitivo en inglés.
- [x] `curl -sI http://localhost:3000/fr` y `/en/unknown` → `404` real.
- [x] `<head>` de `/` y `/en`: canonical propio, `hreflang="es"`, `hreflang="en"` y `hreflang="x-default"` absolutos y recíprocos, sin header HTTP `Link` duplicado de `next-intl`.
- [x] `/sitemap.xml`: lista `/` y `/en` sin `xhtml:link`, sin `/es`, `/api` ni `/meetings`.
- [x] `/og/es.png` y `/og/en.png`: responden `200` `image/png` (`1200×630`) con el nuevo rol y nombre con tilde.
- [x] JSON-LD en `/` y `/en`: `inLanguage` correcto, `jobTitle: "Full Stack Developer & AI Engineer"`, `name: "Nahuel Nicolás Noir"`, `knowsAbout` actualizado.
- [x] `/llms.txt` y `/en/llms.txt`: responden `200` `text/plain` coherentes con el registro.
- [x] `pnpm build`: cero warnings de `metadataBase`.

## 9. Seguimiento post-implementación y excepciones de tamaño (`size-exception`)

Tras la revisión visual e interactiva sobre las 8 ramas iniciales se agregaron dos ramas encadenadas adicionales antes del merge a `develop`:
- **Etapa 9 — `feat/ink-ring-scope` (base: `feat/lang-switcher`)**: anillos de tinta `InkTrail` opt-in vía `data-ink-ring` (enlaces de navegación, brand, toggles de tema/idioma, tabs de proyectos, inputs y recortes sociales de contacto, y enlaces rápidos del footer), manteniendo el levantado de pluma y el `:focus-visible` CSS en botones/controles excluidos.
- **Etapa 10 — `fix/ui-polish` (base: `feat/ink-ring-scope`)**: papel hueso en *Trabajos seleccionados* en modo oscuro + tono oscuro de `InkTrail`, dots de *Hackathons* en alto contraste, eliminación del slide del trofeo, nota compacta de Educación en *Sobre mí*, ajuste de descripción de Agendoxa (ES/EN), `15px` en botones RAW para evitar fusión de `i` por hinting de `PPNeueMontreal-Semibold.otf`, reordenamiento del header (`Projects` antes que `About Me`) y actualización de los PDFs del CV (`public/Noir_Nahuel_Nicolas_{ES,EN}.pdf`).

### Excepciones de tamaño aprobadas explícitamente por el propietario (2026-12-18)
| Rama | Código (`+`/`-`, total) | Excluidas | Justificación |
|---|---:|---:|---|
| `feat/copy-es` | `+233/-412` (645) | `0` | Excede 600 por 45 líneas debido a la eliminación de 352 líneas del copy/proyectos anteriores en `src/data/content.ts`. |
| `feat/i18n-foundation` | `+1825/-1367` (3192) | `+458/-0` (`pnpm-lock.yaml`) | Extracción atómica del archivo monolítico `src/lib/i18n.ts` (`-960` líneas) a 26 catálogos JSON por feature con `next-intl` y tests invariantes; partirlo rompería compilación o duplicaría la capa de traducción. |
| `feat/i18n-routing-seo` | `+658/-154` (812) | `0` | Unidad indivisible de routing `[locale]`, negociación Googlebot-safe en `src/proxy.ts`, OG por idioma, `/llms.txt`, JSON-LD, sitemap y matriz de tests unitarios. |

## Implementation Outcome

### Implemented

Merged into `develop` at `a76e615` across PRs #36–#45:

- **Copy & Projects**: Verbatim Spanish and English portfolio copy, project order `01 Agendoxa → 02 EntrenAR → 03 GymPoint → 04 Butaca`, `CV` / `Resume` in 3 locations, removed `< 24h` response claim, updated stack categories, and updated ES/EN resume PDFs.
- **Footer & Interactions**: 4-column accessible footer with `portfolio:select-project` event, hand-drawn RAW paper aesthetic, `role="link"` on action links, and opt-in `data-ink-ring` scope for `InkTrail` hover/focus rings.
- **Media Optimization**: 29 WebP/MP4 assets (`1600×900` desktop + `800×450` mobile), blurred Butaca actor posters, Hero WebP (`speaking-at-tech-event{,-mobile}.webp`), and viewport-gated video with poster.
- **i18n & Routing/SEO**: `next-intl@4.17.3` with 26 feature JSON catalogs (`messages/{es,en}/*.json`), scoped `NextIntlClientProvider`, unified `src/app/[locale]/` root layout (`/meetings/*` and `/api/*` outside `[locale]`), Googlebot-safe `Accept-Language` negotiation (`src/lib/locale-routing.ts` + `src/proxy.ts`), `HEAD ?lang_switch=<locale>` cookie handshake (`NEXT_LOCALE` `HttpOnly`), reciprocal `hreflang`/canonical, dynamic `/og/es.png` & `/og/en.png`, localized JSON-LD, clean `sitemap.xml`, and `/llms.txt` + `/en/llms.txt`.

### Deviations from Design

1. **Footer aesthetic**: Evolved from the flat Agendoxa style (circular yellow-bordered icons + giant wordmark) to a hand-drawn RAW graph-paper aesthetic with RAW buttons (`role="link"`) and a compact `noir.` wordmark.
2. **ThemeScript hydration guard**: Added a client-only remount guard (`hasHydrated`) in `ThemeScript` to suppress the React 19 dev `<script>` warning during `[locale]` soft navigation while preserving synchronous pre-hydration execution.
3. **Additional stages (PRs #44–#45)**: Added `feat/ink-ring-scope` (opt-in `data-ink-ring`) and `fix/ui-polish` (dark-theme bone paper for `Projects`, high-contrast hackathon carousel dots, trophy slide removal, compact About education note, Agendoxa copy without 300-users claim, `15px` RAW button font fix, header link reorder, updated resume PDFs) beyond the original 8 branches.
4. **Size exceptions**: Owner-approved `size-exception` records on 2026-12-18 for PRs #37, #40, and #41.
5. **Next.js 16.5.1 `Vary` overwrite**: Rewritten App Router root (`/` → `/es`) overwrites `Vary`; mitigated via `Cache-Control: private, no-store` in `src/proxy.ts`.

### Validation

- **ESLint**: PASS (0 errors, 0 warnings).
- **Typecheck (`pnpm typecheck`)**: PASS.
- **Vitest (`tests/unit`, `tests/service`, `tests/api`)**: PASS (including `tests/unit/i18n/*`, `locale-routing.test.ts`, `ink-engine.test.ts`).
- **Production build (`pnpm run build`)**: PASS (0 warnings, including 0 `metadataBase` warnings).
- **Playwright E2E (`playwright.verify.config.ts`)**: PASS (`accessibility`, `phase2-interactions`, `seo-foundation`, `theme`, `frontend-foundation`, including 12/12 `axe-core` light+dark ES/EN/mobile/dialogs), plus `next dev` verification confirming 0 console errors/warnings on dark-mode ES↔EN switching and `1x` DPR screenshot verification of `View diploma` and header order.

### Follow-up

- Unused `--nn-footer-accent*` CSS tokens in `src/app/theme.css` and Next.js 16.5.1 `Vary` mitigation are recorded in `docs/exec-plans/tech-debt-tracker.md`.
