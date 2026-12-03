// Motore della nuova "Nuova partita": pool delle carte generiche dai Box, validazione del pool e mazzo con i Box
// (src/regole/nuova-partita-mazzo.ts), sui dati veri di public/. Il confronto col vecchio buildDeck usa gli stessi dati e lo stesso caso.
import { describe, it, expect } from 'vitest';
import * as P from '../src/regole/nuova-partita-mazzo.ts';
import * as N from '../src/regole/nemesi-ammesse.ts';
import { buildDeck, isPlayable } from '../src/regole/mazzo-nemesi.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { cards, nemeses as nemesiVecchie, db, deckSetup, allProducts, seeded, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';

const schede: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
const scheda = (nome: string): SchedaNemesi => must(schede.find(n => n.name === nome), nome);
const box = (...codici: string[]) => new Set(codici);
const TIERS = [1, 2, 3] as const;

describe('riga di deck-setup della nuova partita', () => {
  it('Standard: battaglia 1 con le Upgraded a 0; Expedition: la battaglia effettiva', () => {
    const b1 = must(deckSetup.battles.find(b => b.battle === 1)?.players['3'], 'b1');
    const b3 = must(deckSetup.battles.find(b => b.battle === 3)?.players['3'], 'b3');
    expect(P.rigaDeckSetupPartita(deckSetup, 3, 'standard', null)).toEqual({ basic: b1.basic, upgradedBasic: { 1: 0, 2: 0, 3: 0 } });
    expect(P.rigaDeckSetupPartita(deckSetup, 3, 'standard', 4)?.basic).toEqual(b1.basic);
    expect(P.rigaDeckSetupPartita(deckSetup, 3, 'expedition', 3)).toEqual(b3);
  });
  it('la Battaglia 5 (o nessuna battaglia) non ha riga', () => {
    expect(P.rigaDeckSetupPartita(deckSetup, 3, 'expedition', 5)).toBeNull();
    expect(P.rigaDeckSetupPartita(deckSetup, 3, 'expedition', null)).toBeNull();
    expect(P.rigaDeckSetupPartita(deckSetup, 9, 'expedition', 2)).toBeNull();
  });
});

describe('pool delle carte generiche', () => {
  it('solo carte del mazzo nemesi, del Tier giusto, di un prodotto dei Box: niente wave della nemesi né allargamenti', () => {
    const b = box('1', '4.2');
    (['Basic', 'Upgraded'] as const).forEach(cat => TIERS.forEach(t => {
      const attese = cards.filter(c => c.category === cat && c.inNemesisDeck === true && c.tier === t && (c.boxCode === '1' || c.boxCode === '4.2'));
      expect(P.poolGeneriche(cards, b, cat, t).map(c => c.uid)).toEqual(attese.map(c => c.uid));
    }));
    expect(P.poolGeneriche(cards, box(), 'Basic', 1)).toEqual([]);
  });
  it('una carta senza prodotto non entra', () => {
    const senza = { ...must(cards.find(c => c.category === 'Basic' && c.inNemesisDeck === true && c.tier === 1), 'basic'), boxCode: '' };
    expect(P.poolGeneriche([senza], allProducts, 'Basic', 1)).toEqual([]);
  });
});

describe('validazione del pool', () => {
  it('Expedition battaglia 2+ con solo prodotti delle wave 1-2: mancano le Upgraded (esistono solo in 4, 4.2 e 5)', () => {
    const upgradedIn = new Set(cards.filter(c => c.category === 'Upgraded' && c.inNemesisDeck === true).map(c => c.boxCode));
    expect([...upgradedIn].sort()).toEqual(['4', '4.2', '5']);
    const wave12 = box(...[...allProducts].filter(c => ['1', '2'].includes(c.split('.')[0])));
    const nemesi = scheda('Horde-Crone');
    const battaglia = must(N.battagliaEffettiva(nemesi, 'expedition'), 'battaglia');
    expect(battaglia).toBeGreaterThanOrEqual(2);
    const riga = P.rigaDeckSetupPartita(deckSetup, 3, 'expedition', battaglia);
    const carenze = P.carenzePool(cards, wave12, riga);
    const upgraded = carenze.filter(c => c.tipo === 'upgraded');
    expect(upgraded.length).toBeGreaterThan(0);
    upgraded.forEach(c => { expect(c.disponibili).toBe(0); expect(c.necessarie).toBeGreaterThan(0); });
    // ogni carenza dice davvero che le carte non bastano
    carenze.forEach(c => expect(c.disponibili).toBeLessThan(c.necessarie));
  });
  it('Standard con tutti i Box: nessuna carenza; Box vuoti: mancano le Basic', () => {
    [1, 2, 3, 4].forEach(g => {
      expect(P.carenzePool(cards, allProducts, P.rigaDeckSetupPartita(deckSetup, g, 'standard', null)), `${g} giocatori`).toEqual([]);
    });
    const vuoti = P.carenzePool(cards, box(), P.rigaDeckSetupPartita(deckSetup, 2, 'standard', null));
    expect(vuoti.length).toBe(3);
    expect(vuoti.every(c => c.tipo === 'basic' && c.disponibili === 0)).toBe(true);
    expect(P.carenzePool(cards, box(), null)).toEqual([]);
  });
});

describe('mazzo con i Box', () => {
  it('nemesi esterna: le Specific ci sono, le Basic e le Upgraded del suo prodotto no', () => {
    const gate = scheda('Gate Witch');                                   // prodotto "2", fuori dai Box
    const b = box('4');
    const { deck, plan } = P.buildDeckConBox({ cards, deckSetup }, gate, { players: 3, mode: 'expedition', boxPartita: b }, seeded(7));
    const specific = deck.filter(c => c.category === 'Specific');
    const attese = cards.filter(c => c.category === 'Specific' && gate.cards.some(k => k.uid === c.uid) && c.inNemesisDeck === true && TIERS.some(t => t === c.tier));
    expect(specific.length).toBe(attese.length);
    expect(specific.length).toBeGreaterThan(0);
    expect(plan.filter(p => p.kind === 'specific').reduce((s, p) => s + p.count, 0)).toBe(attese.length);
    const generiche = deck.filter(c => c.category !== 'Specific');
    expect(generiche.length).toBeGreaterThan(0);
    expect(generiche.every(c => c.boxCode === '4')).toBe(true);
    expect(generiche.some(c => c.boxCode === '2')).toBe(false);
  });
  it('Standard: nessuna Upgraded; ogni Tier ha le carte della riga e le Specific', () => {
    const { deck, plan } = P.buildDeckConBox({ cards, deckSetup }, scheda('Maggoth'), { players: 2, mode: 'standard', boxPartita: allProducts }, seeded(3));
    expect(deck.some(c => c.category === 'Upgraded')).toBe(false);
    expect(plan.filter(p => p.kind === 'upgraded').every(p => p.count === 0)).toBe(true);
    const riga = must(P.rigaDeckSetupPartita(deckSetup, 2, 'standard', null), 'riga');
    TIERS.forEach(t => expect(must(plan.find(p => p.tier === t && p.kind === 'basic'), 'piano').count).toBe(riga.basic[t]));
  });
  it('è ripetibile e non cambia i dati ricevuti', () => {
    const copia = JSON.stringify(cards);
    const a = P.buildDeckConBox({ cards, deckSetup }, scheda('Maggoth'), { players: 3, mode: 'expedition', boxPartita: allProducts }, seeded(5));
    const b = P.buildDeckConBox({ cards, deckSetup }, scheda('Maggoth'), { players: 3, mode: 'expedition', boxPartita: allProducts }, seeded(5));
    expect(a.deck.map(c => c.uid)).toEqual(b.deck.map(c => c.uid));
    expect(JSON.stringify(cards)).toBe(copia);
  });
  it('senza riga (Battaglia 5 o giocatori non previsti): mazzo e piano vuoti', () => {
    const r = P.buildDeckConBox({ cards, deckSetup }, scheda('Maggoth'), { players: 9, mode: 'expedition', boxPartita: allProducts }, seeded(1));
    expect(r).toEqual({ deck: [], plan: [] });
  });
  it('con Box = tutta la collezione e "Unisci" acceso il mazzo nuovo è identico al vecchio, a parità di caso', () => {
    const giocabili = nemesiVecchie.filter(n => isPlayable(db, allProducts, n));
    expect(giocabili.length).toBeGreaterThan(0);
    let seed = 100;
    let provati = 0;
    giocabili.forEach(vecchia => {
      const nuova = scheda(vecchia.name);
      expect(nuova.boxCode, vecchia.name).toBe(vecchia.boxCode);
      [1, 2, 3, 4].forEach(players => (['expedition', 'standard'] as const).forEach(mode => {
        const s = { players, nemesis: vecchia.name, battleMode: mode === 'expedition', mergeCollection: true };
        const dove = `${vecchia.name} · ${players}G · ${mode}`;
        const vecchio = buildDeck(db, allProducts, s, seeded(seed));
        const nuovo = P.buildDeckConBox({ cards, deckSetup }, nuova, { players, mode, boxPartita: allProducts }, seeded(seed));
        seed++;
        provati++;
        expect(nuovo.deck.map(c => c.uid), dove).toEqual(vecchio.deck.map(c => c.uid));
        expect(nuovo.plan, dove).toEqual(vecchio.plan);
      }));
    });
    expect(provati).toBe(giocabili.length * 8);
  });
});
