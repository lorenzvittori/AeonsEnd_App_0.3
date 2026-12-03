// ui/schermate/crea-mazzo-riepilogo.ts: la parte alta della Preparazione (fase 3): il riquadro con il riepilogo della partita (nome
// della nemesi, modalità e battaglia, giocatori, ritratto; solo da leggere) e le Regole aggiuntive (elenco puntato senza riquadro,
// solo in Expedition e solo se la battaglia effettiva ne ha). Le regole restano in inglese in entrambe le lingue; il grassetto
// `**così**` si costruisce con nodi DOM (mai innerHTML). File di supporto di crea-mazzo.ts.
// Livello 5 (ui/schermate/). Dipende da: regole/nuova-partita-preparazione.ts (pezziGrassetto), tipi/, stato/catalogo.ts,
// ui/ base (dom, testi), ui/componenti/flusso-nemesi.ts, flusso-selettori.ts. Usato da: crea-mazzo.ts.

import { pezziGrassetto } from '../../regole/nuova-partita-preparazione.ts';
import { catalogo } from '../../stato/catalogo.ts';
import type { SchedaNemesi } from '../../tipi/dati.ts';
import type { ModalitaPartita } from '../../tipi/nuova-partita.ts';
import { creaRitratto } from '../componenti/flusso-nemesi.ts';
import { creaIntestazioneSezione } from '../componenti/flusso-selettori.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';

// Il ritratto che l'app usa già per la nemesi (nemesis-art.json); null se non ce l'ha
function ritrattoDi(nome: string): string | null {
  const arte = catalogo.nemesisArt[nome];
  return arte && arte.portrait ? String(arte.portrait) : null;
}

// Riquadro informativo: niente chevron, pulsanti o azioni. Per cambiare la configurazione c'è Indietro
export function creaRiepilogo(nemesi: SchedaNemesi, mode: ModalitaPartita, battaglia: number | null, giocatori: number): HTMLElement {
  const box = el('section', 'prep-riepilogo');
  const testi = el('div', 'prep-riepilogo-testi');
  const modalita = mode === 'expedition' && battaglia !== null
    ? `${T.configModeExpedition} · ${T.battle(battaglia)}` : mode === 'expedition' ? T.configModeExpedition : T.configModeStandard;
  testi.append(el('span', 'prep-riepilogo-nome', nemesi.name), el('span', 'prep-riepilogo-modalita', modalita),
    el('span', 'prep-riepilogo-giocatori', T.players(giocatori)));
  box.append(testi, creaRitratto(ritrattoDi(nemesi.name)));
  return box;
}

// Un testo con il grassetto, a nodi: <strong> per i pezzi tra ** **
function testoConGrassetto(testo: string): Node[] {
  return pezziGrassetto(testo).map(p => {
    if (!p.grassetto) return document.createTextNode(p.testo);
    return el('strong', '', p.testo);
  });
}

// Le Regole aggiuntive; null se non ce ne sono (niente intestazione, niente spazio riservato)
export function creaRegoleAggiuntive(regole: readonly string[]): HTMLElement | null {
  if (regole.length === 0) return null;
  const sezione = el('section', 'prep-regole');
  const elenco = el('ul', 'prep-regole-elenco');
  regole.forEach(r => {
    const voce = el('li', 'prep-regole-voce');
    voce.append(...testoConGrassetto(r));
    elenco.appendChild(voce);
  });
  sezione.append(creaIntestazioneSezione(T.prepRulesTitle), elenco);
  return sezione;
}
