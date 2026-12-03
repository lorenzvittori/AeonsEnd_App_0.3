// ui/schermate/configurazione-random.ts: il popup "Nemesi casuale" della Configurazione in modalità Expedition: "Tutte le Nemesi"
// e le battaglie 1-4 con quante nemesi estraggono (i contatori vengono da `contatoriDado`, cioè dalla stessa lista ammessa
// dell'elenco); la Battaglia 5 si vede ma è disattivata (trattino, "Non ancora disponibile", mai estraibile). Scegliere una voce
// attiva chiude il popup e chiama `alScelta`: nessuna seconda conferma. Finestra modale della pila dei dialoghi (Indietro, Esc e
// tocco fuori chiudono).
// Livello 5 (ui/schermate/), file di supporto di configurazione.ts. Dipende da: tipi/nuova-partita.ts, ui/ base (dom, testi),
// ui/componenti/dialoghi.ts, ui/componenti/flusso-icone.ts. Usato da: configurazione-nemesi.ts.
import type { AmbitoDado, ContatoriDado } from '../../tipi/nuova-partita.ts';
import { openModal } from '../componenti/dialoghi.ts';
import { ICONA_DADI, ICONA_X } from '../componenti/flusso-icone.ts';
import { el } from '../dom.ts';
import { T } from '../testi.ts';

const BATTAGLIE = [1, 2, 3, 4] as const;

export function apriRandomNemesi(contatori: ContatoriDado, alScelta: (ambito: AmbitoDado) => void): void {
  const popup = el('div', 'flusso-popup');
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.setAttribute('aria-label', T.configRandomTitle);
  let chiudi: () => void = () => undefined;
  const scegli = (ambito: AmbitoDado) => () => { chiudi(); alScelta(ambito); };

  const testata = el('div', 'flusso-popup-testata');
  const x = el('button', 'flusso-popup-chiudi');
  x.type = 'button';
  x.setAttribute('aria-label', T.close);
  x.innerHTML = ICONA_X;
  x.addEventListener('click', () => chiudi());
  testata.append(el('h2', 'flusso-popup-titolo', T.configRandomTitle), x);

  const tutte = el('button', 'flusso-popup-tutte');
  tutte.type = 'button';
  tutte.disabled = contatori.tutte === 0;
  const dadi = el('span', 'flusso-popup-dadi');
  dadi.innerHTML = ICONA_DADI;
  const testi = el('span', 'flusso-popup-tutte-testi');
  testi.append(el('span', 'flusso-popup-tutte-titolo', T.configRandomAll), el('span', 'flusso-popup-tutte-sotto', T.configRandomAnyBattle));
  tutte.append(dadi, testi, el('span', 'flusso-popup-conto', String(contatori.tutte)));
  tutte.addEventListener('click', scegli('tutte'));

  const separatore = el('div', 'flusso-popup-separatore', T.configRandomByBattle);
  const righe = BATTAGLIE.map(b => {
    const r = el('button', 'flusso-popup-riga');
    r.type = 'button';
    r.disabled = contatori.battaglie[b] === 0;
    r.append(el('span', 'flusso-popup-riga-nome', T.battle(b)), el('span', 'flusso-popup-conto-riga', String(contatori.battaglie[b])));
    r.addEventListener('click', scegli(b));
    return r;
  });
  // Battaglia 5: stessa altezza, trattino al posto del contatore, mai selezionabile (nemmeno da tastiera)
  const quinta = el('button', 'flusso-popup-riga');
  quinta.type = 'button';
  quinta.disabled = true;
  const nomeQuinta = el('span', 'flusso-popup-riga-nome');
  nomeQuinta.append(el('span', '', T.battle(5)), el('span', 'flusso-popup-riga-sotto', T.configBattle5Unavailable));
  quinta.append(nomeQuinta, el('span', 'flusso-popup-conto-riga', '—'));

  const elenco = el('div', 'flusso-popup-righe');
  elenco.append(...righe, quinta);
  popup.append(testata, tutte, separatore, elenco);
  // Alla chiusura il fuoco torna all'elemento che lo aveva (openModal)
  chiudi = openModal(popup, { onCancel: () => chiudi(), initialFocus: tutte.disabled ? x : tutte });
}
