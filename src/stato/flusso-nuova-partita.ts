// stato/flusso-nuova-partita.ts: lo stato temporaneo del flusso Nuova partita in tre fasi: i tre moduli della gestione digitale
// (fase 1, sempre tutti accesi) e le scelte della Configurazione (fase 2: giocatori, modalità, Box della partita, nemesi
// esterne, nemesi scelta). Vive finché l'app è aperta; non è salvato e non tocca la partita. Navigando avanti e indietro tra le
// fasi non si perde; si azzera con la X o a fine flusso. Quello che si ricava dai dati (battaglia effettiva, carenze, validità)
// non è qui: lo calcola regole/nuova-partita-vista.ts.
// Livello 1 (stato/). Dipende da: regole/nuova-partita-config.ts, tipi/. Usato da: ui/schermate/gestione-digitale.ts,
// ui/schermate/configurazione*.ts, test in tests/flusso-nuova-partita.test.ts.
import { boxDiPartenza } from '../regole/nuova-partita-config.ts';
import type { CodiceProdotto, UidDati } from '../tipi/dati.ts';
import type { ModalitaPartita, ModuliDigitali } from '../tipi/nuova-partita.ts';

export const moduliDigitali: ModuliDigitali = { nemesisDeck: true, turnOrder: true, lifeCounters: true };

// Nella versione attuale i moduli non si possono spegnere: la gestione separata arriverà dopo
export const MODULI_BLOCCATI = true;

// Le scelte della Configurazione. `inizializzata` dice se le scelte di partenza sono già state prese per questo flusso
export interface StatoConfigurazione {
  inizializzata: boolean;
  players: number;
  mode: ModalitaPartita;
  boxPartita: Set<CodiceProdotto>;
  selezioneLibera: boolean;           // casella "Includi Nemesi esterne compatibili": una sola, condivisa dalle due schermate
  nemesiUid: UidDati | null;
}

export const configurazione: StatoConfigurazione = {
  inizializzata: false, players: 1, mode: 'standard', boxPartita: new Set(), selezioneLibera: false, nemesiUid: null
};

// Le scelte di partenza, prese una volta per flusso: giocatori e modalità da quelle di oggi, Box dagli ultimi usati (ridotti
// alla collezione; prima volta o niente in comune: tutta la collezione), niente nemesi, casella delle esterne spenta
export function iniziaConfigurazione(partenza: { players: number; mode: ModalitaPartita; collezione: ReadonlySet<CodiceProdotto>;
  ultimiBox: Iterable<CodiceProdotto> | null }): void {
  if (configurazione.inizializzata) return;
  configurazione.inizializzata = true;
  configurazione.players = partenza.players;
  configurazione.mode = partenza.mode;
  configurazione.boxPartita = boxDiPartenza(partenza.ultimiBox, partenza.collezione);
  configurazione.selezioneLibera = false;
  configurazione.nemesiUid = null;
}

// La collezione è cambiata durante il flusso: dai Box della partita escono i prodotti che non ci sono più e non se ne aggiunge
// nessuno. Se non resta niente (e la collezione ha qualcosa) si riparte da tutta la collezione
export function riallineaBoxAllaCollezione(collezione: ReadonlySet<CodiceProdotto>): void {
  const restano = [...configurazione.boxPartita].filter(c => collezione.has(c));
  configurazione.boxPartita = new Set(restano.length ? restano : collezione);
}

// Il flusso riparte (X o fine flusso): i moduli e le scelte tornano com'erano all'inizio
export function azzeraFlusso(): void {
  moduliDigitali.nemesisDeck = true;
  moduliDigitali.turnOrder = true;
  moduliDigitali.lifeCounters = true;
  configurazione.inizializzata = false;
  configurazione.selezioneLibera = false;
  configurazione.nemesiUid = null;
  configurazione.boxPartita = new Set();
}
