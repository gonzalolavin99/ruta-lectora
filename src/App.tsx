import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { leerPreferencias, PREFERENCIAS_INICIALES } from './data/db';
import { crearNino, guardarProgresoNino, guardarUbicacionNino, guardarUltimaLista, listarNinos, progresoDe, type Nino } from './data/ninos';
import { Ajustes } from './panel/Ajustes';
import { EvaluacionUbicacion } from './sesion/EvaluacionUbicacion';
import { SelectorContenido } from './sesion/SelectorContenido';
import { SelectorCurso } from './sesion/SelectorCurso';
import { progresoInicial } from './sesion/progreso';
import { Sesion } from './sesion/Sesion';
import { TEMAS, tramoDeCurso, variablesCss } from './ui/tema';

type Pantalla =
  | { tipo: 'cursos' }
  | { tipo: 'contenidos'; curso: number }
  | { tipo: 'ubicacion'; curso: number }
  | { tipo: 'sesion'; curso: number; nivel: number };

export function App() {
  const [pantalla, setPantalla] = useState<Pantalla>({ tipo: 'cursos' });
  const [ajustesAbiertos, setAjustesAbiertos] = useState(false);
  // Estrellas y niveles del niño. Sin perfil, se reinician al volver al inicio;
  // con perfil, se guardan en el perfil y siguen la próxima vez (docs/11).
  const [progreso, setProgreso] = useState(progresoInicial);
  const [ninoId, setNinoId] = useState<string | null>(null);
  const preferencias = useLiveQuery(leerPreferencias, []) ?? PREFERENCIAS_INICIALES;
  const ninos = useLiveQuery(listarNinos, []) ?? [];
  const nino = ninos.find((n) => n.id === ninoId);

  useEffect(() => {
    if (ninoId) void guardarProgresoNino(ninoId, progreso);
  }, [ninoId, progreso]);

  const elegirNino = (n: Nino) => {
    setProgreso(progresoDe(n));
    setNinoId(n.id);
    setPantalla({ tipo: 'contenidos', curso: n.curso });
  };
  const jugar = (curso: number, nivel: number) => {
    if (ninoId) void guardarUltimaLista(ninoId, nivel);
    setPantalla({ tipo: 'sesion', curso, nivel });
  };

  let contenido;
  if (pantalla.tipo === 'cursos') {
    contenido = (
      <SelectorCurso
        ninos={ninos}
        alElegir={(curso) => setPantalla({ tipo: 'contenidos', curso })}
        alElegirNino={elegirNino}
        alCrearNino={(apodo, emoji, curso) => void crearNino(apodo, emoji, curso).then(elegirNino)}
        alAjustes={() => setAjustesAbiertos(true)}
      />
    );
  } else {
    const tema = TEMAS[tramoDeCurso(pantalla.curso)];
    contenido = (
      <div className={`tramo tramo-${tema.tramo} fuente-${preferencias.fuente}`} style={variablesCss(tema) as React.CSSProperties}>
        {pantalla.tipo === 'contenidos' && (
          <SelectorContenido
            curso={pantalla.curso}
            tema={tema}
            nino={nino}
            alElegir={(nivel) => jugar(pantalla.curso, nivel)}
            alUbicar={() => setPantalla({ tipo: 'ubicacion', curso: pantalla.curso })}
            alVolver={() => {
              setNinoId(null);
              setProgreso(progresoInicial());
              setPantalla({ tipo: 'cursos' });
            }}
          />
        )}
        {pantalla.tipo === 'ubicacion' && (
          <EvaluacionUbicacion
            curso={pantalla.curso}
            colorearLetras={preferencias.colorearLetras}
            alResultado={ninoId ? (nivel) => void guardarUbicacionNino(ninoId, nivel) : undefined}
            alJugar={(nivel) => jugar(pantalla.curso, nivel)}
            alVolver={() => setPantalla({ tipo: 'contenidos', curso: pantalla.curso })}
          />
        )}
        {pantalla.tipo === 'sesion' && (
          <Sesion
            curso={pantalla.curso}
            nivel={pantalla.nivel}
            tema={tema}
            preferencias={preferencias}
            nino={nino}
            progreso={progreso}
            alCambiarProgreso={setProgreso}
            alSalir={() => setPantalla({ tipo: 'contenidos', curso: pantalla.curso })}
          />
        )}
      </div>
    );
  }

  return (
    <>
      {contenido}
      {ajustesAbiertos && <Ajustes preferencias={preferencias} ninos={ninos} alCerrar={() => setAjustesAbiertos(false)} />}
    </>
  );
}
