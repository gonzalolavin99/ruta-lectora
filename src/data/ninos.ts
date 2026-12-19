// Perfiles de niños (dic 2026, pedido de Fran). Opcionales: sin elegir niño,
// la app funciona igual que antes. Todo queda en este aparato (IndexedDB);
// se recomienda usar un apodo o iniciales, nunca el nombre completo.

import { progresoInicial, type ProgresoSesion } from '../sesion/progreso';
import { db, type Nino, type ResultadoUbicacion } from './db';

export type { Nino, ResultadoUbicacion };

export const EMOJIS_NINO = ['🦊', '🐼', '🐯', '🐸', '🦁', '🐨', '🐙', '🦄', '🐶', '🐱', '🐵', '🐧'];

export const LARGO_MAXIMO_APODO = 14;

export function limpiarApodo(texto: string): string {
  return texto.replace(/\s+/g, ' ').trim().slice(0, LARGO_MAXIMO_APODO);
}

export function nuevoNino(apodo: string, emoji: string, curso: number, ahora = Date.now()): Nino {
  return {
    id: `n${ahora.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    apodo: limpiarApodo(apodo),
    emoji,
    curso,
    progreso: progresoInicial(),
    velocidades: {},
    velocidadesFijas: {},
    creado: ahora,
    ultimaVez: ahora,
  };
}

/** Progreso guardado, completado con los campos que se agreguen en versiones futuras. */
export function progresoDe(nino: Nino): ProgresoSesion {
  const base = progresoInicial();
  const p = nino.progreso ?? base;
  return {
    ...base,
    ...p,
    disfraces: { ...base.disfraces, ...p.disfraces },
    rondasPorJuego: { ...base.rondasPorJuego, ...p.rondasPorJuego },
  };
}

/** Velocidad inicial de un juego para este niño (o la del curso si no tiene). */
export function velocidadDeNino(nino: Nino, juego: string, porDefecto: number): { velocidad: number; fija: boolean } {
  return { velocidad: nino.velocidades[juego] ?? porDefecto, fija: nino.velocidadesFijas[juego] ?? false };
}

/** Ordena por última vez que jugó (el más reciente primero). */
export function ordenarNinos(ninos: Nino[]): Nino[] {
  return [...ninos].sort((a, b) => b.ultimaVez - a.ultimaVez);
}

// ---------- guardado ----------

export const listarNinos = async () => ordenarNinos(await db.ninos.toArray());

export async function crearNino(apodo: string, emoji: string, curso: number): Promise<Nino> {
  const nino = nuevoNino(apodo, emoji, curso);
  await db.ninos.add(nino);
  return nino;
}

export async function cambiarNino(id: string, cambios: Partial<Omit<Nino, 'id'>>): Promise<void> {
  await db.ninos.update(id, cambios);
}

/** Borra el niño y todo su historial. */
export const borrarNino = (id: string) =>
  db.transaction('rw', db.ninos, db.historial, async () => {
    await db.historial.where('ninoId').equals(id).delete();
    await db.ninos.delete(id);
  });

export async function guardarProgresoNino(id: string, progreso: ProgresoSesion): Promise<void> {
  await db.ninos.update(id, { progreso, ultimaVez: Date.now() });
}

export async function guardarVelocidadNino(id: string, juego: string, velocidad: number, fija: boolean): Promise<void> {
  const nino = await db.ninos.get(id);
  if (!nino) return;
  await db.ninos.update(id, {
    velocidades: { ...nino.velocidades, [juego]: velocidad },
    velocidadesFijas: { ...nino.velocidadesFijas, [juego]: fija },
  });
}

export async function guardarUbicacionNino(id: string, resultado: Omit<ResultadoUbicacion, 'fecha'>): Promise<void> {
  await db.ninos.update(id, { ubicacion: { ...resultado, fecha: Date.now() } });
}

export async function guardarUltimaLista(id: string, nivel: number): Promise<void> {
  await db.ninos.update(id, { ultimaLista: nivel, ultimaVez: Date.now() });
}
