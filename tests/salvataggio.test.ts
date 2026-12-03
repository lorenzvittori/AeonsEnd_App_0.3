// Salvataggio (src/regole/salvataggio.ts): fotografia e ripristino, lettura dei formati vecchi (un salvataggio vero di
// main v228 e fotografie senza i campi recenti), controllo della versione e scrittura.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as S from '../src/regole/salvataggio.ts';
import * as T from '../src/regole/mazzo-turni.ts';
import * as N from '../src/regole/turno-nemesi.ts';
import { buildDeckConBox } from '../src/regole/nuova-partita-mazzo.ts';
import { isRecord, jsonCopy, parseJson } from '../src/regole/json.ts';
import { db, cards, deckSetup, cardsById, seeded, allProducts, must } from './aiuto.ts';
import { scelte, schedaPerNome } from './aiuto-partita.ts';
import type { Impostazioni, Partita } from '../src/tipi/partita.ts';
import type { FotografiaLetta, SalvataggioValido } from '../src/tipi/salvataggio.ts';

// Fotografie vere di main v228 (stato e passi di undo del vecchio file): il formato della fotografia non è cambiato. Le scelte
// sono quelle del nuovo formato (versione 3): il file intero è di una versione vecchia e l'app lo scarta
const FILE_V228: unknown = parseJson(readFileSync(join(import.meta.dirname, 'dati', 'salvataggio-main-v228.json'), 'utf8'));
const MAIN_V228: SalvataggioValido = (() => {
  if (!isRecord(FILE_V228) || !isRecord(FILE_V228.state)) throw new Error('salvataggio di main v228 non valido');
  const state = FILE_V228.state as unknown as FotografiaLetta;
  const undo = Array.isArray(FILE_V228.undo) ? FILE_V228.undo as unknown as FotografiaLetta[] : undefined;
  return { version: 3, settings: scelte('Carapace Queen', 4), state, undo };
})();
// Partita di prova: i campi della partita più le scelte e il prossimo uid (come in stato/partita.ts)
type PartitaProva = Partita & { settings: Impostazioni; nextUid: number };

// Fotografia attesa dopo un ripristino: la stessa, anche al passo Pesca con carte in coda (currentIndex = lunghezza della
// coda). Solo a mazzo vuoto (un salvataggio vecchio: il passo Pesca non c'è) l'indice torna sull'ultima carta
function afterRestore(snap: FotografiaLetta): FotografiaLetta {
  const s = jsonCopy(snap);
  if (s.resolving && s.queue.length && s.newIndex < 0 && s.currentIndex >= s.queue.length && s.deck.length === 0) s.currentIndex = s.queue.length - 1;
  return s;
}
// Partita come i campi usati dalle regole (stato/partita.ts)
function newGame(settings: Impostazioni, random: () => number): PartitaProva {
  const nemesi = schedaPerNome(settings.nemesis);
  const deck = buildDeckConBox({ cards, deckSetup }, nemesi, { players: settings.players, mode: settings.mode, boxPartita: allProducts }, random).deck;
  return { settings, nextUid: 1, turn: 0, deck, discard: [], queue: [], resolving: false, currentIndex: 0, newIndex: -1,
    maxTierDrawn: 0, graveLife: 30, nemesisLife: nemesi.life ?? 0, stats: N.emptyStats(deck.length),
    turnOrder: T.newTurnOrder() };
}
// Contesto del ripristino per una partita (gli uid nuovi vengono dal suo contatore)
function ctxFor(owner: { settings: Impostazioni; nextUid: number }, random: () => number): S.ContestoRipristino {
  return { cardsById, newUid: () => owner.nextUid++, players: owner.settings.players, nemesisLife: schedaPerNome(owner.settings.nemesis).life ?? 0,
    random, cards: () => T.turnOrderCards(owner.settings.players, true) };
}
// Ripristina una fotografia in una partita nuova con le stesse scelte
function restored(snap: FotografiaLetta, settings: Impostazioni, random: () => number): { game: PartitaProva; view: S.VistaRipristino } {
  const owner = { settings, nextUid: 1 };
  const r = S.restoreGame(snap, ctxFor(owner, random));
  return { game: Object.assign(r.game, owner), view: r.view };
}
// Qualche passo di partita con le regole: turni, scelte 1/2 e 3/4, risoluzione e pesca, danni, vite
function play(game: PartitaProva, steps: number, random: () => number): void {
  const cards = () => T.turnOrderCards(game.settings.players, true);
  const next = () => {
    if (T.turnRoundOver(game.turnOrder)) { game.turnOrder = T.shuffleTurnOrder(game.turnOrder, game.settings.players, cards(), random); return null; }
    const r = T.drawTurnCard(game.turnOrder, { players: game.settings.players, cards, random });
    game.turnOrder = r.order;
    return r.card;
  };
  for (let i = 0; i < steps; i++) {
    const cur = T.currentTurn(game.turnOrder);
    if (!game.resolving && cur && T.isPairCard(cur.kind) && !cur.player) { T.choosePairPlayer(game.turnOrder, T.pairOptions(cur.kind)[i % 2]); continue; }
    if (game.resolving) {
      if (N.isDrawStep(game)) N.drawNewCard(game, () => game.nextUid++, () => 1700000000000 + i);
      else N.resolveCurrent(game);
      if (!game.resolving && next() === 'nemesis') N.nemesisTurn(game);
      continue;
    }
    const m = game.queue.find(e => e.data.type === 'Minion' && !N.hpUnset(e) && Number(e.hp) > 1);
    if (m && i % 3 === 0) N.applyDrafts(game, new Map([[m.uid, { hp: Number(m.hp) - 1 }]]), 'p1');
    const v = game.queue.find(e => N.hpUnset(e));
    if (v) N.applyDrafts(game, new Map([[v.uid, { hp: 4 }]]), 'p2');
    if (i % 4 === 0) game.graveLife = Math.max(0, game.graveLife - 1);
    N.endPlayerTurnCards(game);
    if (next() === 'nemesis') N.nemesisTurn(game);
  }
}

describe('fotografia e ripristino', () => {
  it('fotografia → JSON → ripristino → fotografia: lo stesso stato (4 partite, 6 momenti ciascuna)', () => {
    const games: [number, string][] = [[2, 'Rageborne'], [3, 'Carapace Queen'], [4, 'Maggoth'], [4, 'Prince of Gluttons']];
    games.forEach(([players, nemesis], k) => {
      const random = seeded(100 + k);
      const game = newGame(scelte(nemesis, players), random);
      for (let round = 0; round < 6; round++) {
        play(game, 9, random);
        const snap = S.snapshotGame(game);
        const copy = restored(jsonCopy(snap), game.settings, seeded(1)).game;
        expect(S.snapshotGame(copy), `${nemesis}, momento ${round}`).toEqual(afterRestore(snap));
        copy.deck.forEach(c => expect(cardsById.get(c.id)).toBe(c));
        expect(new Set(copy.queue.map(e => e.uid)).size).toBe(copy.queue.length);
      }
    });
  });

  it('passo Pesca con carte in coda: il ripristino torna a pescare (currentIndex = lunghezza della coda, vista "draw")', () => {
    const random = seeded(7);
    const game = newGame(scelte('Rageborne', 2), random);
    let trovato = false;
    for (let i = 0; i < 400 && !trovato; i++) {
      play(game, 1, random);
      trovato = game.resolving && game.queue.length > 0 && N.isDrawStep(game);
    }
    expect(trovato).toBe(true);
    const snap = S.snapshotGame(game);
    expect(snap.currentIndex).toBe(snap.queue.length);
    const r = restored(jsonCopy(snap), game.settings, seeded(1));
    expect(r.game.resolving).toBe(true);
    expect(r.game.currentIndex).toBe(r.game.queue.length);
    expect(r.game.newIndex).toBe(-1);
    expect(N.isDrawStep(r.game)).toBe(true);
    expect(r.view.viewed).toBe('draw');
    // Salvataggio vecchio a mazzo vuoto: il passo Pesca non c'è, si torna sull'ultima carta come prima
    const vuoto = restored({ ...jsonCopy(snap), deck: [] }, game.settings, seeded(1));
    expect(vuoto.game.currentIndex).toBe(vuoto.game.queue.length - 1);
    expect(vuoto.view.viewed).toBe(vuoto.game.queue[vuoto.game.queue.length - 1].uid);
  });

  it('formato: i campi di sempre più le vite, carte come id, coda senza uid; la partita non cambia', () => {
    const game = newGame(scelte('Maggoth', 2), seeded(5));
    game.queue.push(N.makeEntry(must(game.deck.pop(), 'carta del mazzo'), game.nextUid++, 0));
    const before = JSON.stringify(game);
    const snap = S.snapshotGame(game);
    expect(JSON.stringify(game)).toBe(before);
    expect(Object.keys(snap)).toEqual(['turn', 'deck', 'discard', 'queue', 'resolving', 'currentIndex', 'newIndex', 'maxTierDrawn',
      'graveLife', 'nemesisLife', 'stats', 'turnOrder']);
    expect(Object.keys(snap.turnOrder)).toEqual(['left', 'drawn', 'round', 'wild', 'picks', 'pairNext', 'history', 'known', 'waiting']);
    expect(typeof snap.deck[0]).toBe('string');
    expect('uid' in snap.queue[0]).toBe(false);
    expect(snap.queue[0].id).toBe(game.queue[0].data.id);
    expect(snap.stats).not.toBe(game.stats);
  });

  it('viste dopo il ripristino: carta da risolvere, carta appena pescata, passo Pesca, carta più recente', () => {
    let uid = 1;
    const ctx: S.ContestoRipristino = { cardsById, newUid: () => uid++, players: 4, nemesisLife: schedaPerNome('Carapace Queen').life ?? 0, random: seeded(1), cards: () => T.turnOrderCards(4, true) };
    const r = S.restoreGame(MAIN_V228.state, ctx);
    expect(r.view.viewed).toBe(r.game.queue[1].uid);
    expect(r.view.lastDrawnUid).toBe(r.game.queue[1].uid);
    expect(r.view.anchor).toBe(null);
    const players = S.restoreGame({ ...MAIN_V228.state, resolving: false, newIndex: -1 }, ctx);
    expect(players.view).toEqual({ viewed: null, lastDrawnUid: null, anchor: { uid: players.game.queue[1].uid, align: 'anchor' } });
  });
});

describe('salvataggi vecchi', () => {
  it('main v228: si legge, si riscrive uguale più le vite iniziali (stato e i 3 passi di undo)', () => {
    expect(S.checkSave(FILE_V228, 3)).toBe('other-version');
    expect(S.isResumableSave(FILE_V228)).toBe(false);
    const settings = MAIN_V228.settings;
    const start = schedaPerNome(settings.nemesis).life ?? 0;
    expect(start).toBeGreaterThan(0);
    const game = restored(MAIN_V228.state, settings, seeded(1)).game;
    expect(game.turn).toBe(5);
    expect(game.deck.length).toBe(26);
    expect(game.deck[game.deck.length - 1].id).toBe('AE204');
    expect(game.queue.map(e => e.data.id)).toEqual(['AE208', 'NA-1c-26']);
    expect(game.queue[1].isNew).toBe(true);
    expect(game.resolving).toBe(true);
    expect(game.currentIndex).toBe(1);
    expect(game.newIndex).toBe(1);
    expect(game.turnOrder.pairNext).toEqual({ p12: null, p34: 'p3' });
    expect(game.turnOrder.picks[2]).toEqual({ player: 'p2', forced: true });
    expect(game.stats.minionsKilled).toBe(1);
    // v228 non aveva le vite: Gravehold 30 e la vita della nemesi da nemesis.json
    expect(game.graveLife).toBe(30);
    expect(game.nemesisLife).toBe(start);
    // I salvataggi vecchi non hanno Æ, danni alla nemesi e vita a Gravehold dei maghi: al ripristino valgono 0
    const mages = (s: FotografiaLetta) => Object.fromEntries(Object.entries((s.stats && s.stats.mages) || {}).map(([k, m]) => [k, { ...N.emptyMage(), ...m }]));
    const withLives = (s: FotografiaLetta) => ({ ...s, graveLife: 30, nemesisLife: start, stats: { ...s.stats, mages: mages(s) } });
    expect(S.snapshotGame(game)).toEqual(withLives(MAIN_V228.state));
    const undo = must(MAIN_V228.undo, 'passi di undo');
    expect(undo.length).toBe(3);
    undo.forEach((u, i) => {
      const g = restored(u, settings, seeded(1)).game;
      expect(S.snapshotGame(g), 'passo di undo ' + i).toEqual(withLives(afterRestore(u)));
    });
  });

  it('carta sconosciuta: errore prima di creare qualcosa', () => {
    const bad = jsonCopy(MAIN_V228.state);
    bad.deck.push('NON-ESISTE');
    let uid = 1;
    expect(() => S.restoreGame(bad, { cardsById, newUid: () => uid++, players: 4, nemesisLife: schedaPerNome('Carapace Queen').life ?? 0, random: seeded(1), cards: () => [] }))
      .toThrow(/Carta sconosciuta/);
    expect(uid, 'nessun uid usato').toBe(1);
  });

  it('fotografia v48 (senza Tier, statistiche, mazzo dei turni, vite): campi ricostruiti', () => {
    let uid = 1;
    const old: FotografiaLetta = { turn: 3, deck: MAIN_V228.state.deck.slice(), discard: MAIN_V228.state.discard.slice(),
      queue: [{ id: 'AE208', tokens: null, hp: 5 }], resolving: false, currentIndex: 0, newIndex: -1 };
    const ctx: S.ContestoRipristino = { cardsById, newUid: () => uid++, players: 2, nemesisLife: schedaPerNome('Rageborne').life ?? 0, random: seeded(3), cards: () => T.turnOrderCards(2, false) };
    const r = S.restoreGame(old, ctx);
    const tiers = [must(cardsById.get('AE208'), 'AE208'), ...old.discard.map(id => must(cardsById.get(id), id))].map(c => Number(c.tier || 0));
    expect(r.game.maxTierDrawn).toBe(Math.max(0, ...tiers));
    expect(r.game.stats.deckSize).toBe(old.deck.length + 1 + old.discard.length);
    expect(r.game.stats.mages).toEqual({});
    expect(r.game.queue[0].turnHp).toBe(5);
    expect(r.game.queue[0].bornTurn).toBe(3);
    expect(r.game.queue[0].isNew).toBe(false);
    expect(r.game.graveLife).toBe(30);
    expect(r.game.nemesisLife).toBe(schedaPerNome('Rageborne').life ?? 0);
    expect(r.game.turnOrder.drawn.length).toBe(1);
    expect(r.game.turnOrder.drawn[0]).not.toBe('nemesis');
    expect(r.view.anchor).toEqual({ uid: r.game.queue[0].uid, align: 'center' });
    // Turno nemesi con la coda vuota: passo Pesca
    const draw = S.restoreGame({ ...old, queue: [], resolving: true }, ctx);
    expect(draw.view.viewed).toBe('draw');
    expect(draw.game.resolving).toBe(true);
    expect(draw.game.turnOrder.drawn[0]).toBe('nemesis');
  });

  it('minion a vita variabile v214-v217 (senza hpMax): la più alta tra vita e vita di inizio turno', () => {
    const variable = must(db.cards.find(c => c.type === 'Minion' && c.hpVariable === true), 'minion a vita variabile');
    let uid = 1;
    const ctx: S.ContestoRipristino = { cardsById, newUid: () => uid++, players: 2, nemesisLife: schedaPerNome('Rageborne').life ?? 0, random: seeded(3), cards: () => T.turnOrderCards(2, false) };
    const base = { turn: 2, deck: [], discard: [], resolving: false, currentIndex: 0, newIndex: -1 };
    const set = S.restoreGame({ ...base, queue: [{ id: variable.id, tokens: null, hp: 3, turnHp: 6, hpSet: true }] }, ctx).game.queue[0];
    expect([set.hpSet, set.hpMax]).toEqual([true, 6]);
    const unset = S.restoreGame({ ...base, queue: [{ id: variable.id, tokens: null, hp: 0, turnHp: null }] }, ctx).game.queue[0];
    expect([unset.hpSet, unset.hpMax]).toEqual([false, undefined]);
  });

  it('controllo e scrittura del salvataggio nel browser', () => {
    expect(S.checkSave(null, 3)).toBe(null);
    expect(S.checkSave({ version: 1, settings: {}, state: { queue: [] } }, 3)).toBe('other-version');
    expect(S.checkSave({ version: 2, settings: {}, state: { queue: [] } }, 3)).toBe('other-version');
    expect(S.checkSave({ version: 3, settings: {}, state: {} }, 3)).toBe(null);
    expect(S.checkSave({ version: 3, state: { queue: [] } }, 3)).toBe(null);
    // Qualsiasi valore senza la versione giusta è di un'altra versione (anche un testo o un elenco)
    expect(S.checkSave('x', 3)).toBe('other-version');
    expect(S.checkSave([], 3)).toBe('other-version');
    const settings: Impostazioni = scelte('Rageborne', 2);
    const state = S.snapshotGame(newGame(settings, seeded(1)));
    expect(S.buildSave(3, settings, state, [])).toEqual({ version: 3, settings, state, undo: [] });
    expect(Object.keys(S.buildSave(3, settings, state, []))).toEqual(['version', 'settings', 'state', 'undo']);
  });
});
