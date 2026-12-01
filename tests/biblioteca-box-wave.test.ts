// tests/biblioteca-box-wave.test.ts: l'albero per wave del filtro Box (regole/biblioteca-box.ts)

import { describe, it, expect } from 'vitest';
import { codiciWave, contaSceltiWave, raggruppaPerWave, selezionaWave, waveCompleta } from '../src/regole/biblioteca-box.ts';

const SET = [
  { codice: '1', nome: 'Core' }, { codice: '1.1', nome: 'The Depths' }, { codice: '1.2', nome: 'The Nameless' },
  { codice: '4', nome: 'The New Age' }, { codice: '4.1', nome: 'Shattered Dreams' },
  { codice: '9.1', nome: 'The Surface' }
];

describe('raggruppaPerWave', () => {
  const gruppi = raggruppaPerWave(SET);
  it('un gruppo per wave, nell\'ordine dei dati', () => {
    expect(gruppi.map(g => g.numero)).toEqual(['1', '4', '9']);
    expect(gruppi[0]?.nome).toBe('Core');
    expect(gruppi[0]?.espansioni.map(e => e.nome)).toEqual(['The Depths', 'The Nameless']);
  });
  it('senza scatola principale nei dati il gruppo ha solo le espansioni', () => {
    expect(gruppi[2]?.principale).toBeNull();
    expect(codiciWave(gruppi[2]!)).toEqual(['9.1']);
  });
});

describe('conteggi e azioni', () => {
  const g = raggruppaPerWave(SET)[0]!;
  it('conta principale ed espansioni', () => {
    expect(codiciWave(g)).toEqual(['1', '1.1', '1.2']);
    expect(contaSceltiWave(g, new Set(['1.1', '4']))).toBe(1);
    expect(waveCompleta(g, new Set(['1', '1.1', '1.2']))).toBe(true);
    expect(waveCompleta(g, new Set(['1', '1.1']))).toBe(false);
  });
  it('Select all e Deselect all toccano solo la wave', () => {
    const tutte = selezionaWave(g, new Set(['4']), true);
    expect([...tutte].sort()).toEqual(['1', '1.1', '1.2', '4']);
    expect([...selezionaWave(g, tutte, false)]).toEqual(['4']);
  });
  it('le scelte sono indipendenti: la principale non trascina le espansioni', () => {
    expect(contaSceltiWave(g, new Set(['1']))).toBe(1);
  });
});
