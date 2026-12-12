<p align="center">
  <img src="docs/assets/vera-mark.svg" width="100" alt="Isotipo de VERA">
</p>

# VERA Clip

*[English](README.md) · Español*

> La documentación viva y más actualizada está en
> [VERA Clip](https://vera.mediafranca.net/vera-clip/). El repositorio usa el
> inglés como idioma principal para favorecer su visibilidad internacional.

VERA Clip será una extensión libre para incorporar al grafo de
[VERA](https://github.com/mediafranca/vera) lo que una persona encuentra en la
web. Cada captura crea o enriquece una referencia formal y citable. Los
artículos académicos conservan sus metadatos bibliográficos y las selecciones
quedan como fragmentos estables de la fuente.

## Estado

Primer corte ejecutable en desarrollo. Ya existen compilaciones WebExtensions
para Chromium y Firefox, botón permanente del navegador, captura por menú
contextual, extracción de selección o artículo legible, previsualización y cola
local cuando VERA no responde. La extensión entrega el mismo sobre idempotente a
VERA local o al endpoint estrecho de VERA Conecta. La ruta local exige una
capacidad delegada y conserva a la persona propietaria como autora de la
incorporación; el destino remoto se configura aparte como respaldo. La puerta
canónica `POST /captures` ya existe en VERA.

El primer corte especificado cubre:

- extensiones WebExtensions para Chrome, Edge y Brave sobre Chromium, y para
  Firefox;
- selección de texto y artículo legible;
- previsualización antes de enviar;
- entrega directa a VERA local o remota mediante
  [VERA Conecta](https://github.com/mediafranca/vera-conecta);
- cola privada en el dispositivo cuando VERA no está disponible;
- credencial revocable con alcance exclusivo de captura;
- creación atómica e idempotente de la referencia y sus fragmentos citables.

Archivar una página completa como copia fiel queda fuera del MVP y se conserva
como pregunta de diseño: no debe confundirse una nota legible con una custodia
forense de recursos, scripts y versiones.

Safari y otros navegadores WebKit quedan fuera del primer corte.
La distribución es directa, mediante dos paquetes —Chromium y Firefox—, sin
publicación en tiendas. El paquete Firefox deberá firmarse como unlisted por
Mozilla para instalarse en versiones estables, pero se distribuirá por medios
propios.

El prototipo autocontenido de la página pública vive en
[`site/index.html`](site/index.html). Sus descargas anticipan los nombres de la
distribución pública futura: `vera-clip-chromium.zip` y
`vera-clip-firefox.xpi`. Mientras no exista una release firmada, los artefactos
locales de desarrollo son los que genera `npm run package:all` dentro de
`dist/`; el ZIP de Firefox no sustituye al XPI firmado.

## Especificaciones

1. [`specs/capture.allium`](specs/capture.allium): qué se captura y cómo nace
   como referencia web o bibliográfica.
2. [`specs/delivery.allium`](specs/delivery.allium): entrega local, relay remoto,
   reintentos y ausencia de almacenamiento en VERA Conecta.
3. [`specs/authorization.allium`](specs/authorization.allium): emparejamiento,
   alcance mínimo, revocación y límites de exposición.
4. [`specs/browser-compatibility.allium`](specs/browser-compatibility.allium):
   navegadores admitidos y paridad funcional del MVP.

## Compilar y probar

La salida deliberadamente visible vive en `dist/`; `.output/` ya no se usa. Para
generar los dos árboles cargables y ejecutar todas las comprobaciones:

```sh
allium check specs/*.allium
npm ci
npm run check
```

El resultado es:

- `dist/chrome-mv3/`: extensión Chromium descomprimida;
- `dist/firefox-mv2/`: extensión Firefox/Zen descomprimida.

Para generar además los paquetes con nombres estables:

```sh
npm run package:all
```

Eso deja `dist/vera-clip-chrome.zip`, `dist/vera-clip-firefox.zip` y el paquete
de fuentes requerido por Firefox. El ZIP de Firefox aún no está firmado: no es
un XPI instalable de forma permanente en Firefox o Zen estable.

## Instalar la extensión

Necesitas una copia compilada: `npm ci`, luego `npm run build` (Chromium) y
`npm run build:firefox` (Firefox/Zen). Los árboles quedan en `dist/chrome-mv3/`
y `dist/firefox-mv2/`; `npm run package:all` genera además los ZIP.

### Chrome, Edge, Brave, Opera y Vivaldi (Chromium)

1. Abre la página de extensiones: `chrome://extensions`, `edge://extensions`,
   `brave://extensions`, `opera://extensions` o `vivaldi://extensions`.
2. Activa **Modo de desarrollador**.
3. Pulsa **Cargar descomprimida** y elige la **carpeta** `dist/chrome-mv3/`
   (no el `manifest.json` ni un ZIP: estos navegadores no instalan ZIP sin
   firmar).
4. Fija el botón desde el menú de extensiones (icono de pieza de puzle).

La extensión permanece instalada entre sesiones. Tras recompilar, pulsa el
botón de recarga de su tarjeta.

### Firefox, Zen y otros derivados de Firefox

Firefox estable sólo instala de forma permanente extensiones firmadas por
Mozilla; el ZIP de `npm run package:firefox` no lo está. Hay tres caminos:

**A. Temporal (cualquier Firefox o Zen).** Dura hasta cerrar el navegador.

1. Abre `about:debugging#/runtime/this-firefox`.
2. Pulsa **Cargar complemento temporal…**.
3. Elige el archivo `dist/firefox-mv2/manifest.json`. Si el selector no te
   deja marcarlo (ocurre en Zen y en macOS), pega la ruta con `Cmd+Shift+G` o
   elige en su lugar `dist/vera-clip-firefox.zip`: este cargador también acepta
   ZIP y XPI.
4. Tras recompilar, pulsa **Recargar** en la misma tarjeta.

**B. Permanente sin firmar (Zen, Firefox Developer Edition, Nightly, ESR).**
Estas ediciones permiten desactivar la verificación de firma; Firefox estable
ignora el ajuste.

1. En `about:config` pon `xpinstall.signatures.required` en `false`.
2. Abre `about:addons`, pulsa el engranaje → **Instalar complemento desde
   archivo…** y elige `dist/vera-clip-firefox.zip`.

**C. Firmada (cualquier Firefox estable).** Sube el paquete como *unlisted* en
el portal de Mozilla para obtener un XPI firmado, e instálalo como en B. Es la
vía prevista para la distribución pública.

Para probar en un perfil aislado, `npm run dev:firefox` abre Firefox con la
extensión cargada y recarga en caliente.

### Safari

Fuera del primer corte.

### Después de instalar

El botón de VERA Clip aparece en la barra —puede estar dentro del menú de
extensiones— y ofrece **Capturar selección**, **Capturar artículo** y
**Configurar destino**. El menú contextual ofrece las mismas capturas con
click derecho: sobre texto seleccionado guarda la selección; sin selección,
guarda el artículo completo. Al capturar, un panel flotante sobre la página
muestra el contenido para revisar y confirmar sin salir de la pestaña.

VERA Clip detecta automáticamente el tipo de captura:

- **text-selection**: la selección es texto plano, sin formato.
- **rich-selection**: la selección contiene formato o imágenes; el HTML se
  convierte a Markdown y las imágenes se adjuntan como activos binarios.
- **page**: el artículo completo extraído por Readability, con sus imágenes.

Las capturas con imágenes se envían como `multipart/form-data` (una parte JSON
`capture` más una parte binaria por imagen); las capturas de solo texto se
envían como `application/json`.

Si al enviar la consola muestra `CORS Missing Allow Origin` hacia
`127.0.0.1:4173`, el navegador no concedió el permiso de red de la extensión:
quita la extensión y vuelve a cargarla desde una compilación reciente, y en
`about:addons` → VERA Clip → **Permisos** comprueba que el acceso a
`127.0.0.1` esté activo.

## Configurar VERA

1. En VERA abre **MCP → Capturas** y pulsa **autorizar VERA Clip**.
2. Copia el bloque de autorización que VERA muestra una sola vez.
3. En **Configurar destino** de la extensión, pega la autorización y guarda.

La extensión detecta automáticamente si la autorización es directa (VERA local
o HTTPS) o remota (vía VERA Conecta). La capacidad sólo permite
`POST /captures`: no abre páginas, búsqueda ni operaciones generales. VERA Clip
no se convierte en otro participante. Cada captura se atribuye a la persona
propietaria por el canal `import`, con la URL y la fecha de la fuente.

La extensión sólo tiene autoridad de red sobre VERA local y el relay gobernado
`conecta.mediafranca.net`; una URL arbitraria se rechaza aunque use HTTPS. Las
credenciales quedan en el almacén privado de la extensión. Para retirar una
instalación, olvida la autorización en la extensión y revoca la credencial en
VERA. Si tampoco responde, conserva la captura en su cola privada.

Durante el desarrollo, `npm run dev` abre Chromium y `npm run dev:firefox` abre
Firefox.

## Proyectos relacionados

- [**VERA**](https://github.com/mediafranca/vera) gobierna el corpus y el
  endpoint de captura.
- [**VERA Conecta**](https://github.com/mediafranca/vera-conecta) transporta
  una captura autorizada cuando la ruta local no está disponible.
- [**VERA Clip**](https://github.com/mediafranca/vera-clip) realiza la captura
  deliberada desde el navegador.

Las reglas para colaborar están en [CONTRIBUTING.es.md](CONTRIBUTING.es.md).

## Licencia

VERA Clip se publica bajo [GNU AGPL-3.0-only](LICENSE), coherente con VERA y
VERA Conecta.

<p align="center">
  <img src="docs/assets/raised-fist.svg" width="104" alt="Puño alzado">
</p>

<p align="center"><strong>Soberanía digital</strong></p>

<p align="center">
  <small>Puño alzado: Eugenio Hansen, OFS — trabajo propio,
  <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, vía
  <a href="https://commons.wikimedia.org/w/index.php?curid=65787095">Wikimedia Commons</a>.</small>
</p>

<div align="center">
  <img src="https://raw.githubusercontent.com/mediafranca/mediafranca.github.io/refs/heads/main/assets/logo/mf.svg" width="72" alt="MediaFranca">
  <p>
    <a href="https://github.com/mediafranca/vera">VERA</a> ·
    <a href="https://github.com/mediafranca/vera-conecta">VERA Conecta</a> ·
    <a href="https://github.com/mediafranca/vera-clip">VERA Clip</a>
  </p>
  <p>Tres repositorios, una iniciativa de <a href="https://mediafranca.net/">MediaFranca</a>.</p>
  <p>
    <a href="https://github.com/mediafranca/vera-clip/actions/workflows/ci.yml"><img src="https://github.com/mediafranca/vera-clip/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
    <a href="https://github.com/mediafranca/vera-clip/releases"><img src="https://img.shields.io/github/v/release/mediafranca/vera-clip?include_prereleases" alt="GitHub release"></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/mediafranca/vera-clip" alt="Licencia"></a>
    <a href="https://github.com/mediafranca/vera-clip/discussions"><img src="https://img.shields.io/github/discussions/mediafranca/vera-clip" alt="Discusiones"></a>
    <a href="https://github.com/mediafranca/vera-clip/issues"><img src="https://img.shields.io/github/issues/mediafranca/vera-clip" alt="Issues abiertos"></a>
    <a href="https://github.com/mediafranca/vera-clip/commits/main"><img src="https://img.shields.io/github/last-commit/mediafranca/vera-clip" alt="Último commit"></a>
  </p>
</div>
