# Lutimoca ECOEMS

Práctica para el examen de ingreso a bachillerato (ECOEMS): trabajo por materia, diagnóstico, simulacro y avance hacia el corte de la prepa o CECyT elegido.

**Abrir la app:** https://nanoeskala-luti.github.io/ingles-a1/ecoems/

- Ábrela en **Chrome** (Android) o **Safari** (iPhone), instálala y regístrate desde su ícono.
- Cada alumno se registra con su **CURP** y su **folio** de 3 números, manda su solicitud a su maestro(a) y recibe un **código de acceso** que vence a fin de mes.
- El código solo sirve en el teléfono, con la CURP y con el folio para los que se generó.
- El propietario entra sin CURP ni código, con un pase que su panel firma para su teléfono y que no vence.

## Cómo está armada

- `index.html`: toda la app, sin minificar (estilos, lógica y pantallas).
- `data/banco3.json`: los textos de las preguntas, comprimidos y cifrados. Se abren con la llave que trae el código de cada alumno (o el pase del propietario).
- `data/fig-<materia>-<huella>.json`: las figuras de cada materia, cifradas igual. La app las pide cuando hacen falta. Si cambian las figuras de una materia, cambia el nombre de su archivo, y solo ese se vuelve a descargar.
- `sw.js`: deja la app lista para abrir sin conexión. Su versión (`CACHE`) debe cambiar cuando cambie cualquier otro archivo.
- `manifest.json` e `icons/`: instalación en la pantalla de inicio.
- `reloj.txt`: la app lo pide para conocer la fecha del servidor.

Los códigos se generan en el panel del propietario, que está en `../ecoems-panel/`. Esa página llega vacía: las llaves y la lista de alumnos solo existen en el teléfono del propietario (y en su panel de Claude), cifradas con su contraseña. En este repositorio no hay ninguna llave privada ni datos de alumnos.

## Para cambiar las preguntas

El banco se cifra con la llave **pública** `LUTI_LLAVES.banco` (está en `index.html`) usando `LutiAcceso.cerrarSobre`; no hace falta ningún secreto. No cambies las llaves públicas: los códigos ya entregados dejarían de abrir.

---
Para actualizar: igual que el resto del repositorio, sube cada cambio a `main` y a `gh-pages`.
