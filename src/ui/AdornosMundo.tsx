import type { Mundo } from './mundos';

// Adornos del mundo (docs/16) detrás de Memoria, Detective y "¿A qué jugamos?".
// Quietos, suaves y sin tocar: no se pueden presionar ni tapan nada.
const LUGARES = [
  { left: '6%', top: '14%' },
  { left: '24%', top: '70%' },
  { left: '44%', top: '8%' },
  { left: '64%', top: '74%' },
  { left: '82%', top: '16%' },
  { left: '92%', top: '62%' },
];

export function AdornosMundo({ mundo }: { mundo: Mundo }) {
  return (
    <div className="adornos-mundo" aria-hidden>
      {mundo.adornos.slice(0, LUGARES.length).map((a, i) => (
        <span key={i} style={LUGARES[i]}>{a}</span>
      ))}
    </div>
  );
}
