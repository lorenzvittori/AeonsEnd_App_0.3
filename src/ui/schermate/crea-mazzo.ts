// ui/schermate/crea-mazzo.ts: Nuova partita, fase 3 di 3 "Preparazione": titolo, riepilogo della partita, Regole aggiuntive
// (solo in Expedition e se ce ne sono), il mazzo nemesi compatto (i 9 mazzi da cui nasce, colonne Base / Potenziate / Specifiche,
// righe Tier 1-3), i riquadri Tesori (solo in Expedition) e Mercato (apertura della Biblioteca), e in basso, fissi, Indietro e il
// cursore che costruisce il mazzo. La composizione dei 9 mazzi è quella del mazzo vero (regole/nuova-partita-mazzo.ts,
// composizioneMazzo). Entrare, uscire, aprire la Biblioteca o tornare indietro non crea né cambia nessuna partita: la partita nasce
// alla fine del cursore (crea-mazzo-cursore.ts).
// Sta dentro la pagina iniziale (#start); la mostra setStartMode (ui/navigazione.ts) con disegnaPreparazione.
// Livello 5 (ui/schermate/). Dipende da: dati/schede-nemesi.ts, regole/ (nuova-partita-preparazione, nuova-partita-mazzo), stato/
// (catalogo, flusso, preferenze), ui/ base (testi, pagina, dom, ridisegno), ui/componenti (componenti, dialoghi, flusso-*),
// crea-mazzo-barre.ts, crea-mazzo-cursore.ts, crea-mazzo-riepilogo.ts. Usato da: navigazione.

import { T } from '../testi.ts';
import { schedeNemesiLette } from '../../dati/schede-nemesi.ts';
import { specificDellaNemesi } from '../../regole/nuova-partita-mazzo.ts';
import { preparazionePartita } from '../../regole/nuova-partita-preparazione.ts';
import type { PreparazionePartita } from '../../regole/nuova-partita-preparazione.ts';
import { catalogo } from '../../stato/catalogo.ts';
import { azzeraFlusso, configurazione } from '../../stato/flusso-nuova-partita.ts';
import { preferenze } from '../../stato/preferenze.ts';
import type { Carta, SchedaNemesi } from '../../tipi/dati.ts';
import { cardArt } from '../componenti/componenti.ts';
import { button, dialogShell, openModal } from '../componenti/dialoghi.ts';
import { creaPulsanteIndietroIcona } from '../componenti/flusso-pulsante.ts';
import { creaTestataFlusso } from '../componenti/flusso-testata.ts';
import { creaTitoloFase } from '../componenti/flusso-titolo.ts';
import { CARD_BACK, reducedMotion, startLayer, ui } from '../pagina.ts';
import { el, query } from '../dom.ts';
import { vaiA } from '../ridisegno.ts';
import { azzeraVolo, createDeckSlider, KINDS } from './crea-mazzo-cursore.ts';
import { creaRiquadroMercato, creaRiquadroTesori } from './crea-mazzo-barre.ts';
import { creaRegoleAggiuntive, creaRiepilogo } from './crea-mazzo-riepilogo.ts';

// --- Preparazione (dopo la Configurazione) ---
// Si vedono i 9 mazzi da cui nasce il mazzo nemesi: righe Tier 1-3, colonne Base / Potenziate / Specifiche. Base e Potenziate
// sono mazzi coperti con il numero di carte che ne verranno prese; le Specifiche (sempre tutte) sono a faccia in su, aperte a
// ventaglio; toccandole si vedono grandi, scorrendo a destra e sinistra. Il cursore fa volare le carte una alla volta nel mazzo in
// costruzione: prima il Tier 3 (in fondo al mazzo), poi il 2, poi l'1 (in cima), senza pause tra un Tier e l'altro; dentro ogni
// Tier le carte partono in ordine casuale dai tre mazzi. Alla fine nasce la partita e si è nella schermata di gioco.

// Carte Specifiche di una nemesi per un Tier (collegate per uid)
export function specificheDi(nemesi: SchedaNemesi, tier: number): Carta[] {
  return specificDellaNemesi(catalogo.allCards, nemesi, tier);
}

// Carte Specifiche della nemesi della partita in corso per un Tier (per uid; per nome solo nella Modalità test)
export function specificCardsOf(tier: number): Carta[] {
  const uid = preferenze.settings.nemesisUid;
  const scheda = uid ? schedeNemesiLette()?.find(n => n.uid === uid) : undefined;
  if (scheda) return specificheDi(scheda, tier);
  return catalogo.allCards.filter(c => c.category === 'Specific' && c.nemesis === preferenze.settings.nemesis && c.inNemesisDeck === true && c.tier === tier);
}

// Un mazzo (Tier e colonna): coperto con il numero di carte da prendere, o a ventaglio per le Specifiche. Il contatore è il
// numero effettivo di carte richieste (non le miniature visibili)
function buildPile(nemesi: SchedaNemesi, prep: PreparazionePartita, tier: number, kind: typeof KINDS[number]): HTMLElement {
  const count = prep.piano.find(p => p.tier === tier && p.kind === kind)?.count ?? 0;
  const pile = el('div', 'deck-build-pile' + (count ? '' : ' is-empty'));
  pile.dataset.tier = String(tier);
  pile.dataset.kind = kind;
  pile.dataset.left = String(count);
  pile.dataset.count = String(count);
  pile.setAttribute('aria-label', T.deckBuildPile(count, T.deckBuildKinds[kind].toLowerCase(), tier));
  if (kind === 'specific') {
    // A faccia in su, a ventaglio (come le carte in mano); si toccano per vederle grandi
    pile.classList.add('is-fan');
    pile.setAttribute('role', 'button');
    pile.tabIndex = 0;
    const cards = specificheDi(nemesi, tier);
    const mid = (cards.length - 1) / 2;
    cards.forEach((data, i) => {
      const card = el('span', 'deck-build-fan-card');
      card.style.setProperty('--fan', String(i - mid));
      // Due facce: fronte (la carta) e dorso; con il cursore la carta si gira
      const inner = el('span', 'deck-build-fan-inner');
      const img = document.createElement('img');
      img.alt = '';
      img.className = 'deck-build-fan-front';
      img.src = String(data.thumb);
      img.addEventListener('error', () => { img.src = encodeURI(data.image); }, { once: true });
      const back = document.createElement('img');
      back.alt = '';
      back.className = 'deck-build-fan-back';
      back.src = CARD_BACK;
      inner.append(img, back);
      card.appendChild(inner);
      pile.appendChild(card);
    });
    pile.addEventListener('click', () => { if (!ui.isTransitioning) openSpecificViewer(tier, nemesi); });
    pile.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pile.click(); } });
  } else {
    pile.setAttribute('role', 'img');
    const img = document.createElement('img');
    img.alt = '';
    img.src = CARD_BACK;
    pile.appendChild(img);
  }
  const numero = el('span', 'ae-pile-count', String(count));
  numero.setAttribute('aria-hidden', 'true');
  pile.appendChild(numero);
  return pile;
}

// Il mazzo nemesi compatto: intestazione (titolo a sinistra, totale a destra), intestazioni delle colonne e le tre righe
// dei Tier. Il totale è quello della composizione effettiva del mazzo
function buildNemesisDeck(nemesi: SchedaNemesi, prep: PreparazionePartita): HTMLElement {
  const deck = el('section', 'prep-deck');
  const head = el('div', 'prep-deck-head');
  head.append(el('h3', 'prep-deck-title', T.deckBuildTitle), el('span', 'prep-deck-count', T.prepCards(prep.totale)));
  const cols = el('div', 'prep-row prep-cols');
  cols.appendChild(el('span', 'prep-corner'));
  KINDS.forEach(kind => cols.appendChild(el('span', 'prep-col-head', T.deckBuildKinds[kind])));
  deck.append(head, cols);
  [1, 2, 3].forEach(tier => {
    const row = el('div', 'prep-row prep-tier');
    row.appendChild(el('span', 'prep-tier-label', T.tierN(tier)));
    KINDS.forEach(kind => {
      const cell = el('div', 'prep-cell');
      cell.appendChild(buildPile(nemesi, prep, tier, kind));
      row.appendChild(cell);
    });
    deck.appendChild(row);
  });
  return deck;
}

// Mazzo in costruzione: dove vanno a finire le carte in volo; compare quando il cursore si muove
function creaBersaglio(): HTMLElement {
  const b = el('div', 'prep-bersaglio ae-pile');
  b.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  img.alt = '';
  img.src = CARD_BACK;
  b.append(img, el('span', 'ae-pile-count', '0'));
  return b;
}

// Costruisce la schermata dalle scelte del flusso. null se la nemesi o i dati non ci sono (chi chiama torna alla Configurazione)
function costruisci(): HTMLElement | null {
  const schede = schedeNemesiLette();
  const uid = configurazione.nemesiUid;
  const nemesi = uid !== null && schede ? schede.find(n => n.uid === uid) : undefined;
  if (!nemesi || !catalogo.deckSetup) return null;
  const prep = preparazionePartita({ cards: catalogo.allCards, deckSetup: catalogo.deckSetup }, nemesi,
    { players: configurazione.players, mode: configurazione.mode, boxPartita: configurazione.boxPartita });

  const radice = el('section', 'preparazione deck-build');
  radice.id = 'deck-build';
  radice.setAttribute('aria-label', T.deckSetupTitle);
  const testata = creaTestataFlusso(3, () => { azzeraFlusso(); vaiA('menu'); });

  const colonna = el('div', 'prep-colonna');
  colonna.append(creaTitoloFase(T.deckSetupTitle), creaRiepilogo(nemesi, configurazione.mode, prep.battaglia, configurazione.players));
  const regole = creaRegoleAggiuntive(prep.regole);
  if (regole) colonna.appendChild(regole);
  colonna.appendChild(buildNemesisDeck(nemesi, prep));
  const riquadri = el('div', 'prep-riquadri');
  // Senza il riquadro Tesori (Standard) il Mercato risale
  if (prep.tesori) riquadri.appendChild(creaRiquadroTesori(prep.tesori, configurazione.boxPartita));
  riquadri.appendChild(creaRiquadroMercato(configurazione.boxPartita));
  colonna.appendChild(riquadri);
  if (!prep.pronta) {
    // Controllo finale: configurazione non più valida. Niente costruzione; si torna alla Configurazione con Indietro
    const avviso = el('p', 'prep-blocco', T.prepBlocked);
    avviso.setAttribute('role', 'alert');
    colonna.insertBefore(avviso, colonna.children[2] ?? null);
  }
  const scroll = el('div', 'prep-scroll');
  scroll.appendChild(colonna);

  const basso = el('div', 'prep-basso');
  const indietro = creaPulsanteIndietroIcona(T.configBack, () => vaiA('configurazione'));
  const cursore = createDeckSlider();
  if (!prep.pronta) cursore.lock(true);
  basso.append(indietro, cursore.box);
  radice.append(testata.radice, scroll, basso, creaBersaglio());
  return radice;
}

// Mostra o nasconde la fase 3; restituisce dove va il fuoco (il cursore). La schermata si costruisce a ogni ingresso dalle scelte
// del flusso (Indietro e di nuovo avanti ricalcolano la composizione); nemeses.json si legge se non lo è ancora
export function disegnaPreparazione(visibile: boolean): HTMLElement | null {
  closeDeckBuild();
  if (!visibile) return null;
  const radice = costruisci();
  if (!radice) {
    // Dati non pronti o nemesi persa: si torna alla Configurazione, che sa cosa fare
    queueMicrotask(() => vaiA('configurazione'));
    return null;
  }
  startLayer.appendChild(radice);
  const cursore = query(radice, '.ae-deck-slider', HTMLElement);
  return cursore;
}

// Carte Specifiche in grande: tutte quelle della nemesi (Tier 1, 2, 3), si scorrono a destra e sinistra; si parte dalla
// prima del Tier toccato. Sopra: "Tier 1 | Tier 2 | Tier 3" e sotto ogni Tier un pallino per carta (come i caroselli):
// il pallino acceso è la carta mostrata. Toccando un Tier si va alla sua prima carta.
export function openSpecificViewer(tier: number, nemesi?: SchedaNemesi): void {
  const della = (t: number) => (nemesi ? specificheDi(nemesi, t) : specificCardsOf(t));
  const nome = nemesi ? nemesi.name : preferenze.settings.nemesis;
  const cards = [1, 2, 3].flatMap(t => della(t).map(data => ({ data, t })));
  if (!cards.length) return;
  let close = () => {};
  const cancel = () => close();
  const dialog = dialogShell(T.specificTitle, nome, cancel, { displayTitle: false });
  dialog.classList.add('ae-spec-viewer');
  const nav = el('div', 'ae-spec-tiers');
  const dots: { d: HTMLSpanElement; group: HTMLButtonElement }[] = [];
  [1, 2, 3].forEach(t => {
    const ofTier = cards.filter(c => c.t === t);
    if (!ofTier.length) return;
    if (nav.children.length) {
      const sep = el('span', 'ae-spec-sep', '|');
      sep.setAttribute('aria-hidden', 'true');
      nav.appendChild(sep);
    }
    const group = el('button', 'ae-spec-tier');
    group.type = 'button';
    group.dataset.tier = String(t);
    const row = el('span', 'ae-spec-dots');
    row.setAttribute('aria-hidden', 'true');
    ofTier.forEach(() => { const d = el('span'); row.appendChild(d); dots.push({ d, group }); });
    group.append(el('span', 'ae-spec-tier-name', T.tierN(t)), row);
    group.addEventListener('click', () => goTo(cards.findIndex(c => c.t === t), true));
    nav.appendChild(group);
  });
  const track = el('div', 'ae-spec-track');
  cards.forEach(({ data, t }) => {
    const slide = el('div', 'ae-spec-slide');
    slide.dataset.tier = String(t);
    slide.appendChild(cardArt(data));
    track.appendChild(slide);
  });
  let current = -1;
  const mark = (i: number) => {
    if (i === current || i < 0 || i >= cards.length) return;
    current = i;
    dots.forEach(({ d, group }, k) => {
      d.classList.toggle('is-on', k === i);
      if (k === i) [...nav.querySelectorAll('.ae-spec-tier')].forEach(g => {
        g.classList.toggle('is-current', g === group);
        g.setAttribute('aria-current', String(g === group));
      });
    });
  };
  const indexNow = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth + 12));
  const goTo = (i: number, smooth: boolean) => {
    const slide = track.children[i];
    if (!(slide instanceof HTMLElement)) return;
    track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto' });
    mark(i);
  };
  track.addEventListener('scroll', () => mark(indexNow()), { passive: true });
  const footer = el('div', 'ae-modal-footer');
  footer.appendChild(button(T.close, 'secondary', cancel));
  dialog.append(nav, track, footer);
  close = openModal(dialog, { onCancel: cancel });
  goTo(Math.max(0, cards.findIndex(c => c.t === tier)), false);
}

// La Preparazione si toglie dalla pagina (e con lei i voli e il cursore)
export function closeDeckBuild(): void {
  const old = document.getElementById('deck-build');
  if (old) old.remove();
  azzeraVolo();
}
