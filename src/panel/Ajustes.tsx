import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { forzarActualizacion, VERSION } from '../data/actualizacion';
import { guardarPreferencias, type Preferencias } from '../data/db';
import { nivelesDisponibles, tipoDeBanco } from '../engine/contenido';
import { avancePorJuego, EMOJI_JUEGO, leerHistorial, nombreJuego, palabrasDificiles, porDia, porcentaje, type RondaHistorial } from '../data/historial';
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
    <HistorialNino nino={nino} />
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

// ---------- historial de aciertos (docs/13) ----------

const DIAS_VISIBLES = 7;
const DIAS_PALABRAS_DIFICILES = 30;

const fechaCorta = (fecha: number) => new Date(fecha).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
const hora = (fecha: number) => new Date(fecha).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
const textoPorcentaje = (bien: number, total: number) => {
  const p = porcentaje(bien, total);
  return p === null ? '–' : `${p} %`;
};

function HistorialNino({ nino }: { nino: Nino }) {
  const [abierto, setAbierto] = useState(false);
  const [todos, setTodos] = useState(false);
  const rondas = useLiveQuery(() => leerHistorial(nino.id), [nino.id]);
  if (!rondas?.length) return null;
  const dias = porDia(rondas);
  const avance = avancePorJuego(rondas);
  const dificiles = palabrasDificiles(rondas, Date.now() - DIAS_PALABRAS_DIFICILES * 86_400_000);
  const visibles = todos ? dias : dias.slice(0, DIAS_VISIBLES);
  return (
    <div className="historial">
      <button className="boton-enlace" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        📈 Historial · {rondas.length} {rondas.length === 1 ? 'ronda' : 'rondas'} en {dias.length} {dias.length === 1 ? 'día' : 'días'} {abierto ? '▲' : '▼'}
      </button>
      {abierto && (
        <div className="historial-detalle">
          <div>
            <strong>Avance</strong> <small>(% de aciertos por día, el último a la derecha)</small>
            <ul>
              {avance.map((a) => (
                <li key={a.clave}>
                  <span aria-hidden>{EMOJI_JUEGO[a.juego]}</span> {nombreJuego(a.juego, a.modo)}: {a.puntos.map((p) => `${p.porcentaje} %`).join(' → ')}
                </li>
              ))}
            </ul>
          </div>
          {dificiles.length > 0 && (
            <div>
              <strong>Le cuestan</strong> <small>(últimos {DIAS_PALABRAS_DIFICILES} días, en cuántas rondas se equivocó)</small>
              <p className="historial-palabras">{dificiles.map((p) => (p.veces > 1 ? `${p.texto} ×${p.veces}` : p.texto)).join(' · ')}</p>
            </div>
          )}
          <div>
            <strong>Por día</strong>
            <ul>
              {visibles.map((d) => (
                <DiaHistorial key={d.clave} fecha={d.fecha} rondas={d.rondas} bien={d.bien} total={d.total} />
              ))}
            </ul>
            {!todos && dias.length > DIAS_VISIBLES && (
              <button className="boton-enlace" onClick={() => setTodos(true)}>Ver {dias.length - DIAS_VISIBLES} días anteriores</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DiaHistorial({ fecha, rondas, bien, total }: { fecha: number; rondas: RondaHistorial[]; bien: number; total: number }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <li>
      <button className="boton-enlace" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        {fechaCorta(fecha)} · {rondas.length} {rondas.length === 1 ? 'ronda' : 'rondas'} · {textoPorcentaje(bien, total)} {abierto ? '▲' : '▼'}
      </button>
      {abierto && (
        <ul>
          {rondas.map((r) => (
            <li key={r.id ?? r.fecha}>
              {hora(r.fecha)} <span aria-hidden>{EMOJI_JUEGO[r.juego]}</span> {nombreJuego(r.juego, r.modo)} · {nombreDeNivel(r.lista)} · {r.bien}/{r.total} ·{' '}
              {r.juego === 'memoria' ? `${r.velocidad} palabras` : r.juego === 'detective' ? `${r.velocidad} dibujos` : `vel. ${r.velocidad}`}
              {r.segundos ? ` · ${r.segundos} s` : ''}
              {r.consigna ? <small className="historial-consigna"> «{r.consigna}»</small> : null}
              {r.errores.length ? ` · ✗ ${r.errores.join(', ')}` : ''}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
