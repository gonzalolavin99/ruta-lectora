# Perfil por niño (opcional)

> Pedido de Fran (nota del 13 dic 2026): "perfiles por niño".

---

## Qué cambió

En la pantalla de inicio apareció **"¿Quién juega?"**, arriba de los cursos:

- **＋ Agregar niño**: pide un **apodo o iniciales** (máx. 14 letras, ej.: "Mati L."), un **animalito** (12 a elegir)
  y el **curso**. Con "Empezar ▶" entra directo a "¿Qué vamos a leer?" de ese curso.
- Cada niño guardado aparece como una ficha (🐼 Mati L. 3°). Tocarla entra directo a su curso.
- **Los perfiles son opcionales.** Se puede seguir eligiendo un curso, como antes, sin perfil.

## Qué se guarda por niño

Solo mientras el niño juega con su perfil:

| Dato | Para qué |
|---|---|
| Nivel, estrellas y disfraces | Siguen la próxima vez (antes se reiniciaban al volver a cursos) |
| Medallas | Se acumulan entre sesiones |
| Personaje de Turbo | Vuelve con el que eligió (auto, delfín o cohete) |
| Velocidad de cada juego (y si estaba fija 🔒) | Parte donde quedó |
| Última lista que leyó | Se marca **"La última"** en "¿Qué vamos a leer?" |
| Resultado de 🧭 Ubicar nivel | Se marca **"🧭 Sugerido"** en la lista que salió |

Sin perfil, todo funciona como antes: el progreso de la sesión se reinicia al volver al inicio y la velocidad se
guarda por curso.

## Dónde se administran

**⚙️ Ajustes → "Niños en este aparato"**: cada niño con su nivel y medallas, un selector para **cambiar el curso**
(ej. al pasar de año) y 🗑️ para **borrarlo** (pide confirmar: "¿Borrar? Sí").

## Privacidad

- Todo queda **solo en el aparato** (IndexedDB del iPad o Mac). No se manda a ningún servidor.
- Se pide apodo o iniciales, no el nombre completo. No se guarda RUT, fecha de nacimiento ni diagnóstico.
- Si se borra la app o los datos de Safari, se pierden los perfiles. No hay respaldo.
- Cada aparato tiene sus propios perfiles (el iPad y el Mac no se comparten).

## Respuestas de Fran (vía Gonzalo, 13 dic 2026)

- ✅ El progreso (nivel, estrellas, disfraces, medallas) sigue entre sesiones.
- ✅ Por ahora no se guarda historial de aciertos por fecha; le parece bien así "por mientras".
- ✅ 12 animalitos y apodo de máx. 14 letras: quedan así.
- ✅ Se guarda el resultado completo de 🧭 Ubicar nivel (docs/08) y se ve en Ajustes.

## Lo que se le preguntó

- **¿El progreso debe seguir entre sesiones?** Hoy nivel, estrellas, disfraces y medallas continúan. Otra opción:
  que se reinicie cada día y solo se guarden las medallas.
- **¿Qué datos le sirven para el seguimiento?** Por ahora no se guarda un historial de aciertos por sesión. Si le
  sirve (ej. % de aciertos por lista y fecha), se puede agregar después; sería la base de los informes que
  quedaron pendientes.
- **¿12 animalitos alcanzan** para distinguir a sus pacientes, o prefiere poder poner una foto o un color?
- **¿Le acomoda el apodo de máx. 14 letras?**

## Código

- `src/data/db.ts`: tabla `ninos` (versión 3 de la base).
- `src/data/ninos.ts`: crear, cambiar, borrar y guardar progreso, velocidades, ubicación y última lista.
  Pruebas en `src/data/ninos.test.ts`.
- `src/sesion/SelectorCurso.tsx` ("¿Quién juega?") y `src/sesion/NuevoNino.tsx` (formulario).
- `src/App.tsx` conecta todo; `Sesion.tsx`, `SelectorContenido.tsx` y `EvaluacionUbicacion.tsx` reciben el niño.
- `src/panel/Ajustes.tsx`: sección "Niños en este aparato".
