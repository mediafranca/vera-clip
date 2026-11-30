[English](CONTRIBUTING.md)

# Contribuir a Vera Clip

Vera Clip es una puerta estrecha hacia un corpus soberano. Una contribución
puede mejorar captura, accesibilidad, compatibilidad, privacidad o comprensión;
no puede convertir silenciosamente la extensión en acceso general al corpus.

Hay dos vías: usarla en trabajo real y discutir la experiencia, o clonar el
repositorio, trabajar en una rama breve y abrir un pull request a `main`.

```sh
npm ci
npm run check
```

Cada avance integrado incrementa SemVer y actualiza `CHANGELOG.md`. El
repositorio se documenta primero en inglés; la documentación viva del producto
en español permanece en vera.mediafranca.net. Los cambios del sobre de captura
se prueban con Vera, y los de captura remota también con Vera Conecta.

El PR declara la garantía preservada, navegadores probados, incremento SemVer y
alcance excluido. Nunca incluye credenciales, contenido capturado, URLs
personales ni perfiles de navegador.
