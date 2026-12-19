// Turbo: carrera de lectura contra un rival. Aparece una palabra por un momento y se tapa.
//   - Bien leída  → el niño avanza mucho (con turbo ⚡) y el rival un poco.
//   - Con error   → el rival avanza mucho y el niño un poco (ver avance.ts).
// El paisaje corre mientras dura la carrera. Gana el primero que llega a la meta (10 pasos):
// si es el niño, celebración en la pista y luego podio con copa.
// Personajes: auto (carretera), delfín (mar), cohete (espacio). Dos modos:
//   - "Leo en voz alta": la fonoaudióloga marca ✓ / ✗ (botones grandes abajo o flechas → ← en el Mac).
//   - "Elijo la palabra": al taparse, el niño elige entre 3 cuál vio.
// Modo escucha (docs/12, opcional, solo palabras reales): en "voz alta" la app escucha y PROPONE ✓ o ✗
// (resalta el botón); la fono siempre decide.

import { useCallback, useEffect, useRef, useState } from 'react';
import { registrarRespuesta, type EstadoAdaptativo } from '../../engine/adaptativo';
import type { Estimulo } from '../../engine/contenido';
import { DISFRACES, nivelDe, resultadoDeRonda, type ResultadoRonda } from '../../sesion/progreso';
import { FAMILIA_FUENTE } from '../../ui/tema';
import { PalabraColoreada } from '../../ui/PalabraColoreada';
import { FinDeRonda, type PropsJuego } from '../comun/JuegoArcade';
import { AvisoEspecial, ControlVelocidad, SelectorDisfraz } from '../comun/ui';
import { VELOCIDAD_MAX, VELOCIDAD_MIN } from '../comun/velocidad';
import { avanzar, ganador, PASOS_META, type Pasos } from './avance';
import { Carrera, Podio } from './carrera';
import { barajar, exposicionMs, opcionesElegir } from './exposicion';
import { hayReconocimiento, Microfono } from './microfono';
import { combinar, evaluarEscucha, listaEscuchable, type Sugerencia } from './oido';

type Modo = 'voz' | 'elegir';
type Fase = 'modo' | 'mostrando' | 'tapada' | 'revision' | 'meta' | 'fin';

interface Props extends Omit<PropsJuego, 'regla' | 'sonido'> {
  banco: Estimulo[]; // banco completo, para las opciones del modo "Elige"
}

const TAMANO_BLOQUE = 10;

// Se recuerda mientras la app esté abierta (al cambiar de juego o de lista no hay que volver a activarlo).
let escucharRecordado = false;

export function Turbo(props: Props) {
  const { fuente, colorearLetras, palabras, banco, alCambiarVelocidad } = props;
  const estadoRef = useRef<EstadoAdaptativo>({
    nivel: props.velocidadInicial,
    fijado: props.velocidadFijaInicial,
    refuerzo: false,
    bloque: [],
  });
  const [velocidad, setVelocidad] = useState(props.velocidadInicial);
  const [fija, setFija] = useState(props.velocidadFijaInicial);
  const [modo, setModo] = useState<Modo | null>(null);
  const [fase, setFase] = useState<Fase>('modo');
  const [cola, setCola] = useState<Estimulo[]>(() => barajar(palabras));
  const [indice, setIndice] = useState(0); // palabras mostradas (la cola se recorre en círculo)
  const [pasos, setPasos] = useState<Pasos>({ nino: 0, rival: 0 });
  const pasosRef = useRef<Pasos>({ nino: 0, rival: 0 });
  const conteoRef = useRef({ bien: 0, error: 0 });
  const erroresRef = useRef<string[]>([]); // palabras con error, para el historial (docs/13)
  const [conteo, setConteo] = useState({ bien: 0, error: 0 });
  const [opciones, setOpciones] = useState<Estimulo[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [turbo, setTurbo] = useState(0); // cambia en cada acierto para repetir la animación
  const [resultado, setResultado] = useState<ResultadoRonda | null>(null);
  const [especial, setEspecial] = useState(false);
  const especialRef = useRef(false);
  const inicioRef = useRef(0);
  const [segundos, setSegundos] = useState(0);
  const puedeEscuchar = hayReconocimiento();
  const listaOk = listaEscuchable(palabras);
  const [escuchar, setEscuchar] = useState(escucharRecordado);
  const escuchando = escuchar && puedeEscuchar && listaOk && modo === 'voz';
  const [sugerencia, setSugerencia] = useState<Sugerencia>(null);
  const [avisoMicrofono, setAvisoMicrofono] = useState(false);
  const microfonoRef = useRef<Microfono | null>(null);
  const oirRef = useRef<(alternativas: string[], definitivo: boolean) => void>(() => {});

  const palabra = cola[indice % cola.length];
  const familia = FAMILIA_FUENTE[fuente];
  const personaje = DISFRACES.turbo.find((d) => d.id === props.disfraz)?.id ?? 'auto';
  const nivelSesion = nivelDe(props.estrellasSesion);
  const llegada = ganador(pasos);
  const gano = llegada === 'nino';

  const fijarVelocidad = useCallback(
    (estado: EstadoAdaptativo) => {
      estadoRef.current = estado;
      setVelocidad(estado.nivel);
      setFija(estado.fijado);
      alCambiarVelocidad(estado.nivel, estado.fijado);
    },
    [alCambiarVelocidad],
  );

  const alternarEscuchar = () => {
    escucharRecordado = !escuchar;
    setEscuchar(!escuchar);
    setAvisoMicrofono(false);
  };

  // El micrófono se enciende dentro del toque en "Leo en voz alta" (Safari lo exige) y se apaga al terminar.
  const encenderMicrofono = () => {
    if (!microfonoRef.current) {
      microfonoRef.current = new Microfono(
        (alternativas, definitivo) => oirRef.current(alternativas, definitivo),
        () => {
          escucharRecordado = false;
          setEscuchar(false);
          setAvisoMicrofono(true);
          setSugerencia(null);
        },
      );
    }
    microfonoRef.current.iniciar();
  };
  const apagarMicrofono = () => microfonoRef.current?.detener();
  useEffect(() => () => microfonoRef.current?.detener(), []);

  const empezar = (m: Modo) => {
    if (m === 'voz' && escuchar && puedeEscuchar && listaOk) encenderMicrofono();
    setSugerencia(null);
    setModo(m);
    setCola(barajar(palabras));
    setIndice(0);
    pasosRef.current = { nino: 0, rival: 0 };
    setPasos(pasosRef.current);
    conteoRef.current = { bien: 0, error: 0 };
    erroresRef.current = [];
    setConteo(conteoRef.current);
    setResultado(null);
    inicioRef.current = performance.now();
    setFase('mostrando');
    // Si la ronda es especial se decide al empezarla (docs/14).
    especialRef.current = props.rondaEspecial;
    setEspecial(props.rondaEspecial);
  };

  // Modo escucha: cada palabra nueva parte sin sugerencia; se ignora lo oído en el primer instante
  // (puede ser el final de la palabra anterior).
  const cambioRef = useRef(0);
  useEffect(() => {
    if (fase === 'mostrando') {
      setSugerencia(null);
      cambioRef.current = performance.now();
    }
    if (fase === 'meta' || fase === 'fin' || fase === 'modo') apagarMicrofono();
  }, [fase, indice]);
  oirRef.current = (alternativas, definitivo) => {
    if (!escuchando || (fase !== 'mostrando' && fase !== 'tapada') || !palabra) return;
    if (performance.now() - cambioRef.current < 250) return;
    const nueva = evaluarEscucha(palabra.texto, alternativas, definitivo);
    setSugerencia((actual) => combinar(actual, nueva));
  };

  // Después del tiempo de exposición, la palabra se tapa.
  useEffect(() => {
    if (fase !== 'mostrando') return;
    const id = setTimeout(() => {
      if (modo === 'elegir') setOpciones(opcionesElegir(palabra, palabras, banco));
      setFase('tapada');
    }, exposicionMs(estadoRef.current.nivel));
    return () => clearTimeout(id);
  }, [fase, indice, modo, palabra, palabras, banco]);

  // Al llegar alguien a la meta: ver el cruce (y la celebración si ganó el niño) y luego el podio.
  useEffect(() => {
    if (fase !== 'meta') return;
    const id = setTimeout(() => setFase('fin'), gano ? 2600 : 1400);
    return () => clearTimeout(id);
  }, [fase, gano]);

  const siguiente = useCallback(() => {
    setElegida(null);
    if (ganador(pasosRef.current)) {
      setSegundos(Math.round((performance.now() - inicioRef.current) / 1000));
      const { bien, error } = conteoRef.current;
      const r = resultadoDeRonda(props.estrellasSesion, bien, bien + error, props.especialesSesion, especialRef.current);
      setResultado(r);
      props.alSumarEstrellas(r.estrellas, especialRef.current);
      props.alTerminarRonda({
        bien,
        total: bien + error,
        errores: erroresRef.current,
        velocidad: estadoRef.current.nivel,
        estrellas: r.estrellas,
        modo: modo ?? undefined,
        segundos: Math.round((performance.now() - inicioRef.current) / 1000),
      });
      setFase('meta');
    } else {
      setIndice((i) => i + 1);
      setFase('mostrando');
    }
  }, [props, modo]);

  const registrar = useCallback(
    (correcta: boolean, texto: string) => {
      if (!correcta) erroresRef.current.push(texto);
      pasosRef.current = avanzar(pasosRef.current, correcta);
      setPasos(pasosRef.current);
      const c = conteoRef.current;
      conteoRef.current = correcta ? { ...c, bien: c.bien + 1 } : { ...c, error: c.error + 1 };
      setConteo(conteoRef.current);
      if (correcta) setTurbo((t) => t + 1);
      const anterior = estadoRef.current.nivel;
      const { estado } = registrarRespuesta(estadoRef.current, correcta, {
        tamanoBloque: TAMANO_BLOQUE,
        min: VELOCIDAD_MIN,
        max: VELOCIDAD_MAX,
      });
      if (estado.nivel !== anterior) fijarVelocidad(estado);
      else estadoRef.current = estado;
    },
    [fijarVelocidad],
  );

  // Modo voz: la fonoaudióloga marca (se puede marcar apenas el niño termina de leer).
  const marcar = useCallback(
    (correcta: boolean) => {
      if (modo !== 'voz' || (fase !== 'mostrando' && fase !== 'tapada')) return;
      registrar(correcta, palabra.texto);
      setSugerencia(null);
      siguiente();
    },
    [modo, fase, registrar, siguiente, palabra],
  );

  // Modo elegir: el niño toca una opción. Si se equivoca, se marca la correcta un momento.
  const elegir = (opcion: Estimulo) => {
    if (fase !== 'tapada' || elegida) return;
    const correcta = opcion.texto === palabra.texto;
    setElegida(opcion.texto);
    registrar(correcta, palabra.texto);
    setFase('revision');
    setTimeout(siguiente, correcta ? 500 : 1100);
  };

  // En el Mac: → o Enter = bien leída; ← o Retroceso = con error.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') marcar(true);
      if (e.key === 'ArrowLeft' || e.key === 'Backspace') marcar(false);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [marcar]);

  // Tocar − o + deja la velocidad fija; "Auto" vuelve al ajuste automático.
  const cambiarVelocidad = (delta: number) => {
    const nivel = Math.min(VELOCIDAD_MAX, Math.max(VELOCIDAD_MIN, estadoRef.current.nivel + delta));
    fijarVelocidad({ ...estadoRef.current, nivel, fijado: true, refuerzo: false, bloque: [] });
  };
  const alternarAuto = () => fijarVelocidad({ ...estadoRef.current, fijado: !estadoRef.current.fijado, refuerzo: false, bloque: [] });

  const leidas = conteo.bien + conteo.error;
  const ppm = segundos > 0 ? Math.round((leidas / segundos) * 60) : 0;
  const enJuego = fase === 'mostrando' || fase === 'tapada' || fase === 'revision';

  return (
    <div className={(fase === 'modo' ? props.rondaEspecial : especial) ? 'juego turbo ronda-especial' : 'juego turbo'}>
      <header className="juego-barra">
        <button className="boton-icono" onClick={props.alSalir} aria-label="Salir">✕</button>
        <div className="consigna">
          <span>{modo === 'elegir' ? 'Mira la palabra y elige cuál era' : modo === 'voz' ? 'Lee la palabra en voz alta' : 'Turbo'}</span>
          {escuchando && enJuego && <span className="escuchando" aria-label="La app está escuchando">👂</span>}
        </div>
        <ControlVelocidad velocidad={velocidad} fija={fija} alCambiar={cambiarVelocidad} alAlternarAuto={alternarAuto} />
        <div className="marcador">
          <div className="encestadas" aria-label={`${Math.floor(pasos.nino)} de ${PASOS_META} pasos`}>🏁 {Math.floor(pasos.nino)}/{PASOS_META}</div>
        </div>
      </header>

      <main className="turbo-escena">
        <Carrera
          personaje={personaje}
          pasosNino={pasos.nino}
          pasosRival={pasos.rival}
          turbo={turbo}
          enMarcha={enJuego || fase === 'meta'}
          llegada={fase === 'meta' ? llegada : null}
        >
          {(fase === 'mostrando' || (fase === 'tapada' && modo === 'voz')) && palabra && (
            <div key={palabra.id + indice} className={fase === 'mostrando' ? 'turbo-palabra' : 'turbo-palabra tapada'} style={{ fontFamily: familia }}>
              <span>{fase === 'mostrando' ? <PalabraColoreada texto={palabra.texto} activo={colorearLetras} /> : '?'}</span>
            </div>
          )}
          {(fase === 'tapada' || fase === 'revision') && modo === 'elegir' && (
            <div className="turbo-opciones">
              {opciones.map((o) => {
                const estado =
                  elegida === null ? '' : o.texto === palabra.texto ? ' correcta' : o.texto === elegida ? ' elegida' : ' apagada';
                return (
                  <button key={o.texto} className={`turbo-opcion${estado}`} style={{ fontFamily: familia }} onClick={() => elegir(o)}>
                    <span>
                      <PalabraColoreada texto={o.texto} activo={colorearLetras} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {fase === 'meta' && (
            <div className={gano ? 'carrera-llegada ganaste' : 'carrera-llegada'}>{gano ? '🏆 ¡Ganaste!' : '🏁 ¡Casi!'}</div>
          )}
        </Carrera>

        {modo === 'voz' && enJuego && (
          <div className="turbo-fono" aria-label="Botones de la fonoaudióloga">
            {escuchando && sugerencia && (
              <div className={`turbo-oido ${sugerencia.tipo}`}>
                {sugerencia.tipo === 'bien' ? '👂 Escuché la palabra: ¿✓?' : `👂 Escuché «${sugerencia.oido}»: ¿✗?`}
              </div>
            )}
            <button className={`boton-fono bien${sugerencia?.tipo === 'bien' ? ' sugerido' : ''}`} onClick={() => marcar(true)} aria-label="Leyó bien">✓</button>
            <button className={`boton-fono error${sugerencia?.tipo === 'error' ? ' sugerido' : ''}`} onClick={() => marcar(false)} aria-label="Leyó con error">✗</button>
          </div>
        )}

        {fase === 'modo' && (
          <div className="capa">
            <div className="tarjeta tarjeta-consigna">
              {props.rondaEspecial && <AvisoEspecial />}
              <h2>¿Con quién corres?</h2>
              <SelectorDisfraz disfraces={DISFRACES.turbo} nivel={nivelSesion} especiales={props.especialesSesion} elegido={personaje} alElegir={props.alElegirDisfraz} />
              <div className="fila">
                <button className="boton boton-grande" onClick={() => empezar('voz')}>🗣️ Leo en voz alta</button>
                <button className="boton boton-grande boton-secundario" onClick={() => empezar('elegir')}>👆 Elijo la palabra</button>
              </div>
              <small className="nota-fono">
                Bien leída: tú aceleras. Con error: acelera el rival. Gana el primero en llegar a la meta.
                En "voz alta", la fono marca ✓ / ✗ abajo (o flechas → ← en el Mac).
              </small>
              {puedeEscuchar && (
                <div className="opcion-escucha">
                  <button
                    className={escuchar && listaOk ? 'boton-chico activa' : 'boton-chico'}
                    onClick={alternarEscuchar}
                    disabled={!listaOk}
                    aria-pressed={escuchar && listaOk}
                  >
                    👂 La app escucha: {escuchar && listaOk ? 'sí' : 'no'}
                  </button>
                  <small>
                    {avisoMicrofono
                      ? 'No pude usar el micrófono. Revisa el permiso del micrófono para esta página.'
                      : !listaOk
                        ? 'Solo con listas de palabras reales.'
                        : escuchar
                          ? 'En "voz alta" propone ✓ o ✗; tú decides.'
                          : 'Prueba: propone ✓ o ✗ en "voz alta".'}
                  </small>
                </div>
              )}
            </div>
          </div>
        )}

        {fase === 'fin' && (
          <FinDeRonda
            resultado={resultado}
            resumen={
              <div className="resumen-turbo">
                <Podio personaje={personaje} gano={gano} />
                <div>
                  ✓ <strong>{conteo.bien}</strong> · ✗ <strong>{conteo.error}</strong> · ⏱ <strong>{segundos}</strong> s
                </div>
                {modo === 'voz' && <small>≈ {ppm} palabras por minuto</small>}
              </div>
            }
            alOtraVez={() => setFase('modo')}
            alOtroJuego={props.alOtroJuego}
            alPalabrasNuevas={props.alPalabrasNuevas}
            alSalir={props.alSalir}
          />
        )}
      </main>
    </div>
  );
}
