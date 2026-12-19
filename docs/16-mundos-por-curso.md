# Mundos por curso 🌲🌵🛹

> Idea del diseño original (docs/01, "mundos temáticos") y de docs/04 ("Escenarios por curso"). Gonzalo pidió seguir
> avanzando (19 dic 2026). **Solo cambia lo visual**: nunca la dificultad ni las palabras.

---

## Qué cambió

Cada tramo de cursos tiene **2 mundos**, como recomendaba docs/01 para empezar:

| Cursos | Mundo 1 | Mundo 2 |
|---|---|---|
| 1° y 2° | 🌲 Bosque Valdiviano (árboles, hongos, pudú, chucao) | 🌊 Mar de Chiloé (botes, peces, lobo marino, palafito) |
| 3° y 4° | 🌵 Desierto de Atacama (cactus, flamenco, telescopio, cerros) | 🐧 Hielos Patagónicos (pingüino, montañas, hielo, ballena) |
| 5° y 6° | 🛹 Skate Urbano (skate, audífonos, ciudad, grafiti) | 🛰️ Estación Orbital (satélite, planeta, cohete, cometa) |

- En **"¿A qué jugamos?"** arriba aparece un botón con el mundo, por ejemplo **"🌲 Bosque Valdiviano · cambiar"**.
  Cada toque pasa al otro mundo del curso. Detrás de las tarjetas se ven los dibujos del mundo, suaves.
- **Basket y Crash:** el fondo toma los colores del mundo (verde bosque, arena del desierto, hielo…) y aparecen
  6 dibujos grandes y transparentes en el fondo, siempre en el mismo lugar.
- **Memoria y Detective:** fondo con los colores del mundo y los mismos dibujos suaves.
- **Turbo** no cambia: su paisaje ya depende del personaje (carretera, mar o espacio).
- **Con perfil**, el mundo elegido queda guardado para ese niño. Sin perfil, vuelve al primero al salir al inicio.
- Si un niño cambia de curso, su mundo pasa al primero de su nuevo tramo.

Los dibujos son emojis del aparato (sin archivos ni derechos de autor). Si más adelante hay ilustraciones propias,
se cambian en `src/ui/mundos.ts` sin tocar los juegos.

## Para confirmar con Fran [CONFIRMAR]

1. ¿Le gustan estos 6 mundos? docs/01 tenía más ideas por tramo (Huerta, Dinos, Piratas, Ciudad Robot, Arcade…).
2. ¿Los dibujos del fondo distraen a algún niño? Se pueden dejar solo los colores.
3. ¿El niño debe poder **elegir** el mundo (como ahora, con el botón), o prefiere que cambie solo, por ejemplo con
   cada nivel o cada día?
4. ¿Quiere que Turbo también cambie de paisaje según el mundo?

## Para Gonza (técnico)

- Mundos en `src/ui/mundos.ts` (+ `mundos.test.ts`: cada mundo con 6 adornos y colores claros, nunca oscuros).
- `temaConMundo` reemplaza solo `cancha.pared`, `paredDetalle`, `piso` y `pisoLinea`, que es lo que pintan Basket y Crash.
- Adornos: `src/games/comun/adornos.ts` (Phaser) y `src/ui/AdornosMundo.tsx` (React).
- El mundo elegido va en `progreso.mundo` (con perfil se guarda solo).
