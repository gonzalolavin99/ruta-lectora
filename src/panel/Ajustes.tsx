import { useState } from 'react';
import { forzarActualizacion, VERSION } from '../data/actualizacion';
import { guardarPreferencias, type Preferencias } from '../data/db';
import { nivelesDisponibles, tipoDeBanco } from '../engine/contenido';
import { borrarNino, cambiarNino, type Nino } from '../data/ninos';
import { nivelDe } from '../sesion/progreso';
import { COLORES_LETRA } from '../ui/letras';
import { CURSOS, FAMILIA_FUENTE } from '../ui/tema';

interface Props {
  preferencias: Preferencias;
  ninos: Nino[];
  alCerrar: () => void;
}

// Ajustes de la fonoaudióloga (se guardan en este aparato).
export function Ajustes({ preferencias, ninos, alCerrar }: Props) {
  const { fuente, sonido, colorearLetras } = preferencias;
  return (
    <div className="capa" onClick={alCerrar}>
      <div className="tarjeta ajustes" onClick={(e) => e.stopPropagation()}>
        <h2>Ajustes</h2>
        <div className="campo">
          <span>Letra de las palabras</span>
          <div className="opciones">
            <button
              className={fuente === 'andika' ? 'opcion activa' : 'opcion'}
              style={{ fontFamily: FAMILIA_FUENTE.andika }}
              onClick={() => void guardarPreferencias({ fuente: 'andika' })}
            >
              Andika: casa
            </button>
            <button
              className={fuente === 'opendyslexic' ? 'opcion activa' : 'opcion'}
              style={{ fontFamily: FAMILIA_FUENTE.opendyslexic }}
              onClick={() => void guardarPreferencias({ fuente: 'opendyslexic' })}
            >
              OpenDyslexic: casa
            </button>
          </div>
        </div>
        <label className="casilla">
          <input type="checkbox" checked={colorearLetras} onChange={(e) => void guardarPreferencias({ colorearLetras: e.target.checked })} />
          <span>
            Colorear <span style={{ color: COLORES_LETRA.p }}>p</span>, <span style={{ color: COLORES_LETRA.b }}>b</span> y{' '}
            <span style={{ color: COLORES_LETRA.d }}>d</span>
          </span>
        </label>
        <label className="casilla">
          <input type="checkbox" checked={sonido} onChange={(e) => void guardarPreferencias({ sonido: e.target.checked })} />
          Sonido al acertar
        </label>
        <small>En iPad no suena si está en modo silencio.</small>
        {ninos.length > 0 && (
          <div className="campo">
            <span>Niños en este aparato</span>
            {ninos.map((n) => (
              <FilaNino key={n.id} nino={n} />
            ))}
          </div>
        )}
        <button className="boton" onClick={alCerrar}>Listo</button>
        <div className="version">
          <small>Versión {VERSION}</small>
          <button className="boton boton-secundario" onClick={() => void forzarActualizacion()}>Actualizar la app</button>
        </div>
      </div>
    </div>
  );
}

const TIPO_CORTO = { silaba: 'sílabas', palabra: 'palabras', pseudopalabra: 'pseudopalabras' } as const;

function nombreDeNivel(nivel: number): string {
  const b = nivelesDisponibles('decodificacion').find((x) => x.nivel === nivel);
  return b ? `${b.nombreCorto} · ${TIPO_CORTO[tipoDeBanco(b)]}` : `nivel ${nivel}`;
}

function FilaNino({ nino }: { nino: Nino }) {
  const [confirmando, setConfirmando] = useState(false);
  const [verUbicacion, setVerUbicacion] = useState(false);
  const u = nino.ubicacion;
  return (
    <>
    <div className="fila-nino">
      <span className="fila-nino-nombre">
        <span aria-hidden>{nino.emoji}</span> {nino.apodo}
        <small> · nivel {nivelDe(nino.progreso.estrellas)}, {nino.progreso.medallas.length} {nino.progreso.medallas.length === 1 ? 'medalla' : 'medallas'}</small>
      </span>
      <select
        className="selector-curso"
        value={nino.curso}
        aria-label={`Curso de ${nino.apodo}`}
        onChange={(e) => void cambiarNino(nino.id, { curso: Number(e.target.value) })}
      >
        {CURSOS.map((c) => (
          <option key={c} value={c}>{c}° básico</option>
        ))}
      </select>
      {confirmando ? (
        <button className="boton boton-peligro boton-chico" onClick={() => void borrarNino(nino.id)}>¿Borrar? Sí</button>
      ) : (
        <button className="boton boton-secundario boton-chico" onClick={() => setConfirmando(true)} aria-label={`Borrar a ${nino.apodo}`}>🗑️</button>
      )}
    </div>
    {u && (
      <div className="fila-nino-ubicacion">
        <button className="boton-enlace" onClick={() => setVerUbicacion(!verUbicacion)} aria-expanded={verUbicacion}>
          🧭 {nombreDeNivel(u.nivel)} · {new Date(u.fecha).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}
          {u.parcial ? ' (terminada antes)' : ''} {u.pasos?.length ? (verUbicacion ? '▲' : '▼') : ''}
        </button>
        {verUbicacion && u.pasos && (
          <ul>
            {u.pasos.map((p) => (
              <li key={p.nivel}>
                {nombreDeNivel(p.nivel)}: {p.bien}/{p.total} · {p.segundos.toLocaleString('es-CL')} s{p.errores.length ? ` · ✗ ${p.errores.join(', ')}` : ''}
              </li>
            ))}
          </ul>
        )}
      </div>
    )}
    </>
  );
}
