# Aullido

Libros en PDF leídos en voz alta como radionovela: una voz para cada personaje, efectos de sonido, ambiente y música.

**Abrir la app:** https://nanoeskala-luti.github.io/ingles-a1/aullido/

- Ábrela en **Chrome** (Android o computadora) y elige **Instalar**.
- Se entra con un **código de acceso** personal, que da un mes desde el día en que se escribe.
- «Oír una muestra» funciona sin código.
- Los libros y el avance se quedan en el dispositivo de cada persona: no se suben a ningún lado.

## Cómo está armada

- `index.html`: toda la app. Sale de un proceso de armado, así que no conviene editarla a mano.
- `sw.js`: la deja lista para abrir sin conexión. Su versión (`V`) cambia con cada actualización.
- `manifest.webmanifest` e `icons/`: instalación en la pantalla de inicio.

En este repositorio no hay ningún código de acceso ni datos de personas: la app solo lleva huellas que permiten comprobar los códigos.

---
Para actualizar: igual que el resto del repositorio, sube cada cambio a `main` y a `gh-pages`.
