[Español](VERSIONING.es.md)

# Versioning

Vera Clip follows [Semantic Versioning](https://semver.org/). Every integrated
advancement increments its own version and updates `package.json`,
`package-lock.json`, and `CHANGELOG.md`.

- PATCH: documentation, translation, operations, or compatible correction.
- MINOR: new compatible capability, browser, or observable contract expansion.
- MAJOR: deliberate public contract break; before 1.0, use at least MINOR plus
  a migration note and compatibility window.

Vera, Vera Conecta, and Vera Clip evolve independently. Matching numbers do not
assert compatibility; end-to-end tests do.
