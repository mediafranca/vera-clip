<p align="center">
  <img src="docs/assets/vera-mark.svg" width="100" alt="VERA mark">
</p>

# VERA Clip

*English · [Español](README.es.md)*

VERA Clip is the browser companion for [VERA](https://github.com/mediafranca/vera).
It captures a selection or readable page, shows exactly what will be sent, and
creates a formal, traceable reference in the person's sovereign library after
explicit confirmation. Scholarly metadata produces a bibliographic reference;
selections become citable fragments of their source.

> The living Spanish documentation is the original and most current public
> source at [VERA Clip](https://vera.mediafranca.net/vera-clip/). This
> repository is English-first so its implementation, contracts, and
> contribution paths remain visible internationally.

VERA Clip does not classify the graph, summarize without being asked, or gain
general access to the corpus. It receives a narrow, revocable `capture`
capability. The local VERA remains the authority; the extension is a technical
tool delegated by its owner, not another author.

## How it works

1. Select text or right-click for the readable article.
2. VERA Clip auto-detects the capture kind:
   - **text-selection** when the selection is plain text;
   - **rich-selection** when it contains formatting or images (HTML→Markdown);
   - **page** for a full readable article via Readability.
3. A floating panel on the page shows what will be sent.
4. Review and confirm the capture.
5. VERA Clip tries the authenticated local VERA first.
6. If configured and the local route is unavailable, it can use
   [VERA Conecta](https://github.com/mediafranca/vera-conecta) as a fallback.
7. VERA creates or enriches one idempotent citable reference.

Captures with images use `multipart/form-data` (one JSON `capture` part plus
one binary part per image); text-only captures use `application/json`.

Credentials remain in the browser extension's private storage. Paste the
authorization VERA gives you in the extension's settings page; it detects
whether the route is local or remote. VERA Conecta carries the envelope but
never becomes a copy of the graph.

## Supported browsers

- Chromium MV3: Chrome, Edge, and Brave.
- Firefox and compatible browsers through a Firefox build.
- Safari is outside the first release.

Firefox stable requires Mozilla signing for permanent installation, including
self-distributed extensions. Development builds can be loaded temporarily;
Developer Edition, Nightly, ESR, and compatible browsers can allow unsigned
packages when explicitly configured.

## Two ways to participate

### Use and discuss the extension

Build or install a published package, connect it to a VERA you control, and use
it for real research or reading. Share questions and experience in
[Discussions](https://github.com/mediafranca/vera-clip/discussions), and report
reproducible defects in [Issues](https://github.com/mediafranca/vera-clip/issues).
Firefox is distributed as a Mozilla-signed XPI through GitHub Releases. Chrome
is available in Chrome Web Store; the same reproducible Chromium package is
also attached to each release for inspection and compatible browsers.

### Work from a live checkout

Clone the repository, run the extension locally, adapt it on a short-lived
branch, and return a pull request. This is the preferred path for code, specs,
documentation, translations, accessibility, and browser compatibility.

```sh
git clone https://github.com/mediafranca/vera-clip.git
cd vera-clip
npm ci
npm run check
npm run dev
```

Chromium output lives in `.output/chrome-mv3/`; load that directory from
`chrome://extensions` with Developer mode enabled. For Firefox development,
run `npm run dev:firefox`.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Privacy and authority

- no capture happens without a human confirmation;
- the preview shows content and source before delivery;
- local access uses a dedicated, revocable capability;
- remote access accepts only the governed VERA Conecta relay;
- a deterministic capture identifier makes retries idempotent;
- queued captures stay in private extension storage;
- selectors and readability extraction never grant corpus search or reading.

## Product documentation

- [Product cut](docs/product.md) · [Español](docs/producto.md)
- [Living Spanish page](https://vera.mediafranca.net/vera-clip/)
- [VERA capture guide](https://github.com/mediafranca/vera/blob/main/docs/vera-clip.md)
- [Versioning](VERSIONING.md)
- [Chrome Web Store release path](docs/chrome-web-store-release.md)

## Related projects

- [**VERA**](https://github.com/mediafranca/vera) governs the corpus,
  provenance, permissions, and capture endpoint.
- [**VERA Conecta**](https://github.com/mediafranca/vera-conecta) carries a
  narrowly authorized capture when local access is unavailable.
- [**VERA Clip**](https://github.com/mediafranca/vera-clip) performs the
  deliberate browser capture.

Their versions evolve independently. A matching number does not assert
compatibility; the cross-repository journey must work end to end.

## License

VERA Clip is released under [GNU AGPL-3.0-only](LICENSE), consistent with VERA
and VERA Conecta.

<p align="center">
  <img src="docs/assets/raised-fist.svg" width="104" alt="Raised fist">
</p>

<p align="center"><strong>Digital sovereignty</strong></p>

<p align="center">
  <small>Raised fist: Eugenio Hansen, OFS — own work,
  <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, via
  <a href="https://commons.wikimedia.org/w/index.php?curid=65787095">Wikimedia Commons</a>.</small>
</p>

<div align="center">
  <img src="https://raw.githubusercontent.com/mediafranca/mediafranca.github.io/refs/heads/main/assets/logo/mf.svg" width="72" alt="MediaFranca">
  <p>
    <a href="https://github.com/mediafranca/vera">VERA</a> ·
    <a href="https://github.com/mediafranca/vera-conecta">VERA Conecta</a> ·
    <a href="https://github.com/mediafranca/vera-clip">VERA Clip</a>
  </p>
  <p>Three repositories, one <a href="https://mediafranca.net/">MediaFranca</a> initiative.</p>
  <p>
    <a href="https://github.com/mediafranca/vera-clip/actions/workflows/ci.yml"><img src="https://github.com/mediafranca/vera-clip/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
    <a href="https://github.com/mediafranca/vera-clip/releases"><img src="https://img.shields.io/github/v/release/mediafranca/vera-clip?include_prereleases" alt="GitHub release"></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/mediafranca/vera-clip" alt="License"></a>
    <a href="https://github.com/mediafranca/vera-clip/discussions"><img src="https://img.shields.io/github/discussions/mediafranca/vera-clip" alt="Discussions"></a>
    <a href="https://github.com/mediafranca/vera-clip/issues"><img src="https://img.shields.io/github/issues/mediafranca/vera-clip" alt="Open issues"></a>
    <a href="https://github.com/mediafranca/vera-clip/commits/main"><img src="https://img.shields.io/github/last-commit/mediafranca/vera-clip" alt="Last commit"></a>
  </p>
</div>
