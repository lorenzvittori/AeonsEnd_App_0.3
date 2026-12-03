// regole/nuova-partita-preparazione.ts: quello che la schermata Preparazione (fase 3) deve sapere, calcolato in un posto solo:
// battaglia effettiva, riga del mazzo, composizione dei 9 mazzi e totale, Regole aggiuntive, Tesori e controllo finale prima di
// costruire il mazzo. Il controllo usa le stesse funzioni della Configurazione (rigaDeckSetupPartita, carenzePool) e la griglia
// la stessa composizione del mazzo vero (composizioneMazzo): niente formule doppie. Qui anche il grassetto `**così**` dei
// testi delle Regole aggiuntive, diviso in pezzi (la schermata li costruisce con nodi DOM, mai con innerHTML).
// Riceve: carte (cards_nemesis.json), deck-setup.json, la nemesi (SchedaNemesi) e le scelte (giocatori, modalità, Box).
// Restituisce valori nuovi; non cambia niente.
// Dipende da: regole/nemesi-ammesse.ts, regole/nuova-partita-mazzo.ts, regole/preparazione.ts, tipi/.
// Usato da: ui/schermate/crea-mazzo*.ts, stato/partita.ts, test in tests/nuova-partita-preparazione.test.ts.

import { battagliaEffettiva, regoleAggiuntiveExpedition } from './nemesi-ammesse.ts';
import { carenzePool, composizioneMazzo } from './nuova-partita-mazzo.ts';
import type { SceltePerMazzoBox } from './nuova-partita-mazzo.ts';
import { livelliPreparazione } from './preparazione.ts';
import type { LivelloPreparazione } from './preparazione.ts';
import type { Carta, DeckSetup, RigaDeckSetup, SchedaNemesi } from '../tipi/dati.ts';
import type { CarenzaPool } from '../tipi/nuova-partita.ts';
import type { PianoMazzo } from '../tipi/partita.ts';

export interface PreparazionePartita {
  battaglia: number | null;               // battaglia effettiva (1-4 in Expedition, null in Standard)
  riga: RigaDeckSetup | null;             // riga di deck-setup.json
  piano: PianoMazzo[];                    // i 9 mazzi: carte da ognuno
  totale: number;                         // carte del mazzo nemesi
  regole: string[];                       // Regole aggiuntive della battaglia effettiva (vuoto: la sezione non c'è)
  tesori: LivelloPreparazione[] | null;   // quattro livelli; null in Standard (il riquadro non c'è)
  carenze: CarenzaPool[];                 // carte generiche che mancano nei Box della partita
  pronta: boolean;                        // il mazzo si può costruire
}

export function preparazionePartita(db: { cards: readonly Carta[]; deckSetup: DeckSetup }, nemesi: SchedaNemesi,
  s: SceltePerMazzoBox): PreparazionePartita {
  const battaglia = battagliaEffettiva(nemesi, s.mode);
  const { riga, plan } = composizioneMazzo(db, nemesi, s);
  const carenze = carenzePool(db.cards, s.boxPartita, riga);
  const totale = plan.reduce((n, p) => n + p.count, 0);
  return {
    battaglia, riga, piano: plan, totale,
    regole: regoleAggiuntiveExpedition(nemesi, s.mode, battaglia),
    tesori: s.mode === 'expedition' ? livelliPreparazione(battaglia, s.players) : null,
    carenze,
    pronta: s.boxPartita.size > 0 && riga !== null && carenze.length === 0 && totale > 0
  };
}

// Un pezzo di una regola: il testo e se va in grassetto
export interface PezzoTesto {
  testo: string;
  grassetto: boolean;
}

// Divide un testo sui segni `**...**`. Si riconosce solo quel segno: altro markup (anche HTML) resta testo. Un `**` senza il
// suo compagno resta com'è
export function pezziGrassetto(testo: string): PezzoTesto[] {
  const pezzi: PezzoTesto[] = [];
  const parti = testo.split('**');
  // Parti pari: fuori dal grassetto; dispari: dentro. Con un numero pari di parti l'ultimo `**` non ha compagno
  const chiuso = parti.length % 2 === 1;
  parti.forEach((p, i) => {
    const ultimoSenzaCompagno = !chiuso && i === parti.length - 1;
    if (ultimoSenzaCompagno) {
      const coda = '**' + p;
      const prima = pezzi[pezzi.length - 1];
      if (prima && !prima.grassetto) prima.testo += coda;
      else pezzi.push({ testo: coda, grassetto: false });
      return;
    }
    if (p === '') return;
    pezzi.push({ testo: p, grassetto: i % 2 === 1 });
  });
  return pezzi;
}
