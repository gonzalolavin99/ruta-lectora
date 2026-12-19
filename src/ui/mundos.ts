// Mundos por curso (docs/16): el escenario donde se juega. Cada tramo de cursos tiene sus
// mundos (lugares de Chile y temas acordes a la edad). Solo cambia lo visual: colores del
// fondo de Basket y Crash, adornos y fondo de Memoria y Detective. Nunca la dificultad.
// Lo elegido se guarda en el progreso (con perfil, por niño).

import { tramoDeCurso, type ColoresCancha, type Tema, type Tramo } from './tema';

export interface Mundo {
  id: string;
  nombre: string;
  emoji: string;
  tramo: Tramo;
  adornos: string[]; // dibujos suaves del escenario (emojis, sin archivos)
  fondo: [string, string]; // degradado de arriba a abajo para Memoria y Detective
  cancha: Partial<ColoresCancha>; // fondo de Basket y Crash
}

export const MUNDOS: Mundo[] = [
  {
    id: 'bosque', nombre: 'Bosque Valdiviano', emoji: '🌲', tramo: 'explorar',
    adornos: ['🌲', '🍄', '🦌', '🐦', '🌿', '🌳'],
    fondo: ['#E4F7D8', '#C4EAAE'],
    cancha: { pared: '#D8F0C8', paredDetalle: '#C6E8B2', piso: '#C99A66', pisoLinea: '#B78955' },
  },
  {
    id: 'chiloe', nombre: 'Mar de Chiloé', emoji: '🌊', tramo: 'explorar',
    adornos: ['⛵', '🐟', '🦭', '🐚', '🏠', '🌊'],
    fondo: ['#DDF4FF', '#B3E1F7'],
    cancha: { pared: '#CFEFFF', paredDetalle: '#B8E5FA', piso: '#7CC0E6', pisoLinea: '#6BB1D8' },
  },
  {
    id: 'atacama', nombre: 'Desierto de Atacama', emoji: '🌵', tramo: 'aventura',
    adornos: ['🌵', '🦩', '🔭', '⛰️', '☀️', '🦎'],
    fondo: ['#FFF0D6', '#F9D9A6'],
    cancha: { pared: '#FCE6C4', paredDetalle: '#F8D9AA', piso: '#E09E68', pisoLinea: '#CE8E5A' },
  },
  {
    id: 'patagonia', nombre: 'Hielos Patagónicos', emoji: '🐧', tramo: 'aventura',
    adornos: ['🐧', '🏔️', '❄️', '🧊', '🐋', '🌨️'],
    fondo: ['#EDF8FF', '#CFE9F8'],
    cancha: { pared: '#E2F3FC', paredDetalle: '#D0EAF8', piso: '#93CCEA', pisoLinea: '#82BEDE' },
  },
  {
    id: 'skate', nombre: 'Skate Urbano', emoji: '🛹', tramo: 'estilo',
    adornos: ['🛹', '🎧', '🏙️', '🎨', '🧢', '👟'],
    fondo: ['#F4ECFF', '#DFCFFF'],
    cancha: { pared: '#EAD9FF', paredDetalle: '#DECAFF', piso: '#A084FF', pisoLinea: '#9274F4' },
  },
  {
    id: 'orbital', nombre: 'Estación Orbital', emoji: '🛰️', tramo: 'estilo',
    adornos: ['🛰️', '🪐', '🚀', '⭐', '☄️', '🌎'],
    fondo: ['#E8ECFF', '#CDD5FF'],
    cancha: { pared: '#DCE3FF', paredDetalle: '#CCD5FF', piso: '#7D88EE', pisoLinea: '#717CE2' },
  },
];

export function mundosDeCurso(curso: number): Mundo[] {
  const tramo = tramoDeCurso(curso);
  return MUNDOS.filter((m) => m.tramo === tramo);
}

/** El mundo elegido si es del curso; si no (o no hay), el primero del curso. */
export function mundoDe(curso: number, id?: string): Mundo {
  const lista = mundosDeCurso(curso);
  return lista.find((m) => m.id === id) ?? lista[0];
}

/** El siguiente mundo del curso (para el botón que los va cambiando). */
export function siguienteMundo(curso: number, id?: string): Mundo {
  const lista = mundosDeCurso(curso);
  const i = lista.findIndex((m) => m.id === id);
  return lista[(i + 1) % lista.length];
}

/** El tema del curso con los colores de fondo del mundo (Basket y Crash los leen de `cancha`). */
export function temaConMundo(tema: Tema, mundo: Mundo): Tema {
  return { ...tema, cancha: { ...tema.cancha, ...mundo.cancha } };
}
