// Il filtro Box globale salvato (regole/biblioteca.ts, boxGlobaliSalvati): si rileggono solo le espansioni che esistono
// ancora nei dati; testo guasto, assente o di forma sbagliata danno nessuna espansione.
import { describe, it, expect } from 'vitest';
import { boxGlobaliSalvati } from '../src/regole/biblioteca.ts';

const validi = new Set(['TNA', 'OUT']);

describe('filtro Box globale salvato', () => {
  it('senza dati salvati non c\'è nessuna espansione scelta', () => {
    expect(boxGlobaliSalvati(null, validi)).toEqual([]);
  });

  it('scarta le espansioni non più presenti nei dati e i doppioni', () => {
    expect(boxGlobaliSalvati(JSON.stringify(['TNA', 'VECCHIA', 'TNA', 'OUT']), validi)).toEqual(['TNA', 'OUT']);
  });

  it('testo guasto o di forma diversa da una lista danno nessuna espansione', () => {
    expect(boxGlobaliSalvati('{non è json', validi)).toEqual([]);
    expect(boxGlobaliSalvati(JSON.stringify({ TNA: true }), validi)).toEqual([]);
    expect(boxGlobaliSalvati(JSON.stringify([1, null, 'TNA']), validi)).toEqual(['TNA']);
  });
});
