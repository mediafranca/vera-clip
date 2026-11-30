[English](VERSIONING.md)

# Versionado

Vera Clip usa [SemVer](https://semver.org/lang/es/). Cada avance integrado
incrementa su versión y actualiza `package.json`, `package-lock.json` y
`CHANGELOG.md`.

- PATCH: documentación, traducción, operación o corrección compatible.
- MINOR: nueva capacidad compatible, navegador o ampliación observable.
- MAJOR: ruptura deliberada del contrato; antes de 1.0 exige al menos MINOR,
  nota de migración y ventana de compatibilidad.

Vera, Vera Conecta y Vera Clip evolucionan por separado. La compatibilidad se
prueba extremo a extremo; no se deduce de números iguales.
