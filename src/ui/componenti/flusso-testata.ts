// ui/componenti/flusso-testata.ts: l'intestazione del flusso Nuova partita, uguale nelle tre fasi: titolo, numero della
// fase ("1/3"), X di chiusura (area da 44x44) e avanzamento a tre segmenti. La fase si passa a ogni disegno.
// Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, ui/testi.ts, flusso-icone.ts. Usato da: ui/schermate/gestione-digitale.ts.
import { el } from '../dom.ts';
import { T } from '../testi.ts';
import { ICONA_X } from './flusso-icone.ts';

export type FaseFlusso = 1 | 2 | 3;
const FASI: readonly FaseFlusso[] = [1, 2, 3];

export interface TestataFlusso {
  radice: HTMLElement;
  imposta: (fase: FaseFlusso) => void;
}

export function creaTestataFlusso(fase: FaseFlusso, alChiudere: () => void): TestataFlusso {
  const radice = el('header', 'flusso-testata');
  const riga = el('div', 'flusso-testata-riga');
  const numero = el('span', 'flusso-testata-numero');
  const chiudi = el('button', 'flusso-testata-chiudi');
  chiudi.type = 'button';
  chiudi.setAttribute('aria-label', T.backToMenu);
  chiudi.innerHTML = ICONA_X;
  chiudi.addEventListener('click', alChiudere);
  riga.append(el('h1', 'flusso-testata-titolo', T.newGameTitle), numero, chiudi);
  const avanzamento = el('div', 'flusso-avanzamento');
  avanzamento.setAttribute('aria-hidden', 'true');
  const segmenti = FASI.map(() => el('span', 'flusso-segmento'));
  avanzamento.append(...segmenti);
  radice.append(riga, avanzamento);
  const imposta = (nuova: FaseFlusso) => {
    numero.textContent = `${nuova}/${FASI.length}`;
    numero.setAttribute('aria-label', T.flowPhase(nuova, FASI.length));
    segmenti.forEach((s, i) => s.classList.toggle('is-attivo', i < nuova));
  };
  imposta(fase);
  return { radice, imposta };
}
