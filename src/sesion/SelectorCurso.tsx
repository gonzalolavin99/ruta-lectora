import { useState } from 'react';
import type { Nino } from '../data/ninos';
import { CURSOS, TEMAS, tramoDeCurso } from '../ui/tema';
import { Logo } from '../ui/Logo';
import { NuevoNino } from './NuevoNino';

interface Props {
  ninos: Nino[];
  alElegir: (curso: number) => void;
  alElegirNino: (nino: Nino) => void;
  alCrearNino: (apodo: string, emoji: string, curso: number) => void;
  alAjustes: () => void;
}

// Página principal: la fonoaudióloga elige al niño (si tiene perfil) o directamente el curso.
export function SelectorCurso({ ninos, alElegir, alElegirNino, alCrearNino, alAjustes }: Props) {
  const [creando, setCreando] = useState(false);
  return (
    <div className="pantalla neutra">
      <header className="cabecera">
        <Logo />
        <button className="boton boton-secundario" onClick={alAjustes}>
          <span aria-hidden>⚙️</span> Ajustes
        </button>
      </header>

      <main className="centrada inicio">
        <section className="quien-juega" aria-label="¿Quién juega?">
          <span className="quien-juega-titulo">¿Quién juega?</span>
          <div className="fila-ninos">
            {ninos.map((n) => (
              <button key={n.id} className="chip-nino" onClick={() => alElegirNino(n)}>
                <span className="chip-nino-emoji" aria-hidden>{n.emoji}</span>
                <span className="chip-nino-apodo">{n.apodo}</span>
                <span className="chip-nino-curso">{n.curso}°</span>
              </button>
            ))}
            <button className="chip-nino chip-agregar" onClick={() => setCreando(true)}>
              ＋ {ninos.length ? 'Niño' : 'Agregar niño'}
            </button>
          </div>
        </section>

        <h1 className="titulo-grande">{ninos.length ? 'O elige el curso' : '¿Qué curso?'}</h1>
        <div className="grilla-cursos">
          {CURSOS.map((curso, i) => (
            <button
              key={curso}
              className="tarjeta-curso"
              style={{ background: TEMAS[tramoDeCurso(curso)].primary, rotate: `${i % 2 ? 1.5 : -1.5}deg` }}
              onClick={() => alElegir(curso)}
            >
              <span className="curso-numero">{curso}°</span>
              <span className="curso-texto">básico</span>
            </button>
          ))}
        </div>
      </main>

      {creando && (
        <NuevoNino
          alCancelar={() => setCreando(false)}
          alCrear={(apodo, emoji, curso) => {
            setCreando(false);
            alCrearNino(apodo, emoji, curso);
          }}
        />
      )}
    </div>
  );
}
