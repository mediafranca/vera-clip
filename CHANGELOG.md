# Changelog · Registro de cambios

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
