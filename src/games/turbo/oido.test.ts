import { describe, expect, it } from 'vitest';
import type { Estimulo } from '../../engine/contenido';
import { combinar, evaluarEscucha, listaEscuchable, normalizar } from './oido';

const est = (texto: string, tipo: Estimulo['tipo']): Estimulo => ({
  id: texto,
  texto,
  silabas: [texto],
  estructura: 'CV',
  tipo,
  revisado: true,
});

describe('Modo escucha', () => {
  it('normaliza tildes, mayúsculas y signos', () => {
    expect(normalizar('¡Pelóta!')).toBe('pelota');
    expect(normalizar('  Murciélago,  ')).toBe('murcielago');
  });

  it('propone ✓ si oyó la palabra, aunque venga con más palabras', () => {
    expect(evaluarEscucha('pelota', ['la pelota'], false)).toEqual({ tipo: 'bien' });
    expect(evaluarEscucha('brújula', ['Brujula'], true)).toEqual({ tipo: 'bien' });
  });

  it('acepta la palabra leída en dos trozos (silabeo)', () => {
    expect(evaluarEscucha('pelota', ['pe lota'], true)).toEqual({ tipo: 'bien' });
    expect(evaluarEscucha('camino', ['eh ca mino'], true)).toEqual({ tipo: 'bien' });
  });

  it('mira todas las alternativas del reconocimiento', () => {
    expect(evaluarEscucha('nube', ['nueve', 'nube'], true)).toEqual({ tipo: 'bien' });
  });

  it('propone ✗ solo cuando el resultado es definitivo', () => {
    expect(evaluarEscucha('pelota', ['peleta'], false)).toBeNull();
    expect(evaluarEscucha('pelota', ['peleta'], true)).toEqual({ tipo: 'error', oido: 'peleta' });
    expect(evaluarEscucha('pelota', ['', '  '], true)).toBeNull();
  });

  it('un ✓ no se cambia por ✗ en la misma palabra', () => {
    expect(combinar({ tipo: 'bien' }, { tipo: 'error', oido: 'x' })).toEqual({ tipo: 'bien' });
    expect(combinar({ tipo: 'error', oido: 'x' }, { tipo: 'bien' })).toEqual({ tipo: 'bien' });
    expect(combinar(null, null)).toBeNull();
  });

  it('solo se ofrece con listas de palabras reales', () => {
    expect(listaEscuchable([est('casa', 'palabra'), est('sol', 'palabra')])).toBe(true);
    expect(listaEscuchable([est('lami', 'pseudopalabra')])).toBe(false);
    expect(listaEscuchable([est('ma', 'silaba')])).toBe(false);
    expect(listaEscuchable([])).toBe(false);
  });
});
