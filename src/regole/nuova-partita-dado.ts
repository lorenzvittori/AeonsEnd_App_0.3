// regole/nuova-partita-dado.ts: il dado della nuova "Nuova partita" (motore, non ancora collegato all'interfaccia):
// quante nemesi estrae ogni ambito e l'estrazione a caso.
// Riceve: le nemesi ammesse (nemesiAmmesse), la modalità, l'ambito e il caso (`random`, come in buildDeckConBox). Non cambia niente.
// Standard: estrazione uniforme tra tutte le ammesse (l'ambito si ignora). Expedition: "tutte" o una battaglia 1-4 = le
// ammesse di quella battaglia principale (una nemesi compatibile con la 5 conta una sola volta, nella sua principale).
// Battaglia 5: mai estraibile (in nessuna modalità), il conteggio dice "non disponibile" (diverso da zero).
// Dipende da: regole/caso.ts, regole/nemesi-ammesse.ts, tipi/. Usato da: test in tests/nuova-partita-nemesi.test.ts.

import type { Caso } from './caso.ts';
import { battagliaPrincipale } from './nemesi-ammesse.ts';
import type { AmbitoDado, ConteggioDado, ContatoriDado, ModalitaPartita, NemesiAmmessa } from '../tipi/nuova-partita.ts';

// Le ammesse tra cui estrae un ambito; vuoto per la Battaglia 5
function candidate(ammesse: readonly NemesiAmmessa[], mode: ModalitaPartita, ambito: AmbitoDado): NemesiAmmessa[] {
  if (ambito === 5) return [];
  if (mode === 'standard') return ammesse.slice();
  if (ambito === 'tutte') return ammesse.slice();
  return ammesse.filter(a => battagliaPrincipale(a.nemesi) === ambito);
}

// I contatori di ogni ambito. In Standard conta davvero solo `tutte`; le battaglie sono comunque contate per battaglia principale
export function contatoriDado(ammesse: readonly NemesiAmmessa[]): ContatoriDado {
  const per = (b: 1 | 2 | 3 | 4) => ammesse.filter(a => battagliaPrincipale(a.nemesi) === b).length;
  return { tutte: ammesse.length, battaglie: { 1: per(1), 2: per(2), 3: per(3), 4: per(4) }, battaglia5: 'non-disponibile' };
}

// Il conteggio di un ambito (in Standard quello di "tutte"; Battaglia 5 sempre "non disponibile")
export function conteggioDado(ammesse: readonly NemesiAmmessa[], mode: ModalitaPartita, ambito: AmbitoDado): ConteggioDado {
  if (ambito === 5) return 'non-disponibile';
  return candidate(ammesse, mode, ambito).length;
}

// Estrae una nemesi a caso dall'ambito; null se non ce n'è (ambito vuoto o Battaglia 5). Usa `random` una volta
export function estraiNemesi(ammesse: readonly NemesiAmmessa[], mode: ModalitaPartita, ambito: AmbitoDado,
  random: Caso): NemesiAmmessa | null {
  const scelte = candidate(ammesse, mode, ambito);
  if (!scelte.length) return null;
  return scelte[Math.min(scelte.length - 1, Math.floor(random() * scelte.length))];
}
