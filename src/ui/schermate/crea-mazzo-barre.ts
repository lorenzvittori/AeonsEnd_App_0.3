// ui/schermate/crea-mazzo-barre.ts: le due barre della preparazione sotto il mazzo nemesi: Tesori (i quattro livelli, con
// quante carte se ne prendono, quelli bloccati oscurati; senza modalità battaglia, un messaggio) e Mercato (le carte del
// Supply). Ogni barra ha il suo titolo sopra il riquadro. Toccando il riquadro di una barra che ha contenuto si apre la
// Biblioteca nella sezione giusta, con l'espansione della nemesi preselezionata. File di supporto di crea-mazzo.ts.
// Livello 5 (ui/schermate/). Dipende da: regole/preparazione.ts, dati/dati.ts (battleOf), stato/ (catalogo, preferenze),
// ui/ base (testi, dom), ui/finestre/ (biblioteca, biblioteca-icone). Usato da: crea-mazzo.ts.

import { battleOf } from '../../dati/dati.ts';
import { livelliPreparazione } from '../../regole/preparazione.ts';
import { catalogo } from '../../stato/catalogo.ts';
import { preferenze } from '../../stato/preferenze.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';
import { openLibrary } from '../finestre/biblioteca.ts';
import type { PreselezioneBiblioteca } from '../finestre/biblioteca.ts';
import { iconaScheda } from '../finestre/biblioteca-icone.ts';

// Il prodotto (espansione) della nemesi scelta, dai dati reali della nemesi (null se non ne ha)
export function espansioneNemesi(): string | null {
  const nome = preferenze.settings.nemesis;
  const info = catalogo.nemeses.find(n => n.name === nome);
  return info?.boxCode ?? null;
}

// Apre la Biblioteca dalla preparazione: la sezione data, con l'espansione della nemesi preselezionata (modificabile)
function apriBiblioteca(trigger: HTMLElement, scheda: PreselezioneBiblioteca['scheda']): void {
  const box = espansioneNemesi();
  openLibrary(trigger, { scheda, set: box ? [box] : [] });
}

// Freccia a destra del riquadro (stessa per Tesori e Mercato)
function freccia(): HTMLElement {
  const span = el('span', 'prep-bar-arrow');
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" focusable="false">'
    + '<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return span;
}

// Sezione: titolo sopra, poi il riquadro con le informazioni sotto (come "Mazzo nemesi")
function sezione(titolo: string, riquadro: HTMLElement, classe: string): HTMLElement {
  const sez = el('section', 'prep-section ' + classe);
  sez.append(el('h3', 'prep-section-title', titolo), riquadro);
  return sez;
}

// Tesori: senza modalità battaglia (o con una nemesi senza battaglia) non ci sono tesori: il riquadro dice così e non
// apre la Biblioteca. Altrimenti i quattro livelli fissi (Lv1-Lv4): etichetta, icona dei giocatori, quantità. I livelli
// bloccati restano, oscurati e senza quantità. Tutto il riquadro apre la Biblioteca dei Tesori
export function buildTreasureBar(): HTMLElement {
  const battaglia = battleOf(preferenze.settings.nemesis);
  const senzaTesori = preferenze.settings.battleMode === false || battaglia === null;
  if (senzaTesori) {
    const box = el('div', 'prep-bar prep-bar-treasures is-static');
    box.appendChild(el('p', 'prep-bar-empty', T.noTreasures));
    return sezione(T.libraryTreasures, box, 'prep-section-treasures');
  }
  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = 'prep-bar prep-bar-treasures';
  bar.setAttribute('aria-label', T.libraryTreasures);
  const livelli = el('span', 'prep-levels');
  livelliPreparazione(battaglia, preferenze.settings.players).forEach(l => {
    const colonna = el('span', 'prep-level' + (l.sbloccato ? '' : ' is-locked'));
    const etichetta = el('span', 'prep-level-label', 'Lv' + l.livello);
    const icona = el('span', 'prep-level-icon');
    icona.setAttribute('aria-hidden', 'true');
    icona.dataset.players = String(l.icona);
    const quantita = el('span', 'prep-level-qty', '×' + l.quantita);
    quantita.hidden = !l.sbloccato;
    colonna.append(etichetta, icona, quantita);
    livelli.appendChild(colonna);
  });
  bar.append(livelli, freccia());
  bar.addEventListener('click', () => apriBiblioteca(bar, 'tesori'));
  return sezione(T.libraryTreasures, bar, 'prep-section-treasures');
}

// Mercato: icona del Mercato (la stessa della Biblioteca), sottotitolo, freccia. Tutto il riquadro apre il Mercato
export function buildMarketBar(): HTMLElement {
  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = 'prep-bar prep-bar-market';
  bar.setAttribute('aria-label', T.libraryMarket);
  const icona = el('span', 'prep-market-icon');
  icona.setAttribute('aria-hidden', 'true');
  icona.appendChild(iconaScheda('mercato'));
  bar.append(icona, el('span', 'prep-bar-sub', T.marketBarSubtitle), freccia());
  bar.addEventListener('click', () => apriBiblioteca(bar, 'mercato'));
  return sezione(T.libraryMarket, bar, 'prep-section-market');
}
