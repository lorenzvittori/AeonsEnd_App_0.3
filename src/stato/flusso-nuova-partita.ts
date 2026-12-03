// stato/flusso-nuova-partita.ts: lo stato temporaneo del flusso Nuova partita in tre fasi: oggi solo i tre moduli della
// gestione digitale (fase 1), sempre tutti accesi. Vive finché l'app è aperta; non è salvato e non tocca la partita.
// Livello 1 (stato/). Dipende da: tipi/. Usato da: ui/schermate/gestione-digitale.ts, test in tests/flusso-nuova-partita.test.ts.
import type { ModuliDigitali } from '../tipi/nuova-partita.ts';

export const moduliDigitali: ModuliDigitali = { nemesisDeck: true, turnOrder: true, lifeCounters: true };

// Nella versione attuale i moduli non si possono spegnere: la gestione separata arriverà dopo
export const MODULI_BLOCCATI = true;

// Il flusso riparte (X o fine flusso): i moduli tornano com'erano all'inizio
export function azzeraFlusso(): void {
  moduliDigitali.nemesisDeck = true;
  moduliDigitali.turnOrder = true;
  moduliDigitali.lifeCounters = true;
}
