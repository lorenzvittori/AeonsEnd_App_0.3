// ui/schermate/configurazione-esterne.ts: la casella "Includi Nemesi esterne compatibili" con la sua riga sotto (lucchetto e
// "Disponibile tramite gestione digitale" se inclusa, "Nessuna Nemesi esterna disponibile." se non ce ne sono). Si crea una
// copia per schermata (Configurazione e Seleziona Nemesi), ma lo stato è uno solo (configurazione.selezioneLibera): ogni copia
// si ridisegna dalla valutazione, mai da uno stato suo.
// Livello 5 (ui/schermate/), file di supporto di configurazione.ts. Dipende da: stato/flusso-nuova-partita.ts, ui/ base (dom,
// testi), ui/componenti/flusso-*.ts, configurazione-dati.ts. Usato da: configurazione-nemesi.ts, configurazione-elenco.ts.
import type { ValutazioneConfigurazione } from '../../regole/nuova-partita-vista.ts';
import { configurazione } from '../../stato/flusso-nuova-partita.ts';
import { creaCasellaFlusso } from '../componenti/flusso-casella.ts';
import { creaLucchetto } from '../componenti/flusso-nemesi.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';
import { aggiornaConfigurazione } from './configurazione-dati.ts';

export interface BloccoEsterne {
  radice: HTMLElement;
  aggiorna: (v: ValutazioneConfigurazione | null) => void;
}

export function creaBloccoEsterne(): BloccoEsterne {
  const radice = el('div', 'cfg-esterne');
  const casella = creaCasellaFlusso(T.configExternal, () => {
    configurazione.selezioneLibera = !configurazione.selezioneLibera;
    aggiornaConfigurazione();
  });
  const legenda = el('p', 'cfg-legenda');
  legenda.hidden = true;
  radice.append(casella.radice, legenda);
  return {
    radice,
    aggiorna: v => {
      const nessuna = !v || v.esterneDisponibili === 0;
      const inclusa = !nessuna && configurazione.selezioneLibera;
      casella.imposta(inclusa, nessuna);
      legenda.hidden = !(nessuna || inclusa);
      legenda.classList.toggle('is-con-lucchetto', inclusa);
      legenda.replaceChildren(...(inclusa ? [creaLucchetto(T.configExternalLock), el('span', '', T.configExternalAvailable)]
        : nessuna ? [el('span', '', T.configExternalNone)] : []));
    }
  };
}
