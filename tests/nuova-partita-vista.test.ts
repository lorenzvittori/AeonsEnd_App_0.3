// tests/nuova-partita-vista.test.ts: la valutazione della Configurazione (fase 2) sui dati veri di public/.
// Prova: src/regole/nuova-partita-vista.ts (percorso prodotto, tag Battaglia 5, nemesi ammesse e persa, carenze, "pronta").
import { describe, it, expect } from 'vitest';
import { mostraTagBattaglia5, percorsoProdotto, valutaConfigurazione, type ScelteConfigurazione } from '../src/regole/nuova-partita-vista.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { cards, deckSetup, products, allProducts, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';

const schede: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
const dati = { nemesi: schede, carte: cards, deckSetup };
const scelte = (p: Partial<ScelteConfigurazione>): ScelteConfigurazione =>
  ({ players: 2, mode: 'expedition', boxPartita: new Set(allProducts), selezioneLibera: false, nemesiUid: null, ...p });

describe('percorso del prodotto', () => {
  it('scatola base: "wave · nome"; mini espansione: "wave · nome · mini espansione"', () => {
    expect(percorsoProdotto('4', products)).toBe(`4 · ${products['4']}`);
    expect(percorsoProdotto('4.1', products)).toBe(`4 · ${products['4']} · ${products['4.1']}`);
  });
  it('un codice che non esiste resta com\'è', () => {
    expect(percorsoProdotto('99.9', products)).toBe('99 · 99 · 99.9');
  });
});

describe('tag Battaglia 5', () => {
  it('solo in Expedition e solo per le nemesi che hanno anche la battaglia 5', () => {
    const gate = must(schede.find(n => n.name === 'Gate Witch'), 'gate');
    expect(mostraTagBattaglia5(gate, 'expedition')).toBe(true);
    expect(mostraTagBattaglia5(gate, 'standard')).toBe(false);
    expect(mostraTagBattaglia5({ battles: [1] }, 'expedition')).toBe(false);
  });
});

describe('valutazione della configurazione', () => {
  it('senza nemesi scelta: non è pronta, niente riga, niente carenze', () => {
    const v = valutaConfigurazione(dati, scelte({}));
    expect(v.scelta).toBeNull();
    expect(v.nemesiPersa).toBe(false);
    expect(v.riga).toBeNull();
    expect(v.carenze).toEqual([]);
    expect(v.pronta).toBe(false);
    expect(v.ammesse.length).toBeGreaterThan(0);
  });
  it('con una nemesi ammessa e tutti i Box: pronta, Expedition con battaglia 1-4', () => {
    const base = valutaConfigurazione(dati, scelte({}));
    const prima = must(base.ammesse[0], 'prima ammessa');
    const v = valutaConfigurazione(dati, scelte({ nemesiUid: prima.nemesi.uid }));
    expect(v.scelta?.nemesi.uid).toBe(prima.nemesi.uid);
    expect(v.battaglia).not.toBeNull();
    expect(v.battaglia).toBeGreaterThanOrEqual(1);
    expect(v.battaglia).toBeLessThanOrEqual(4);
    expect(v.riga).not.toBeNull();
    expect(v.pronta).toBe(v.carenze.length === 0);
  });
  it('Standard: nessuna battaglia', () => {
    const base = valutaConfigurazione(dati, scelte({ mode: 'standard' }));
    const v = valutaConfigurazione(dati, scelte({ mode: 'standard', nemesiUid: must(base.ammesse[0], 'prima').nemesi.uid }));
    expect(v.battaglia).toBeNull();
  });
  it('una nemesi che non è più ammessa dopo il cambio dei Box è "persa"', () => {
    const tutte = valutaConfigurazione(dati, scelte({}));
    const gate = must(schede.find(n => n.name === 'Gate Witch'), 'gate');
    expect(tutte.ammesse.some(a => a.nemesi.uid === gate.uid)).toBe(true);
    const v = valutaConfigurazione(dati, scelte({ boxPartita: new Set(['1']), nemesiUid: gate.uid }));
    expect(v.scelta).toBeNull();
    expect(v.nemesiPersa).toBe(true);
    expect(v.pronta).toBe(false);
  });
  it('Box della partita vuoti: non è pronta e non ci sono nemesi', () => {
    const v = valutaConfigurazione(dati, scelte({ boxPartita: new Set() }));
    expect(v.ammesse).toEqual([]);
    expect(v.pronta).toBe(false);
  });
  it('la selezione libera aggiunge le esterne compatibili e le conta', () => {
    const senza = valutaConfigurazione(dati, scelte({ boxPartita: new Set(['4']) }));
    const con = valutaConfigurazione(dati, scelte({ boxPartita: new Set(['4']), selezioneLibera: true }));
    expect(senza.esterneDisponibili).toBe(con.esterneDisponibili);
    if (senza.esterneDisponibili > 0) expect(con.ammesse.length).toBeGreaterThan(senza.ammesse.length);
  });
  it('le carenze mettono la configurazione in "non pronta" anche con la nemesi ammessa', () => {
    // Pochi Box e molti giocatori: se manca qualche carta generica, la nemesi resta ammessa ma non si può continuare
    for (const box of [['1'], ['4'], ['1', '2']]) for (const players of [1, 2, 3, 4]) {
      const base = valutaConfigurazione(dati, scelte({ boxPartita: new Set(box), players }));
      const prima = base.ammesse[0];
      if (!prima) continue;
      const v = valutaConfigurazione(dati, scelte({ boxPartita: new Set(box), players, nemesiUid: prima.nemesi.uid }));
      expect(v.scelta).not.toBeNull();
      expect(v.pronta).toBe(v.carenze.length === 0 && v.riga !== null);
    }
  });
});
