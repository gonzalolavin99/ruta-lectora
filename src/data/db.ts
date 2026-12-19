// Guardado local en el aparato (IndexedDB). Ningún dato sale del aparato.
// Se guardan las preferencias de la fonoaudióloga, la última velocidad usada en
// cada curso y, desde dic 2026, perfiles opcionales de niños (docs/11).

import Dexie, { type EntityTable } from 'dexie';
import type { JuegoId, ProgresoSesion } from '../sesion/progreso';

export type Fuente = 'andika' | 'opendyslexic';

export interface Preferencias {
  fuente: Fuente;
  sonido: boolean; // efectos al acertar (swish, pop)
  colorearLetras: boolean; // p roja, b azul, d verde
  velocidades: Record<string, number>; // clave juego-curso, ej. basket-3
  velocidadesFijas: Record<string, boolean>; // true = la fono la fijó (no cambia sola)
}

interface Ajuste {
  clave: string;
  valor: unknown;
}

/** Perfil de un niño. Solo apodo o iniciales: nada que identifique al niño fuera de la consulta. */
/** Resultado de "Ubicar nivel" guardado en el perfil (docs/08). `pasos` existe desde dic 2026. */
export interface ResultadoUbicacion {
  nivel: number; // nivel sugerido
  fecha: number;
  parcial?: boolean; // se terminó antes
  pasos?: { nivel: number; bien: number; total: number; errores: string[]; segundos: number }[];
}

export interface Nino {
  id: string;
  apodo: string;
  emoji: string;
  curso: number;
  progreso: ProgresoSesion; // estrellas, nivel, disfraces y medallas (siguen de una sesión a otra)
  velocidades: Record<string, number>; // por juego
  velocidadesFijas: Record<string, boolean>;
  ubicacion?: ResultadoUbicacion; // último resultado de "Ubicar nivel"
  ultimaLista?: number; // última lista que leyó
  creado: number;
  ultimaVez: number;
}

/** Una ronda jugada por un niño con perfil (historial de aciertos, docs/13). */
export interface RondaHistorial {
  id?: number;
  ninoId: string;
  fecha: number;
  juego: JuegoId;
  modo?: 'voz' | 'elegir'; // solo Turbo
  lista: number; // nivel del banco de palabras
  curso: number;
  consigna?: string; // Basket y Crash
  bien: number;
  total: number;
  errores: string[]; // palabras en que se equivocó (sin repetir)
  velocidad: number; // al terminar (en Memoria, cantidad de palabras)
  estrellas: number;
  segundos?: number; // Turbo
}

export const db = new Dexie('ruta-lectora') as Dexie & {
  ajustes: EntityTable<Ajuste, 'clave'>;
  ninos: EntityTable<Nino, 'id'>;
  historial: EntityTable<RondaHistorial, 'id'>;
};

db.version(1).stores({
  perfiles: 'id, alias',
  respuestas: 'id, perfilId, rondaId, fecha',
  rondas: 'id, perfilId, inicio',
  ajustes: 'clave',
});
// Versión 2: se eliminan perfiles, respuestas y rondas.
db.version(2).stores({ perfiles: null, respuestas: null, rondas: null, ajustes: 'clave' });
// Versión 3: perfiles opcionales de niños (dic 2026).
db.version(3).stores({ ajustes: 'clave', ninos: 'id, ultimaVez' });
// Versión 4: historial de rondas por niño (dic 2026, docs/13).
db.version(4).stores({ ajustes: 'clave', ninos: 'id, ultimaVez', historial: '++id, ninoId, fecha' });

export const PREFERENCIAS_INICIALES: Preferencias = { fuente: 'andika', sonido: true, colorearLetras: true, velocidades: {}, velocidadesFijas: {} };

export async function leerPreferencias(): Promise<Preferencias> {
  const fila = await db.ajustes.get('preferencias');
  return { ...PREFERENCIAS_INICIALES, ...(fila?.valor as Partial<Preferencias> | undefined) };
}

export async function guardarPreferencias(cambios: Partial<Preferencias>): Promise<void> {
  const actual = await leerPreferencias();
  await db.ajustes.put({ clave: 'preferencias', valor: { ...actual, ...cambios } });
}

export const claveVelocidad = (juego: string, curso: number) => `${juego}-${curso}`;

export async function guardarVelocidad(juego: string, curso: number, velocidad: number, fija: boolean): Promise<void> {
  const actual = await leerPreferencias();
  const clave = claveVelocidad(juego, curso);
  await guardarPreferencias({
    velocidades: { ...actual.velocidades, [clave]: velocidad },
    velocidadesFijas: { ...actual.velocidadesFijas, [clave]: fija },
  });
}

/** Pide al navegador que no borre los datos cuando falte espacio (importante en Safari/iPad). */
export async function pedirAlmacenamientoPersistente(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch {
    // Si el navegador no lo permite, seguimos igual.
  }
}
