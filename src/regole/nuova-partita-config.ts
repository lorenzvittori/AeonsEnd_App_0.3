// regole/nuova-partita-config.ts: la configurazione della nuova "Nuova partita" (motore, non ancora collegato all'interfaccia):
// i Box di partenza e la configurazione ricavata dalle scelte di oggi. Non salva niente: il formato del salvataggio non cambia.
// Riceve: gli ultimi Box usati e la collezione (Set di codici), le scelte di oggi (Impostazioni), le nemesi (SchedaNemesi[]) e le
// carte (Carta[]). Restituisce valori nuovi; non cambia niente.
// Dipende da: regole/nemesi-ammesse.ts, tipi/. Usato da: test in tests/nuova-partita-config.test.ts.

import { battagliaEffettiva, nemesiSupportate } from './nemesi-ammesse.ts';
import type { Carta, CodiceProdotto, SchedaNemesi } from '../tipi/dati.ts';
import type { Impostazioni } from '../tipi/partita.ts';
import type { ConfigurazionePartita, ModalitaPartita } from '../tipi/nuova-partita.ts';

// Box di partenza: gli ultimi Box usati, ridotti a quelli ancora in collezione. Se ne resta zero (o è la prima volta: null),
// tutta la collezione
export function boxDiPartenza(ultimiBox: Iterable<CodiceProdotto> | null | undefined,
  collezione: ReadonlySet<CodiceProdotto>): Set<CodiceProdotto> {
  const ancora = ultimiBox ? [...ultimiBox].filter(c => collezione.has(c)) : [];
  return new Set(ancora.length ? ancora : collezione);
}

// La configurazione che corrisponde alle scelte di oggi: "Modalità battaglia" accesa (o mancante) = Expedition, spenta =
// Standard; Box della partita = la collezione; nessuna selezione libera; moduli tutti accesi. La nemesi di oggi è nel
// formato vecchio (nome): si cerca per nome tra le supportate con il prodotto in collezione e se ne prende la prima; null se
// non c'è. "Unisci" non ha un posto nella configurazione nuova (i Box della partita lo sostituiscono)
export function configurazioneDaImpostazioni(s: Impostazioni, collezione: ReadonlySet<CodiceProdotto>,
  nemesi: readonly SchedaNemesi[], carte: readonly Carta[]): ConfigurazionePartita {
  const mode: ModalitaPartita = s.battleMode === false ? 'standard' : 'expedition';
  const scelta = nemesiSupportate(nemesi, carte)
    .find(n => n.name === s.nemesis && n.boxCode !== null && collezione.has(n.boxCode)) ?? null;
  return {
    moduli: { nemesisDeck: true, turnOrder: true, lifeCounters: true },
    players: s.players,
    mode,
    boxPartita: new Set(collezione),
    selezioneLibera: false,
    nemesiUid: scelta ? scelta.uid : null,
    battagliaEffettiva: battagliaEffettiva(scelta, mode)
  };
}
