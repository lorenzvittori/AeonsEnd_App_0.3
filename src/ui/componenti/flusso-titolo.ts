// ui/componenti/flusso-titolo.ts: titolo di una fase del flusso Nuova partita con l'ornamento (linee e rombo) e, se c'è, il
// sottotitolo sotto (la Configurazione non lo ha). Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, flusso-icone.ts.
// Usato da: ui/schermate/gestione-digitale.ts, ui/schermate/configurazione.ts.
import { el } from '../dom.ts';
import { ORNAMENTO_TITOLO } from './flusso-icone.ts';

export function creaTitoloFase(titolo: string, sottotitolo?: string): HTMLElement {
  const radice = el('div', 'flusso-titolo');
  const ornamento = el('div', 'flusso-titolo-ornamento');
  ornamento.innerHTML = ORNAMENTO_TITOLO;
  radice.append(el('h2', 'flusso-titolo-testo', titolo), ornamento);
  if (sottotitolo) radice.appendChild(el('p', 'flusso-titolo-sotto', sottotitolo));
  return radice;
}
