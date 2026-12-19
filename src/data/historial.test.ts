import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, type RondaHistorial } from './db';
import {
  avancePorJuego,
  borrarHistorial,
  claveDia,
  guardarRonda,
  leerHistorial,
  nombreJuego,
  palabrasDificiles,
  porDia,
  porcentaje,
  sinRepetir,
} from './historial';
import { borrarNino, crearNino } from './ninos';

const dia = (d: number, h = 10) => new Date(2026, 11, d, h).getTime();

function ronda(cambios: Partial<RondaHistorial>): RondaHistorial {
  return { ninoId: 'n1', fecha: dia(18), juego: 'basket', lista: 3, curso: 2, bien: 8, total: 10, errores: [], velocidad: 2, estrellas: 2, ...cambios };
}

beforeEach(async () => {
  await db.historial.clear();
  await db.ninos.clear();
});

describe('historial (funciones puras)', () => {
  it('porcentaje redondeado y sin respuestas = null', () => {
    expect(porcentaje(2, 3)).toBe(67);
    expect(porcentaje(0, 0)).toBeNull();
  });

  it('clave de día en la hora del aparato', () => {
    expect(claveDia(dia(5, 23))).toBe('2026-12-05');
  });

  it('nombre del juego con el modo de Turbo', () => {
    expect(nombreJuego('turbo', 'voz')).toBe('Turbo voz alta');
    expect(nombreJuego('memoria')).toBe('Memoria');
  });

  it('agrupa por día, el más reciente primero, y suma aciertos', () => {
    const dias = porDia([ronda({ fecha: dia(17) }), ronda({ fecha: dia(18, 9), bien: 5 }), ronda({ fecha: dia(18, 11), bien: 10 })]);
    expect(dias.map((d) => d.clave)).toEqual(['2026-12-18', '2026-12-17']);
    expect(dias[0]).toMatchObject({ bien: 15, total: 20 });
    expect(dias[0].rondas[0].bien).toBe(10); // la de las 11 primero
  });

  it('palabras difíciles: cuenta en cuántas rondas falló, desde una fecha', () => {
    const rondas = [
      ronda({ fecha: dia(1), errores: ['vieja'] }),
      ronda({ fecha: dia(17), errores: ['pato', 'bota'] }),
      ronda({ fecha: dia(18), errores: ['pato'] }),
    ];
    expect(palabrasDificiles(rondas, dia(10))).toEqual([
      { texto: 'pato', veces: 2 },
      { texto: 'bota', veces: 1 },
    ]);
    expect(palabrasDificiles(rondas).map((p) => p.texto)).toContain('vieja');
  });

  it('avance por juego: % por día, separando los modos de Turbo, del más antiguo al más nuevo', () => {
    const rondas = [
      ronda({ juego: 'turbo', modo: 'voz', fecha: dia(18), bien: 9, total: 10 }),
      ronda({ juego: 'turbo', modo: 'voz', fecha: dia(16), bien: 6, total: 10 }),
      ronda({ juego: 'turbo', modo: 'elegir', fecha: dia(18), bien: 3, total: 4 }),
      ronda({ juego: 'basket', fecha: dia(18), bien: 7, total: 10 }),
    ];
    const avance = avancePorJuego(rondas);
    expect(avance.map((a) => a.clave)).toEqual(['basket', 'turbo:voz', 'turbo:elegir']);
    expect(avance[1].puntos.map((p) => p.porcentaje)).toEqual([60, 90]);
  });

  it('avance: solo los últimos días pedidos', () => {
    const rondas = [1, 2, 3, 4, 5, 6, 7].map((d) => ronda({ fecha: dia(d), bien: d, total: 10 }));
    expect(avancePorJuego(rondas, 5)[0].puntos.map((p) => p.porcentaje)).toEqual([30, 40, 50, 60, 70]);
  });

  it('sin repetir palabras', () => {
    expect(sinRepetir(['a', 'b', 'a'])).toEqual(['a', 'b']);
  });
});

describe('historial (guardado)', () => {
  it('guarda rondas por niño, sin palabras repetidas, y las lee la más reciente primero', async () => {
    await guardarRonda({ ninoId: 'n1', juego: 'crash', lista: 2, curso: 1, bien: 3, total: 5, errores: ['sol', 'sol', 'mar'], velocidad: 1, estrellas: 1 }, dia(17));
    await guardarRonda({ ninoId: 'n1', juego: 'memoria', lista: 2, curso: 1, bien: 6, total: 6, errores: [], velocidad: 3, estrellas: 3 }, dia(18));
    await guardarRonda({ ninoId: 'otro', juego: 'basket', lista: 2, curso: 1, bien: 1, total: 1, errores: [], velocidad: 1, estrellas: 1 }, dia(18));
    const h = await leerHistorial('n1');
    expect(h.map((r) => r.juego)).toEqual(['memoria', 'crash']);
    expect(h[1].errores).toEqual(['sol', 'mar']);
    await borrarHistorial('n1');
    expect(await leerHistorial('n1')).toEqual([]);
    expect(await leerHistorial('otro')).toHaveLength(1);
  });

  it('al borrar un niño se borra su historial', async () => {
    const nino = await crearNino('Mati', '🐼', 2);
    await guardarRonda({ ninoId: nino.id, juego: 'basket', lista: 1, curso: 2, bien: 1, total: 2, errores: ['pato'], velocidad: 1, estrellas: 1 });
    await borrarNino(nino.id);
    expect(await leerHistorial(nino.id)).toEqual([]);
    expect(await db.ninos.count()).toBe(0);
  });
});
