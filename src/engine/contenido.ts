// Carga los bancos de /content. Quedan dentro de la app, así funcionan sin conexión.

export type Objetivo = 'conciencia-fonologica' | 'decodificacion' | 'comprension' | 'funciones-ejecutivas';

export interface Estimulo {
  id: string;
  texto: string;
  silabas: string[];
  estructura: string;
  tipo: 'silaba' | 'palabra' | 'pseudopalabra';
  frecuencia?: string;
  /** Solo palabras reales: desde qué curso calza el vocabulario (1 = 1°–2°, 3 = 3°–4°, 5 = 5°–6°). */
  curso?: 1 | 3 | 5;
  imagen?: string;
  revisado: boolean;
}

export interface Banco {
  objetivo: Objetivo;
  nivel: number;
  titulo: string;
  nombreCorto: string;
  revisado: boolean;
  estimulos: Estimulo[];
}

/** Sílabas, palabras o pseudopalabras (según el primer estímulo del banco). */
export function tipoDeBanco(b: Banco): Estimulo['tipo'] {
  return b.estimulos[0]?.tipo ?? 'palabra';
}

const archivos = import.meta.glob<Banco>('/content/*/nivel-*.json', { eager: true, import: 'default' });

const bancos: Banco[] = Object.values(archivos).sort((a, b) => a.nivel - b.nivel);

export function obtenerBanco(objetivo: Objetivo, nivel: number): Banco | undefined {
  return bancos.find((b) => b.objetivo === objetivo && b.nivel === nivel);
}

export function nivelesDisponibles(objetivo: Objetivo): Banco[] {
  return bancos.filter((b) => b.objetivo === objetivo);
}

/** Tramo de vocabulario de un curso: 1°–2° → 1, 3°–4° → 3, 5°–6° → 5. */
export function tramoDeCurso(curso: number): 1 | 3 | 5 {
  if (curso <= 2) return 1;
  if (curso <= 4) return 3;
  return 5;
}

export const MINIMO_PARA_CURSO = 16;

/**
 * Palabras acordes al curso (docs/10). Cada palabra real tiene el tramo desde el que calza su
 * vocabulario. Un niño usa las de su tramo y las del tramo anterior:
 * 1°–2° solo tramo 1; 3°–4° tramos 1 y 3; 5°–6° tramos 3 y 5 (sin las más infantiles).
 * Sílabas y pseudopalabras no tienen tramo: se usan todas.
 * Si quedaran muy pocas, se usan todas las que no superan el curso.
 */
export function estimulosParaCurso(estimulos: Estimulo[], curso: number): Estimulo[] {
  if (!estimulos.some((e) => e.curso !== undefined)) return estimulos;
  const tramo = tramoDeCurso(curso);
  const delTramo = estimulos.filter((e) => {
    const c = e.curso ?? 1;
    return c <= tramo && c >= tramo - 2;
  });
  if (delTramo.length >= MINIMO_PARA_CURSO) return delTramo;
  return estimulos.filter((e) => (e.curso ?? 1) <= tramo);
}
