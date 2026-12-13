import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { estimulosParaCurso, nivelesDisponibles, tipoDeBanco, type Banco, type Estimulo } from '../engine/contenido';
import type { ResultadoUbicacion } from '../data/db';
import {
  elegirParaPaso,
  estadoDe,
  estadoPaso,
  nivelDePartida,
  segundosPromedio,
  siguientePaso,
  sugerenciaParcial,
  type Paso,
} from '../engine/ubicacion';
import { PalabraColoreada } from '../ui/PalabraColoreada';

interface Props {
  curso: number;
  apodo?: string; // niño elegido (si hay perfil)
  alJugar: (nivel: number) => void;
  alResultado?: (r: Omit<ResultadoUbicacion, 'fecha'>) => void; // con perfil, se guarda el resultado (docs/08, docs/11)
  alVolver: () => void;
}

const NOMBRE_TIPO: Record<Estimulo['tipo'], string> = {
  silaba: 'sílabas',
  palabra: 'palabras',
  pseudopalabra: 'pseudopalabras',
};

function nombreNivel(b: Banco): string {
  return `${b.nombreCorto} · ${NOMBRE_TIPO[tipoDeBanco(b)]}`;
}

interface PasoEnCurso extends Paso {
  palabras: Estimulo[];
}

interface Estado {
  hechos: Paso[];
  actual: PasoEnCurso | null;
  resultado: { nivel: number; dominaTodo: boolean; parcial: boolean } | null;
}

// Evaluación de ubicación (fase 5): el niño lee en voz alta, la fono marca ✓ / ✗,
// y la app sube o baja de nivel hasta encontrar dónde conviene trabajar.
// Sin perfil no se guarda nada; con perfil se guarda el resultado completo.
// Los colores de p/b/d van siempre apagados aquí (pedido de Fran, 13 dic 2026).
export function EvaluacionUbicacion({ curso, apodo, alJugar, alResultado, alVolver }: Props) {
  const bancos = useMemo(() => nivelesDisponibles('decodificacion'), []);
  const min = bancos[0].nivel;
  const max = bancos[bancos.length - 1].nivel;
  const partida = nivelDePartida(curso);
  const banco = useCallback((nivel: number) => bancos.find((b) => b.nivel === nivel)!, [bancos]);
  const usados = useRef(new Set<string>());

  const empezarPaso = useCallback(
    (nivel: number): PasoEnCurso => {
      const palabras = elegirParaPaso(estimulosParaCurso(banco(nivel).estimulos, curso), usados.current);
      palabras.forEach((p) => usados.current.add(p.texto));
      return { nivel, palabras, respuestas: [] };
    },
    [banco, curso],
  );

  const [estado, setEstado] = useState<Estado>(() => ({
    hechos: [],
    actual: empezarPaso(Math.min(max, Math.max(min, partida))),
    resultado: null,
  }));
  const inicio = useRef(performance.now());

  const { actual, hechos, resultado } = estado;
  const palabra = actual?.palabras[actual.respuestas.length];

  // Avisa una sola vez el resultado (para guardarlo en el perfil del niño).
  const avisado = useRef(false);
  useEffect(() => {
    if (resultado && !avisado.current) {
      avisado.current = true;
      alResultado?.({
        nivel: resultado.nivel,
        parcial: resultado.parcial,
        pasos: hechos.map((p) => ({
          nivel: p.nivel,
          bien: p.respuestas.filter((x) => x.correcta).length,
          total: p.respuestas.length,
          errores: p.respuestas.filter((x) => !x.correcta).map((x) => x.texto),
          segundos: segundosPromedio(p.respuestas),
        })),
      });
    }
  }, [resultado, hechos, alResultado]);

  const marcar = useCallback(
    (correcta: boolean) => {
      if (!actual || !palabra) return;
      const ms = Math.round(performance.now() - inicio.current);
      inicio.current = performance.now();
      const respuestas = [...actual.respuestas, { texto: palabra.texto, correcta, ms }];
      const quedan = respuestas.length < actual.palabras.length;
      if (estadoPaso(respuestas, actual.palabras.length) === 'sigue' && quedan) {
        setEstado({ ...estado, actual: { ...actual, respuestas } });
        return;
      }
      const pasos = [...hechos, { nivel: actual.nivel, respuestas, total: actual.palabras.length }];
      const sig = siguientePaso(pasos, partida, min, max);
      if (sig.tipo === 'listo') {
        setEstado({ hechos: pasos, actual: null, resultado: { nivel: sig.nivelSugerido, dominaTodo: sig.dominaTodo, parcial: false } });
      } else {
        setEstado({ hechos: pasos, actual: empezarPaso(sig.nivel), resultado: null });
      }
    },
    [actual, palabra, hechos, estado, partida, min, max, empezarPaso],
  );

  const terminar = () => {
    const pasos = actual && actual.respuestas.length ? [...hechos, { nivel: actual.nivel, respuestas: actual.respuestas, total: actual.palabras.length }] : hechos;
    setEstado({ hechos: pasos, actual: null, resultado: { nivel: sugerenciaParcial(pasos, partida, min, max), dominaTodo: false, parcial: true } });
  };

  // En el Mac: flecha derecha = leyó bien; flecha izquierda = con error (igual que Turbo).
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        marcar(true);
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault();
        marcar(false);
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [marcar]);

  // En desarrollo, para probar sin tocar: window.__ubicacion.marcar(true)
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __ubicacion?: unknown }).__ubicacion = { marcar };
  }, [marcar]);

  if (resultado) {
    const sugerido = banco(resultado.nivel);
    return (
      <div className="pantalla">
        <header className="cabecera">
          <button className="boton boton-secundario" onClick={alVolver}>← Volver</button>
        </header>
        <main className="centrada">
          <div className="tarjeta ubicacion-resultado">
            <p className="ubicacion-etiqueta">Nivel sugerido</p>
            <h2>{nombreNivel(sugerido)}</h2>
            <p className="ubicacion-detalle">
              {resultado.dominaTodo
                ? 'Leyó bien hasta el último nivel.'
                : resultado.parcial
                  ? 'Evaluación terminada antes: tómalo como referencia.'
                  : sugerido.titulo}
            </p>
            {hechos.length > 0 && (
              <table className="ubicacion-tabla">
                <tbody>
                  {hechos.map((p) => {
                    const e = estadoDe(p);
                    const bien = p.respuestas.filter((x) => x.correcta).length;
                    const errores = p.respuestas.filter((x) => !x.correcta).map((x) => x.texto);
                    return (
                      <tr key={p.nivel}>
                        <td>{nombreNivel(banco(p.nivel))}</td>
                        <td className={e === 'logrado' ? 'ubicacion-ok' : e === 'trabajar' ? 'ubicacion-trabajar' : ''}>
                          {e === 'logrado' ? '✓ Logrado' : e === 'trabajar' ? 'Por trabajar' : 'Sin terminar'} ({bien}/{p.respuestas.length})
                        </td>
                        <td className="ubicacion-errores">{errores.length ? `✗ ${errores.join(', ')}` : ''}</td>
                        <td className="ubicacion-tiempo">{segundosPromedio(p.respuestas).toLocaleString('es-CL')} s</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <p className="ubicacion-guardado">
              {apodo ? `Guardado en el perfil de ${apodo}.` : 'Sin perfil: este resultado no se guarda.'}
            </p>
            <div className="fila">
              <button className="boton boton-grande" onClick={() => alJugar(resultado.nivel)}>Jugar con este nivel ▶</button>
              <button className="boton boton-secundario" onClick={alVolver}>Elegir otro</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!actual || !palabra) return null;
  return (
    <div className="pantalla ubicacion">
      <header className="cabecera">
        <button className="boton boton-secundario" onClick={alVolver}>← Volver</button>
        <div className="ubicacion-nivel" aria-label="Nivel que se está probando">
          🧭 {nombreNivel(banco(actual.nivel))}
          <div className="progreso">
            {actual.palabras.map((p, i) => (
              <span key={p.id} className={i < actual.respuestas.length ? 'paso hecho' : i === actual.respuestas.length ? 'paso actual' : 'paso'} />
            ))}
          </div>
        </div>
        <button className="boton boton-secundario" onClick={terminar}>Terminar</button>
      </header>

      <main className="centrada">
        <p className="titulo-seccion">Lee en voz alta</p>
        <div key={palabra.id} className="tarjeta-palabra ubicacion-palabra">
          <span>
            <PalabraColoreada texto={palabra.texto} activo={false} />
          </span>
        </div>
      </main>

      <div className="turbo-fono ubicacion-fono" aria-label="Botones de la fonoaudióloga">
        <button className="boton-fono bien" onClick={() => marcar(true)} aria-label="Leyó bien">✓</button>
        <button className="boton-fono error" onClick={() => marcar(false)} aria-label="Leyó con error o no sabe">✗</button>
      </div>
    </div>
  );
}
