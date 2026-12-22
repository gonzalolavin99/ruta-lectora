# Juego Detective 🔍

> Idea anotada en docs/04 ("un quinto juego, Detective, de comprensión"). Gonzalo pidió seguir avanzando
> (19 dic 2026). Todo el contenido es una propuesta para que Fran la revise: **[CONFIRMAR]**.

---

## Cómo se juega

1. En "¿A qué jugamos?" aparece una quinta tarjeta: **🔍 Detective · Lee y encuentra**.
2. El niño elige su compañero (🔍 Lupa al inicio; 🐕, 🦉 y 🦊 con los niveles; 🕵️, 🔦 y 💰 como premios de la
   ronda especial, docs/14) y toca **¡Vamos!**
3. Aparece una **oración corta** ("El sapo salta en el charco.") y debajo **3 dibujos**.
4. El niño lee y **toca el dibujo que calza**.
   - Bien: el dibujo se marca en verde, suena "pop" y pasa a la siguiente.
   - Mal: el dibujo tiembla y se marca el correcto un momento.
5. **8 oraciones por ronda.** Al final, estrellas, nivel y medallas como en los otros juegos.

**La trampa del detective:** los dibujos que confunden son **palabras parecidas** a la palabra clave
(sapo / sopa / ropa / copa; pato / gato / plato / palo). Así el niño tiene que **leer bien la palabra**, no
adivinar por el resto de la oración. Los dibujos **no tienen texto**.

**Dificultad:** el control de arriba dice **"Dibujos"**: de 2 a 4 dibujos para elegir (parte en 3). Igual que en
Memoria: − / + lo dejan fijo, "Auto" lo ajusta solo con la regla 80/60 (cada 4 oraciones).

Con perfil, cada ronda queda en el **historial** (docs/13): aciertos de 8 y las palabras clave en que se equivocó.

## Contenido (24 oraciones, en `content/juegos/detective.json`)

Detective **no usa la lista de palabras de la sesión**, porque cada palabra necesita su dibujo. Usa su propio banco,
según el curso del niño:

| Curso | Grupos de palabras |
|---|---|
| 1° y 2° | sapo/sopa/ropa/copa · pato/gato/plato/palo · casa/taza/caja/cama · foca/boca/roca/vaca · luna/cuna/pluma/lupa · nido/dado/dedo/codo · pera/perro/perla/pelota · bota/gota/foto/moto · rana/rata/ramo/rama |
| 3° y 4° | lo anterior + plátano/plancha/planta/planeta · bruja/brocha/brazo/brújula (trabadas) |
| 5° y 6° | todo + mariposa/mariquita/manzana/mandarina (palabras largas) |

Cada grupo tiene 2 oraciones (una para cada palabra clave). Todas llevan `"revisado": false`.

## Pictogramas ARASAAC y licencia

- Los dibujos son de **ARASAAC**: autor **Sergio Palao**, propiedad del **Gobierno de Aragón**, licencia
  **Creative Commons BY-NC-SA** (se pueden usar sin fines comerciales, citando al autor y la fuente).
  Ruta Lectora es de uso clínico personal, sin fines comerciales, así que calza.
- La atribución aparece en la tarjeta de inicio de Detective y en letra chica debajo de los dibujos:
  *"Pictogramas: Sergio Palao. Origen: ARASAAC (https://arasaac.org). Licencia: CC BY-NC-SA. Propiedad: Gobierno de
  Aragón (España)."*
- Los dibujos se bajan del servidor de ARASAAC la primera vez que se abre Detective (necesita internet esa vez) y
  quedan **guardados en el iPad** para usarse sin conexión. Si un dibujo no carga, se muestra la palabra escrita.

## Para confirmar con Fran [CONFIRMAR]

1. ¿Le sirven las **24 oraciones** y los **grupos de palabras parecidas**? ¿Cambiaría alguna?
2. ¿Los dibujos se entienden? Revisé en pantalla los 48 (22 dic 2026). Se ven bien; **pluma** es una pluma de ave,
   **luna** tiene fondo negro y **roca** es una piedra. El dibujo de **bota** era una bota de vino y lo cambié por una
   bota de calzado (ARASAAC no tiene una bota de lluvia sola).
3. ¿Está bien que la palabra clave **no se resalte** en la oración? (Se puede resaltar para niños más chicos.)
4. ¿**8 oraciones** por ronda y **3 dibujos** al partir está bien?
5. Detective usa su propio banco y no la lista elegida. ¿Prefiere que, más adelante, siga la lista elegida
   (por ejemplo, solo palabras trabadas si se eligió "Trabadas")? Requiere más dibujos y oraciones.
6. La medalla **Todo terreno** ahora pide jugar **los 5 juegos** (antes 4). ¿Le parece bien?
7. ¿Quiere que el niño lea la oración **en voz alta** antes de elegir (como Turbo), o en silencio?

## Para Gonza (técnico)

- Lógica en `src/games/detective/casos.ts` (+ `casos.test.ts`), pantalla en `Detective.tsx`, estilos al final de
  `src/ui/estilos.css`. Ids de pictogramas sacados de la búsqueda de ARASAAC (19 dic 2026).
- `vite.config.ts`: los dibujos de `static.arasaac.org` se guardan con *CacheFirst* (caché `pictogramas-arasaac`).
- `detective` se sumó a `JuegoId` (progreso, disfraces, historial).
