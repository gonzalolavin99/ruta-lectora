import { useState } from 'react';
import { EMOJIS_NINO, LARGO_MAXIMO_APODO, limpiarApodo } from '../data/ninos';
import { CURSOS } from '../ui/tema';

interface Props {
  alCrear: (apodo: string, emoji: string, curso: number) => void;
  alCancelar: () => void;
}

// Agregar un niño en pocos segundos: apodo, un animalito y el curso.
export function NuevoNino({ alCrear, alCancelar }: Props) {
  const [apodo, setApodo] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS_NINO[0]);
  const [curso, setCurso] = useState<number | null>(null);
  const listo = limpiarApodo(apodo).length > 0 && curso !== null;

  return (
    <div className="capa" onClick={alCancelar}>
      <form
        className="tarjeta nuevo-nino"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (listo) alCrear(apodo, emoji, curso!);
        }}
      >
        <h2>Nuevo niño</h2>
        <label className="campo">
          <span>Apodo o iniciales</span>
          <input
            className="entrada"
            value={apodo}
            maxLength={LARGO_MAXIMO_APODO}
            onChange={(e) => setApodo(e.target.value)}
            placeholder="Ej.: Mati L."
            autoComplete="off"
            autoCorrect="off"
            autoFocus
          />
        </label>
        <div className="campo">
          <span>Su animalito</span>
          <div className="opciones-emoji">
            {EMOJIS_NINO.map((e) => (
              <button type="button" key={e} className={e === emoji ? 'opcion-emoji activa' : 'opcion-emoji'} onClick={() => setEmoji(e)} aria-label={e}>
                {e}
              </button>
            ))}
          </div>
        </div>
        <div className="campo">
          <span>Curso</span>
          <div className="opciones">
            {CURSOS.map((c) => (
              <button type="button" key={c} className={c === curso ? 'opcion activa' : 'opcion'} onClick={() => setCurso(c)}>
                {c}°
              </button>
            ))}
          </div>
        </div>
        <div className="nuevo-nino-botones">
          <button type="button" className="boton boton-secundario" onClick={alCancelar}>Cancelar</button>
          <button type="submit" className="boton" disabled={!listo}>Empezar ▶</button>
        </div>
      </form>
    </div>
  );
}
