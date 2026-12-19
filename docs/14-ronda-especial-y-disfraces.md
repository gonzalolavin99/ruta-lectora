# Ronda especial y más disfraces

> Idea anotada en docs/04 ("Jefe de nivel" y "Más disfraces por nivel"). Gonzalo pidió seguir avanzando
> (19 dic 2026). Es solo motivación: **no cambia la dificultad** ni las palabras.

---

## Qué cambió

### Ronda especial ✨

- Al llegar al **nivel 3, 6 y 9** (cada 3 niveles), la **ronda siguiente es especial**.
- En "¿A qué jugamos?" aparece el aviso **"✨ ¡Toca una ronda especial! Elige un juego y gana un premio 🎁"**.
  Sirve cualquier juego.
- Antes de empezar, la tarjeta dice **"✨ ¡Ronda especial! Termínala y ganas un premio sorpresa 🎁"**.
- Durante la ronda: **marco dorado y destellos de colores** sobre el juego. Las palabras, la consigna, las vidas y la
  velocidad son las mismas de siempre.
- Al terminar, **siempre se supera** (aunque saque 1 estrella): sale **"🎁 ¡Ronda especial superada!"** con el
  premio, que es **un disfraz nuevo en cada juego**.
- Medalla nueva: **🎁 Desafío** (superó una ronda especial). Ahora son 10 medallas.
- Cuando una ronda hace subir al nivel 3, 6 o 9, la tarjeta de fin ya avisa **"✨ La próxima ronda es especial"**.
- Con perfil, las rondas especiales superadas se guardan; sin perfil, se reinician como el resto del progreso.

| Ronda especial | Basket | Crash | Turbo | Memoria |
|---|---|---|---|---|
| 1ª (nivel 3) | 🏆 Trofeo | 🍬 Dulces | 🏆 Auto de oro | 🦄 Unicornios |
| 2ª (nivel 6) | 🌟 Estrella | 🦄 Unicornios | 🥇 Delfín de oro | 🏆 Trofeos |
| 3ª (nivel 9) | 💎 Diamante | 💎 Diamantes | 🌟 Cohete de oro | 💎 Diamantes |

Los premios que faltan se ven en la fila de disfraces como **🎁 Especial**.

### Más disfraces por nivel

| Nivel | Basket | Crash | Memoria |
|---|---|---|---|
| 3 | | 🐟 Peces | |
| 4 | 🏐 Vóleibol | | |
| 5 | | 🦋 Mariposas | 🐶 Perros |
| 6 | 🍉 Sandía | | 🚗 Autos |
| 7 | | 🌸 Flores | 🍕 Pizzas |
| 8 | 🌍 Mundo | | |

(Se suman a los de docs/04.) Turbo no suma personajes por nivel porque cada uno necesita su propio paisaje; sus
premios son los mismos personajes en dorado.

## Para confirmar con Fran [CONFIRMAR]

1. ¿Le gusta que la ronda especial sea **cada 3 niveles** (nivel 3, 6, 9)? Podría ser cada 2.
2. La idea original era una ronda especial **más corta**. Quedó del **mismo largo** para no mezclar los números del
   historial de aciertos. ¿La prefiere más corta?
3. ¿Le parece bien que la ronda especial **siempre se supere**, aunque el niño saque 1 estrella? (Se pensó así para
   que nunca se sienta como castigo.)
4. ¿Los destellos sobre el juego distraen a algún niño? Si es así, se pueden dejar solo el marco y el aviso.
5. ¿Los disfraces nuevos le parecen bien? Si los niños proponen otros, se cambian fácil.
6. Después del nivel 9 ya no hay más premios (la ronda especial sigue apareciendo cada 3 niveles, pero sin disfraz
   nuevo). ¿Vale la pena sumar más?

## Para Gonza (técnico)

- Lógica en `src/sesion/progreso.ts`: `hayRondaEspecial`, `especialesPorNivel`, `premio` en cada disfraz,
  `especiales` en el progreso (con perfil se guarda solo, va dentro de `progreso`).
- Si la ronda es especial se decide **al empezarla** (no al terminar), en cada juego.
- Estilos al final de `src/ui/estilos.css` (sección "ronda especial"). Pruebas en `src/sesion/progreso.test.ts`.
