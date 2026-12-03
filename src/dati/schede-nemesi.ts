// dati/schede-nemesi.ts: le schede delle nemesi (nemeses.json), lette la prima volta che servono (la Configurazione della Nuova
// partita) e tenute in memoria. Il file è controllato da checkSchedeNemesi: una voce sbagliata si scarta e si scrive in console.
// Livello 1 (dati/). Dipende da: dati/dati.ts, dati/controllo.ts, tipi/. Usato da: ui/schermate/configurazione.ts.
import { loadJson } from './dati.ts';
import { checkSchedeNemesi, reportProblems } from './controllo.ts';
import type { SchedaNemesi } from '../tipi/dati.ts';

let pronte: SchedaNemesi[] | null = null;
let caricamento: Promise<SchedaNemesi[]> | null = null;

// Le schede già lette (null finché non lo sono)
export function schedeNemesiLette(): SchedaNemesi[] | null {
  return pronte;
}

// Legge nemeses.json una volta sola; se la lettura fallisce rifiuta e la prossima chiamata riprova
export function caricaSchedeNemesi(): Promise<SchedaNemesi[]> {
  if (pronte) return Promise.resolve(pronte);
  if (!caricamento) {
    caricamento = loadJson('nemeses.json').then(dati => {
      const controllate = checkSchedeNemesi(dati);
      reportProblems(controllate.problems);
      pronte = controllate.value;
      return pronte;
    }).catch((err: unknown) => {
      caricamento = null;
      throw err;
    });
  }
  return caricamento;
}
