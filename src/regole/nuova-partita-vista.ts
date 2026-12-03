// regole/nuova-partita-vista.ts: quello che la schermata Configurazione (fase 2) deve sapere, calcolato in un posto solo: il
// percorso di un prodotto ("4 · The New Age · The Ancients") e la valutazione di una configurazione (nemesi ammesse, nemesi
// scelta ancora valida, riga del mazzo, carenze delle carte generiche, se si può continuare). Elenco, dado, contatori, casella
// delle esterne, avviso e pulsante Continua leggono tutti da `valutaConfigurazione`: nessuna schermata ha regole sue.
// Riceve: nemesi (nemeses.json), carte (cards_nemesis.json), deck-setup.json, nomi dei prodotti (products.json) e le scelte.
// Restituisce valori nuovi; non cambia niente.
// Dipende da: regole/nemesi-ammesse.ts, regole/nuova-partita-mazzo.ts, tipi/. Usato da: stato/flusso-nuova-partita.ts,
// ui/schermate/configurazione*.ts, test in tests/nuova-partita-vista.test.ts.

import { battagliaEffettiva, compatibileBattaglia5, nemesiAmmesse, nemesiEsterneAggiungibili } from './nemesi-ammesse.ts';
import { carenzePool, rigaDeckSetupPartita } from './nuova-partita-mazzo.ts';
import type { Carta, DeckSetup, Prodotti, RigaDeckSetup, SchedaNemesi } from '../tipi/dati.ts';
import type { CarenzaPool, ConfigurazionePartita, ModalitaPartita, NemesiAmmessa } from '../tipi/nuova-partita.ts';

// Percorso di un prodotto dai dati del catalogo: "4 · The New Age" per la scatola base, "4 · The New Age · The Ancients" per una
// mini espansione. Un codice che non c'è in products.json resta com'è
export function percorsoProdotto(codice: string, prodotti: Prodotti): string {
  const wave = codice.split('.')[0] ?? codice;
  const base = prodotti[wave] ?? wave;
  if (codice === wave) return `${wave} · ${base}`;
  return `${wave} · ${base} · ${prodotti[codice] ?? codice}`;
}

// Il tag "Battaglia 5": solo in Expedition e solo per le nemesi compatibili con la 5 nei dati (è un'informazione, non cambia
// battaglia, gruppo o dado)
export function mostraTagBattaglia5(nemesi: Pick<SchedaNemesi, 'battles'>, mode: ModalitaPartita): boolean {
  return mode === 'expedition' && compatibileBattaglia5(nemesi);
}

// I dati letti all'avvio e quelli della Biblioteca che servono alla valutazione
export interface DatiConfigurazione {
  nemesi: readonly SchedaNemesi[];
  carte: readonly Carta[];
  deckSetup: DeckSetup;
}

export type ScelteConfigurazione = Pick<ConfigurazionePartita, 'players' | 'mode' | 'boxPartita' | 'selezioneLibera' | 'nemesiUid'>;

export interface ValutazioneConfigurazione {
  ammesse: NemesiAmmessa[];             // le nemesi che si possono scegliere (elenco, dado e contatori partono da qui)
  esterneDisponibili: number;           // nemesi esterne aggiungibili con i Box attuali (0: la casella si disattiva)
  scelta: NemesiAmmessa | null;         // la nemesi scelta, se è ancora ammessa
  nemesiPersa: boolean;                 // c'era una scelta e non è più ammessa (chi chiama la cancella e avvisa)
  battaglia: number | null;             // battaglia effettiva (1-4 in Expedition, null in Standard o senza nemesi)
  riga: RigaDeckSetup | null;           // riga di deck-setup.json per giocatori, modalità e battaglia
  carenze: CarenzaPool[];               // carte generiche che mancano nei Box della partita (vuoto: il mazzo si può fare)
  pronta: boolean;                      // si può continuare
}

// La valutazione di una configurazione. L'eleggibilità della nemesi e la sufficienza delle carte sono due verifiche distinte:
// una nemesi ammessa può chiedere più carte generiche di quelle dei Box, e resta nell'elenco con le carenze in evidenza
export function valutaConfigurazione(dati: DatiConfigurazione, s: ScelteConfigurazione): ValutazioneConfigurazione {
  const ammesse = nemesiAmmesse(dati.nemesi, dati.carte, s.boxPartita, s.selezioneLibera);
  const esterneDisponibili = nemesiEsterneAggiungibili(dati.nemesi, dati.carte, s.boxPartita).length;
  const scelta = s.nemesiUid === null ? null : ammesse.find(a => a.nemesi.uid === s.nemesiUid) ?? null;
  const battaglia = battagliaEffettiva(scelta ? scelta.nemesi : null, s.mode);
  const riga = scelta ? rigaDeckSetupPartita(dati.deckSetup, s.players, s.mode, battaglia) : null;
  const carenze = carenzePool(dati.carte, s.boxPartita, riga);
  return {
    ammesse, esterneDisponibili, scelta,
    nemesiPersa: s.nemesiUid !== null && scelta === null,
    battaglia, riga, carenze,
    pronta: s.boxPartita.size > 0 && scelta !== null && riga !== null && carenze.length === 0
  };
}
