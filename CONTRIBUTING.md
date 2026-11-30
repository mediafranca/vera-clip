[Español](CONTRIBUTING.es.md)

# Contributing to Vera Clip

Vera Clip is a narrow door into a sovereign corpus. A contribution may improve
capture, accessibility, browser support, privacy, or understanding; it must not
quietly expand the extension into general corpus access.

## Two participation paths

1. **Use it for real work.** Join Discussions with questions and experience;
   send reproducible defects to Issues.
2. **Work from source.** Clone the repository, create a short-lived branch,
   preserve the Allium contract, and open a pull request to `main`.

```sh
npm ci
npm run check
```

Every integrated advancement increments SemVer and updates `CHANGELOG.md`.
Repository documentation is English-first; the living Spanish product
documentation remains at vera.mediafranca.net. Human-facing product surfaces
maintain i18n rather than baking one language into protocol identifiers.

Changes to the capture envelope must be proven against
[`mediafranca/vera`](https://github.com/mediafranca/vera); remote-capture
changes must also be proven against
[`mediafranca/vera-conecta`](https://github.com/mediafranca/vera-conecta).

The PR explains the guarantee it preserves, browsers tested, SemVer increment,
and what remains out of scope. Do not include credentials, captured content,
personal URLs, or browser profiles in commits or reports.
