# Evaluación inicial de ubicación (Fase 5)

> Hecha en dic 2026. Sirve para saber **con qué contenido partir** con un niño nuevo, sin adivinar.
> Los puntos marcados **[CONFIRMAR]** son decisiones clínicas que tomé yo y que Fran debe revisar.

---

## Cómo se usa

1. Elegir el curso y, en **"¿Qué vamos a leer?"**, tocar **🧭 Ubicar nivel** (arriba a la derecha).
2. Aparece una palabra grande. El niño la **lee en voz alta**.
3. Fran marca abajo **✓** (leyó bien) o **✗** (con error o no sabe). En el Mac: flecha **→** = bien, flecha **←** = error.
4. La app sigue sola, sin pantallas intermedias. Arriba se ve qué nivel se está probando y cuántas palabras van.
5. Al terminar aparece el **nivel sugerido** y el botón **"Jugar con este nivel"**, que lleva directo a la sesión de siempre
   ("Lee la palabra" → juegos). También se puede **"Elegir otro"**.
6. Con **Terminar** se puede cortar antes: la app sugiere un nivel con lo que alcanzó a ver.

El niño **no ve si acertó o no** (no hay colores de correcto/incorrecto), para que no se desanime. **[CONFIRMAR]**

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

- **Punto de partida según el curso:** 1° → nivel 1 · 2° → nivel 3 · 3° → nivel 5 · 4° a 6° → nivel 7. **[CONFIRMAR]**
- Cada nivel se prueba con **hasta 5 palabras al azar** de su banco (nunca se repite una palabra). **[CONFIRMAR]**
- **4 bien → nivel logrado** y se sube al siguiente. **[CONFIRMAR]** (es el mismo 80 % de la regla adaptativa)
- **2 errores → nivel por trabajar** (ya no puede llegar a 4 de 5), y si no se sabe nada del nivel de abajo, se baja uno.
  Por eso cada nivel toma entre 2 y 5 palabras.
- Termina en el **primer nivel por trabajar cuyo nivel anterior está logrado** (o en el nivel 1). Ese es el sugerido.
- Si logra hasta el nivel 11, sugiere el 11 y avisa "Leyó bien hasta el último nivel".
- Las **pseudopalabras** están dentro de la escalera, intercaladas: así se ve si decodifica de verdad o reconoce palabras conocidas. **[CONFIRMAR]**

Ejemplo (4° básico): parte en *Trabadas · palabras* (nivel 7). Lee 4 bien → prueba *Trabadas · pseudopalabras* (8).
Se equivoca en 2 → **sugerido: Trabadas · pseudopalabras**. En total, entre 6 y 10 palabras.

Peor caso: unas 35 palabras (si parte en el 7 y tiene que bajar hasta el 1). Lo normal son 2 a 4 minutos.

## Qué muestra al final

- El nivel sugerido, con su nombre.
- Una fila por nivel probado: **logrado / por trabajar**, cuántas leyó bien, **qué palabras leyó con error**
  (sirve para ver patrones, por ejemplo b/d) y el **tiempo promedio por palabra** (desde que aparece hasta que Fran marca;
  es solo una referencia, no decide nada).

## Lo que no hace

- **No guarda nada.** Como Fran sacó los perfiles, el resultado sirve para la sesión de ese momento. Al salir se pierde.
- No hay audio ni grabación.

## Para confirmar con Fran

1. **[CONFIRMAR]** Punto de partida por curso (1°→1, 2°→3, 3°→5, 4° a 6°→7).
2. **[CONFIRMAR]** 5 palabras por nivel y 4 bien para pasar (2 errores lo dejan "por trabajar").
3. **[CONFIRMAR]** ¿Las pseudopalabras van en la escalera, o la evaluación debe usar solo palabras reales?
4. **[CONFIRMAR]** ¿Los colores de p/b/d se muestran durante la evaluación? Hoy siguen lo que diga Ajustes;
   para una evaluación más "neutra" podrían apagarse solo aquí.
5. **[CONFIRMAR]** Que el niño no vea si acertó.
6. **[CONFIRMAR]** ¿Quiere guardar el resultado? Requiere volver a tener perfiles (Fran lo pidió en su nota del 13 dic).
7. **[CONFIRMAR]** ¿Cuenta como error una autocorrección (lee mal y se corrige solo)? Hoy lo decide Fran al marcar.

## Código

- `src/engine/ubicacion.ts` — la escalera (sin pantallas), con pruebas en `ubicacion.test.ts`.
- `src/sesion/EvaluacionUbicacion.tsx` — la pantalla. En desarrollo se puede marcar con `window.__ubicacion.marcar(true)`.
- Botón en `src/sesion/SelectorContenido.tsx`; pantalla `ubicacion` en `src/App.tsx`.
