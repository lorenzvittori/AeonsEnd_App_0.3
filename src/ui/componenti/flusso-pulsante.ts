// ui/componenti/flusso-pulsante.ts: i pulsanti in basso del flusso Nuova partita: il principale (avorio pieno, testo centrato
// sull'intero pulsante, chevron a destra; abilitato o disabilitato) e Indietro (solo bordo, chevron a sinistra).
// Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, flusso-icone.ts.
// Usato da: ui/schermate/gestione-digitale.ts, ui/schermate/configurazione.ts.
import { el } from '../dom.ts';
import { CHEVRON_DESTRA, CHEVRON_SINISTRA } from './flusso-icone.ts';

export function creaPulsantePrimario(testo: string, alClic: () => void): HTMLButtonElement {
  const pulsante = el('button', 'flusso-pulsante');
  pulsante.type = 'button';
  const chevron = el('span', 'flusso-pulsante-chevron');
  chevron.innerHTML = CHEVRON_DESTRA;
  pulsante.append(el('span', 'flusso-pulsante-testo', testo), chevron);
  pulsante.addEventListener('click', alClic);
  return pulsante;
}

// Abilitato o no: il pulsante disabilitato ha i suoi colori (niente opacità) e non fa niente al tocco
export function impostaPulsanteAbilitato(pulsante: HTMLButtonElement, abilitato: boolean): void {
  pulsante.disabled = !abilitato;
}

// Indietro: sempre abilitato, chevron a sinistra, testo con spazio rispetto al chevron
export function creaPulsanteIndietro(testo: string, alClic: () => void): HTMLButtonElement {
  const pulsante = el('button', 'flusso-indietro');
  pulsante.type = 'button';
  const chevron = el('span', 'flusso-indietro-chevron');
  chevron.innerHTML = CHEVRON_SINISTRA;
  pulsante.append(chevron, el('span', 'flusso-indietro-testo', testo));
  pulsante.addEventListener('click', alClic);
  return pulsante;
}
