# Aullido

Dos cosas en una app que se instala en el teléfono o la computadora:

- **Libros:** tus PDF leídos en voz alta como radionovela, con un tono para cada personaje, efectos, ambiente y música.
- **Repaso para exámenes:** preguntas con su respuesta en vuelta continua. Tú eliges la materia, cuántas y cuáles. Trae 280 de ejemplo en siete materias, que se pueden borrar, y se agregan las materias y preguntas que hagan falta.

**Abrir la app:** https://nanoeskala-luti.github.io/ingles-a1/aullido/

- Ábrela en **Chrome** (Android o computadora) y elige **Instalar**.
- Se entra con un **código de acceso** personal, que da un mes desde el día en que se escribe.
- Descarga dentro de la app la **voz de Aullido** (32 MB, una sola vez): con ella sigue sonando con la pantalla apagada o en otra app, y funciona sin internet.
- Los libros, las guías y el avance se quedan en el dispositivo de cada persona: no se suben a ningún lado.

## Cómo está armada

- `index.html`: toda la app. Sale de un proceso de armado, así que no conviene editarla a mano.
- `sw.js`: la deja lista para abrir sin conexión. Su versión (`V`) cambia con cada actualización.
- `voz/`: el motor y las dos voces, partidos en piezas para que la descarga se pueda reanudar. Licencias en `voz/LICENCIAS.txt`.
- `lib/`: lector de PDF (pdf.js 3.11.174, de Mozilla, licencia Apache 2.0).
- `manifest.webmanifest` e `icons/`: instalación en la pantalla de inicio.

En este repositorio no hay ningún código de acceso ni datos de personas: la app solo lleva huellas que permiten comprobar los códigos.

---
Para actualizar: igual que el resto del repositorio, sube cada cambio a `main` y a `gh-pages`.
