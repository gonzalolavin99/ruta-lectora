// Revisa que los bancos de palabras estén bien armados.
import { describe, expect, it } from 'vitest';
import { estimulosParaCurso, MINIMO_PARA_CURSO, nivelesDisponibles, tramoDeCurso } from './contenido';
import { estructura, normalizar } from './estructura';

const bancos = nivelesDisponibles('decodificacion');

describe('bancos de decodificación', () => {
  it('existen los niveles 1 a 11', () => {
    expect(bancos.map((b) => b.nivel)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  for (const b of bancos) {
    describe(`nivel ${b.nivel}`, () => {
      it('las sílabas unidas forman la palabra', () => {
        for (const e of b.estimulos) expect(e.silabas.join(''), e.id).toBe(normalizar(e.texto));
      });
      it('la estructura coincide con las sílabas', () => {
        for (const e of b.estimulos) expect(e.estructura, e.id).toBe(estructura(e.silabas));
      });
      it('ids únicos y con el formato dec-NN-palabra', () => {
        const ids = b.estimulos.map((e) => e.id);
        expect(new Set(ids).size).toBe(ids.length);
        const nn = String(b.nivel).padStart(2, '0');
        for (const e of b.estimulos) expect(e.id).toBe(`dec-${nn}-${e.texto}`);
      });
      it('las palabras reales tienen tramo de curso (1, 3 o 5); sílabas y pseudopalabras no', () => {
        for (const e of b.estimulos) {
          if (e.tipo === 'palabra') expect([1, 3, 5], e.id).toContain(e.curso);
          else expect(e.curso, e.id).toBeUndefined();
        }
      });
      it('ninguna palabra se repite entre bancos', () => {
        const otros = new Set(bancos.filter((o) => o !== b).flatMap((o) => o.estimulos.map((e) => e.texto)));
        for (const e of b.estimulos) expect(otros.has(e.texto), e.id).toBe(false);
      });
      it('alcanzan palabras para cada curso', () => {
        for (let curso = 1; curso <= 6; curso++) {
          expect(estimulosParaCurso(b.estimulos, curso).length).toBeGreaterThanOrEqual(MINIMO_PARA_CURSO);
        }
      });
      it('todo lo generado está marcado para revisión', () => {
        for (const e of b.estimulos) expect(typeof e.revisado).toBe('boolean');
      });
    });
  }
});

describe('estructura de cada banco', () => {
  const sils = (n: number) => bancos.find((b) => b.nivel === n)!.estimulos.map((e) => [e.id, e.estructura.split('-')] as const);
  it('nivel 3: solo sílabas abiertas CV', () => {
    for (const [id, s] of sils(3)) expect(s.every((x) => x === 'CV'), id).toBe(true);
  });
  it('nivel 5: con sílaba cerrada, sin trabadas ni diptongos', () => {
    for (const [id, s] of sils(5)) {
      expect(s.some((x) => x.endsWith('VC')), id).toBe(true);
      expect(s.some((x) => x.startsWith('CC') || x.includes('VV')), id).toBe(false);
    }
  });
  it('nivel 7: con sílaba trabada, sin diptongos', () => {
    for (const [id, s] of sils(7)) {
      expect(s.some((x) => x.startsWith('CC')), id).toBe(true);
      expect(s.some((x) => x.includes('VV')), id).toBe(false);
    }
  });
  it('nivel 9: sin trabadas', () => {
    for (const [id, s] of sils(9)) expect(s.some((x) => x.startsWith('CC')), id).toBe(false);
  });
  it('nivel 11: 3 sílabas o más', () => {
    for (const [id, s] of sils(11)) expect(s.length, id).toBeGreaterThanOrEqual(3);
  });
});

describe('palabras acordes al curso', () => {
  const nivel3 = bancos.find((b) => b.nivel === 3)!.estimulos;
  it('tramos: 1°–2° → 1, 3°–4° → 3, 5°–6° → 5', () => {
    expect([1, 2, 3, 4, 5, 6].map(tramoDeCurso)).toEqual([1, 1, 3, 3, 5, 5]);
  });
  it('1° básico no ve palabras de tramos mayores', () => {
    expect(estimulosParaCurso(nivel3, 1).every((e) => e.curso === 1)).toBe(true);
  });
  it('3° básico ve tramos 1 y 3', () => {
    const cursos = new Set(estimulosParaCurso(nivel3, 3).map((e) => e.curso));
    expect([...cursos].sort()).toEqual([1, 3]);
  });
  it('6° básico ve tramos 3 y 5, sin las más infantiles', () => {
    const cursos = new Set(estimulosParaCurso(nivel3, 6).map((e) => e.curso));
    expect([...cursos].sort()).toEqual([3, 5]);
  });
  it('pseudopalabras: se usan todas en cualquier curso', () => {
    const nivel4 = bancos.find((b) => b.nivel === 4)!.estimulos;
    expect(estimulosParaCurso(nivel4, 1)).toBe(nivel4);
  });
});

describe('estructura silábica', () => {
  it.each([
    [['ca', 'sa'], 'CV-CV'],
    [['plan', 'ta'], 'CCVC-CV'],
    [['que', 'so'], 'CV-CV'],
    [['chin', 'chi', 'lla'], 'CVC-CV-CV'],
    [['hue', 'vo'], 'VV-CV'],
    [['pin', 'güi', 'no'], 'CVC-CVV-CV'],
    [['ya', 'te'], 'CV-CV'],
    [['muy'], 'CVV'],
  ])('%j → %s', (silabas, esperado) => {
    expect(estructura(silabas)).toBe(esperado);
  });
});
