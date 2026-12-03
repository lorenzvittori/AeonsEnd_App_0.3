// ui/componenti/flusso-pulsante.ts: il pulsante principale in basso del flusso Nuova partita: avorio pieno, testo
// centrato sull'intero pulsante, chevron a destra. Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, flusso-icone.ts.
// Usato da: ui/schermate/gestione-digitale.ts.
import { el } from '../dom.ts';
import { CHEVRON_DESTRA } from './flusso-icone.ts';

export function creaPulsantePrimario(testo: string, alClic: () => void): HTMLButtonElement {
  const pulsante = el('button', 'flusso-pulsante');
  pulsante.type = 'button';
  const chevron = el('span', 'flusso-pulsante-chevron');
  chevron.innerHTML = CHEVRON_DESTRA;
  pulsante.append(el('span', 'flusso-pulsante-testo', testo), chevron);
  pulsante.addEventListener('click', alClic);
  return pulsante;
}
