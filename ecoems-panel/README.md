# Panel Lutimoca

Panel del propietario de Lutimoca ECOEMS, como app para el celular: alumnos, solicitudes, códigos del mes y avance del banco de preguntas.

**Abrir el panel:** https://nanoeskala-luti.github.io/ingles-a1/ecoems-panel/

- La página llega vacía. El propietario trae su panel desde Claude con el botón «Abrir en mi celular»: el enlace lleva todo cifrado con su contraseña, y sin ella no se abre.
- La lista de alumnos y las llaves se guardan cifradas solo en ese teléfono. **En este repositorio no hay ninguna llave privada ni datos de alumnos.**
- La lista no se sincroniza con ningún servidor: por eso el panel tiene «Guardar respaldo» y «Traer un respaldo» en la pestaña Ayuda.
- «Abrir app» deja en el teléfono el pase del propietario, y la app del examen (`../ecoems/`) se abre sin CURP ni código. Funciona porque las dos páginas están en el mismo sitio.

## Cómo está armado

- `index.html`: todo el panel, sin minificar. Las llaves que trae (`LUTI_LLAVES`) son públicas.
- `data/avance.json`: lo que se ve en la pestaña Banco, cifrado; el panel lo abre después de escribir la contraseña.
- `sw.js`: lo deja listo para abrir sin conexión. Su versión (`CACHE`) debe cambiar cuando cambie cualquier otro archivo.
- `manifest.json` e `icons/`: instalación en la pantalla de inicio.

---
Para actualizar: igual que el resto del repositorio, sube cada cambio a `main` y a `gh-pages`.
