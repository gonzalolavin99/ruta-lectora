// Modo escucha de Turbo (docs/12): compara lo que oyó el reconocimiento de voz con la palabra en pantalla.
// La app solo PROPONE ✓ o ✗; la fonoaudióloga siempre decide con los botones.
// Solo se ofrece con palabras reales: con sílabas o pseudopalabras el reconocimiento "corrige" a palabras parecidas.

import type { Estimulo } from '../../engine/contenido';

export type Sugerencia = { tipo: 'bien' } | { tipo: 'error'; oido: string } | null;

/** Minúsculas, sin tildes ni signos, espacios simples. "¡Pelóta!" → "pelota". */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** ¿Alguna de las frases oídas contiene la palabra (sola, o partida en dos trozos seguidos)? */
function contiene(objetivo: string, frase: string): boolean {
  const trozos = normalizar(frase).split(' ').filter(Boolean);
  if (trozos.includes(objetivo)) return true;
  if (trozos.join('') === objetivo) return true;
  for (let i = 0; i < trozos.length - 1; i++) {
    if (trozos[i] + trozos[i + 1] === objetivo) return true;
  }
  return false;
}

/**
 * Qué proponer según lo oído.
 * - Si alguna alternativa trae la palabra → ✓.
 * - Si el resultado ya es definitivo y se oyó otra cosa → ✗ (con lo que se oyó).
 * - Si todavía es provisorio → nada (esperar).
 */
export function evaluarEscucha(palabra: string, alternativas: string[], definitivo: boolean): Sugerencia {
  const objetivo = normalizar(palabra);
  if (!objetivo) return null;
  if (alternativas.some((a) => contiene(objetivo, a))) return { tipo: 'bien' };
  const oido = alternativas.map((a) => a.trim()).find(Boolean);
  if (definitivo && oido) return { tipo: 'error', oido };
  return null;
}

/** Una sugerencia ✓ no se reemplaza por ✗ dentro de la misma palabra (el niño pudo autocorregirse). */
export function combinar(actual: Sugerencia, nueva: Sugerencia): Sugerencia {
  if (!nueva) return actual;
  if (actual?.tipo === 'bien') return actual;
  return nueva;
}

/** El modo escucha solo se ofrece si toda la lista son palabras reales. */
export function listaEscuchable(palabras: Estimulo[]): boolean {
  return palabras.length > 0 && palabras.every((p) => p.tipo === 'palabra');
}
