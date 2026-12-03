// tipi/nuova-partita.ts: i tipi del motore della "Nuova partita in tre fasi" (gestione digitale, configurazione, preparazione):
// modalità, moduli, configurazione, nemesi ammesse, gruppi, dado, carenze del pool. Solo tipi, nessuna schermata.
// Non dipende da niente. Usato da: regole/nuova-partita-*.ts, regole/nemesi-ammesse.ts, test in tests/nuova-partita-*.test.ts.

import type { CodiceProdotto, SchedaNemesi, UidDati } from './dati.ts';

// Standard = la regola di oggi con "Modalità battaglia" spenta; Expedition = la riga della battaglia della nemesi
export type ModalitaPartita = 'standard' | 'expedition';

// I tre moduli della gestione digitale (oggi sempre tutti accesi)
export interface ModuliDigitali {
  nemesisDeck: boolean;          // mazzo della nemesi
  turnOrder: boolean;            // mazzo dei turni
  lifeCounters: boolean;         // vite di Gravehold e della nemesi
}

// La configurazione di una partita (fase 2). Il formato del salvataggio non cambia: questo tipo non è ancora salvato
export interface ConfigurazionePartita {
  moduli: ModuliDigitali;
  players: number;                         // giocatori (1-4)
  mode: ModalitaPartita;
  boxPartita: ReadonlySet<CodiceProdotto>; // Box della partita: sottoinsieme della collezione (una mini espansione può esserci senza la base)
  selezioneLibera: boolean;                // ammette anche le nemesi compatibili di prodotti fuori dai Box
  nemesiUid: UidDati | null;               // la nemesi scelta, per uid (mai per nome: più nemesi hanno lo stesso nome)
  battagliaEffettiva: number | null;       // 1-4 in Expedition (la battaglia principale), null in Standard; mai 5
}

// Una nemesi che si può scegliere: esterna = il suo prodotto non è nei Box della partita (serve per il lucchetto)
export interface NemesiAmmessa {
  nemesi: SchedaNemesi;
  esterna: boolean;
}

// Un gruppo dell'elenco: per Box (Standard) o per battaglia principale (Expedition, 1-4)
export type GruppoNemesi =
  | { tipo: 'box'; box: CodiceProdotto; voci: NemesiAmmessa[] }
  | { tipo: 'battaglia'; battaglia: number; voci: NemesiAmmessa[] };

// Ambito del dado: tutte le ammesse, una battaglia 1-4, o la Battaglia 5 (mai estraibile)
export type AmbitoDado = 'tutte' | 1 | 2 | 3 | 4 | 5;

// Quante nemesi estrae un ambito; la Battaglia 5 non è "zero" ma "non disponibile"
export type ConteggioDado = number | 'non-disponibile';

export interface ContatoriDado {
  tutte: number;
  battaglie: Record<1 | 2 | 3 | 4, number>;
  battaglia5: 'non-disponibile';
}

// Una carenza del pool: per Tier e tipo, carte disponibili e necessarie
export interface CarenzaPool {
  tier: 1 | 2 | 3;
  tipo: 'basic' | 'upgraded';
  disponibili: number;
  necessarie: number;
}
