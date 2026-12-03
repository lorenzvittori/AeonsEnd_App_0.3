// ui/componenti/flusso-casella.ts: la casella del flusso Nuova partita (15x15, angoli 3 px, oro da spuntata) con il suo testo.
// L'intera riga è un pulsante role="checkbox" (area da almeno 44 px); la casella non ha stato suo: chi la usa la ridisegna con
// `imposta` dallo stato condiviso, così due caselle in schermate diverse mostrano sempre lo stesso valore.
// Livello 3 (ui/componenti/). Dipende da: ui/dom.ts, flusso-icone.ts. Usato da: ui/schermate/configurazione*.ts.
import { el } from '../dom.ts';
import { ICONA_SPUNTA } from './flusso-icone.ts';

export interface CasellaFlusso {
  radice: HTMLButtonElement;
  imposta: (spuntata: boolean, disabilitata: boolean) => void;
}

export function creaCasellaFlusso(testo: string, alCambio: () => void): CasellaFlusso {
  const radice = el('button', 'flusso-casella');
  radice.type = 'button';
  radice.setAttribute('role', 'checkbox');
  const quadro = el('span', 'flusso-casella-quadro');
  quadro.innerHTML = ICONA_SPUNTA;
  radice.append(quadro, el('span', 'flusso-casella-testo', testo));
  radice.addEventListener('click', () => { if (!radice.disabled) alCambio(); });
  const imposta = (spuntata: boolean, disabilitata: boolean) => {
    radice.setAttribute('aria-checked', String(spuntata));
    radice.classList.toggle('is-spuntata', spuntata);
    radice.disabled = disabilitata;
  };
  return { radice, imposta };
}
