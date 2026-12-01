// ui/finestre/biblioteca-icone.ts: le icone SVG della barra inferiore della Biblioteca (Gemme, Reliquie, Incantesimi),
// quelle delle sezioni (Nemesi, Mercato, Tesori, Preferiti) e la lente della ricerca. Geometrie fisse dalla specifica (viewBox -4 -4 56 56, stroke 3, currentColor): non vengono da
// librerie esterne. Il colore lo dà il CSS (biblioteca.css) con color.
// Livello 6 (finestre). Dipende da: tipi/dati.ts (TipoSupply). Usato da: ui/finestre/biblioteca.ts.

import type { TipoSupply } from '../../tipi/dati.ts';

const ATTRIBUTI = 'viewBox="-4 -4 56 56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

const SVG_GEMME = `<svg xmlns="http://www.w3.org/2000/svg" ${ATTRIBUTI}>
  <path d="M16 40 V14 L24 5 L32 14 V40 Z
           M16 14 L24 20 L32 14
           M24 20 V40
           M16 40 H9 L4 22 L10 15 L16 20
           M32 40 H39 L44 22 L38 15 L32 20"/>
</svg>`;

const SVG_RELIQUIE = `<svg xmlns="http://www.w3.org/2000/svg" ${ATTRIBUTI}>
  <path d="M5 5 L24 19 L43 5
           M24 19 V23
           M24 23 L37 28 V37 L24 44
           L11 37 V28 Z
           M24 29 L30 34 L24 39
           L18 34 Z"/>
</svg>`;

const SVG_INCANTESIMI = `<svg xmlns="http://www.w3.org/2000/svg" ${ATTRIBUTI}>
  <g transform="translate(0 2.4) scale(1 .9)">
    <path d="M24 4
             Q24 18 38 24
             Q24 30 24 44
             Q24 30 10 24
             Q24 18 24 4 Z
             M39 4
             Q39 11 46 11
             Q39 11 39 18
             Q39 11 32 11
             Q39 11 39 4 Z
             M8 5
             Q8 11 14 11
             Q8 11 8 17
             Q8 11 2 11
             Q8 11 8 5 Z"/>
  </g>
</svg>`;

const SVG_LENTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`;

// Icone dei filtri della barra (dalla specifica): scatola (set), fulmine (meccaniche), stella (preferiti)
const SVG_SET = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8 L12 3.5 L21.5 8 L12 12.5 Z M2.5 8 V16.5 L12 21 L21.5 16.5 V8 M12 12.5 V21 M7 5.85 L16.5 10.35"/></svg>`;
const SVG_MECCANICHE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 L3 14 H11 L11 22 L21 10 H13 Z"/></svg>`;
const SVG_STELLA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 2.5 L15 8.5 L22 9.5 L17 14.5 L18.2 21.5 L12 18.2 L5.8 21.5 L7 14.5 L2 9.5 L9 8.5 Z"/></svg>`;
// Filtro per sezione (le tre righe): nella sezione Preferiti, al posto della stella
const SVG_SEZIONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 6 H20 M7 12 H17 M10 18 H14"/></svg>`;
// Carte Base (Nemesi, navigazione inferiore): una pila di due carte, dalla specifica
const SVG_PILA_CARTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="10" y="3" width="17" height="23" rx="2.5"/>
  <path d="M5 8 V27 Q5 29 7 29 H22"/>
</svg>`;
// Carte Base Potenziate: la stessa geometria, con due chevron verso l'alto sulla carta in primo piano
const SVG_PILA_CARTE_POTENZIATE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="10" y="3" width="17" height="23" rx="2.5"/>
  <path d="M5 8 V27 Q5 29 7 29 H22"/>
  <path d="M14 13 L18.5 8.5 L23 13 M14 19 L18.5 14.5 L23 19"/>
</svg>`;
// Filtro Tipologia (provvisorio): tre forme diverse, per Attack, Minion e Power
// Tipologia: "types" di Gridicons (Automattic, GPL; svgrepo 335198), riempita con il colore del testo
const SVG_TIPOLOGIA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
  <path d="M22 17c0 2.76-2.24 5-5 5s-5-2.24-5-5 2.24-5 5-5 5 2.24 5 5zM6.5 6.5h3.8L7 1 1 11h5.5V6.5zm9.5 4.085V8H8v8h2.585c.433-2.783 2.632-4.982 5.415-5.415z"/>
</svg>`;
// Filtro Tier (provvisorio): il numero romano del Tier
// Tier: tre chevron impilati, "Tiers" di Sanity (MIT; svgrepo 459128), col colore del testo
const SVG_TIER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25 25" fill="none" stroke="currentColor" stroke-width="1.2">
  <path d="M16.5 14.5L20.5 16.5L12.5 20.5L4.5 16.5L8.5 14.5"/>
  <path d="M16.5 10.5L20.5 12.5L12.5 16.5L4.5 12.5L8.5 10.5"/>
  <path d="M20.5 8.5L12.5 12.5L4.5 8.5L12.5 4.5L20.5 8.5Z"/>
</svg>`;
// Freccia verso il basso dei box (10 px)
const SVG_FRECCIA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5 L6 8 L9.5 4.5"/></svg>`;

// Icone delle sezioni della tendina e dell'intestazione (geometria dalla specifica, stroke 2.6-2.7). Mercato e Tesori
// riempiono alcune forme con --icon-surface (lo sfondo su cui stanno: intestazione o tendina), così la sovrapposizione
// delle carte e il coperchio dello scrigno non fanno contrasto
const SVG_NEMESI = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 56 56" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">
  <path d="M5 32
           Q9 13 19 3
           Q13 20 14 29
           L7 43 Z
           M19 32
           Q23 13 33 3
           Q27 20 28 29
           L21 43 Z
           M33 32
           Q37 13 47 3
           Q41 20 42 29
           L35 43 Z"/>
</svg>`;

const SVG_MERCATO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 56 56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <rect x="4" y="9" width="25" height="34" rx="3" transform="rotate(-13 16 26)"/>
  <rect x="19" y="9" width="25" height="34" rx="3" transform="rotate(13 32 26)" style="fill: var(--icon-surface, #111217)"/>
  <rect x="11.5" y="4" width="25" height="36" rx="3" style="fill: var(--icon-surface, #111217)"/>
  <path d="M24 11 L30 21 L24 31 L18 21 Z
           M24 15 V27"/>
</svg>`;

const SVG_TESORI = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 56 56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 20 V14
           Q4 5 13 5
           H35 Q44 5 44 14
           V20 Z
           M4 20 V39
           Q4 42 7 42
           H41 Q44 42 44 39
           V20
           M13 5 V20
           M35 5 V20
           M13 27 V42
           M35 27 V42"/>
  <rect x="19" y="16" width="10" height="13" rx="2" style="fill: var(--icon-surface, #111217)"/>
  <circle cx="24" cy="21" r="1.5"/>
  <path d="M24 23 V25"/>
</svg>`;

// Icona di una categoria del Mercato
const SVG_CATEGORIA: Record<TipoSupply, string> = { Gem: SVG_GEMME, Relic: SVG_RELIQUIE, Spell: SVG_INCANTESIMI };

// Un SVG della specifica come elemento (il markup è fisso, non viene da dati)
function svgElemento(markup: string): SVGSVGElement {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const radice = doc.documentElement;
  if (!(radice instanceof SVGSVGElement)) throw new TypeError('icona SVG non valida');
  const copia = document.importNode(radice, true);
  copia.setAttribute('aria-hidden', 'true');
  copia.setAttribute('focusable', 'false');
  return copia;
}

export function iconaCategoria(categoria: TipoSupply): SVGSVGElement {
  return svgElemento(SVG_CATEGORIA[categoria]);
}

export function iconaLente(): SVGSVGElement {
  return svgElemento(SVG_LENTE);
}

export function iconaSet(): SVGSVGElement {
  return svgElemento(SVG_SET);
}

export function iconaMeccaniche(): SVGSVGElement {
  return svgElemento(SVG_MECCANICHE);
}

export function iconaStella(): SVGSVGElement {
  return svgElemento(SVG_STELLA);
}

// L'icona di una sezione della Biblioteca: Nemesi (artigli), Mercato (carte), Tesori (scrigno), Preferiti (la stella)
export function iconaScheda(scheda: 'nemesi' | 'mercato' | 'tesori' | 'preferiti'): SVGSVGElement {
  switch (scheda) {
    case 'nemesi': return svgElemento(SVG_NEMESI);
    case 'mercato': return svgElemento(SVG_MERCATO);
    case 'tesori': return svgElemento(SVG_TESORI);
    case 'preferiti': return iconaStella();
  }
}

export function iconaSezione(): SVGSVGElement {
  return svgElemento(SVG_SEZIONE);
}

export function iconaFreccia(): SVGSVGElement {
  return svgElemento(SVG_FRECCIA);
}

// Il ramo dell'albero del filtro Box (24 × 32): a T per le espansioni intermedie, a L per l'ultima. Il colore è del CSS
export function iconaRamo(ultimo: boolean): SVGSVGElement {
  const tracciato = ultimo ? 'M10 0 V16 H24' : 'M10 0 V32 M10 16 H24';
  const svg = svgElemento(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 32" fill="none"><path d="${tracciato}" stroke="currentColor" stroke-width="1.2"/></svg>`);
  svg.classList.add('biblioteca-wave-branch');
  return svg;
}

// Carte Base: la pila di carte. Carte Base Potenziate: la stessa pila con due chevron sulla carta in primo piano
export function iconaCarteBase(): SVGSVGElement {
  return svgElemento(SVG_PILA_CARTE);
}

export function iconaCartePotenziate(): SVGSVGElement {
  return svgElemento(SVG_PILA_CARTE_POTENZIATE);
}

export function iconaTipologia(): SVGSVGElement {
  return svgElemento(SVG_TIPOLOGIA);
}

export function iconaTier(): SVGSVGElement {
  return svgElemento(SVG_TIER);
}
