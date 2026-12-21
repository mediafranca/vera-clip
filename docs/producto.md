[English](product.md)

# Corte inicial de producto

Vera Clip reduce la distancia entre encontrar algo y hacerlo parte de la
memoria. No organiza automáticamente el grafo: crea una referencia trazable y
citable y deja la ordinatio para después. Si la fuente declara metadatos
académicos, los conserva como ficha bibliográfica; una selección queda como
fragmento de su referencia.

## Navegadores del primer corte

Vera Clip se distribuye como extensión WebExtensions para Chrome, Edge y Brave
sobre Chromium, y para Firefox. Los cuatro navegadores ofrecen el mismo
recorrido esencial: capturar selección o artículo, previsualizar, confirmar,
entregar y administrar pendientes. Las diferencias de manifiesto y APIs se
resuelven en adaptadores de plataforma y no reducen esa paridad funcional.

Safari y otros navegadores WebKit quedan fuera del MVP.

## Distribución

Vera Clip mantiene dos canales verificables. Chrome se distribuye mediante
Chrome Web Store y cada versión conserva además su paquete Chromium MV3 en
GitHub Releases para Edge, Brave e inspección independiente. Firefox estable
exige firma de Mozilla incluso para extensiones autodistribuidas; esa firma se
obtiene en el canal unlisted de AMO y el XPI firmado se publica en GitHub
Releases, sin ficha pública en el catálogo de Mozilla.

La página pública de Vera enlaza una página breve de Vera Clip que explica esta
decisión, ofrece instrucciones separadas para Chromium y Firefox y descarga los
artefactos de la publicación más reciente desde GitHub Releases. Los nombres de
archivo permanecen estables para que el enlace `releases/latest/download`
siempre resuelva a la versión vigente.

## Recorrido principal

1. La persona selecciona texto o pide capturar el artículo legible.
2. La extensión muestra exactamente qué contenido y procedencia enviará.
3. La persona confirma.
4. La extensión intenta primero la Vera local autorizada; cuando el navegador
   está en otro equipo o la ruta local no responde, puede usar VERA Conecta como
   respaldo configurado.
5. Vera encuentra o crea la referencia por DOI o URL canónica y añade el cuerpo
   de la página o el fragmento seleccionado sin duplicarlo.
6. La extensión confirma el destino; un reintento nunca duplica la captura.

El gesto puede comenzar desde el botón permanente de Vera Clip en la barra del
navegador o desde el menú contextual. Ambos caminos desembocan en la misma
previsualización, que usa la gramática visual de Vera y nunca deposita sin una
confirmación explícita.

La autorización local nace en Vera y se copia una sola vez a la extensión. Está
ligada a la persona propietaria y tiene alcance exclusivo `capture`: identifica
la herramienta técnica sin convertirla en otro autor. El material se registra
por el canal `import`. La instalación remota se configura por separado con la
dirección del relay, el identificador público de Vera y otra credencial de
captura. Ambos secretos permanecen en el almacén privado del navegador y pueden
olvidarse desde la misma superficie.

La Vera local es la autoridad en ambos recorridos. VERA Conecta transporta el
sobre cuando hace falta, pero no constituye una copia central del grafo.

## Forma inicial en Vera

El bloque raíz nombra la página fuente y enlaza su URL. Sus hijos distinguen el
contenido capturado de la procedencia verificable. La captura no pretende que el
texto externo sea voz de Herbert ni que la fecha de captura sea la fecha de
autoría de la fuente.

## Revisar y anexar capturas

El diálogo permite editar el título de una página nueva, elegir un tipo admitido
(Referencia por defecto, con Web, Libro y Repositorio) y escribir conceptos
separados por comas. Los tipos declarados por VERA amplían la lista. El título
original, URL, DOI y selección literal conservan su procedencia.

DOI o URL canónica identifican la página fuente; el identificador de captura
identifica un gesto. Cada artículo o selección añade un subárbol fechado a esa
página. Repetir la entrega del mismo gesto no añade nada. Las capturas posteriores
no renombran la página ni reemplazan capturas anteriores o ediciones posteriores.
Los conceptos nuevos se suman a los que ya tiene la página.

VERA lee el Markdown como documento: párrafos y elementos de lista se vuelven
bloques separados, con padres reales para encabezados y listas anidadas. Tablas
y código permanecen enteros. Capturar un artículo conserva el contenido legible
de ese momento, no sólo una URL ni un archivo forense del sitio.

## Fuera del primer corte

- clasificación, resumen o enlazado mediante IA;
- vigilancia automática de páginas y capturas sin gesto humano;
- sincronización general del grafo;
- lectura o búsqueda del corpus desde la extensión;
- archivo fiel de páginas completas;
- captura de contenido inaccesible para la persona o prohibido por el navegador.
