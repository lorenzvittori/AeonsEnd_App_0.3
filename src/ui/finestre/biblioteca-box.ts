// ui/finestre/biblioteca-box.ts: l'elenco del menu Box della Biblioteca come albero per wave. Ogni wave è un gruppo che si
// apre e si chiude (testata con icona, numero, nome, scelte/totale e freccia); dentro, "Standalone Box", le espansioni con
// i rami dell'albero e Select all / Deselect all. Le caselle sono indipendenti (la gerarchia è solo grafica) e lavorano sulla
// bozza del menu: il filtro vale solo con Applica (biblioteca-filtri.ts).
// Livello 4 (finestre). Dipende da: regole/biblioteca-box.ts, ui/dom.ts, ui/testi.ts, ui/finestre/biblioteca-icone.ts.
// Usato da: ui/finestre/biblioteca-filtri.ts. Stile: biblioteca.css.

import { T } from '../testi.ts';
import { el } from '../dom.ts';
import { codiciWave, contaSceltiWave, raggruppaPerWave, selezionaWave, waveCompleta } from '../../regole/biblioteca-box.ts';
import type { GruppoWave } from '../../regole/biblioteca-box.ts';
import { iconaFreccia, iconaRamo, iconaSet } from './biblioteca-icone.ts';

// Un set dell'elenco: il codice di products.json e il nome
export interface VoceBox {
  valore: string;
  testo: string;
}

export interface AlberoBox {
  nodo: HTMLElement;
  // Rilegge la bozza e ridisegna caselle, contatori, colori e comandi (dopo Azzera, per esempio)
  aggiorna(): void;
}

// Una casella con il suo testo: l'intera riga è cliccabile. Il contenitore da 20 px della casella ha la stessa larghezza
// di quello dell'icona nella testata, così la casella dello Standalone Box sta sotto l'icona
function creaRiga(codice: string, testo: string, classe: string, bozza: Set<string>,
  alCambio: () => void): { riga: HTMLElement; casella: HTMLInputElement } {
  const riga = el('label', `biblioteca-wave-row ${classe}`);
  const casella = el('input', 'biblioteca-wave-check');
  casella.type = 'checkbox';
  casella.value = codice;
  casella.addEventListener('change', () => {
    if (casella.checked) bozza.add(codice);
    else bozza.delete(codice);
    alCambio();
  });
  const contenitore = el('span', 'biblioteca-wave-slot');
  contenitore.appendChild(casella);
  riga.append(contenitore, el('span', 'biblioteca-wave-label', testo));
  return { riga, casella };
}

// L'albero. `chiuse` conserva le wave chiuse dall'utente finché la Biblioteca resta aperta (all'inizio sono tutte aperte);
// `contatore` è il "n selected" della testata del menu
export function creaAlberoBox(voci: readonly VoceBox[], bozza: Set<string>, chiuse: Set<string>, contatore: HTMLElement,
  alCambio: () => void): AlberoBox {
  const gruppi = raggruppaPerWave(voci.map(v => ({ codice: v.valore, nome: v.testo })));
  const nodo = el('div', 'biblioteca-wave-tree');
  const aggiornatori: (() => void)[] = [];

  function aggiorna(): void {
    aggiornatori.forEach(f => f());
    contatore.textContent = T.libraryBoxSelected(bozza.size);
    alCambio();
  }

  for (const g of gruppi) nodo.appendChild(creaGruppo(g));

  function creaGruppo(g: GruppoWave): HTMLElement {
    const sezione = el('section', 'biblioteca-wave');
    const testata = el('button', 'biblioteca-wave-head');
    testata.type = 'button';
    const icona = el('span', 'biblioteca-wave-slot');
    icona.setAttribute('aria-hidden', 'true');
    icona.appendChild(iconaSet());
    const numero = el('span', 'biblioteca-wave-num', g.numero);
    const pallino = el('span', 'biblioteca-wave-dot', '·');
    pallino.setAttribute('aria-hidden', 'true');
    const nome = el('span', 'biblioteca-wave-name', g.nome);
    const conteggio = el('span', 'biblioteca-wave-count');
    const freccia = el('span', 'biblioteca-wave-chevron');
    freccia.setAttribute('aria-hidden', 'true');
    freccia.appendChild(iconaFreccia());
    testata.append(icona, numero, pallino, nome, conteggio, freccia);

    const corpo = el('div', 'biblioteca-wave-body');
    const caselle: HTMLInputElement[] = [];
    // Le righe stanno in un contenitore solo, senza spazi: il ramo verticale prosegue da una riga all'altra senza interruzioni
    const righe = el('div', 'biblioteca-wave-rows');
    if (g.principale !== null) {
      const base = creaRiga(g.principale, T.libraryStandalone, 'biblioteca-wave-row--base', bozza, aggiorna);
      caselle.push(base.casella);
      righe.appendChild(base.riga);
    }
    g.espansioni.forEach((e, i) => {
      const figlia = creaRiga(e.codice, e.nome, 'biblioteca-wave-row--figlia', bozza, aggiorna);
      figlia.riga.prepend(iconaRamo(i === g.espansioni.length - 1));
      caselle.push(figlia.casella);
      righe.appendChild(figlia.riga);
    });
    const tutte = el('button', 'biblioteca-wave-all');
    tutte.type = 'button';
    tutte.addEventListener('click', () => {
      const nuovi = selezionaWave(g, bozza, !waveCompleta(g, bozza));
      bozza.clear();
      nuovi.forEach(c => bozza.add(c));
      aggiorna();
    });
    corpo.append(righe, tutte);

    testata.addEventListener('click', () => {
      if (chiuse.has(g.numero)) chiuse.delete(g.numero);
      else chiuse.add(g.numero);
      aggiornaApertura();
    });

    function aggiornaApertura(): void {
      const aperta = !chiuse.has(g.numero);
      corpo.hidden = !aperta;
      testata.setAttribute('aria-expanded', String(aperta));
      sezione.classList.toggle('is-open', aperta);
    }

    aggiornatori.push(() => {
      const n = contaSceltiWave(g, bozza);
      conteggio.textContent = `${n}/${codiciWave(g).length}`;
      sezione.classList.toggle('is-selected', n > 0);
      tutte.textContent = waveCompleta(g, bozza) ? T.libraryDeselectAll : T.librarySelectAll;
      caselle.forEach(c => { c.checked = bozza.has(c.value); });
    });
    aggiornaApertura();
    sezione.append(testata, corpo);
    return sezione;
  }

  aggiorna();
  return { nodo, aggiorna };
}
