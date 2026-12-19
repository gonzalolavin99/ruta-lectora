import { describe, expect, it } from 'vitest';
import { armarRonda, CASOS, CASOS_POR_RONDA, casosParaCurso, GRUPOS, opcionesDe, tramoDe, urlPictograma } from './casos';

describe('Detective: banco de oraciones (docs/15)', () => {
  it('cada oración tiene su grupo y su palabra clave escrita en la oración', () => {
    for (const c of CASOS) {
      const g = GRUPOS.find((x) => x.id === c.grupo);
      expect(g, c.texto).toBeDefined();
      expect(Object.keys(g!.palabras)).toContain(c.clave);
      expect(c.texto.toLowerCase()).toContain(c.clave.toLowerCase());
      expect(c.revisado).toBe(false);
    }
  });

  it('cada grupo tiene 4 palabras con dibujo distinto', () => {
    for (const g of GRUPOS) {
      const ids = Object.values(g.palabras);
      expect(ids).toHaveLength(4);
      expect(new Set(ids).size).toBe(4);
    }
  });

  it('las otras palabras del grupo no aparecen en la oración (no hay dos respuestas)', () => {
    for (const c of CASOS) {
      const g = GRUPOS.find((x) => x.id === c.grupo)!;
      for (const otra of Object.keys(g.palabras).filter((p) => p !== c.clave)) {
        expect(c.texto.toLowerCase().split(/[^a-záéíóúñü]+/)).not.toContain(otra);
      }
    }
  });

  it('por curso: 1° y 2° solo lo más simple; 5° y 6° todo', () => {
    expect(tramoDe(2)).toBe(1);
    expect(tramoDe(4)).toBe(3);
    expect(casosParaCurso(1).every((c) => GRUPOS.find((g) => g.id === c.grupo)!.curso === 1)).toBe(true);
    expect(casosParaCurso(6)).toHaveLength(CASOS.length);
    expect(casosParaCurso(1).length).toBeGreaterThanOrEqual(CASOS_POR_RONDA);
  });

  it('una ronda trae 8 oraciones distintas, sin dos seguidas del mismo grupo', () => {
    const ronda = armarRonda(3);
    expect(ronda).toHaveLength(CASOS_POR_RONDA);
    expect(new Set(ronda.map((c) => c.texto)).size).toBe(CASOS_POR_RONDA);
    for (let i = 1; i < ronda.length; i++) expect(ronda[i].grupo).not.toBe(ronda[i - 1].grupo);
  });

  it('las opciones incluyen la palabra clave y respetan la cantidad', () => {
    const caso = CASOS[0];
    for (const n of [1, 2, 3, 4, 9]) {
      const op = opcionesDe(caso, n);
      expect(op.length).toBe(Math.max(2, Math.min(4, n)));
      expect(op.map((o) => o.palabra)).toContain(caso.clave);
    }
    expect(urlPictograma(3384)).toBe('https://static.arasaac.org/pictograms/3384/3384_500.png');
  });
});
