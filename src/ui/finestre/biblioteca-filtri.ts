// ui/finestre/biblioteca-filtri.ts: i pezzi della barra dei filtri della Biblioteca. Il box di un filtro (icona e freccia,
// senza testo), il suo menu a selezione multipla (titolo, caselle, Azzera, Applica; il menu si sovrappone alle carte,
// non le sposta) e il chip di un filtro attivo, con la X per toglierlo. Le scelte nel menu sono una bozza: valgono solo
// con Applica; tocco fuori o Esc chiudono senza applicare.
// Livello 4 (finestre). Dipende da: ui/dom.ts, ui/testi.ts, ui/finestre/biblioteca-icone.ts,
// ui/finestre/biblioteca-box.ts. Usato da: ui/finestre/biblioteca.ts.
// Stile: biblioteca.css.

import { T } from '../testi.ts';
import { el, icon } from '../dom.ts';
import type { TipoSupply } from '../../tipi/dati.ts';
import { iconaCategoria, iconaFreccia } from './biblioteca-icone.ts';
import { creaAlberoBox } from './biblioteca-box.ts';
import type { AlberoBox } from './biblioteca-box.ts';

// Una voce del menu: il valore (la chiave della scelta), il testo, il numero di carte, il colore del tag (se è una
// meccanica), i tipi di carta in cui compare (icone dopo il nome) e se è disabilitata (non scegliibile in questa categoria)
export interface VoceFiltro {
  valore: string;
  testo: string;
  conteggio?: number;
  colore?: string | null;
  tipi?: readonly TipoSupply[];
  disabilitata?: boolean;
  // Il valore è una tipologia Nemesi (Attack, Minion, Power): il tag ha la sua variante
  tagTipo?: boolean;
}

export interface MenuFiltro {
  // Il contenitore del box e del menu (relativo, così il menu parte dal box)
  wrap: HTMLElement;
  box: HTMLButtonElement;
  pannello: HTMLElement;
  aperto(): boolean;
  // Apre il menu con le voci date e le scelte attuali (la bozza parte da queste)
  apri(voci: VoceFiltro[], scelti: ReadonlySet<string>): void;
  chiudi(): void;
  // Vero se il tocco o il fuoco è dentro il box o il menu (il tocco fuori chiude il menu)
  contiene(nodo: Node | null): boolean;
}

interface OpzioniMenu {
  titolo: string;
  icona: Element;
  // Dà le voci e le scelte quando il box viene toccato
  voci: () => VoceFiltro[];
  scelti: () => ReadonlySet<string>;
  // Riceve le scelte da Applica (il menu si chiude dopo)
  applica: (scelti: Set<string>) => void;
  // Una sola scelta alla volta (il Tier): scegliere una voce toglie le altre
  unica?: boolean;
  // Il box nell'intestazione (il filtro globale): senza riquadro, solo icona e freccia
  testata?: boolean;
  // L'elenco è un albero per wave (il Box): le voci sono set con codice di products.json, vedi biblioteca-box.ts
  albero?: boolean;
  // Chiamata a ogni cambio della bozza (con le scelte) e alla chiusura del menu (con null: si torna al filtro applicato)
  sulleScelte?: (scelti: ReadonlySet<string> | null) => void;
}

// Il box di un filtro: sfondo scuro, bordo sottile, angoli 8 px; in evidenza (oro) quando il filtro è attivo
export function creaMenuFiltro(opzioni: OpzioniMenu): MenuFiltro {
  const wrap = el('div', opzioni.testata ? 'biblioteca-fmenu biblioteca-fmenu--testata' : 'biblioteca-fmenu');
  const box = el('button', 'biblioteca-fbox');
  box.type = 'button';
  box.setAttribute('aria-label', opzioni.titolo);
  box.setAttribute('aria-haspopup', 'dialog');
  box.setAttribute('aria-expanded', 'false');
  const freccia = el('span', 'biblioteca-fbox-arrow');
  freccia.setAttribute('aria-hidden', 'true');
  freccia.appendChild(iconaFreccia());
  box.append(opzioni.icona, freccia);

  // Il pannello: titolo del filtro, le caselle, Azzera e Applica
  const pannello = el('div', 'biblioteca-fpanel');
  pannello.setAttribute('role', 'dialog');
  pannello.setAttribute('aria-label', opzioni.titolo);
  pannello.hidden = true;
  const titolo = el('div', 'biblioteca-fpanel-title');
  const contatoreBozza = el('span', 'biblioteca-fpanel-selected');
  titolo.append(el('span', 'biblioteca-fpanel-title-text', opzioni.titolo), ...(opzioni.albero ? [contatoreBozza] : []));
  if (opzioni.albero) pannello.classList.add('biblioteca-fpanel--albero');
  const elenco = el('div', 'biblioteca-fpanel-list');
  elenco.setAttribute('role', 'group');
  elenco.setAttribute('aria-label', opzioni.titolo);
  const azioni = el('div', 'biblioteca-fpanel-actions');
  const azzera = el('button', 'biblioteca-fpanel-clear', T.libraryClear);
  azzera.type = 'button';
  const applicaBtn = el('button', 'biblioteca-fpanel-apply', T.libraryApply);
  applicaBtn.type = 'button';
  azioni.append(azzera, applicaBtn);
  pannello.append(titolo, elenco, azioni);
  wrap.append(box, pannello);

  let bozza = new Set<string>();
  let aperto = false;
  const caselle: HTMLInputElement[] = [];
  // Albero del Box: le wave chiuse dall'utente restano chiuse finché la Biblioteca è aperta (all'inizio sono tutte aperte)
  const waveChiuse = new Set<string>();
  let albero: AlberoBox | null = null;

  function chiudi(): void {
    aperto = false;
    pannello.hidden = true;
    box.setAttribute('aria-expanded', 'false');
    opzioni.sulleScelte?.(null);
  }

  function apri(voci: VoceFiltro[], scelti: ReadonlySet<string>): void {
    bozza = new Set(scelti);
    caselle.length = 0;
    if (opzioni.albero) {
      albero = creaAlberoBox(voci.map(v => ({ valore: v.valore, testo: v.testo })), bozza, waveChiuse, contatoreBozza,
        () => opzioni.sulleScelte?.(bozza));
      elenco.replaceChildren(albero.nodo);
    } else elenco.replaceChildren(...voci.map(v => {
      const riga = el('label', 'biblioteca-fpanel-row');
      const casella = el('input');
      casella.type = 'checkbox';
      casella.value = v.valore;
      casella.checked = bozza.has(v.valore);
      casella.disabled = v.disabilitata === true;
      riga.classList.toggle('is-disabled', v.disabilitata === true);
      casella.addEventListener('change', () => {
        if (opzioni.unica) {
          // Scelta unica: la voce toccata resta sola (se la si toglie, niente è scelto)
          bozza.clear();
          if (casella.checked) bozza.add(v.valore);
          caselle.forEach(c => { c.checked = bozza.has(c.value); });
        } else if (casella.checked) bozza.add(v.valore);
        else bozza.delete(v.valore);
      });
      caselle.push(casella);
      // Una meccanica (colore dato, anche null) si mostra con il suo tag; gli altri filtri con il testo semplice
      const nome = v.colore === undefined
        ? el('span', 'biblioteca-fpanel-name', v.testo)
        : el('span', 'biblioteca-tag', v.testo);
      if (v.colore) nome.style.setProperty('--tag', v.colore);
      riga.append(casella, nome);
      // Tipologia: tag colorato (sfondo e bordo più tenui del tag delle meccaniche), con più spazio dalla casella
      if (v.tagTipo) {
        riga.classList.add('biblioteca-fpanel-row--tipo');
        nome.classList.add('biblioteca-tag--tipo');
      }
      // Il tipo di carta accanto al nome (icona di Gemma, Reliquia o Incantesimo)
      if (v.tipi && v.tipi.length > 0) {
        const tipi = el('span', 'biblioteca-fpanel-types');
        tipi.setAttribute('aria-hidden', 'true');
        tipi.append(...v.tipi.map(t => iconaCategoria(t)));
        riga.append(tipi);
      }
      if (v.conteggio !== undefined) riga.append(el('span', 'biblioteca-fpanel-count', String(v.conteggio)));
      return riga;
    }));
    // Il pannello si mette sotto il box, senza uscire dallo schermo (fisso nella finestra)
    aperto = true;
    pannello.hidden = false;
    box.setAttribute('aria-expanded', 'true');
    const r = box.getBoundingClientRect();
    const larghezza = Math.min(opzioni.albero ? 290 : 260, window.innerWidth - 16);
    pannello.style.width = `${larghezza}px`;
    const alto = Math.round(r.bottom + 4);
    pannello.style.top = `${alto}px`;
    // L'albero resta dentro lo schermo: scorre solo l'elenco, testata e pulsanti restano fissi
    if (opzioni.albero) pannello.style.maxHeight = `${Math.max(160, window.innerHeight - alto - 8)}px`;
    pannello.style.left = `${Math.round(Math.max(8, Math.min(r.left, window.innerWidth - larghezza - 8)))}px`;
  }

  box.addEventListener('click', () => {
    if (aperto) chiudi();
    else apri(opzioni.voci(), opzioni.scelti());
  });
  azzera.addEventListener('click', () => {
    bozza.clear();
    caselle.forEach(c => { c.checked = false; });
    albero?.aggiorna();
  });
  applicaBtn.addEventListener('click', () => {
    opzioni.applica(new Set(bozza));
    chiudi();
  });

  return {
    wrap,
    box,
    pannello,
    aperto: () => aperto,
    apri,
    chiudi,
    contiene: (nodo: Node | null) => nodo !== null && wrap.contains(nodo),
  };
}

// Il chip di un filtro attivo: il testo e una X per toglierlo (la riga dei chip scorre in orizzontale)
export function creaChip(testo: string, rimuovi: string, alRimuovere: () => void, colore?: string | null): HTMLElement {
  const chip = el('span', 'biblioteca-achip');
  const nome = el('span', 'biblioteca-achip-text', testo);
  if (colore) nome.style.setProperty('--tag', colore);
  const x = el('button', 'biblioteca-achip-x');
  x.type = 'button';
  x.setAttribute('aria-label', rimuovi);
  x.appendChild(icon('close'));
  x.addEventListener('click', alRimuovere);
  chip.append(nome, x);
  return chip;
}
