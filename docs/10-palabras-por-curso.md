# Más palabras, acordes a cada curso

> Pedido de Fran (nota del 13 dic 2026): "más palabras" y "que las palabras sean acordes al grado".

---

## Qué cambió

1. **Más palabras.** Los bancos de palabras reales pasaron de 30 a unas 60 palabras cada uno, y los de
   pseudopalabras de 20 a 35. Las sílabas (niveles 1 y 2) quedaron igual.
2. **Cada palabra real tiene un "tramo" de curso**, según su vocabulario:

   | Tramo | Cursos | Ejemplos (CV-CV) |
   |---|---|---|
   | 1 | 1° y 2° | casa, rana, queso, llave |
   | 3 | 3° y 4° | pelota, tomate, gallina, zapato |
   | 5 | 5° y 6° | pirámide, número, sílaba, molécula |

3. **La app elige solo las palabras del curso del niño.** Se usan las de su tramo y las del tramo anterior:
   - 1° y 2°: solo tramo 1.
   - 3° y 4°: tramos 1 y 3.
   - 5° y 6°: tramos 3 y 5. Así un niño de 6° que trabaja CV-CV no lee "papa" o "mapa", sino "pelota", "minuto" o "pirámide".
   - Las pseudopalabras y las sílabas no tienen tramo: se usan todas en cualquier curso.
   - Si en algún banco quedaran menos de 16 palabras para un curso, se usan todas las que no lo superan.

Esto vale para la sesión (lectura y los 4 juegos) y también para **🧭 Ubicar nivel**.

**La estructura de cada nivel no cambió**: CV-CV sigue teniendo solo sílabas abiertas (algunas palabras de tramos
3 y 5 tienen 3 o 4 sílabas), "Con CVC" tiene sílaba cerrada sin trabadas ni diptongos, "Trabadas" tiene trabada sin
diptongos, "Diptongos" no tiene trabadas y "Largas" tiene 3 sílabas o más. Hay pruebas automáticas que lo revisan.

## Cuántas hay

| Banco | Antes | Ahora | Tramo 1 / 3 / 5 |
|---|---|---|---|
| Palabras CV-CV (3) | 30 | 66 | 42 / 12 / 12 |
| Pseudopalabras CV-CV (4) | 20 | 35 | — |
| Palabras con CVC (5) | 30 | 64 | 40 / 12 / 12 |
| Pseudopalabras con CVC (6) | 20 | 35 | — |
| Palabras trabadas (7) | 30 | 64 | 40 / 12 / 12 |
| Pseudopalabras trabadas (8) | 20 | 35 | — |
| Palabras con diptongos (9) | 30 | 64 | 40 / 12 / 12 |
| Pseudopalabras con diptongos (10) | 20 | 35 | — |
| Palabras largas (11) | 30 | 59 | 18 / 29 / 12 |

Todas las palabras nuevas llevan `"revisado": false`.

## Para confirmar con Fran [CONFIRMAR]

- **Revisar las palabras nuevas** (sobre todo los tramos 3 y 5): ¿son conocidas para esos cursos? ¿Sobra o falta alguna?
- **Tramos de las palabras que ya estaban**: quedaron todas en tramo 1, salvo en "Largas", donde las menos comunes
  (brújula, murciélago, telescopio, araucaria…) quedaron en tramo 3.
- **Regla de elección**: ¿le parece bien que 5° y 6° no vean las palabras del tramo 1? ¿O prefiere mezclar todo con
  más peso en el tramo del curso?
- **CV-CV de 3 y 4 sílabas** (pelota, pirámide) para los cursos mayores: ¿sirven para trabajar ese nivel o prefiere
  solo palabras de 2 sílabas?
- Las pseudopalabras nuevas se revisaron para que no sean palabras reales, pero conviene que las mire.

## Código

- `content/decodificacion/nivel-NN.json`: campo nuevo `"curso": 1 | 3 | 5` en las palabras reales.
- `src/engine/contenido.ts`: `tramoDeCurso` y `estimulosParaCurso`.
- `src/sesion/Sesion.tsx` y `src/sesion/EvaluacionUbicacion.tsx`: usan solo las palabras del curso.
- Pruebas: `src/engine/contenido.test.ts` (tramos, estructura de cada banco, sin repetidas entre bancos, mínimo por curso)
  y `src/games/comun/reglas.test.ts` (cada curso tiene consignas y palabras suficientes en cada banco).
