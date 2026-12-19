# Historial de aciertos por niño

> Pedido de Gonzalo (19 dic 2026), a partir de la duda abierta en docs/11: "Métricas e informes PDF: ahora hay
> perfiles pero no historial de aciertos". Fran había dicho que "por mientras" no hacía falta; esta entrega lo deja
> listo para que ella vea si le sirve.

---

## Qué cambió

Cuando un niño juega **con su perfil**, cada ronda terminada queda guardada. Sin perfil no se guarda nada (igual que
antes).

En **⚙️ Ajustes → "Niños en este aparato"**, bajo cada niño aparece **📈 Historial · N rondas en N días ▼**. Al
tocarlo se abre:

1. **Avance**: el % de aciertos por día en cada juego, de los últimos 5 días que jugó ese juego, el último a la
   derecha. Ej.: `🏎️ Turbo voz alta: 60 % → 75 % → 90 %`. Turbo "voz alta" y "elige la palabra" van separados.
2. **Le cuestan**: las palabras en que más se equivocó en los últimos 30 días, con cuántas rondas (`pato ×3 · bota`).
3. **Por día**: cada día con cuántas rondas jugó y su % total. Al tocar un día se ve cada ronda:
   hora, juego, lista, aciertos/total, velocidad (en Memoria, cuántas palabras), segundos (Turbo), la consigna
   (Basket y Crash) y las palabras con error. Se ven los últimos 7 días; el resto con "Ver días anteriores".

## Qué se guarda por ronda

| Dato | Ejemplo |
|---|---|
| Fecha y hora | 18 dic, 10:32 |
| Juego (y modo de Turbo) | Turbo voz alta |
| Lista y curso | Bisílabas · palabras, 2° |
| Aciertos / total | 9/12 |
| Palabras con error (sin repetir) | pato, bota |
| Velocidad al terminar (Memoria: cantidad de palabras) | 3 |
| Estrellas de la ronda | 2 |
| Consigna (Basket y Crash) | Encesta las que tienen la letra o |
| Segundos (Turbo) | 48 s |

**Qué cuenta como error en cada juego:**

- **Basket y Crash**: atrapar o reventar una palabra que no cumple la consigna, o dejar pasar una que sí. Miden
  atención a la letra o sílaba, no la lectura en voz alta.
- **Turbo voz alta**: la palabra que la fono marcó con ✗. Es lo más parecido a "leyó bien o mal".
- **Turbo elige la palabra**: la palabra que se mostró cuando el niño eligió otra.
- **Memoria**: la palabra que tocaba cuando se equivocó de orden (un intento = un acierto o un error).

El resultado de 🧭 Ubicar nivel sigue aparte, en su propia línea (docs/08).

## Privacidad

Igual que los perfiles (docs/11): todo queda **solo en el aparato** (IndexedDB), no se manda a ningún servidor y no
se comparte entre el iPad y el Mac. **Al borrar un niño se borra su historial.**

## [CONFIRMAR] con Fran

- **[CONFIRMAR]** ¿Le sirve este resumen? ¿Qué mira primero: el % por juego, las palabras que le cuestan o el detalle
  por día?
- **[CONFIRMAR]** Basket, Crash y Memoria miden otra cosa que la lectura. ¿Los quiere en el avance, o solo Turbo voz
  alta (y quizás Ubicar nivel)?
- **[CONFIRMAR]** "Le cuestan" mira los últimos 30 días y cuenta en cuántas rondas se equivocó. ¿Otro plazo? ¿Le
  sirve separar por tipo de error (p/b/d, sílabas trabadas)?
- **[CONFIRMAR]** ¿Quiere comparar por **lista** (ej. Bisílabas) además de por juego?
- **[CONFIRMAR]** ¿Le sirve un **informe PDF** por niño (para apoderados o colegio)? Siguiente paso posible: un botón
  "Imprimir / PDF" en el historial que use el imprimir de Safari (iPad: Compartir → Imprimir → guardar como PDF).
  No se hizo todavía.
- **[CONFIRMAR]** ¿Un botón para borrar solo el historial (sin borrar al niño)? Hoy se borra junto con el niño.

## Código

- `src/data/db.ts`: tabla `historial` (versión 4 de la base) y tipo `RondaHistorial`.
- `src/data/historial.ts`: guardar y leer rondas, agrupar por día, avance por juego y palabras difíciles. Pruebas en
  `src/data/historial.test.ts`.
- Cada juego avisa al terminar la ronda con `alTerminarRonda` (`JuegoArcade.tsx`, `Turbo.tsx`, `Memoria.tsx`);
  `Sesion.tsx` la guarda solo si hay perfil.
- `src/panel/Ajustes.tsx`: `HistorialNino` y `DiaHistorial`. Estilos al final de `src/ui/estilos.css`.
- `src/data/ninos.ts`: `borrarNino` borra también el historial.
