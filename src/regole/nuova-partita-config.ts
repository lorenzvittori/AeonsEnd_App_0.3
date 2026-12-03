// regole/nuova-partita-config.ts: i Box di partenza della Configurazione della Nuova partita (motore). Non salva niente.
// Riceve: gli ultimi Box usati e la collezione (Set di codici). Restituisce valori nuovi; non cambia niente.
// Dipende da: tipi/. Usato da: stato/flusso-nuova-partita.ts, test in tests/nuova-partita-config.test.ts.

import type { CodiceProdotto } from '../tipi/dati.ts';

// Box di partenza: gli ultimi Box usati, ridotti a quelli ancora in collezione. Se ne resta zero (o è la prima volta: null),
// tutta la collezione
export function boxDiPartenza(ultimiBox: Iterable<CodiceProdotto> | null | undefined,
  collezione: ReadonlySet<CodiceProdotto>): Set<CodiceProdotto> {
  const ancora = ultimiBox ? [...ultimiBox].filter(c => collezione.has(c)) : [];
  return new Set(ancora.length ? ancora : collezione);
}
