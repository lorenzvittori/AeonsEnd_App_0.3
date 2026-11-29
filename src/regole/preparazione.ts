// regole/preparazione.ts: la logica pura della schermata di preparazione della partita (barra dei Tesori): quali livelli
// sono sbloccati nella battaglia scelta e quante carte se ne prendono con i giocatori scelti. Nessun DOM.
// Riceve: il numero della battaglia (null se la nemesi non ne ha) e il numero di giocatori; restituisce i quattro livelli.
// Provata in tests/preparazione.test.ts.
// Livello 0 (regole/). Dipende da: regole/tesori.ts (livelli dei Tesori). Usato da: ui/schermate/crea-mazzo-barre.ts.

import { LIVELLI_TESORO } from './tesori.ts';
import type { LivelloTesoro } from './tesori.ts';

export interface LivelloPreparazione {
  livello: LivelloTesoro;
  sbloccato: boolean;   // battaglia X: sbloccati i livelli minori di X (battaglia 1: nessuno)
  quantita: number;     // carte da prendere; 0 se il livello è bloccato
  icona: number;        // immagine dei giocatori da mostrare (1-4): il gruppo nel Livello 2, il singolo altrove
}

// Distribuzione: Lv1, Lv3 e Lv4 personali (una carta a giocatore), Lv2 condiviso (una carta sola)
export function livelliPreparazione(battaglia: number | null, giocatori: number): LivelloPreparazione[] {
  const battle = battaglia ?? 0;
  const n = Math.min(4, Math.max(1, Math.round(giocatori)));
  return LIVELLI_TESORO.map(livello => {
    const sbloccato = battle > livello;
    const quantita = livello === 2 ? 1 : n;
    return { livello, sbloccato, quantita: sbloccato ? quantita : 0, icona: livello === 2 ? n : 1 };
  });
}
