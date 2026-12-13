// Envoltorio simple del reconocimiento de voz del navegador (Web Speech API).
// En el iPad (Safari) el audio lo procesa Apple; en Chrome, Google. No se guarda nada en la app.
// Se usa una sola sesión continua por carrera, iniciada al tocar "Leo en voz alta" (Safari pide un toque).

/* eslint-disable @typescript-eslint/no-explicit-any */
type Reconocimiento = any;

function claseReconocimiento(): (new () => Reconocimiento) | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  if (location.search.includes('simular-escucha')) return Simulado as any; // TEMPORAL: prueba visual
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** ¿Este navegador puede escuchar? (Safari en iPad/Mac y Chrome sí; Firefox no). */
export function hayReconocimiento(): boolean {
  return claseReconocimiento() !== null;
}

export class Microfono {
  private rec: Reconocimiento | null = null;
  private activo = false;
  private alOir: (alternativas: string[], definitivo: boolean) => void;
  private alFallar: () => void;

  constructor(alOir: (alternativas: string[], definitivo: boolean) => void, alFallar: () => void) {
    this.alOir = alOir;
    this.alFallar = alFallar;
  }

  iniciar() {
    const Clase = claseReconocimiento();
    if (!Clase) return this.alFallar();
    this.detener();
    const rec = new Clase();
    rec.lang = 'es-CL';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const alternativas: string[] = [];
        for (let j = 0; j < r.length; j++) alternativas.push(r[j].transcript);
        this.alOir(alternativas, r.isFinal);
      }
    };
    rec.onerror = (e: any) => {
      // Silencio o corte normal: no es falla. Sin permiso o sin servicio: se apaga el modo escucha.
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') {
        this.activo = false;
        this.alFallar();
      }
    };
    rec.onend = () => {
      // Safari corta la sesión tras un silencio: se reanuda mientras dure la carrera.
      if (!this.activo) return;
      try {
        rec.start();
      } catch {
        this.activo = false;
        this.alFallar();
      }
    };
    this.rec = rec;
    this.activo = true;
    try {
      rec.start();
    } catch {
      this.activo = false;
      this.alFallar();
    }
  }

  detener() {
    this.activo = false;
    if (this.rec) {
      try {
        this.rec.abort();
      } catch {
        /* ya estaba detenido */
      }
      this.rec = null;
    }
  }
}

// TEMPORAL: simula el reconocimiento leyendo la palabra en pantalla (bien, mal, bien...).
class Simulado {
  onresult: any; onerror: any; onend: any; private id: any; private n = 0; private ultima = '';
  start() {
    this.id = setInterval(() => {
      const t = document.querySelector('.turbo-palabra')?.textContent ?? '';
      if (!t || t === '?' || t === this.ultima) return;
      this.ultima = t;
      const dicho = this.n++ % 2 === 0 ? 'la ' + t : 'zapallo';
      const r: any = [{ transcript: dicho }]; r.isFinal = true;
      this.onresult?.({ resultIndex: 0, results: [r] });
    }, 700);
  }
  abort() { clearInterval(this.id); }
}
