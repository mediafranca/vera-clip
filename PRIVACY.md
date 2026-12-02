# Privacy Policy · Política de Privacidad

*Last updated / Última actualización: 2026-12-02*

## English

VERA Clip is a browser extension that captures text selections and readable
articles from web pages and delivers them to a VERA instance controlled by the
user. It is developed by [MediaFranca](https://mediafranca.net/).

### What data is collected

VERA Clip does **not** collect, transmit, or store any personal data beyond what
is strictly necessary to perform a user-initiated capture:

- **Captured content**: the text or article the user explicitly selects and
  confirms. This content is sent only to the user's own VERA instance or, if
  configured, through the VERA Conecta relay.
- **Source metadata**: the page URL, title, and capture timestamp, sent alongside
  the captured content.
- **Authentication credential**: a revocable token stored locally in the
  browser's extension storage. It is sent only to the user's configured VERA
  endpoint.
- **Design tokens**: visual theme preferences fetched from the user's VERA
  instance, stored locally.
- **Pending queue**: if the VERA server is unavailable, captures are held in
  local extension storage until delivery succeeds.

### What data is NOT collected

- No browsing history, analytics, or telemetry.
- No data is sent to MediaFranca, third-party servers, or any endpoint other
  than the user's own VERA instance and the optional VERA Conecta relay.
- No cookies or tracking identifiers.
- No data is sold, shared, or used for advertising.

### Permissions

| Permission | Purpose |
|---|---|
| `activeTab` | Access the current tab's content only when the user requests a capture. |
| `contextMenus` | Add "Save selection" and "Save article" to the right-click menu. |
| `storage` | Store the credential, design tokens, and pending capture queue locally. |
| Host permissions | Connect to the user's VERA server and the VERA Conecta relay to deliver captures. URLs are configured manually by the user. |

### Data retention

All data remains in the browser's local extension storage. Clearing the
extension data or uninstalling VERA Clip removes everything. No server-side
data is retained by the extension; captured content lives in the user's VERA
instance under their control.

### Contact

For questions about this policy:
[GitHub Issues](https://github.com/mediafranca/vera-clip/issues) ·
[MediaFranca](https://mediafranca.net/)

---

## Español

VERA Clip es una extensión de navegador que captura selecciones de texto y
artículos legibles de páginas web y los deposita en una instancia de VERA
controlada por el usuario. Es desarrollada por
[MediaFranca](https://mediafranca.net/).

### Qué datos se recopilan

VERA Clip **no** recopila, transmite ni almacena datos personales más allá de lo
estrictamente necesario para realizar una captura iniciada por el usuario:

- **Contenido capturado**: el texto o artículo que el usuario selecciona y
  confirma explícitamente. Se envía únicamente a la instancia VERA del usuario
  o, si está configurado, a través del relay VERA Conecta.
- **Metadatos de origen**: la URL de la página, el título y la fecha de captura,
  enviados junto al contenido.
- **Credencial de autenticación**: un token revocable almacenado localmente en el
  almacén de la extensión. Solo se envía al endpoint VERA configurado por el
  usuario.
- **Tokens de diseño**: preferencias visuales obtenidas de la instancia VERA del
  usuario, almacenadas localmente.
- **Cola de pendientes**: si el servidor VERA no está disponible, las capturas se
  retienen en el almacén local hasta que la entrega se complete.

### Qué datos NO se recopilan

- Ningún historial de navegación, analítica ni telemetría.
- No se envían datos a MediaFranca, servidores de terceros ni ningún endpoint
  distinto de la instancia VERA del usuario y el relay opcional VERA Conecta.
- Ninguna cookie ni identificador de seguimiento.
- Ningún dato se vende, comparte ni usa con fines publicitarios.

### Permisos

| Permiso | Propósito |
|---|---|
| `activeTab` | Acceder al contenido de la pestaña activa solo cuando el usuario solicita una captura. |
| `contextMenus` | Agregar "Guardar selección" y "Guardar artículo" al menú contextual. |
| `storage` | Almacenar la credencial, los tokens de diseño y la cola de capturas pendientes localmente. |
| Permisos de host | Conectar con el servidor VERA del usuario y el relay VERA Conecta para entregar capturas. Las URLs las configura manualmente el usuario. |

### Retención de datos

Todos los datos permanecen en el almacén local de la extensión del navegador.
Limpiar los datos de la extensión o desinstalar VERA Clip elimina todo. La
extensión no retiene datos en ningún servidor; el contenido capturado vive en
la instancia VERA del usuario, bajo su control.

### Contacto

Para preguntas sobre esta política:
[GitHub Issues](https://github.com/mediafranca/vera-clip/issues) ·
[MediaFranca](https://mediafranca.net/)
