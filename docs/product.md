[Español](producto.md)

# Initial product cut

Vera Clip reduces the distance between finding something and making it part of
memory. It does not automatically organize the graph or decide a final
destination: it creates one traceable, citable reference and leaves ordination
for later. Scholarly metadata produces a bibliographic record; a selection is
a citable fragment of its source.

The first cut supports Chromium browsers and Firefox. The person previews and
confirms every selection or readable article. The extension tries an
authenticated local Vera first and may use Vera Conecta as an explicitly
configured fallback. Both grants are narrow, revocable, and stored privately
by the browser.

The same capture identifier is reused on retry so delivery is idempotent. Vera
remains the authority and records source URL and capture time without treating
external text as the owner's voice.

## Reviewing and appending captures

The confirmation dialog lets the person edit the title of a new page, choose a
supported type (Referencia by default, with Web, Libro and Repositorio available),
and enter concepts separated by commas. VERA's declared types extend that list.
The original source title, URL, DOI and literal selection retain their provenance.

DOI or canonical URL identifies the source page; the capture ID identifies one
gesture. Each full article or selection appends a dated subtree to that page.
A repeated delivery of the same gesture adds nothing. Later captures do not
rename the page or replace earlier captures or subsequent edits. New concepts
are combined with the page's existing concepts.

VERA reads captured Markdown as a document: paragraphs and list items become
separate blocks, with real parents for headings and nested lists. Tables and
code stay whole. A full article preserves readable content as consulted,
not just a URL or a forensic archive of the website.

Out of scope: AI classification, unattended monitoring, general graph sync,
corpus search, faithful web archiving, and capture of inaccessible content.
