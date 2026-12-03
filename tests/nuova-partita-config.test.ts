// Motore della "Nuova partita": i Box di partenza della Configurazione (src/regole/nuova-partita-config.ts).
import { describe, it, expect } from 'vitest';
import * as C from '../src/regole/nuova-partita-config.ts';

const box = (...codici: string[]) => new Set(codici);

describe('Box di partenza', () => {
  it('gli ultimi Box usati, ridotti a quelli ancora in collezione', () => {
    expect([...C.boxDiPartenza(['1', '4', '5'], box('1', '4.1'))]).toEqual(['1']);
    expect(C.boxDiPartenza(['4', '4.1'], box('1', '4', '4.1')).size).toBe(2);
  });
  it('se gli ultimi Box sono tutti usciti dalla collezione, o è la prima volta: tutta la collezione', () => {
    const collezione = box('1', '2.1');
    expect([...C.boxDiPartenza(['4', '5.2'], collezione)].sort()).toEqual(['1', '2.1']);
    expect([...C.boxDiPartenza([], collezione)].sort()).toEqual(['1', '2.1']);
    expect([...C.boxDiPartenza(null, collezione)].sort()).toEqual(['1', '2.1']);
    expect([...C.boxDiPartenza(undefined, collezione)].sort()).toEqual(['1', '2.1']);
  });
  it('restituisce un insieme nuovo: la collezione non cambia', () => {
    const collezione = box('1', '2');
    const r = C.boxDiPartenza(null, collezione);
    r.add('9');
    expect(collezione.has('9')).toBe(false);
  });
});
