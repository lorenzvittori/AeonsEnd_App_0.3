// dati/schede-nemesi.ts: le schede delle nemesi (nemeses.json), lette la prima volta che servono (la Configurazione della Nuova
// partita) e tenute in memoria. Il file è controllato da checkSchedeNemesi: una voce sbagliata si scarta e si scrive in console.
// Si leggono all'avvio (avvio.ts), così la nemesi di una partita si trova subito per uid (nemesiDellaPartita, stato/partita.ts).
// Livello 1 (dati/). Dipende da: dati/dati.ts, dati/controllo.ts, tipi/. Usato da: avvio.ts, stato/partita.ts,
// ui/schermate/configurazione.ts, ui/navigazione.ts, test.
import { loadJson } from './dati.ts';
import { checkSchedeNemesi, reportProblems } from './controllo.ts';
import type { SchedaNemesi } from '../tipi/dati.ts';

let pronte: SchedaNemesi[] | null = null;
let caricamento: Promise<SchedaNemesi[]> | null = null;

// Le schede già lette (null finché non lo sono)
export function schedeNemesiLette(): SchedaNemesi[] | null {
  return pronte;
}

// L'UNICO punto che trova una nemesi per uid (null: uid vuoto, sconosciuto, o schede non ancora lette). La nemesi di una
// partita si cerca solo così: il nome non identifica (più nemesi hanno lo stesso nome) e resta solo come testo da mostrare
export function schedaNemesiPerUid(uid: string): SchedaNemesi | null {
  return uid === '' ? null : (pronte ?? []).find(n => n.uid === uid) ?? null;
}

// Mette le schede già controllate al posto della lettura di nemeses.json (i test, che non hanno la rete)
export function impostaSchedeNemesi(schede: SchedaNemesi[]): void {
  pronte = schede;
  caricamento = null;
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
