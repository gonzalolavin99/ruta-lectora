# Más medallas

> Pedido de Fran (nota del 13 dic 2026): "más medallas". Se suman 6 a las 3 que ya había (`05-memoria-y-medallas.md`).

---

## Cómo funcionan (igual que antes)

- Se ven en **"¿A qué jugamos?"**. Las que faltan aparecen en gris, con lo que hay que hacer para ganarlas.
- Al ganar una, aparece el aviso grande **"¡Medalla nueva!"**.
- Son **solo motivación**: no cambian la dificultad.
- **Se reinician al volver a la lista de cursos**, cuando entra otro niño. Con perfil por niño (docs/11) se guardan entre sesiones.

## Las 9 medallas

| Medalla | Cómo se gana | |
|---|---|---|
| 🏅 Todo terreno | Jugar los 4 juegos | antes |
| 🔥 En racha | 3 rondas seguidas con ⭐⭐⭐ | antes |
| 📚 Gran lector | Leer 3 listas de palabras | antes |
| ⭐ Perfecto | Una ronda con ⭐⭐⭐ | **nueva** |
| 🚀 Subiendo | Llegar al nivel 3 de la sesión (6 estrellas) | **nueva** |
| 🌟 Superestrella | Llegar al nivel 5 de la sesión (12 estrellas) | **nueva** |
| ❤️ Fanático | 3 rondas del mismo juego | **nueva** |
| 💪 Incansable | 8 rondas en total | **nueva** |
| 🎭 Con estilo | Ponerse un disfraz distinto del que viene puesto | **nueva** |

Se eligieron medallas que **cualquier niño puede ganar en una sesión de 45 minutos**, jugando como siempre, sin pantallas nuevas.
Las ideas de docs/05 "Velocista" (subir de velocidad 3 veces) y "Sin fallar" (ronda sin perder vidas) quedaron fuera por ahora:
la primera premia la velocidad, que no depende solo del niño (la fono puede fijarla con 🔒), y la segunda castiga a
los que más fallan. Se pueden agregar si Fran las quiere.

## Para confirmar con Fran [CONFIRMAR]

- ¿Le gustan los nombres y los dibujos? ¿Cambiaría alguna?
- ¿Las cantidades están bien? (nivel 3 y 5, 3 rondas del mismo juego, 8 rondas en total).
- ¿Quiere sumar "Velocista" o "Sin fallar"?
- Cuando existan los **perfiles por niño** (siguiente pedido de la lista), ¿las medallas se guardan para siempre
  (colección del niño) o siguen siendo solo de la sesión?

## Código

- `src/sesion/progreso.ts`: lista `MEDALLAS` y condiciones en `conMedallas`. El progreso de la sesión ahora cuenta
  rondas por juego (`rondasPorJuego`) y si se cambió el disfraz (`cambioDisfraz`, función `elegirDisfraz`).
- `src/sesion/progreso.test.ts`: una prueba por medalla.
- `src/ui/estilos.css`: las medallas quedaron un poco más chicas para que las 9 quepan en el iPad.
