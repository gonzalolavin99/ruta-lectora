import type { Nino } from '../data/ninos';
import { estimulosParaCurso, nivelesDisponibles, tipoDeBanco, type Banco, type Estimulo } from '../engine/contenido';
import { Kiltro } from '../ui/Kiltro';
import type { Tema } from '../ui/tema';

interface Props {
  curso: number;
  tema: Tema;
  nino?: Nino;
  alElegir: (nivel: number) => void;
  alUbicar: () => void;
  alVolver: () => void;
}

const GRUPOS: { tipo: Estimulo['tipo']; titulo: string }[] = [
  { tipo: 'silaba', titulo: 'Sílabas' },
  { tipo: 'palabra', titulo: 'Palabras' },
  { tipo: 'pseudopalabra', titulo: 'Pseudopalabras' },
];

// Dentro del curso: qué se va a trabajar hoy con el niño.
export function SelectorContenido({ curso, tema, nino, alElegir, alUbicar, alVolver }: Props) {
  const bancos = nivelesDisponibles('decodificacion');
  // Con perfil: se marca el nivel que sugirió "Ubicar nivel" y la última lista que leyó.
  const marcaDe = (nivel: number) => {
    if (nino?.ubicacion?.nivel === nivel) return '🧭 Sugerido';
    if (nino?.ultimaLista === nivel) return 'La última';
    return undefined;
  };

  return (
    <div className="pantalla">
      <header className="cabecera">
        <button className="boton boton-secundario" onClick={alVolver}>← Inicio</button>
        <div className="saludo">
          {tema.tramo === 'explorar' && !nino && <Kiltro tamano={72} />}
          {nino ? (
            <h1 className="titulo">
              <span aria-hidden>{nino.emoji}</span> {nino.apodo} · {curso}°
            </h1>
          ) : (
            <h1 className="titulo">{curso}° básico</h1>
          )}
        </div>
        <button className="boton boton-secundario" onClick={alUbicar} title="El niño lee en voz alta y la app sugiere el nivel">
          <span aria-hidden>🧭</span> Ubicar nivel
        </button>
      </header>

      <main className="contenidos">
        <h2 className="titulo-seccion">¿Qué vamos a leer?</h2>
        <div className="grupos">
          {GRUPOS.map((g) => (
            <section key={g.tipo} className="grupo">
              <h3>{g.titulo}</h3>
              {bancos
                .filter((b) => tipoDeBanco(b) === g.tipo)
                .map((b) => (
                  <TarjetaContenido key={b.nivel} banco={b} curso={curso} marca={marcaDe(b.nivel)} alElegir={() => alElegir(b.nivel)} />
                ))}
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

function TarjetaContenido({ banco, curso, marca, alElegir }: { banco: Banco; curso: number; marca?: string; alElegir: () => void }) {
  // Ejemplos del tramo del curso primero (docs/10).
  const ejemplos = [...estimulosParaCurso(banco.estimulos, curso)]
    .sort((a, b) => (b.curso ?? 0) - (a.curso ?? 0))
    .slice(0, 3)
    .map((e) => e.texto)
    .join(', ');
  return (
    <button className="tarjeta-contenido" onClick={alElegir} title={banco.titulo}>
      {marca && <span className="contenido-marca">{marca}</span>}
      <span className="contenido-nombre">{banco.nombreCorto}</span>
      <span className="contenido-ejemplo">{ejemplos}…</span>
    </button>
  );
}
