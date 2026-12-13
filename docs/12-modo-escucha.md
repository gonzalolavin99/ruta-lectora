# Modo escucha: la app propone ✓ o ✗ (Turbo)

> Pedido de Fran (nota del 13 dic 2026): "que la app detecte si el niño lee bien o mal".
> Versión más simple posible, para probar en sesión. **La app propone; la fono decide.**

---

## Qué cambió

En **Turbo**, en la tarjeta "¿Con quién corres?", aparece el botón **"👂 La app escucha: no / sí"**.

- Con **sí** y **🗣️ Leo en voz alta**, la app usa el micrófono del iPad mientras el niño lee.
- En la barra de arriba aparece **👂** mientras escucha.
- Encima de los botones ✓ / ✗ aparece una pastilla con lo que oyó:
  - **"👂 Escuché la palabra: ¿✓?"** (verde) y el botón ✓ queda marcado con un borde.
  - **"👂 Escuché «zapallo»: ¿✗?"** (rosado) y el botón ✗ queda marcado.
- **Nada avanza solo.** La fono toca ✓ o ✗ como siempre (o flechas → ← en el Mac). Si la app se equivocó,
  basta con tocar el otro botón.
- Si no oye nada claro, no propone nada.

## Cuándo está disponible

- Solo en **Turbo, modo "voz alta"**.
- Solo con listas de **palabras reales**. Con sílabas o pseudopalabras el botón aparece apagado
  ("Solo con listas de palabras reales."), porque el reconocimiento de voz las "corrige" a palabras parecidas.
- Solo en navegadores que traen reconocimiento de voz (Safari en iPad y Mac, Chrome). Si no hay, el botón no aparece.
- La preferencia se recuerda mientras la app esté abierta.

## Micrófono y privacidad

- La primera vez, Safari pregunta **"¿Permitir el micrófono?"**: hay que tocar **Permitir**.
  Si se negó, aparece un aviso en la tarjeta; se arregla en Ajustes del iPad → Safari → Micrófono.
- El reconocimiento lo hace el navegador: en Safari el audio lo procesa **Apple**; en Chrome, **Google**.
  La app **no graba ni guarda** audio ni texto. Lo oído solo se usa para la pastilla y se borra al pasar de palabra.
- No se guarda nada de esto en el perfil del niño.
- `vercel.json` permite el micrófono solo a la propia app (`Permissions-Policy: microphone=(self)`);
  cámara y ubicación siguen bloqueadas.

## Cómo decide (por dentro)

Archivo `src/games/turbo/oido.ts` (con pruebas en `oido.test.ts`):

- Pasa lo oído a minúsculas, sin tildes ni signos.
- **✓** si alguna de las alternativas que da el navegador contiene la palabra (sola, junta, o partida en dos:
  "pe lota" cuenta como "pelota").
- **✗** solo cuando el navegador da el resultado por terminado y no aparece la palabra.
- Si ya propuso ✓, no lo cambia a ✗ (el niño a veces repite o agrega "la").
- Ignora lo oído en el primer cuarto de segundo después de cambiar de palabra (es la palabra anterior).

`src/games/turbo/microfono.ts` envuelve el reconocimiento del navegador (`es-CL`, escucha continua, hasta 5
alternativas) y lo reinicia solo si se corta. Se enciende al tocar "Leo en voz alta" (Safari exige un toque)
y se apaga al llegar a la meta, al salir o al cambiar de modo.

## Cómo probarlo en el iPad

1. Abrir la app (si no aparece el botón, ⚙️ Ajustes → "Actualizar la app").
2. Elegir un curso → una lista de **palabras** → leer las 12 → **Turbo**.
3. Tocar **"👂 La app escucha"** hasta que diga **sí** → **🗣️ Leo en voz alta** → Permitir el micrófono.
4. Leer en voz alta y mirar la pastilla sobre ✓ / ✗.

## Respuestas de Fran (vía Gonzalo, 13 dic 2026)

- ✅ No avanza nunca solo: Fran siempre confirma tocando ✓ o ✗.
- ✅ Le parece bien que el audio pase por Apple (Safari) mientras se usa.

## [CONFIRMAR] con Fran, después de probarlo con niños

- **[CONFIRMAR]** ¿Le sirve en sesión, o distrae? ¿Acierta con los niños reales (voz baja, lectura silabeada)?
- **[CONFIRMAR]** ¿Llevarlo a otros juegos o a la lectura de "Lee la palabra"? ¿Intentar con pseudopalabras?
