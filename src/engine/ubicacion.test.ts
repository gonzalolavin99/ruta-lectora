import { describe, expect, it } from 'vitest';
import {
  elegirParaPaso,
  estadoPaso,
  nivelDePartida,
  segundosPromedio,
  siguientePaso,
  sugerenciaParcial,
  type Paso,
} from './ubicacion';

const r = (correcta: boolean) => ({ texto: 'x', correcta, ms: 1000 });
const logrado = (nivel: number): Paso => ({ nivel, respuestas: [r(true), r(true), r(true), r(true)] });
const trabajar = (nivel: number): Paso => ({ nivel, respuestas: [r(true), r(false), r(false)] });

describe('estado de un paso', () => {
  it('4 bien es logrado, aunque haya un error', () => {
    expect(estadoPaso([r(true), r(false), r(true), r(true), r(true)])).toBe('logrado');
  });
  it('2 errores es por trabajar', () => {
    expect(estadoPaso([r(false), r(false)])).toBe('trabajar');
  });
  it('sigue mientras no se decide', () => {
    expect(estadoPaso([r(true), r(false), r(true)])).toBe('sigue');
  });
});

describe('escalera de niveles', () => {
  it('parte según el curso', () => {
    expect(siguientePaso([], nivelDePartida(1), 1, 11)).toEqual({ tipo: 'probar', nivel: 1 });
    expect(siguientePaso([], nivelDePartida(4), 1, 11)).toEqual({ tipo: 'probar', nivel: 7 });
  });
  it('sube cuando logra y para en el primer nivel por trabajar', () => {
    expect(siguientePaso([logrado(7)], 7, 1, 11)).toEqual({ tipo: 'probar', nivel: 8 });
    expect(siguientePaso([logrado(7), trabajar(8)], 7, 1, 11)).toEqual({ tipo: 'listo', nivelSugerido: 8, dominaTodo: false });
  });
  it('baja cuando no logra el nivel de partida', () => {
    expect(siguientePaso([trabajar(5)], 5, 1, 11)).toEqual({ tipo: 'probar', nivel: 4 });
    expect(siguientePaso([trabajar(5), trabajar(4)], 5, 1, 11)).toEqual({ tipo: 'probar', nivel: 3 });
    expect(siguientePaso([trabajar(5), trabajar(4), logrado(3)], 5, 1, 11)).toEqual({ tipo: 'listo', nivelSugerido: 4, dominaTodo: false });
  });
  it('si no logra el nivel 1, sugiere el 1', () => {
    expect(siguientePaso([trabajar(1)], 1, 1, 11)).toEqual({ tipo: 'listo', nivelSugerido: 1, dominaTodo: false });
  });
  it('si logra el último, avisa que domina todo', () => {
    expect(siguientePaso([logrado(10), logrado(11)], 10, 1, 11)).toEqual({ tipo: 'listo', nivelSugerido: 11, dominaTodo: true });
  });
});

describe('terminar antes', () => {
  it('sugiere el nivel más bajo por trabajar', () => {
    expect(sugerenciaParcial([trabajar(7), trabajar(6)], 7, 1, 11)).toBe(6);
  });
  it('sin errores, sugiere el siguiente al más alto logrado', () => {
    expect(sugerenciaParcial([logrado(7), logrado(8)], 7, 1, 11)).toBe(9);
  });
  it('sin pasos terminados, sugiere el de partida', () => {
    expect(sugerenciaParcial([{ nivel: 5, respuestas: [r(true)] }], 5, 1, 11)).toBe(5);
  });
});

describe('palabras del paso', () => {
  it('no repite ni usa las ya leídas', () => {
    const banco = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((texto) => ({ texto }));
    const elegidas = elegirParaPaso(banco, new Set(['a', 'b']));
    expect(elegidas).toHaveLength(5);
    expect(new Set(elegidas.map((e) => e.texto)).size).toBe(5);
    expect(elegidas.some((e) => e.texto === 'a' || e.texto === 'b')).toBe(false);
  });
  it('promedio de segundos', () => {
    expect(segundosPromedio([{ texto: 'x', correcta: true, ms: 1500 }, { texto: 'y', correcta: true, ms: 2600 }])).toBe(2.1);
  });
});
