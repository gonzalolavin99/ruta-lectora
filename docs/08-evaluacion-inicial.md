# Evaluación inicial de ubicación (Fase 5)

> Hecha en dic 2026. Sirve para saber **con qué contenido partir** con un niño nuevo, sin adivinar.
> Fran revisó las dudas (respuestas vía Gonzalo, 13 dic 2026): ver "Respuestas de Fran" al final.

---

## Cómo se usa

1. Elegir el curso y, en **"¿Qué vamos a leer?"**, tocar **🧭 Ubicar nivel** (arriba a la derecha).
2. Aparece una palabra grande. El niño la **lee en voz alta**.
3. Fran marca abajo **✓** (leyó bien) o **✗** (con error o no sabe). En el Mac: flecha **→** = bien, flecha **←** = error.
4. La app sigue sola, sin pantallas intermedias. Arriba se ve qué nivel se está probando y cuántas palabras van.
5. Al terminar aparece el **nivel sugerido** y el botón **"Jugar con este nivel"**, que lleva directo a la sesión de siempre
   ("Lee la palabra" → juegos). También se puede **"Elegir otro"**.
6. Con **Terminar** se puede cortar antes: la app sugiere un nivel con lo que alcanzó a ver.

El niño **no ve si acertó o no** (no hay colores de correcto/incorrecto), para que no se desanime. ✅ Fran

## Cómo decide el nivel (la "escalera")

Usa los mismos 11 bancos de la app, de fácil a difícil:

| Nivel | Banco |
|---|---|
| 1 | Sílabas con m, p, l, s, t, n |
| 2 | Todas las sílabas |
| 3 · 4 | CV-CV: palabras · pseudopalabras |
| 5 · 6 | Con CVC: palabras · pseudopalabras |
| 7 · 8 | Trabadas: palabras · pseudopalabras |
| 9 · 10 | Diptongos: palabras · pseudopalabras |
| 11 | Largas (palabras infrecuentes) |

- **Punto de partida según el curso:** 1° → nivel 1 · 2° → nivel 3 · 3° → nivel 5 · 4° a 6° → nivel 7. ✅ Fran
- Cada nivel se prueba con **hasta 10 palabras al azar** de su banco (nunca se repite una palabra). ✅ Fran
- **8 bien → nivel logrado** y se sube al siguiente (es el mismo 80 % de la regla adaptativa). ✅ Fran
- **3 errores → nivel por trabajar** (ya no puede llegar a 8 de 10), y si no se sabe nada del nivel de abajo, se baja uno.
  Por eso cada nivel toma entre 3 y 10 palabras. Si un banco tiene menos de 10 palabras para ese curso, se usa el mismo 80 %.
- Termina en el **primer nivel por trabajar cuyo nivel anterior está logrado** (o en el nivel 1). Ese es el sugerido.
- Si logra hasta el nivel 11, sugiere el 11 y avisa "Leyó bien hasta el último nivel".
- Las **pseudopalabras** están dentro de la escalera, intercaladas: así se ve si decodifica de verdad o reconoce palabras conocidas. ✅ Fran

- Durante la evaluación **los colores de p, b y d van apagados**, aunque estén prendidos en Ajustes, para que la lectura
  sea "neutra". Al volver a los juegos siguen como diga Ajustes. ✅ Fran

Ejemplo (4° básico): parte en *Trabadas · palabras* (nivel 7). Lee 8 bien → prueba *Trabadas · pseudopalabras* (8).
Se equivoca en 3 → **sugerido: Trabadas · pseudopalabras**. En total, entre 11 y 20 palabras.

Lo normal son 15 a 25 palabras, unos 3 a 6 minutos (más si tiene que bajar varios niveles).

## Qué muestra al final

- El nivel sugerido, con su nombre.
- Una fila por nivel probado: **logrado / por trabajar**, cuántas leyó bien, **qué palabras leyó con error**
  (sirve para ver patrones, por ejemplo b/d) y el **tiempo promedio por palabra** (desde que aparece hasta que Fran marca;
  es solo una referencia, no decide nada).

## Lo que no hace

- No hay audio ni grabación.

## Dónde queda el resultado

- **Con perfil** ("¿Quién juega?"): se guarda en el perfil del niño el nivel sugerido, la fecha y el detalle de cada nivel
  (bien / total, tiempo promedio y palabras con error). La pantalla final dice "Guardado en el perfil de …".
  Se ve en **⚙️ Ajustes → Niños en este aparato**: tocar la línea 🧭 para abrir el detalle. Se guarda solo la última
  evaluación (la nueva reemplaza a la anterior). ✅ Fran
- **Sin perfil**: no se guarda; la pantalla final lo dice.

## Respuestas de Fran (vía Gonzalo, 13 dic 2026)

1. ✅ Punto de partida por curso (1°→1, 2°→3, 3°→5, 4° a 6°→7): queda así.
2. ✅ **10 palabras por nivel** (antes 5). Se mantiene el 80 %: 8 bien para pasar, 3 errores lo dejan "por trabajar".
3. ✅ Las pseudopalabras siguen dentro de la escalera.
4. ✅ **Colores de p/b/d apagados solo en la evaluación.**
5. ✅ El niño no ve si acertó.
6. ✅ **Sí guardar el resultado** en el perfil del niño.
7. ✅ La autocorrección la sigue decidiendo Fran al marcar ✓ o ✗ (la app no cambia nada).

Fran dijo que esto es "por mientras": si al usarla quiere otra cosa, se ajusta.

## Código

- `src/engine/ubicacion.ts` — la escalera (sin pantallas), con pruebas en `ubicacion.test.ts`.
- `src/sesion/EvaluacionUbicacion.tsx` — la pantalla. En desarrollo se puede marcar con `window.__ubicacion.marcar(true)`.
- Botón en `src/sesion/SelectorContenido.tsx`; pantalla `ubicacion` en `src/App.tsx`.
- Resultado guardado: `guardarUbicacionNino` en `src/data/ninos.ts` (tipo `ResultadoUbicacion` en `src/data/db.ts`);
  se muestra en `src/panel/Ajustes.tsx`.
