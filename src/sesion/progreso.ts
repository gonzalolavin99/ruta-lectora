// Niveles de la sesión: cada ronda terminada da de 1 a 3 estrellas, y cada
// 3 estrellas se sube un nivel. Subir de nivel desbloquea disfraces para los juegos.
// Es solo motivación: NO cambia la dificultad (eso lo maneja la velocidad).
// Sin perfiles, el progreso dura lo que dura la sesión.

export const ESTRELLAS_POR_NIVEL = 3;

export type JuegoId = 'basket' | 'crash' | 'turbo' | 'memoria' | 'detective';

export const JUEGOS_IDS: JuegoId[] = ['basket', 'crash', 'turbo', 'memoria', 'detective'];

export interface Disfraz {
  id: string;
  nombre: string;
  emoji: string;
  nivel: number; // nivel de la sesión en que se desbloquea
  premio?: number; // si existe: se gana al superar esa cantidad de rondas especiales (no por nivel)
}

// Ronda especial (dic 2026, docs/14): al llegar al nivel 3, 6, 9… la ronda siguiente es
// especial (se ve distinta y al terminarla gana un disfraz de premio). Mismas palabras y
// misma velocidad: NO cambia la dificultad. [CONFIRMAR] con Fran.
export const NIVELES_POR_ESPECIAL = 3;

export const DISFRACES: Record<JuegoId, Disfraz[]> = {
  basket: [
    { id: 'basquet', nombre: 'Pelota', emoji: '🏀', nivel: 1 },
    { id: 'futbol', nombre: 'Fútbol', emoji: '⚽', nivel: 2 },
    { id: 'tenis', nombre: 'Tenis', emoji: '🎾', nivel: 3 },
    { id: 'dona', nombre: 'Dona', emoji: '🍩', nivel: 5 },
    { id: 'voley', nombre: 'Vóleibol', emoji: '🏐', nivel: 4 },
    { id: 'sandia', nombre: 'Sandía', emoji: '🍉', nivel: 6 },
    { id: 'mundo', nombre: 'Mundo', emoji: '🌍', nivel: 8 },
    { id: 'trofeo', nombre: 'Trofeo', emoji: '🏆', nivel: 1, premio: 1 },
    { id: 'estrella', nombre: 'Estrella', emoji: '🌟', nivel: 1, premio: 2 },
    { id: 'diamante', nombre: 'Diamante', emoji: '💎', nivel: 1, premio: 3 },
  ],
  crash: [
    { id: 'burbuja', nombre: 'Burbujas', emoji: '🫧', nivel: 1 },
    { id: 'globo', nombre: 'Globos', emoji: '🎈', nivel: 2 },
    { id: 'planeta', nombre: 'Planetas', emoji: '🪐', nivel: 4 },
    { id: 'peces', nombre: 'Peces', emoji: '🐟', nivel: 3 },
    { id: 'mariposas', nombre: 'Mariposas', emoji: '🦋', nivel: 5 },
    { id: 'flores', nombre: 'Flores', emoji: '🌸', nivel: 7 },
    { id: 'dulces', nombre: 'Dulces', emoji: '🍬', nivel: 1, premio: 1 },
    { id: 'unicornios', nombre: 'Unicornios', emoji: '🦄', nivel: 1, premio: 2 },
    { id: 'diamantes', nombre: 'Diamantes', emoji: '💎', nivel: 1, premio: 3 },
  ],
  turbo: [
    { id: 'auto', nombre: 'Auto', emoji: '🏎️', nivel: 1 },
    { id: 'delfin', nombre: 'Delfín', emoji: '🐬', nivel: 1 },
    { id: 'cohete', nombre: 'Cohete', emoji: '🚀', nivel: 3 },
    // Premios: los mismos personajes, dorados (personajes.tsx).
    { id: 'auto-oro', nombre: 'Auto de oro', emoji: '🏆', nivel: 1, premio: 1 },
    { id: 'delfin-oro', nombre: 'Delfín de oro', emoji: '🥇', nivel: 1, premio: 2 },
    { id: 'cohete-oro', nombre: 'Cohete de oro', emoji: '🌟', nivel: 1, premio: 3 },
  ],
  // Memoria: el dibujo del reverso de las cartas.
  memoria: [
    { id: 'estrellas', nombre: 'Estrellas', emoji: '⭐', nivel: 1 },
    { id: 'gatos', nombre: 'Gatos', emoji: '🐱', nivel: 2 },
    { id: 'dinos', nombre: 'Dinos', emoji: '🦖', nivel: 3 },
    { id: 'marcianos', nombre: 'Marcianos', emoji: '👾', nivel: 4 },
    { id: 'perros', nombre: 'Perros', emoji: '🐶', nivel: 5 },
    { id: 'autos', nombre: 'Autos', emoji: '🚗', nivel: 6 },
    { id: 'pizzas', nombre: 'Pizzas', emoji: '🍕', nivel: 7 },
    { id: 'cartas-unicornio', nombre: 'Unicornios', emoji: '🦄', nivel: 1, premio: 1 },
    { id: 'trofeos', nombre: 'Trofeos', emoji: '🏆', nivel: 1, premio: 2 },
    { id: 'cartas-diamante', nombre: 'Diamantes', emoji: '💎', nivel: 1, premio: 3 },
  ],
  // Detective (docs/15): el compañero que aparece junto a la oración.
  detective: [
    { id: 'lupa', nombre: 'Lupa', emoji: '🔍', nivel: 1 },
    { id: 'perro-detective', nombre: 'Perro', emoji: '🐕', nivel: 2 },
    { id: 'buho', nombre: 'Búho', emoji: '🦉', nivel: 4 },
    { id: 'zorro', nombre: 'Zorro', emoji: '🦊', nivel: 6 },
    { id: 'agente', nombre: 'Agente', emoji: '🕵️', nivel: 1, premio: 1 },
    { id: 'linterna', nombre: 'Linterna', emoji: '🔦', nivel: 1, premio: 2 },
    { id: 'tesoro', nombre: 'Tesoro', emoji: '💰', nivel: 1, premio: 3 },
  ],
};

// ---------- medallas de la sesión ----------

export interface Medalla {
  id: string;
  nombre: string;
  emoji: string;
  descripcion: string;
}

export const MEDALLAS: Medalla[] = [
  { id: 'todo-terreno', nombre: 'Todo terreno', emoji: '🏅', descripcion: 'Jugó los 5 juegos' },
  { id: 'racha', nombre: 'En racha', emoji: '🔥', descripcion: '3 rondas seguidas con 3 estrellas' },
  { id: 'lector', nombre: 'Gran lector', emoji: '📚', descripcion: 'Leyó 3 listas de palabras' },
  // Medallas nuevas (dic 2026, pedido de Fran "más medallas"). Condiciones [CONFIRMAR] en docs/09.
  { id: 'perfecto', nombre: 'Perfecto', emoji: '⭐', descripcion: 'Una ronda con 3 estrellas' },
  { id: 'subiendo', nombre: 'Subiendo', emoji: '🚀', descripcion: 'Llegó al nivel 3' },
  { id: 'superestrella', nombre: 'Superestrella', emoji: '🌟', descripcion: 'Llegó al nivel 5' },
  { id: 'fanatico', nombre: 'Fanático', emoji: '❤️', descripcion: '3 rondas del mismo juego' },
  { id: 'incansable', nombre: 'Incansable', emoji: '💪', descripcion: 'Jugó 8 rondas' },
  { id: 'con-estilo', nombre: 'Con estilo', emoji: '🎭', descripcion: 'Se puso un disfraz nuevo' },
  { id: 'desafio', nombre: 'Desafío', emoji: '🎁', descripcion: 'Superó una ronda especial' },
];

/** Progreso de la sesión con un niño: se reinicia al volver a elegir curso. */
export interface ProgresoSesion {
  estrellas: number;
  disfraces: Record<JuegoId, string>; // disfraz elegido en cada juego
  juegosJugados: JuegoId[];
  rondasPorJuego: Record<JuegoId, number>;
  cambioDisfraz: boolean; // se puso un disfraz distinto del inicial
  racha: number; // rondas seguidas con 3 estrellas
  listasLeidas: number;
  medallas: string[]; // ids, en el orden en que se ganaron
  especiales: number; // rondas especiales superadas (docs/14)
  mundo: string; // mundo elegido (docs/16); vacío = el primero del curso
}

const DISFRACES_INICIALES: Record<JuegoId, string> = { basket: 'basquet', crash: 'burbuja', turbo: 'auto', memoria: 'estrellas', detective: 'lupa' };

export function progresoInicial(): ProgresoSesion {
  return {
    estrellas: 0,
    disfraces: { ...DISFRACES_INICIALES },
    juegosJugados: [],
    rondasPorJuego: { basket: 0, crash: 0, turbo: 0, memoria: 0, detective: 0 },
    cambioDisfraz: false,
    racha: 0,
    listasLeidas: 0,
    medallas: [],
    especiales: 0,
    mundo: '',
  };
}

function conMedallas(p: ProgresoSesion): ProgresoSesion {
  const ganadas = new Set(p.medallas);
  const nuevas: string[] = [];
  const ganar = (id: string, condicion: boolean) => {
    if (condicion && !ganadas.has(id)) nuevas.push(id);
  };
  ganar('todo-terreno', JUEGOS_IDS.every((j) => p.juegosJugados.includes(j)));
  ganar('racha', p.racha >= 3);
  ganar('lector', p.listasLeidas >= 3);
  ganar('perfecto', p.racha >= 1);
  ganar('subiendo', nivelDe(p.estrellas) >= 3);
  ganar('superestrella', nivelDe(p.estrellas) >= 5);
  const rondas = Object.values(p.rondasPorJuego);
  ganar('fanatico', rondas.some((n) => n >= 3));
  ganar('incansable', rondas.reduce((a, n) => a + n, 0) >= 8);
  ganar('con-estilo', p.cambioDisfraz);
  ganar('desafio', p.especiales >= 1);
  return nuevas.length ? { ...p, medallas: [...p.medallas, ...nuevas] } : p;
}

/** Rondas especiales ganadas por nivel: una al llegar al nivel 3, otra al 6, etc. */
export function especialesPorNivel(estrellas: number): number {
  return Math.floor(nivelDe(estrellas) / NIVELES_POR_ESPECIAL);
}

/** ¿La próxima ronda es especial? (llegó a un nivel múltiplo de 3 y aún no la juega) */
export function hayRondaEspecial(p: Pick<ProgresoSesion, 'estrellas' | 'especiales'>): boolean {
  return especialesPorNivel(p.estrellas) > p.especiales;
}

/** Al terminar una ronda de cualquier juego. `especial`: la ronda empezó como especial. */
export function registrarRonda(p: ProgresoSesion, juego: JuegoId, estrellas: number, especial = false): ProgresoSesion {
  return conMedallas({
    ...p,
    especiales: especial && hayRondaEspecial(p) ? p.especiales + 1 : p.especiales,
    estrellas: p.estrellas + estrellas,
    juegosJugados: p.juegosJugados.includes(juego) ? p.juegosJugados : [...p.juegosJugados, juego],
    rondasPorJuego: { ...p.rondasPorJuego, [juego]: p.rondasPorJuego[juego] + 1 },
    racha: estrellas === 3 ? p.racha + 1 : 0,
  });
}

/** Al elegir un disfraz en un juego. */
export function elegirDisfraz(p: ProgresoSesion, juego: JuegoId, id: string): ProgresoSesion {
  return conMedallas({
    ...p,
    disfraces: { ...p.disfraces, [juego]: id },
    cambioDisfraz: p.cambioDisfraz || id !== DISFRACES_INICIALES[juego],
  });
}

/** Al cambiar de mundo (solo visual, docs/16). */
export function elegirMundo(p: ProgresoSesion, id: string): ProgresoSesion {
  return { ...p, mundo: id };
}

/** Al terminar de leer una lista de palabras (la presentación). */
export function registrarLectura(p: ProgresoSesion): ProgresoSesion {
  return conMedallas({ ...p, listasLeidas: p.listasLeidas + 1 });
}

/** Estrellas de una ronda según el porcentaje de aciertos. Siempre al menos 1. */
export function estrellasDeRonda(correctas: number, total: number): 1 | 2 | 3 {
  const p = total > 0 ? correctas / total : 0;
  if (p >= 0.9) return 3;
  if (p >= 0.7) return 2;
  return 1;
}

export function nivelDe(estrellas: number): number {
  return Math.floor(estrellas / ESTRELLAS_POR_NIVEL) + 1;
}

/** ¿Se puede usar? Los de nivel, al llegar al nivel; los de premio, al superar las rondas especiales. */
export function disfrazDesbloqueado(d: Disfraz, nivel: number, especiales: number): boolean {
  return d.premio ? especiales >= d.premio : d.nivel <= nivel;
}

export function disfracesDisponibles(juego: JuegoId, nivel: number, especiales = 0): Disfraz[] {
  return DISFRACES[juego].filter((d) => disfrazDesbloqueado(d, nivel, especiales));
}

export interface ResultadoRonda {
  estrellas: 1 | 2 | 3;
  nivelAntes: number;
  nivel: number;
  desbloqueos: Disfraz[]; // de todos los juegos (por nivel)
  especial: boolean; // fue una ronda especial
  premios: Disfraz[]; // disfraces ganados al superar la ronda especial (uno por juego)
  proximaEspecial: boolean; // con esta ronda llegó a un nivel con ronda especial
}

/**
 * `especiales`: rondas especiales superadas antes de esta. `especial`: la ronda empezó como especial.
 * Una ronda especial siempre se supera (al menos 1 estrella), para que nunca sea un castigo.
 */
export function resultadoDeRonda(estrellasSesion: number, correctas: number, total: number, especiales = 0, especial = false): ResultadoRonda {
  const estrellas = estrellasDeRonda(correctas, total);
  const nivelAntes = nivelDe(estrellasSesion);
  const nivel = nivelDe(estrellasSesion + estrellas);
  const todos = Object.values(DISFRACES).flat();
  const desbloqueos = todos.filter((d) => !d.premio && d.nivel > nivelAntes && d.nivel <= nivel);
  const vale = especial && hayRondaEspecial({ estrellas: estrellasSesion, especiales });
  const premios = vale ? todos.filter((d) => d.premio === especiales + 1) : [];
  const despues = { estrellas: estrellasSesion + estrellas, especiales: vale ? especiales + 1 : especiales };
  return { estrellas, nivelAntes, nivel, desbloqueos, especial: vale, premios, proximaEspecial: hayRondaEspecial(despues) };
}
