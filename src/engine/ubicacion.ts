// Evaluación inicial de ubicación (fase 5, docs/08-evaluacion-inicial.md).
//
// El niño lee en voz alta y la fonoaudióloga marca ✓ / ✗. Se recorren los bancos de
// decodificación en orden (1 = más fácil, 11 = más difícil) como una escalera:
//   - Cada paso prueba un nivel con hasta 5 palabras.
//   - 4 bien → el nivel está logrado y se sube al siguiente.
//   - 2 errores → el nivel queda "por trabajar" (ya no puede llegar a 4 de 5) y se baja uno.
//   - Termina al encontrar el primer nivel por trabajar cuyo nivel anterior está logrado
//     (o que es el nivel 1). Ese es el nivel sugerido.
// Los números marcados [CONFIRMAR] en el doc son decisiones clínicas pendientes de Fran.

export const PALABRAS_POR_PASO = 5;
export const ACIERTOS_PARA_LOGRAR = 4;
export const ERRORES_PARA_TRABAJAR = PALABRAS_POR_PASO - ACIERTOS_PARA_LOGRAR + 1; // 2

/** Dónde parte la escalera según el curso. [CONFIRMAR] */
export function nivelDePartida(curso: number): number {
  if (curso <= 1) return 1; // sílabas simples
  if (curso === 2) return 3; // CV-CV
  if (curso === 3) return 5; // CVC
  return 7; // 4° a 6°: trabadas
}

export interface Respuesta {
  texto: string;
  correcta: boolean;
  ms: number; // tiempo desde que apareció hasta que se marcó
}

export interface Paso {
  nivel: number;
  respuestas: Respuesta[];
}

export type EstadoPaso = 'sigue' | 'logrado' | 'trabajar';

export function estadoPaso(respuestas: Pick<Respuesta, 'correcta'>[]): EstadoPaso {
  const bien = respuestas.filter((r) => r.correcta).length;
  const mal = respuestas.length - bien;
  if (bien >= ACIERTOS_PARA_LOGRAR) return 'logrado';
  if (mal >= ERRORES_PARA_TRABAJAR) return 'trabajar';
  return 'sigue';
}

export type Siguiente =
  | { tipo: 'probar'; nivel: number }
  | { tipo: 'listo'; nivelSugerido: number; dominaTodo: boolean };

/**
 * Con los pasos ya terminados, decide qué nivel probar ahora o si ya hay un nivel sugerido.
 * `min` y `max` son el primer y último nivel disponibles.
 */
export function siguientePaso(pasos: Paso[], partida: number, min: number, max: number): Siguiente {
  if (pasos.length === 0) return { tipo: 'probar', nivel: Math.min(max, Math.max(min, partida)) };

  const logrados = new Set<number>();
  const porTrabajar = new Set<number>();
  for (const p of pasos) {
    const e = estadoPaso(p.respuestas);
    if (e === 'logrado') logrados.add(p.nivel);
    if (e === 'trabajar') porTrabajar.add(p.nivel);
  }

  const encontrados = [...porTrabajar].filter((n) => n === min || logrados.has(n - 1)).sort((a, b) => a - b);
  if (encontrados.length) return { tipo: 'listo', nivelSugerido: encontrados[0], dominaTodo: false };
  if (logrados.has(max)) return { tipo: 'listo', nivelSugerido: max, dominaTodo: true };

  const ultimo = pasos[pasos.length - 1];
  const sube = logrados.has(ultimo.nivel);
  return { tipo: 'probar', nivel: sube ? ultimo.nivel + 1 : ultimo.nivel - 1 };
}

/**
 * Nivel sugerido si la fonoaudióloga termina antes de tiempo: el nivel más bajo marcado
 * por trabajar; si no hay ninguno, el siguiente al más alto logrado.
 */
export function sugerenciaParcial(pasos: Paso[], partida: number, min: number, max: number): number {
  const terminados = pasos.filter((p) => estadoPaso(p.respuestas) !== 'sigue');
  const trabajar = terminados.filter((p) => estadoPaso(p.respuestas) === 'trabajar').map((p) => p.nivel);
  if (trabajar.length) return Math.min(...trabajar);
  const logrados = terminados.map((p) => p.nivel);
  if (logrados.length) return Math.min(max, Math.max(...logrados) + 1);
  return Math.min(max, Math.max(min, partida));
}

/** Elige `n` textos al azar de un banco, sin repetir y sin los ya usados. */
export function elegirParaPaso<T extends { texto: string }>(estimulos: T[], usados: Set<string>, n = PALABRAS_POR_PASO, azar = Math.random): T[] {
  const libres = estimulos.filter((e) => !usados.has(e.texto));
  const mezcla = [...libres];
  for (let i = mezcla.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [mezcla[i], mezcla[j]] = [mezcla[j], mezcla[i]];
  }
  return mezcla.slice(0, n);
}

/** Segundos promedio por palabra de un paso (redondeado a 0,1). */
export function segundosPromedio(respuestas: Respuesta[]): number {
  if (!respuestas.length) return 0;
  const total = respuestas.reduce((s, r) => s + r.ms, 0);
  return Math.round(total / respuestas.length / 100) / 10;
}
