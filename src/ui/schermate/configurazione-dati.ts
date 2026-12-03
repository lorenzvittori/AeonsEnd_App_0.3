// ui/schermate/configurazione-dati.ts: supporto della Configurazione (fase 2): legge i dati che servono alla valutazione,
// chiama la funzione condivisa `valutaConfigurazione` e tiene le scelte coerenti (casella delle esterne spenta se non ce ne
// sono, nemesi scelta cancellata se non è più ammessa). Qui anche l'aggancio di ridisegno tra i pezzi della schermata: chi
// cambia le scelte chiama `aggiornaConfigurazione`, la schermata si ridisegna da sola.
// Livello 5 (ui/schermate/), file di supporto di configurazione.ts. Dipende da: dati/schede-nemesi.ts, stato/ (catalogo,
// flusso), regole/nuova-partita-vista.ts, tipi/. Usato da: ui/schermate/configurazione*.ts.
import { schedeNemesiLette } from '../../dati/schede-nemesi.ts';
import { valutaConfigurazione } from '../../regole/nuova-partita-vista.ts';
import type { DatiConfigurazione, ValutazioneConfigurazione } from '../../regole/nuova-partita-vista.ts';
import { catalogo } from '../../stato/catalogo.ts';
import { configurazione } from '../../stato/flusso-nuova-partita.ts';

// I dati per la valutazione; null finché nemeses.json o deck-setup.json non sono letti
export function datiConfigurazione(): DatiConfigurazione | null {
  const nemesi = schedeNemesiLette();
  const deckSetup = catalogo.deckSetup;
  return nemesi && deckSetup ? { nemesi, carte: catalogo.allCards, deckSetup } : null;
}

export interface EsitoValutazione {
  valutazione: ValutazioneConfigurazione;
  nemesiPersa: boolean;     // la nemesi scelta non era più ammessa ed è stata cancellata
}

// Valuta le scelte attuali e le rende coerenti: senza nemesi esterne la casella è spenta (non c'è niente da ricordare); una
// nemesi non più ammessa si cancella (mai se ne sceglie un'altra, mai si toccano i Box). null se i dati non sono pronti
export function valutaEAllinea(): EsitoValutazione | null {
  const dati = datiConfigurazione();
  if (!dati) return null;
  let v = valutaConfigurazione(dati, configurazione);
  if (v.esterneDisponibili === 0 && configurazione.selezioneLibera) {
    configurazione.selezioneLibera = false;
    v = valutaConfigurazione(dati, configurazione);
  }
  if (!v.nemesiPersa) return { valutazione: v, nemesiPersa: false };
  configurazione.nemesiUid = null;
  return { valutazione: valutaConfigurazione(dati, configurazione), nemesiPersa: true };
}

// La valutazione attuale senza cambiare niente (per l'elenco e il dado)
export function valutazioneAttuale(): ValutazioneConfigurazione | null {
  const dati = datiConfigurazione();
  return dati ? valutaConfigurazione(dati, configurazione) : null;
}

// Il ritratto di una nemesi, quello che l'app usa già (nemesis-art.json, per nome); null se la nemesi non ne ha
export function ritrattoDi(nome: string): string | null {
  const arte = catalogo.nemesisArt[nome];
  return arte && arte.portrait ? String(arte.portrait) : null;
}

// Ridisegno: la schermata registra la sua funzione, gli altri pezzi la chiamano dopo ogni cambio di scelte
let ridisegna: () => void = () => undefined;

export function registraRidisegnoConfigurazione(f: () => void): void {
  ridisegna = f;
}

export function aggiornaConfigurazione(): void {
  ridisegna();
}
