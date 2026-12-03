// tests/preparazione.test.ts: la barra dei Tesori della preparazione (regole/preparazione.ts): sblocco per battaglia,
// quantità per numero di giocatori. Tabella della specifica: battaglia 1 tutto bloccato; battaglia X sblocca i livelli minori
// di X.
import { describe, it, expect } from 'vitest';
import { livelliPreparazione } from '../src/regole/preparazione.ts';
import { must } from './aiuto.ts';

describe('barra dei Tesori della preparazione', () => {
  it('battaglia 1: tutti i livelli bloccati', () => {
    const l = livelliPreparazione(1, 4);
    expect(l.map(x => x.sbloccato)).toEqual([false, false, false, false]);
    expect(l.map(x => x.quantita)).toEqual([0, 0, 0, 0]);
  });

  it('sblocchi per battaglia: X sblocca i livelli minori di X', () => {
    for (let b = 1; b <= 5; b++) {
      const l = livelliPreparazione(b, 2);
      expect(l.map(x => x.sbloccato)).toEqual([1, 2, 3, 4].map(lv => b > lv));
    }
  });

  it('battaglia non indicata: tutto bloccato', () => {
    expect(livelliPreparazione(null, 3).every(x => !x.sbloccato)).toBe(true);
  });

  it('quantità: Lv2 sempre 1, gli altri uno per giocatore', () => {
    expect(livelliPreparazione(5, 4).map(x => x.quantita)).toEqual([4, 1, 4, 4]);
    expect(livelliPreparazione(5, 2).map(x => x.quantita)).toEqual([2, 1, 2, 2]);
    expect(livelliPreparazione(5, 1).map(x => x.quantita)).toEqual([1, 1, 1, 1]);
  });

  it('casi della specifica', () => {
    expect(livelliPreparazione(2, 3).map(x => x.quantita)).toEqual([3, 0, 0, 0]);
    expect(livelliPreparazione(3, 2).map(x => x.quantita)).toEqual([2, 1, 0, 0]);
    expect(livelliPreparazione(4, 4).map(x => x.quantita)).toEqual([4, 1, 4, 0]);
  });

  it('il livello non ha più il campo "icona" (le icone dei giocatori non ci sono più nel riquadro Tesori)', () => {
    expect(Object.keys(must(livelliPreparazione(2, 2)[0], 'livello')).sort()).toEqual(['livello', 'quantita', 'sbloccato']);
  });
});
