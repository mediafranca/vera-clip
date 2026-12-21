# Changelog · Registro de cambios

## [0.6.0] — 2026-12-20

- Review a new page's title, choose a type from a dropdown, and add comma-separated concepts before saving.
- Preserve paragraph boundaries, nested lists, tables and code in extracted Markdown.
- With the matching VERA update, append each article or selection as a dated block tree on the source page; retries remain idempotent.
- Display permanent capture refusals for correction instead of queueing them as connectivity failures.

## [0.5.2] — 2026-12-15

- **Firefox and Zen context menu**: rebuild capture actions on every browser
  startup instead of relying only on the install/update event.
- **Persistent configuration**: open authorization settings in their own tab
  so Zen cannot lose the panel when the toolbar popup closes.

## [0.5.1] — 2026-12-14

- **Keyless Chrome publishing**: a guarded local client reads status, uploads a
  verified package, and submits it for review through Chrome Web Store API v2.
- **Least privilege**: ten-minute scoped tokens impersonate the dedicated
  publisher service account; no service-account key enters the repository.
- **Explicit mutation gates**: upload and publish commands require separate
  confirmation flags, while the routine status check remains read-only.

## [0.5.0] — 2026-12-12

- **Citable references**: captures create or enrich one `Referencia` object instead of writing to the day journal.
- **Academic detection**: Highwire, Dublin Core, PRISM and JSON-LD metadata provide title, authors, publication, publisher, date, DOI, abstract and keywords.
- **Living source identity**: DOI or canonical URL reunites a full page and later selections; each selection remains a stable citable fragment.
- **Review before sending**: the preview identifies an academic article or ordinary web reference.
- **Compatible delivery**: the v1 envelope gains structured reference metadata while older installed clients remain accepted by VERA.

## [0.4.0] — 2026-12-02

### English

- **Internationalization (i18n)**: all UI strings externalized into
  `_locales/es/messages.json` and `_locales/en/messages.json`. The extension
  adapts to the browser's language (default: Spanish).
- **Extension metadata**: `homepage_url` points to the GitHub repository;
  `update_url` for Firefox auto-updates via `updates.json`.
- **Consistent naming**: all remaining UI strings use VERA (uppercase).

### Español

- **Internacionalización (i18n)**: todos los textos de la interfaz
  externalizados en `_locales/es/messages.json` y `_locales/en/messages.json`.
  La extensión se adapta al idioma del navegador (por defecto: español).
- **Metadatos de extensión**: `homepage_url` apunta al repositorio en GitHub;
  `update_url` para actualizaciones automáticas en Firefox vía `updates.json`.
- **Naming consistente**: todos los textos de la interfaz usan VERA (mayúsculas).

## [0.3.0] — 2026-12-01

### English

- **Envelope fix**: capture fields (`kind`, `title`, `url`, `capturedAt`,
  `content`) sent as top-level keys matching the VERA server contract.
  `kind` maps to `selection` or `article` as the server expects.
- **Design tokens from VERA**: the options page now has a "Verificar" button
  that fetches the active design theme from the connected VERA instance
  (`GET /public-designs` with Bearer auth) and applies it to the extension UI.
- **Lucienne theme**: default CSS tokens updated to the Lucienne design system.
- **VERA favicon**: header isotipo replaced with the actual VERA favicon
  (dark background, visible in both light and dark themes).
- **Footer**: restructured to match the VERA repo layout (MF logo, three-repo
  links, license section, badges).
- **Consistent naming**: all product references normalized to VERA (uppercase).

### Español

- **Corrección del sobre**: campos de captura (`kind`, `title`, `url`,
  `capturedAt`, `content`) enviados como campos de primer nivel según el
  contrato del servidor VERA. `kind` se mapea a `selection` o `article`.
- **Diseño desde VERA**: la página de opciones tiene un botón «Verificar»
  que trae el tema activo de la instancia VERA conectada
  (`GET /public-designs` con Bearer auth) y lo aplica a la extensión.
- **Tema Lucienne**: tokens CSS por defecto actualizados al sistema de diseño
  Lucienne.
- **Favicon de VERA**: isotipo reemplazado por el favicon real (fondo oscuro,
  visible en ambos temas).
- **Footer**: reestructurado al estilo del repo de VERA (logo MF, links de
  tres repos, sección de licencia, badges).
- **Naming consistente**: todas las referencias a VERA normalizadas a mayúsculas.

## [0.2.0] — 2026-12-01

### English

- **v1 envelope** (`vera.clip-envelope`): structured capture with `source`,
  `content`, `selection` context, and `assets`.
- **Three capture kinds**: `text-selection`, `rich-selection` (HTML→Markdown +
  images), `page` (Readability article + images). The kind is auto-detected
  from the selection content.
- **Multipart delivery**: captures with images use `multipart/form-data`
  (one JSON `capture` part + binary parts per image); text-only captures use
  `application/json`.
- **Inline preview panel**: floating, draggable shadow-DOM panel replaces the
  separate preview tab.
- **Simplified configuration**: single authorization paste field that
  auto-detects local vs. remote route.
- **Updated icon** to current Vera identity.

### Español

- **Sobre v1** (`vera.clip-envelope`): captura estructurada con `source`,
  `content`, contexto de `selection` y `assets`.
- **Tres tipos de captura**: `text-selection`, `rich-selection` (HTML→Markdown +
  imágenes), `page` (artículo Readability + imágenes). El tipo se detecta
  automáticamente según el contenido de la selección.
- **Entrega multipart**: capturas con imágenes usan `multipart/form-data`
  (una parte JSON `capture` + partes binarias por imagen); las de solo texto
  usan `application/json`.
- **Panel de previsualización inline**: panel flotante y arrastrable con shadow
  DOM reemplaza la pestaña de previsualización separada.
- **Configuración simplificada**: un solo campo de autorización que detecta
  automáticamente si la ruta es local o remota.
- **Icono actualizado** a la identidad actual de Vera.

## [0.1.1] — 2026-11-29

### English

- Makes repository documentation English-first and links the living Spanish
  product page.
- Adds contribution paths, SemVer governance, MediaFranca identity, community
  links, GitHub badges, and the relationship among Vera, Conecta, and Clip.

### Español

- Deja la documentación del repositorio primero en inglés y enlaza la página
  viva del producto en español.
- Añade vías de contribución, gobierno SemVer, identidad MediaFranca, comunidad,
  badges y relación entre Vera, Conecta y Clip.
