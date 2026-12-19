// Detective (comprensión lectora, docs/15): el niño lee una oración corta y elige el
// dibujo que calza. Los otros dibujos son palabras parecidas (sapo / sopa / ropa / copa),
// así que para acertar hay que leer bien la palabra clave, no adivinar por el dibujo.
// Pictogramas de ARASAAC (CC BY-NC-SA, Gobierno de Aragón, autor Sergio Palao).
// La dificultad es cuántos dibujos hay para elegir (2 a 4), con − + / Auto como en los otros juegos.

import datos from '../../../content/juegos/detective.json';

export const OPCIONES_MIN = 2;
export const OPCIONES_MAX = 4;
export const CASOS_POR_RONDA = 8;
export const TAMANO_BLOQUE_DETECTIVE = 4; // la regla 80/60 se evalúa cada 4 oraciones

export const ATRIBUCION_ARASAAC = datos.atribucion;

export interface Grupo {
  id: string;
  curso: number;
  palabras: Record<string, number>; // palabra → id del pictograma
}

export interface Caso {
  grupo: string;
  clave: string; // la palabra de la oración que tiene dibujo
  texto: string;
  revisado: boolean;
}

export interface Opcion {
  palabra: string;
  picto: number;
}

export const GRUPOS = datos.grupos as unknown as Grupo[];
export const CASOS: Caso[] = datos.oraciones;

/** Dirección del dibujo en el servidor de ARASAAC (se guarda en el iPad la primera vez). */
export const urlPictograma = (id: number) => `https://static.arasaac.org/pictograms/${id}/${id}_500.png`;

/** Curso del grupo más difícil que corresponde: 1°–2° → 1, 3°–4° → 3, 5°–6° → 5. */
export function tramoDe(curso: number): number {
  return curso <= 2 ? 1 : curso <= 4 ? 3 : 5;
}

export function casosParaCurso(curso: number): Caso[] {
  const tramo = tramoDe(curso);
  const grupos = new Set(GRUPOS.filter((g) => g.curso <= tramo).map((g) => g.id));
  return CASOS.filter((c) => grupos.has(c.grupo));
}

function barajar<T>(lista: T[], azar: () => number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Las oraciones de una ronda, sin repetir y sin dos seguidas del mismo grupo cuando se puede. */
export function armarRonda(curso: number, azar = Math.random): Caso[] {
  const mezcla = barajar(casosParaCurso(curso), azar);
  const ronda: Caso[] = [];
  const resto = [...mezcla];
  while (ronda.length < CASOS_POR_RONDA && resto.length) {
    const anterior = ronda[ronda.length - 1]?.grupo;
    const i = Math.max(0, resto.findIndex((c) => c.grupo !== anterior));
    ronda.push(resto.splice(i, 1)[0]);
  }
  return ronda;
}

/** La palabra clave y otras del mismo grupo, mezcladas. */
export function opcionesDe(caso: Caso, cantidad: number, azar = Math.random): Opcion[] {
  const grupo = GRUPOS.find((g) => g.id === caso.grupo)!;
  const n = Math.max(OPCIONES_MIN, Math.min(OPCIONES_MAX, cantidad));
  const otras = barajar(
    Object.keys(grupo.palabras).filter((p) => p !== caso.clave),
    azar,
  ).slice(0, n - 1);
  return barajar([caso.clave, ...otras], azar).map((palabra) => ({ palabra, picto: grupo.palabras[palabra] }));
}
