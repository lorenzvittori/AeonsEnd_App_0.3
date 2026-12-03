// ui/schermate/configurazione-avviso.ts: l'avviso "Carte insufficienti" sotto la sezione Nemesi: non è un popup, cresce con le
// carenze (una riga per Tier e tipo, "disponibili/necessarie" in rosso) e finisce con "Modifica Box della partita", che apre il
// menu dei Box. Si vede solo se ci sono carenze; sparisce da solo quando la validazione non ne trova più.
// Livello 5 (ui/schermate/), file di supporto di configurazione.ts. Dipende da: tipi/nuova-partita.ts, ui/ base (dom, testi),
// ui/componenti/flusso-icone.ts, configurazione-box.ts. Usato da: configurazione.ts.
import type { CarenzaPool } from '../../tipi/nuova-partita.ts';
import { CHEVRON_DESTRA, ICONA_AVVISO } from '../componenti/flusso-icone.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';
import { apriMenuBox } from './configurazione-box.ts';

export interface AvvisoCarte {
  radice: HTMLElement;
  aggiorna: (carenze: readonly CarenzaPool[]) => void;
}

export function creaAvvisoCarte(): AvvisoCarte {
  const radice = el('section', 'cfg-avviso');
  radice.setAttribute('role', 'alert');
  radice.hidden = true;
  const testata = el('div', 'cfg-avviso-testata');
  const icona = el('span', 'cfg-avviso-icona');
  icona.innerHTML = ICONA_AVVISO;
  testata.append(icona, el('h3', 'cfg-avviso-titolo', T.configInsufficient));
  const spiega = el('p', 'cfg-avviso-testo', T.configInsufficientText);
  const righe = el('ul', 'cfg-avviso-righe');
  const azione = el('button', 'cfg-avviso-azione');
  azione.type = 'button';
  const chevron = el('span', 'cfg-avviso-chevron');
  chevron.innerHTML = CHEVRON_DESTRA;
  azione.append(el('span', '', T.configEditBoxes), chevron);
  azione.addEventListener('click', apriMenuBox);
  radice.append(testata, spiega, righe, azione);
  return {
    radice,
    aggiorna: carenze => {
      radice.hidden = carenze.length === 0;
      righe.replaceChildren(...carenze.map(c => {
        const riga = el('li', 'cfg-avviso-riga');
        riga.append(el('span', 'cfg-avviso-riga-nome', T.configShortageLabel(c.tier, c.tipo === 'basic' ? T.configCardBasic : T.configCardUpgraded)),
          el('span', 'cfg-avviso-riga-conto', `${c.disponibili}/${c.necessarie}`));
        return riga;
      }));
    }
  };
}
