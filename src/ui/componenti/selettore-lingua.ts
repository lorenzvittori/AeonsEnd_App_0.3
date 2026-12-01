// ui/componenti/selettore-lingua.ts: il selettore della lingua (globo, sigla IT o EN, freccia; a tendina le due lingue, quella in
// uso con il segno di spunta). Scegliere un'altra lingua la salva e ricarica l'app: la preferenza è una sola (stato/preferenze.ts),
// quindi menu iniziale, menu della partita e Opzioni restano sincronizzati. Chi lo usa lo colloca e gli dà lo stile del posto.
// Livello 3 (ui/componenti/). Dipende da: stato/preferenze.ts, ui/ base (testi, dom). Usato da: schermate/menu.ts (menu iniziale),
// finestre/menu-laterale.ts (menu della partita).

import { LINGUE, setLingua } from '../../stato/preferenze.ts';
import { el, icon } from '../dom.ts';
import { LINGUA, T } from '../testi.ts';

// Costruisce il selettore: un contenitore con il pulsante e la tendina (posizione e stile del contenitore li dà chi lo usa)
export function creaSelettoreLingua(): HTMLElement {
  const box = el('div', 'ae-lingua');
  const toggle = el('button', 'start-lingua-toggle');
  toggle.type = 'button';
  toggle.setAttribute('aria-haspopup', 'listbox');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', T.language);
  toggle.append(icon('globe'), el('span', 'start-lingua-sigla', LINGUA.toUpperCase()), icon('chevron-down'));
  const list = el('div', 'start-lingua-menu');
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', T.language);
  list.hidden = true;
  let aperto = false;
  const setOpen = (open: boolean) => {
    aperto = open;
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  LINGUE.forEach(code => {
    const selected = code === LINGUA;
    const option = el('button', 'start-lingua-voce');
    option.type = 'button';
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(selected));
    option.append(el('span', 'start-lingua-nome', T.languageNames[code]));
    const mark = el('span', 'start-lingua-spunta');
    if (selected) mark.appendChild(icon('check'));
    option.appendChild(mark);
    option.addEventListener('click', () => {
      if (selected) { setOpen(false); return; }
      setLingua(code);
      location.reload();
    });
    list.appendChild(option);
  });
  toggle.addEventListener('click', () => setOpen(!aperto));
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape' && aperto) { e.stopPropagation(); setOpen(false); toggle.focus(); }
  });
  // Un tocco fuori dal selettore lo chiude; se il selettore non è più nella pagina (menu chiuso) l'ascolto si toglie
  const fuori = (e: PointerEvent) => {
    if (!box.isConnected) { document.removeEventListener('pointerdown', fuori); return; }
    if (aperto && e.target instanceof Node && !box.contains(e.target)) setOpen(false);
  };
  document.addEventListener('pointerdown', fuori);
  box.append(toggle, list);
  return box;
}
