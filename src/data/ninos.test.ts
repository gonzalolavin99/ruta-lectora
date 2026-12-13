import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { progresoInicial, registrarRonda } from '../sesion/progreso';
import { db } from './db';
import {
  borrarNino,
  cambiarNino,
  crearNino,
  guardarProgresoNino,
  guardarUbicacionNino,
  guardarUltimaLista,
  guardarVelocidadNino,
  limpiarApodo,
  listarNinos,
  nuevoNino,
  ordenarNinos,
  progresoDe,
  velocidadDeNino,
} from './ninos';

beforeEach(async () => {
  await db.ninos.clear();
});

describe('perfiles de niños (funciones puras)', () => {
  it('limpia el apodo: sin espacios de más y con largo máximo', () => {
    expect(limpiarApodo('  Mati   L  ')).toBe('Mati L');
    expect(limpiarApodo('Un apodo larguísimo de verdad').length).toBe(14);
  });

  it('un niño nuevo parte con progreso y velocidades vacías', () => {
    const n = nuevoNino(' Sofi ', '🐼', 2, 1000);
    expect(n.apodo).toBe('Sofi');
    expect(n.curso).toBe(2);
    expect(n.progreso).toEqual(progresoInicial());
    expect(n.velocidades).toEqual({});
    expect(n.ultimaVez).toBe(1000);
  });

  it('completa un progreso guardado con campos que faltan (versiones antiguas)', () => {
    const n = nuevoNino('A', '🦊', 1);
    const viejo = { estrellas: 7, medallas: ['racha'], disfraces: { basket: 'futbol' } } as unknown as typeof n.progreso;
    const p = progresoDe({ ...n, progreso: viejo });
    expect(p.estrellas).toBe(7);
    expect(p.medallas).toEqual(['racha']);
    expect(p.disfraces.basket).toBe('futbol');
    expect(p.disfraces.turbo).toBe('auto');
    expect(p.rondasPorJuego.memoria).toBe(0);
  });

  it('la velocidad es la del niño, o la de por defecto si no tiene', () => {
    const n = { ...nuevoNino('A', '🦊', 1), velocidades: { basket: 6 }, velocidadesFijas: { basket: true } };
    expect(velocidadDeNino(n, 'basket', 1)).toEqual({ velocidad: 6, fija: true });
    expect(velocidadDeNino(n, 'crash', 3)).toEqual({ velocidad: 3, fija: false });
  });

  it('ordena con el que jugó más recién primero', () => {
    const a = nuevoNino('A', '🦊', 1, 10);
    const b = nuevoNino('B', '🐼', 1, 30);
    const c = nuevoNino('C', '🐯', 1, 20);
    expect(ordenarNinos([a, b, c]).map((n) => n.apodo)).toEqual(['B', 'C', 'A']);
  });
});

describe('perfiles de niños (guardado en el aparato)', () => {
  it('crea, cambia y borra', async () => {
    const n = await crearNino('Mati', '🦊', 3);
    expect((await listarNinos()).map((x) => x.apodo)).toEqual(['Mati']);
    await cambiarNino(n.id, { curso: 4, apodo: 'Mati L' });
    expect(await db.ninos.get(n.id)).toMatchObject({ curso: 4, apodo: 'Mati L' });
    await borrarNino(n.id);
    expect(await listarNinos()).toEqual([]);
  });

  it('guarda progreso, velocidad, ubicación y última lista', async () => {
    const n = await crearNino('Sofi', '🐼', 1);
    const progreso = registrarRonda(progresoInicial(), 'basket', 3);
    await guardarProgresoNino(n.id, progreso);
    await guardarVelocidadNino(n.id, 'turbo', 5, true);
    await guardarVelocidadNino(n.id, 'basket', 2, false);
    await guardarUbicacionNino(n.id, { nivel: 7, pasos: [{ nivel: 7, bien: 7, total: 10, errores: ['pato', 'mesa', 'sapo'], segundos: 2.1 }] });
    await guardarUltimaLista(n.id, 5);
    const guardado = (await db.ninos.get(n.id))!;
    expect(progresoDe(guardado).estrellas).toBe(3);
    expect(guardado.progreso.medallas).toContain('perfecto');
    expect(guardado.velocidades).toEqual({ turbo: 5, basket: 2 });
    expect(guardado.velocidadesFijas).toEqual({ turbo: true, basket: false });
    expect(guardado.ubicacion?.nivel).toBe(7);
    expect(guardado.ubicacion?.pasos?.[0]).toMatchObject({ bien: 7, total: 10, errores: ['pato', 'mesa', 'sapo'] });
    expect(guardado.ultimaLista).toBe(5);
  });
});
