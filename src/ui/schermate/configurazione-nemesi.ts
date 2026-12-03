// ui/schermate/configurazione-nemesi.ts: la sezione "Nemesi" della Configurazione: il riquadro di selezione (da scegliere:
// artigli e "Seleziona Nemesi"; scelta: nome, battaglia solo in Expedition, provenienza, lucchetto se esterna, ritratto), il
// pulsante dado accanto e la casella delle esterne. Il dado in Standard estrae subito (uniforme tra le ammesse, nessun
// popup); in Expedition apre il popup per scegliere tutte o una battaglia. Il dado è disattivato se non ci sono nemesi
// ammesse: il pool non si allarga mai. Elenco, dado e contatori leggono la stessa valutazione.
// Livello 5 (ui/schermate/), file di supporto di configurazione.ts. Dipende da: regole/ (nuova-partita-dado,
// nuova-partita-vista), stato/ (catalogo, flusso), ui/ base (dom, testi), ui/componenti/flusso-*.ts, configurazione-dati.ts,
// configurazione-elenco.ts, configurazione-esterne.ts, configurazione-random.ts. Usato da: configurazione.ts.
import { contatoriDado, estraiNemesi } from '../../regole/nuova-partita-dado.ts';
import { percorsoProdotto } from '../../regole/nuova-partita-vista.ts';
import type { ValutazioneConfigurazione } from '../../regole/nuova-partita-vista.ts';
import type { AmbitoDado } from '../../tipi/nuova-partita.ts';
import { catalogo } from '../../stato/catalogo.ts';
import { configurazione } from '../../stato/flusso-nuova-partita.ts';
import { CHEVRON_DESTRA, ICONA_DADI, ICONA_NEMESI } from '../componenti/flusso-icone.ts';
import { creaLucchetto, creaRitratto } from '../componenti/flusso-nemesi.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';
import { aggiornaConfigurazione, ritrattoDi, valutazioneAttuale } from './configurazione-dati.ts';
import { apriElencoNemesi } from './configurazione-elenco.ts';
import { creaBloccoEsterne } from './configurazione-esterne.ts';
import { apriRandomNemesi } from './configurazione-random.ts';

export interface SezioneNemesi {
  radice: HTMLElement;
  aggiorna: (v: ValutazioneConfigurazione | null) => void;
}

// Estrae a caso dall'ambito tra le nemesi ammesse e la sceglie; non fa niente se il pool è vuoto
function estrai(ambito: AmbitoDado): void {
  const v = valutazioneAttuale();
  if (!v) return;
  const scelta = estraiNemesi(v.ammesse, configurazione.mode, ambito, Math.random);
  if (!scelta) return;
  configurazione.nemesiUid = scelta.nemesi.uid;
  aggiornaConfigurazione();
}

function chevron(): HTMLElement {
  const c = el('span', 'cfg-chevron');
  c.innerHTML = CHEVRON_DESTRA;
  return c;
}

export function creaSezioneNemesi(): SezioneNemesi {
  const radice = el('div', 'cfg-nemesi');
  const riga = el('div', 'cfg-nemesi-riga');
  const riquadro = el('button', 'cfg-riquadro');
  riquadro.classList.add('cfg-riquadro-nemesi');
  riquadro.type = 'button';
  riquadro.setAttribute('aria-haspopup', 'dialog');
  riquadro.addEventListener('click', apriElencoNemesi);
  const dado = el('button', 'cfg-dado');
  dado.type = 'button';
  dado.setAttribute('aria-label', T.configRandomTitle);
  dado.title = T.configRandomTitle;
  dado.innerHTML = ICONA_DADI;
  dado.addEventListener('click', () => {
    if (configurazione.mode === 'standard') { estrai('tutte'); return; }
    const v = valutazioneAttuale();
    if (v) apriRandomNemesi(contatoriDado(v.ammesse), estrai);
  });
  riga.append(riquadro, dado);
  const esterne = creaBloccoEsterne();
  radice.append(riga, esterne.radice);

  function disegnaRiquadro(v: ValutazioneConfigurazione | null): void {
    const scelta = v ? v.scelta : null;
    riquadro.classList.toggle('is-scelta', scelta !== null);
    if (!scelta) {
      const icona = el('span', 'cfg-riquadro-icona');
      icona.classList.add('cfg-riquadro-icona--nemesi');
      icona.innerHTML = ICONA_NEMESI;
      riquadro.replaceChildren(icona, el('span', 'cfg-riquadro-titolo', T.configNemesisSelect), chevron());
      return;
    }
    const n = scelta.nemesi;
    const testi = el('span', 'cfg-scelta-testi');
    const nome = el('span', 'cfg-scelta-nome-riga');
    nome.appendChild(el('span', 'cfg-scelta-nome', n.name));
    if (scelta.esterna) nome.appendChild(creaLucchetto(T.configExternalLock));
    testi.appendChild(nome);
    // La battaglia effettiva si mostra solo in Expedition (mai la 5)
    if (v && v.battaglia !== null) testi.appendChild(el('span', 'cfg-scelta-battaglia', T.battle(v.battaglia)));
    if (n.boxCode) testi.appendChild(el('span', 'cfg-scelta-origine', percorsoProdotto(n.boxCode, catalogo.products)));
    riquadro.replaceChildren(testi, creaRitratto(ritrattoDi(n.name)), chevron());
  }

  return {
    radice,
    aggiorna: v => {
      disegnaRiquadro(v);
      riquadro.disabled = !v;
      dado.disabled = !v || v.ammesse.length === 0;
      esterne.aggiorna(v);
    }
  };
}
