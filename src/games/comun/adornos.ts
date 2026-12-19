// Adornos del mundo (docs/16) en las escenas de Phaser: dibujos grandes y suaves en el fondo,
// siempre en el mismo lugar y detrás de todo, para no distraer de las palabras.

import type Phaser from 'phaser';

const POSICIONES: [number, number][] = [
  [110, 130], [330, 400], [560, 190], [790, 450], [1010, 150], [1190, 380],
];

export function dibujarAdornos(escena: Phaser.Scene, adornos: string[], escalaY = 1) {
  adornos.slice(0, POSICIONES.length).forEach((emoji, i) => {
    const [x, y] = POSICIONES[i];
    escena.add.text(x, y * escalaY, emoji, { fontSize: '88px' }).setOrigin(0.5).setAlpha(0.32).setDepth(0);
  });
}
