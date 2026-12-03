// ui/schermate/crea-mazzo-barre.ts: i due riquadri della Preparazione sotto il mazzo nemesi: Tesori (titolo, i quattro livelli
// Lv1-Lv4 in colonne fisse con le quantità, chevron; quelli inattivi attenuati e senza quantità; solo in Expedition) e Mercato
// (icona, titolo, sottotitolo, chevron). Tutto il riquadro apre la Biblioteca nella sezione giusta, con i Box della partita come
// ambito massimo (si può restringere, non allargare); la Biblioteca resta uno strumento di consultazione: niente selezione dei
// Tesori né del Supply. File di supporto di crea-mazzo.ts.
// Livello 5 (ui/schermate/). Dipende da: regole/preparazione.ts (tipo), ui/ base (testi, dom), ui/componenti/flusso-icone.ts,
// ui/finestre/ (biblioteca, biblioteca-icone). Usato da: crea-mazzo.ts.

import type { LivelloPreparazione } from '../../regole/preparazione.ts';
import { CHEVRON_DESTRA } from '../componenti/flusso-icone.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';
import { openLibrary } from '../finestre/biblioteca.ts';
import type { PreselezioneBiblioteca } from '../finestre/biblioteca.ts';
import { iconaScheda } from '../finestre/biblioteca-icone.ts';

// Apre la Biblioteca dalla Preparazione: la sezione data; tutti i Box della partita, e solo quelli, come ambito (le scelte sono
// temporanee: non toccano preferenze della Biblioteca, collezione né Box della partita)
function apriBiblioteca(trigger: HTMLElement, scheda: PreselezioneBiblioteca['scheda'], boxPartita: ReadonlySet<string>): void {
  openLibrary(trigger, { scheda, set: [...boxPartita], ambito: [...boxPartita] });
}

function chevron(): HTMLElement {
  const span = el('span', 'prep-bar-arrow');
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = CHEVRON_DESTRA;
  return span;
}

// Tesori: i quattro livelli stanno sempre nelle stesse colonne; quelli inattivi restano, attenuati e senza quantità. Senza
// livelli attivi (battaglia 1) il riquadro c'è lo stesso. In Standard non si costruisce (chi chiama passa null)
export function creaRiquadroTesori(livelli: readonly LivelloPreparazione[], boxPartita: ReadonlySet<string>): HTMLElement {
  const bar = el('button', 'prep-bar prep-bar-treasures');
  bar.type = 'button';
  bar.setAttribute('aria-label', T.libraryTreasures);
  const colonne = el('span', 'prep-levels');
  livelli.forEach(l => {
    const colonna = el('span', 'prep-level' + (l.sbloccato ? '' : ' is-locked'));
    colonna.dataset.livello = String(l.livello);
    const quantita = el('span', 'prep-level-qty', l.sbloccato ? '×' + l.quantita : '');
    colonna.append(el('span', 'prep-level-label', 'Lv' + l.livello), quantita);
    colonne.appendChild(colonna);
  });
  bar.append(el('span', 'prep-bar-title', T.libraryTreasures), colonne, chevron());
  bar.addEventListener('click', () => apriBiblioteca(bar, 'tesori', boxPartita));
  return bar;
}

// Mercato: l'icona delle tre carte a ventaglio (la stessa della Biblioteca), titolo, sottotitolo, chevron
export function creaRiquadroMercato(boxPartita: ReadonlySet<string>): HTMLElement {
  const bar = el('button', 'prep-bar prep-bar-market');
  bar.type = 'button';
  bar.setAttribute('aria-label', T.libraryMarket);
  const icona = el('span', 'prep-market-icon');
  icona.setAttribute('aria-hidden', 'true');
  icona.appendChild(iconaScheda('mercato'));
  const testi = el('span', 'prep-market-testi');
  testi.append(el('span', 'prep-bar-title', T.libraryMarket), el('span', 'prep-bar-sub', T.marketBarSubtitle));
  bar.append(icona, testi, chevron());
  bar.addEventListener('click', () => apriBiblioteca(bar, 'mercato', boxPartita));
  return bar;
}
