// regole/codici-prodotto.ts: i codici prodotto del DataBase ("4" scatola base, "4.1" mini espansione): la wave di un codice e il
// riconoscimento della mini espansione. Riceve un codice (o null); restituisce un valore nuovo; non cambia niente.
// Non dipende da niente. Usato da: dati/collezione.ts, test (tests/aiuto.ts).

import type { CodiceProdotto } from '../tipi/dati.ts';

// Wave di un codice prodotto: la parte prima del punto ("4.1" -> "4"); null per un codice mancante
export function waveOfCode(code: CodiceProdotto | null | undefined): string | null {
  return code === null || code === undefined ? null : String(code).split('.')[0];
}

// Mini espansione: il codice ha il punto ("4.1")
export function isMiniCode(code: CodiceProdotto | null | undefined): boolean {
  return code !== null && code !== undefined && String(code).includes('.');
}
