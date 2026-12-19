import { useEffect, useRef, useState } from 'react';
import { claveVelocidad, guardarVelocidad, type Preferencias } from '../data/db';
import { guardarRonda } from '../data/historial';
import { guardarVelocidadNino, velocidadDeNino, type Nino } from '../data/ninos';
import { estimulosParaCurso, obtenerBanco, type Banco, type Estimulo } from '../engine/contenido';
import { Basket } from '../games/basket/Basket';
import type { PropsJuego } from '../games/comun/JuegoArcade';
import { elegirPalabras, elegirRegla, type Regla } from '../games/comun/reglas';
import { Crash } from '../games/crash/Crash';
import { Detective } from '../games/detective/Detective';
import { Memoria } from '../games/memoria/Memoria';
import { Turbo } from '../games/turbo/Turbo';
import { mundoDe, siguienteMundo, temaConMundo } from '../ui/mundos';
import type { Tema } from '../ui/tema';
import { Presentacion } from './Presentacion';
import { elegirDisfraz, elegirMundo, hayRondaEspecial, MEDALLAS, registrarLectura, registrarRonda, type Medalla, type ProgresoSesion } from './progreso';
import { SelectorJuego, type Juego } from './SelectorJuego';

interface Props {
  curso: number;
  nivel: number;
  tema: Tema;
  preferencias: Preferencias;
  nino?: Nino; // con perfil, la velocidad se guarda por niño (docs/11)
  progreso: ProgresoSesion;
  alCambiarProgreso: (cambio: (p: ProgresoSesion) => ProgresoSesion) => void;
  alSalir: () => void;
}

interface Ronda {
  id: number;
  regla: Regla;
  palabras: Banco['estimulos'];
}

function nuevaRonda(estimulos: Estimulo[], anterior?: Regla): Ronda {
  const regla = elegirRegla(estimulos, anterior);
  return { id: Date.now(), regla, palabras: elegirPalabras(estimulos, regla) };
}

type Fase = { tipo: 'presentacion' } | { tipo: 'elegir' } | { tipo: 'jugar'; juego: Juego };

// Una sesión: primero se leen las palabras, después el niño elige a qué jugar,
// y todos los juegos usan esas mismas palabras.
export function Sesion({ curso, nivel, tema, preferencias, nino, progreso, alCambiarProgreso, alSalir }: Props) {
  const banco = obtenerBanco('decodificacion', nivel)!;
  // Solo las palabras acordes al curso del niño (docs/10).
  const [estimulos] = useState(() => estimulosParaCurso(banco.estimulos, curso));
  const [ronda, setRonda] = useState(() => nuevaRonda(estimulos));
  const [fase, setFase] = useState<Fase>({ tipo: 'presentacion' });
  const { estrellas, disfraces } = progreso;
  const mundo = mundoDe(curso, progreso.mundo);

  // Aviso grande cuando se gana una medalla nueva (se va solo).
  const [aviso, setAviso] = useState<Medalla | null>(null);
  const medallasVistas = useRef(progreso.medallas.length);
  useEffect(() => {
    if (progreso.medallas.length > medallasVistas.current) {
      const id = progreso.medallas[progreso.medallas.length - 1];
      setAviso(MEDALLAS.find((m) => m.id === id) ?? null);
      const t = setTimeout(() => setAviso(null), 4000);
      medallasVistas.current = progreso.medallas.length;
      return () => clearTimeout(t);
    }
    medallasVistas.current = progreso.medallas.length;
  }, [progreso.medallas]);
  const avisoMedalla = aviso && (
    <div className="aviso-medalla" role="status" onClick={() => setAviso(null)}>
      <span className="aviso-medalla-emoji" aria-hidden>{aviso.emoji}</span>
      <div>
        <strong>¡Medalla nueva!</strong>
        <span>{aviso.nombre}</span>
      </div>
    </div>
  );

  if (fase.tipo === 'presentacion') {
    return (
      <Presentacion
        key={ronda.id}
        palabras={ronda.palabras}
        colorearLetras={preferencias.colorearLetras}
        alTerminar={() => {
          alCambiarProgreso(registrarLectura);
          setFase({ tipo: 'elegir' });
        }}
        alVolver={alSalir}
      />
    );
  }
  if (fase.tipo === 'elegir') {
    return (
      <>
      {avisoMedalla}
      <SelectorJuego
        estrellas={estrellas}
        rondaEspecial={hayRondaEspecial(progreso)}
        mundo={mundo}
        alCambiarMundo={() => alCambiarProgreso((p) => elegirMundo(p, siguienteMundo(curso, mundo.id).id))}
        medallas={progreso.medallas}
        alElegir={(juego) => setFase({ tipo: 'jugar', juego })}
        alVolver={() => setFase({ tipo: 'presentacion' })}
      />
      </>
    );
  }

  const { juego } = fase;
  const velocidadPorDefecto = juego === 'memoria' ? 2 : juego === 'detective' ? 3 : 1;
  const delCurso = {
    velocidad: preferencias.velocidades[claveVelocidad(juego, curso)] ?? velocidadPorDefecto,
    fija: preferencias.velocidadesFijas[claveVelocidad(juego, curso)] ?? false,
  };
  // Un niño nuevo parte con la velocidad del curso; después usa la suya.
  const inicio = nino ? velocidadDeNino(nino, juego, delCurso.velocidad) : delCurso;
  const props: PropsJuego = {
    tema: temaConMundo(tema, mundo),
    mundo,
    fuente: preferencias.fuente,
    colorearLetras: preferencias.colorearLetras,
    sonido: preferencias.sonido,
    regla: ronda.regla,
    palabras: ronda.palabras,
    velocidadInicial: inicio.velocidad,
    velocidadFijaInicial: nino && nino.velocidades[juego] !== undefined ? inicio.fija : delCurso.fija,
    alCambiarVelocidad: (v, fija) => void (nino ? guardarVelocidadNino(nino.id, juego, v, fija) : guardarVelocidad(juego, curso, v, fija)),
    estrellasSesion: estrellas,
    especialesSesion: progreso.especiales,
    rondaEspecial: hayRondaEspecial(progreso),
    alSumarEstrellas: (n, especial) => alCambiarProgreso((p) => registrarRonda(p, juego, n, especial)),
    // Historial de aciertos: solo con perfil (docs/13).
    alTerminarRonda: (r) => void (nino && guardarRonda({ ninoId: nino.id, juego, lista: nivel, curso, ...r })),
    disfraz: disfraces[juego],
    alElegirDisfraz: (id) => alCambiarProgreso((p) => elegirDisfraz(p, juego, id)),
    alOtroJuego: () => setFase({ tipo: 'elegir' }),
    alPalabrasNuevas: () => {
      setRonda(nuevaRonda(estimulos, ronda.regla));
      setFase({ tipo: 'presentacion' });
    },
    alSalir,
  };
  const clave = `${ronda.id}-${juego}`;
  let pantallaJuego;
  if (juego === 'basket') pantallaJuego = <Basket key={clave} {...props} />;
  else if (juego === 'crash') pantallaJuego = <Crash key={clave} {...props} />;
  else if (juego === 'memoria') pantallaJuego = <Memoria key={clave} {...props} />;
  else if (juego === 'detective') pantallaJuego = <Detective key={clave} {...props} curso={curso} />;
  else pantallaJuego = <Turbo key={clave} {...props} banco={estimulos} />;
  return (
    <>
      {pantallaJuego}
      {avisoMedalla}
    </>
  );
}
