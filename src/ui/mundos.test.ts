import { describe, expect, it } from 'vitest';
import { MUNDOS, mundoDe, mundosDeCurso, siguienteMundo, temaConMundo } from './mundos';
import { TEMAS } from './tema';

describe('mundos por curso (docs/16)', () => {
  it('cada tramo tiene 2 mundos y los ids no se repiten', () => {
    expect(mundosDeCurso(1).map((m) => m.id)).toEqual(['bosque', 'chiloe']);
    expect(mundosDeCurso(4).map((m) => m.id)).toEqual(['atacama', 'patagonia']);
    expect(mundosDeCurso(6).map((m) => m.id)).toEqual(['skate', 'orbital']);
    expect(new Set(MUNDOS.map((m) => m.id)).size).toBe(MUNDOS.length);
  });

  it('sin elegir, o si el elegido es de otro curso, usa el primero del curso', () => {
    expect(mundoDe(2).id).toBe('bosque');
    expect(mundoDe(2, 'skate').id).toBe('bosque');
    expect(mundoDe(5, 'orbital').id).toBe('orbital');
  });

  it('el botón va pasando por los mundos del curso y vuelve al primero', () => {
    expect(siguienteMundo(3, 'atacama').id).toBe('patagonia');
    expect(siguienteMundo(3, 'patagonia').id).toBe('atacama');
    expect(siguienteMundo(3).id).toBe('atacama');
  });

  it('solo cambia los colores del fondo de la cancha, el resto del tema queda igual', () => {
    const tema = TEMAS.aventura;
    const t = temaConMundo(tema, mundoDe(3, 'atacama'));
    expect(t.cancha.pared).toBe('#FCE6C4');
    expect(t.cancha.aro).toBe(tema.cancha.aro);
    expect(t.primary).toBe(tema.primary);
  });

  it('cada mundo tiene 6 adornos y colores claros', () => {
    for (const m of MUNDOS) {
      expect(m.adornos).toHaveLength(6);
      for (const c of [...m.fondo, m.cancha.pared!]) {
        const n = parseInt(c.slice(1), 16);
        const luz = (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
        expect(luz, `${m.id} ${c}`).toBeGreaterThan(180); // nunca oscuro
      }
    }
  });
});
