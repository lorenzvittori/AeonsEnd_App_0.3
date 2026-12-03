// ui/componenti/flusso-pulsante.ts: i pulsanti in basso del flusso Nuova partita: il principale (avorio pieno, testo centrato
// sull'intero pulsante, chevron a destra; abilitato o disabilitato) e Indietro (solo bordo, chevron a sinistra).
// Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, flusso-icone.ts. In più Indietro con il solo chevron (Preparazione).
// Usato da: ui/schermate/gestione-digitale.ts, ui/schermate/configurazione.ts, ui/schermate/crea-mazzo.ts.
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

// Indietro della Preparazione: solo il chevron a sinistra (50 x 54); il testo c'è solo per i lettori di schermo
export function creaPulsanteIndietroIcona(etichetta: string, alClic: () => void): HTMLButtonElement {
  const pulsante = el('button', 'flusso-indietro flusso-indietro--icona');
  pulsante.type = 'button';
  pulsante.setAttribute('aria-label', etichetta);
  const chevron = el('span', 'flusso-indietro-chevron');
  chevron.innerHTML = CHEVRON_SINISTRA;
  pulsante.appendChild(chevron);
  pulsante.addEventListener('click', alClic);
  return pulsante;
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
