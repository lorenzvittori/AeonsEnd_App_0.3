// ui/componenti/flusso-interruttore.ts: l'interruttore del flusso Nuova partita (role="switch"). Oggi si disegna solo lo
// stato acceso e bloccato (oro attenuato, cursore a destra col lucchetto, aria-disabled): nessun tocco e nessun tasto lo
// cambia. `acceso` e `bloccato` sono già parametri, così gli stati modificabili arriveranno senza cambiare i chiamanti.
// Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, flusso-icone.ts. Usato da: ui/schermate/gestione-digitale.ts.
import { el } from '../dom.ts';
import { INTERRUTTORE_BLOCCATO } from './flusso-icone.ts';

export function creaInterruttoreFlusso(etichetta: string, acceso: boolean, bloccato: boolean): HTMLElement {
  const interruttore = el('span', 'flusso-interruttore');
  interruttore.setAttribute('role', 'switch');
  interruttore.setAttribute('aria-label', etichetta);
  interruttore.setAttribute('aria-checked', String(acceso));
  if (bloccato) {
    interruttore.setAttribute('aria-disabled', 'true');
    interruttore.classList.add('is-bloccato');
  }
  // Oggi esiste solo il disegno acceso e bloccato; non è nel tab (non si usa) e non ha gestori
  interruttore.innerHTML = INTERRUTTORE_BLOCCATO;
  return interruttore;
}
