// Detective (docs/15): el niño lee una oración y toca el dibujo que calza.
//   - Acierta → ⚡, "pop" y pasa a la siguiente oración.
//   - Se equivoca → el dibujo tiembla y se marca el correcto un momento.
// 8 oraciones por ronda. Usa su propio banco de oraciones (content/juegos/detective.json),
// no la lista de la sesión, porque cada palabra necesita su dibujo.

import { useCallback, useEffect, useRef, useState } from 'react';
import { activarSonido, sonarPop } from '../../audio/efectos';
import { registrarRespuesta, type EstadoAdaptativo } from '../../engine/adaptativo';
import { DISFRACES, nivelDe, resultadoDeRonda, type ResultadoRonda } from '../../sesion/progreso';
import { FAMILIA_FUENTE } from '../../ui/tema';
import { AdornosMundo } from '../../ui/AdornosMundo';
import { PalabraColoreada } from '../../ui/PalabraColoreada';
import { FinDeRonda, type PropsJuego } from '../comun/JuegoArcade';
import { AvisoEspecial, ControlVelocidad, SelectorDisfraz } from '../comun/ui';
import {
  ATRIBUCION_ARASAAC,
  OPCIONES_MAX,
  OPCIONES_MIN,
  TAMANO_BLOQUE_DETECTIVE,
  armarRonda,
  casosParaCurso,
  GRUPOS,
  opcionesDe,
  urlPictograma,
  type Caso,
  type Opcion,
} from './casos';

type Fase = 'inicio' | 'leer' | 'revision' | 'fin';

type Props = Omit<PropsJuego, 'regla' | 'palabras'> & { curso: number };

export function Detective(props: Props) {
  const { fuente, colorearLetras, alCambiarVelocidad } = props;
  const inicial = Math.min(OPCIONES_MAX, Math.max(OPCIONES_MIN, props.velocidadInicial));
  const estadoRef = useRef<EstadoAdaptativo>({ nivel: inicial, fijado: props.velocidadFijaInicial, refuerzo: false, bloque: [] });
  const [cantidad, setCantidad] = useState(inicial);
  const [fija, setFija] = useState(props.velocidadFijaInicial);
  const [fase, setFase] = useState<Fase>('inicio');
  const [casos, setCasos] = useState<Caso[]>([]);
  const [numero, setNumero] = useState(0);
  const [opciones, setOpciones] = useState<Opcion[]>([]);
  const [tocada, setTocada] = useState<string | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const aciertosRef = useRef(0);
  const erroresRef = useRef<string[]>([]); // palabra clave de cada oración con error (historial, docs/13)
  const [resultado, setResultado] = useState<ResultadoRonda | null>(null);
  const [especial, setEspecial] = useState(false);
  const especialRef = useRef(false);
  const [sinDibujo, setSinDibujo] = useState<Record<number, boolean>>({});

  const familia = FAMILIA_FUENTE[fuente];
  const nivelSesion = nivelDe(props.estrellasSesion);
  const mascota = DISFRACES.detective.find((d) => d.id === props.disfraz)?.emoji ?? '🔍';
  const caso = casos[numero];

  // Bajar de una vez los dibujos de este curso, para que no tarden en aparecer durante el juego.
  useEffect(() => {
    const grupos = new Set(casosParaCurso(props.curso).map((c) => c.grupo));
    for (const g of GRUPOS.filter((x) => grupos.has(x.id))) {
      for (const id of Object.values(g.palabras)) new Image().src = urlPictograma(id);
    }
  }, [props.curso]);

  const fijar = useCallback(
    (estado: EstadoAdaptativo) => {
      estadoRef.current = estado;
      setCantidad(estado.nivel);
      setFija(estado.fijado);
      alCambiarVelocidad(estado.nivel, estado.fijado);
    },
    [alCambiarVelocidad],
  );

  const mostrar = (lista: Caso[], i: number) => {
    setOpciones(opcionesDe(lista[i], estadoRef.current.nivel));
    setTocada(null);
    setFase('leer');
  };

  const empezar = () => {
    activarSonido();
    const lista = armarRonda(props.curso);
    setCasos(lista);
    setNumero(0);
    setAciertos(0);
    aciertosRef.current = 0;
    erroresRef.current = [];
    setResultado(null);
    // Si la ronda es especial se decide al empezarla (docs/14).
    especialRef.current = props.rondaEspecial;
    setEspecial(props.rondaEspecial);
    mostrar(lista, 0);
  };

  const elegir = (opcion: Opcion) => {
    if (fase !== 'leer' || !caso) return;
    const correcta = opcion.palabra === caso.clave;
    setTocada(opcion.palabra);
    setFase('revision');
    if (correcta) {
      aciertosRef.current++;
      setAciertos(aciertosRef.current);
      if (props.sonido) sonarPop();
    } else {
      erroresRef.current.push(caso.clave);
    }
    const anterior = estadoRef.current.nivel;
    const { estado } = registrarRespuesta(estadoRef.current, correcta, {
      tamanoBloque: TAMANO_BLOQUE_DETECTIVE,
      min: OPCIONES_MIN,
      max: OPCIONES_MAX,
    });
    if (estado.nivel !== anterior) fijar(estado);
    else estadoRef.current = estado;

    setTimeout(
      () => {
        if (numero + 1 >= casos.length) {
          const total = casos.length;
          const r = resultadoDeRonda(props.estrellasSesion, aciertosRef.current, total, props.especialesSesion, especialRef.current);
          setResultado(r);
          props.alSumarEstrellas(r.estrellas, especialRef.current);
          props.alTerminarRonda({
            bien: aciertosRef.current,
            total,
            errores: erroresRef.current,
            velocidad: estadoRef.current.nivel,
            estrellas: r.estrellas,
          });
          setFase('fin');
        } else {
          setNumero(numero + 1);
          mostrar(casos, numero + 1);
        }
      },
      correcta ? 900 : 2000,
    );
  };

  // − / + dejan la cantidad de dibujos fija (se aplica en la próxima oración); "Auto" vuelve al ajuste por aciertos.
  const cambiarCantidad = (delta: number) => {
    const nivel = Math.min(OPCIONES_MAX, Math.max(OPCIONES_MIN, estadoRef.current.nivel + delta));
    fijar({ ...estadoRef.current, nivel, fijado: true, refuerzo: false, bloque: [] });
  };
  const alternarAuto = () => fijar({ ...estadoRef.current, fijado: !estadoRef.current.fijado, refuerzo: false, bloque: [] });

  const total = casos.length || 8;

  return (
    <div className={(fase === 'inicio' ? props.rondaEspecial : especial) ? 'juego detective ronda-especial' : 'juego detective'}>
      <header className="juego-barra">
        <button className="boton-icono" onClick={props.alSalir} aria-label="Salir">✕</button>
        <div className="consigna">
          <span>{fase === 'leer' || fase === 'revision' ? 'Lee y toca el dibujo que calza' : 'Detective'}</span>
        </div>
        <ControlVelocidad
          velocidad={cantidad}
          fija={fija}
          alCambiar={cambiarCantidad}
          alAlternarAuto={alternarAuto}
          etiqueta="Dibujos"
          min={OPCIONES_MIN}
          max={OPCIONES_MAX}
        />
        <div className="marcador">
          <div className="encestadas" aria-label={`Oración ${Math.min(numero + 1, total)} de ${total}`}>
            {mascota} {Math.min(numero + 1, total)}/{total}
          </div>
        </div>
      </header>

      <main className="detective-escena" style={{ background: `linear-gradient(180deg, ${props.mundo.fondo[0]}, ${props.mundo.fondo[1]})` }}>
        <AdornosMundo mundo={props.mundo} />
        {caso && (fase === 'leer' || fase === 'revision') && (
          <>
            <div className="detective-oracion" style={{ fontFamily: familia }}>
              <span className="detective-mascota" aria-hidden>{mascota}</span>
              <span>
                <PalabraColoreada texto={caso.texto} activo={colorearLetras} />
              </span>
            </div>
            <div className={`detective-dibujos dibujos-${opciones.length}`}>
              {opciones.map((o) => {
                const esClave = o.palabra === caso.clave;
                const clase =
                  fase === 'revision' && esClave ? ' correcta' : fase === 'revision' && tocada === o.palabra ? ' error' : '';
                return (
                  <button
                    key={o.palabra}
                    className={`detective-dibujo${clase}`}
                    onClick={() => elegir(o)}
                    disabled={fase !== 'leer'}
                    aria-label={o.palabra}
                  >
                    {sinDibujo[o.picto] ? (
                      <span className="detective-sin-dibujo" style={{ fontFamily: familia }}>{o.palabra}</span>
                    ) : (
                      <img
                        src={urlPictograma(o.picto)}
                        alt=""
                        draggable={false}
                        onError={() => setSinDibujo((s) => ({ ...s, [o.picto]: true }))}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <small className="detective-credito">{ATRIBUCION_ARASAAC}</small>
          </>
        )}

        {fase === 'inicio' && (
          <div className="capa">
            <div className="tarjeta tarjeta-consigna">
              {props.rondaEspecial && <AvisoEspecial />}
              <h2>Detective 🔍</h2>
              <p className="pista-arrastrar">Lee la oración y toca el dibujo que calza.</p>
              <SelectorDisfraz disfraces={DISFRACES.detective} nivel={nivelSesion} especiales={props.especialesSesion} elegido={props.disfraz} alElegir={props.alElegirDisfraz} />
              <button className="boton boton-grande" onClick={empezar}>¡Vamos!</button>
              <small className="nota-fono">{ATRIBUCION_ARASAAC}</small>
            </div>
          </div>
        )}

        {fase === 'fin' && (
          <FinDeRonda
            resultado={resultado}
            resumen={<div>🔍 <strong>{aciertos}</strong> de {total}</div>}
            alOtraVez={() => {
              setNumero(0);
              setFase('inicio');
            }}
            alOtroJuego={props.alOtroJuego}
            alPalabrasNuevas={props.alPalabrasNuevas}
            alSalir={props.alSalir}
          />
        )}
      </main>
    </div>
  );
}
