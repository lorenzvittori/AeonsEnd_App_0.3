// regole/biblioteca-box.ts: l'albero del filtro Box della Biblioteca. I codici di products.json ("4" = scatola della wave 4,
// "4.1" = una sua espansione) diventano gruppi per wave, con i conteggi delle scelte e le azioni Select all / Deselect all.
// Solo presentazione: il filtro delle carte resta quello dei singoli codici.
// Riceve i set (codice e nome) e le scelte; restituisce gruppi e nuove scelte. Nessun DOM, nessuno stato della partita.
// Dipende da: regole/biblioteca.ts (SetMercato). Usato da: ui/finestre/biblioteca-box.ts, tests/biblioteca-box-wave.test.ts.

import type { SetMercato } from './biblioteca.ts';

// Una wave: la scatola principale (null se nei dati non ha carte) e le sue espansioni, nell'ordine dei dati
export interface GruppoWave {
  numero: string;
  nome: string;
  principale: string | null;
  espansioni: SetMercato[];
}

// Raggruppa i set per wave. Si aspetta i set già in ordine di codice (come `setPresenti`): l'ordine dei gruppi e delle
// espansioni resta quello dato
export function raggruppaPerWave(set: readonly SetMercato[]): GruppoWave[] {
  const gruppi = new Map<string, GruppoWave>();
  for (const s of set) {
    const numero = s.codice.split('.')[0] ?? s.codice;
    let g = gruppi.get(numero);
    if (!g) {
      g = { numero, nome: numero, principale: null, espansioni: [] };
      gruppi.set(numero, g);
    }
    if (s.codice === numero) {
      g.principale = s.codice;
      g.nome = s.nome;
    } else g.espansioni.push(s);
  }
  return [...gruppi.values()];
}

// Tutti i codici di una wave: prima la scatola principale (se c'è), poi le espansioni
export function codiciWave(g: GruppoWave): string[] {
  return [...(g.principale === null ? [] : [g.principale]), ...g.espansioni.map(e => e.codice)];
}

export function contaSceltiWave(g: GruppoWave, scelti: ReadonlySet<string>): number {
  return codiciWave(g).filter(c => scelti.has(c)).length;
}

export function waveCompleta(g: GruppoWave, scelti: ReadonlySet<string>): boolean {
  const codici = codiciWave(g);
  return codici.length > 0 && codici.every(c => scelti.has(c));
}

// Biblioteca aperta dalla Preparazione: le scelte non escono mai dall'ambito (i Box della partita) e, se non resta niente (filtro
// svuotato), valgono di nuovo tutti i Box dell'ambito: un filtro vuoto non apre mai l'intero catalogo
export function boxEntroAmbito(scelti: ReadonlySet<string>, ambito: ReadonlySet<string>): Set<string> {
  const dentro = [...scelti].filter(c => ambito.has(c));
  return new Set(dentro.length ? dentro : ambito);
}

// Select all / Deselect all: cambia solo i codici della wave, le altre scelte restano
export function selezionaWave(g: GruppoWave, scelti: ReadonlySet<string>, selezionare: boolean): Set<string> {
  const nuovi = new Set(scelti);
  for (const c of codiciWave(g)) {
    if (selezionare) nuovi.add(c);
    else nuovi.delete(c);
  }
  return nuovi;
}
