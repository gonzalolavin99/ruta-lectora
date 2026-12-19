// Historial de aciertos por niño (dic 2026, docs/13). Solo se guarda cuando el
// niño juega con su perfil. Todo queda en este aparato (IndexedDB).

import type { JuegoId } from '../sesion/progreso';
import { db, type RondaHistorial } from './db';

export type { RondaHistorial };

/** Lo que cada juego informa al terminar una ronda. */
export interface FinRonda {
  bien: number;
  total: number;
  errores: string[];
  velocidad: number;
  estrellas: number;
  modo?: 'voz' | 'elegir';
  consigna?: string;
  segundos?: number;
}

export const NOMBRE_JUEGO: Record<JuegoId, string> = { basket: 'Basket', crash: 'Crash', turbo: 'Turbo', memoria: 'Memoria', detective: 'Detective' };
export const EMOJI_JUEGO: Record<JuegoId, string> = { basket: '🏀', crash: '🫧', turbo: '🏎️', memoria: '🧠', detective: '🔍' };
const NOMBRE_MODO = { voz: 'voz alta', elegir: 'elige la palabra' } as const;

export function nombreJuego(juego: JuegoId, modo?: 'voz' | 'elegir'): string {
  return modo ? `${NOMBRE_JUEGO[juego]} ${NOMBRE_MODO[modo]}` : NOMBRE_JUEGO[juego];
}

/** Porcentaje de aciertos redondeado, o null si no hubo respuestas. */
export function porcentaje(bien: number, total: number): number | null {
  return total > 0 ? Math.round((bien / total) * 100) : null;
}

/** Clave del día en la hora del aparato, ej. "2026-12-18". */
export function claveDia(fecha: number): string {
  const d = new Date(fecha);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Palabras distintas, en el orden en que salieron. */
export function sinRepetir(palabras: string[]): string[] {
  return [...new Set(palabras)];
}

export interface Dia {
  clave: string;
  fecha: number; // la ronda más reciente del día
  rondas: RondaHistorial[]; // la más reciente primero
  bien: number;
  total: number;
}

/** Agrupa las rondas por día, el más reciente primero. */
export function porDia(rondas: RondaHistorial[]): Dia[] {
  const dias = new Map<string, Dia>();
  for (const r of [...rondas].sort((a, b) => b.fecha - a.fecha)) {
    const clave = claveDia(r.fecha);
    const dia = dias.get(clave) ?? { clave, fecha: r.fecha, rondas: [], bien: 0, total: 0 };
    dia.rondas.push(r);
    dia.bien += r.bien;
    dia.total += r.total;
    dias.set(clave, dia);
  }
  return [...dias.values()];
}

/** Palabras con más errores desde `desde` (la que más se repite primero). */
export function palabrasDificiles(rondas: RondaHistorial[], desde = 0, limite = 6): { texto: string; veces: number }[] {
  const veces = new Map<string, number>();
  for (const r of rondas) {
    if (r.fecha < desde) continue;
    for (const p of r.errores) veces.set(p, (veces.get(p) ?? 0) + 1);
  }
  return [...veces.entries()]
    .map(([texto, n]) => ({ texto, veces: n }))
    .sort((a, b) => b.veces - a.veces || a.texto.localeCompare(b.texto, 'es'))
    .slice(0, limite);
}

export interface Avance {
  clave: string; // juego o juego:modo
  juego: JuegoId;
  modo?: 'voz' | 'elegir';
  puntos: { dia: string; porcentaje: number }[]; // del más antiguo al más nuevo
}

const ORDEN = ['basket', 'crash', 'turbo:voz', 'turbo:elegir', 'turbo', 'memoria', 'detective'];

/** % de aciertos por día en cada juego (los últimos `dias` días que jugó ese juego). */
export function avancePorJuego(rondas: RondaHistorial[], dias = 5): Avance[] {
  const grupos = new Map<string, { juego: JuegoId; modo?: 'voz' | 'elegir'; porDia: Map<string, { bien: number; total: number }> }>();
  for (const r of rondas) {
    const clave = r.modo ? `${r.juego}:${r.modo}` : r.juego;
    const g = grupos.get(clave) ?? { juego: r.juego, modo: r.modo, porDia: new Map() };
    const dia = claveDia(r.fecha);
    const t = g.porDia.get(dia) ?? { bien: 0, total: 0 };
    g.porDia.set(dia, { bien: t.bien + r.bien, total: t.total + r.total });
    grupos.set(clave, g);
  }
  const lista: Avance[] = [];
  for (const [clave, g] of grupos) {
    const puntos = [...g.porDia.entries()]
      .filter(([, t]) => t.total > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-dias)
      .map(([dia, t]) => ({ dia, porcentaje: porcentaje(t.bien, t.total)! }));
    if (puntos.length) lista.push({ clave, juego: g.juego, modo: g.modo, puntos });
  }
  return lista.sort((a, b) => ORDEN.indexOf(a.clave) - ORDEN.indexOf(b.clave));
}

// ---------- guardado ----------

export async function guardarRonda(ronda: Omit<RondaHistorial, 'id' | 'fecha' | 'errores'> & { errores: string[] }, fecha = Date.now()): Promise<void> {
  await db.historial.add({ ...ronda, errores: sinRepetir(ronda.errores), fecha });
}

/** Rondas de un niño, la más reciente primero. */
export async function leerHistorial(ninoId: string): Promise<RondaHistorial[]> {
  const rondas = await db.historial.where('ninoId').equals(ninoId).toArray();
  return rondas.sort((a, b) => b.fecha - a.fecha);
}

export const borrarHistorial = (ninoId: string) => db.historial.where('ninoId').equals(ninoId).delete();
