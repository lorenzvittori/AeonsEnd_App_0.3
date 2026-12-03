// Motore della nuova "Nuova partita": Box di partenza e configurazione ricavata dalle scelte di oggi
// (src/regole/nuova-partita-config.ts), sui dati veri di public/.
import { describe, it, expect } from 'vitest';
import * as C from '../src/regole/nuova-partita-config.ts';
import * as N from '../src/regole/nemesi-ammesse.ts';
import { rigaDeckSetupPartita } from '../src/regole/nuova-partita-mazzo.ts';
import { deckSetupRow, isPlayable } from '../src/regole/mazzo-nemesi.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { cards, nemeses as nemesiVecchie, db, deckSetup, allProducts, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';

const schede: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
const box = (...codici: string[]) => new Set(codici);

describe('Box di partenza', () => {
  it('gli ultimi Box usati, ridotti a quelli ancora in collezione', () => {
    expect([...C.boxDiPartenza(['1', '4', '5'], box('1', '4.1'))]).toEqual(['1']);
    expect(C.boxDiPartenza(['4', '4.1'], box('1', '4', '4.1')).size).toBe(2);
  });
  it('se gli ultimi Box sono tutti usciti dalla collezione, o è la prima volta: tutta la collezione', () => {
    const collezione = box('1', '2.1');
    expect([...C.boxDiPartenza(['4', '5.2'], collezione)].sort()).toEqual(['1', '2.1']);
    expect([...C.boxDiPartenza([], collezione)].sort()).toEqual(['1', '2.1']);
    expect([...C.boxDiPartenza(null, collezione)].sort()).toEqual(['1', '2.1']);
    expect([...C.boxDiPartenza(undefined, collezione)].sort()).toEqual(['1', '2.1']);
  });
  it('restituisce un insieme nuovo: la collezione non cambia', () => {
    const collezione = box('1', '2');
    const r = C.boxDiPartenza(null, collezione);
    r.add('9');
    expect(collezione.has('9')).toBe(false);
  });
});

describe('configurazione dalle scelte di oggi', () => {
  it('Modalità battaglia accesa = Expedition con la battaglia della nemesi; spenta (o mancante) = Standard senza battaglia', () => {
    const exp = C.configurazioneDaImpostazioni({ players: 3, nemesis: 'Gate Witch', battleMode: true }, allProducts, schede, cards);
    expect(exp.mode).toBe('expedition');
    expect(exp.battagliaEffettiva).toBe(4);
    expect(exp.nemesiUid).toBe(must(schede.find(n => n.name === 'Gate Witch'), 'gate').uid);
    const stand = C.configurazioneDaImpostazioni({ players: 3, nemesis: 'Gate Witch', battleMode: false }, allProducts, schede, cards);
    expect(stand.mode).toBe('standard');
    expect(stand.battagliaEffettiva).toBeNull();
    expect(C.configurazioneDaImpostazioni({ players: 3, nemesis: 'Gate Witch' }, allProducts, schede, cards).mode).toBe('expedition');
  });
  it('moduli tutti accesi, Box della partita = collezione (copia), nessuna selezione libera', () => {
    const collezione = box('1', '2');
    const c = C.configurazioneDaImpostazioni({ players: 2, nemesis: 'Rageborne' }, collezione, schede, cards);
    expect(c.moduli).toEqual({ nemesisDeck: true, turnOrder: true, lifeCounters: true });
    expect(c.boxPartita).toEqual(collezione);
    expect(c.boxPartita).not.toBe(collezione);
    expect(c.selezioneLibera).toBe(false);
    expect(c.players).toBe(2);
  });
  it('nemesi fuori collezione, sconosciuta o assente: nemesiUid null', () => {
    expect(C.configurazioneDaImpostazioni({ players: 2, nemesis: 'Gate Witch' }, box('1'), schede, cards).nemesiUid).toBeNull();
    expect(C.configurazioneDaImpostazioni({ players: 2, nemesis: 'Nessuna' }, allProducts, schede, cards).nemesiUid).toBeNull();
    expect(C.configurazioneDaImpostazioni({ players: 2, nemesis: null }, allProducts, schede, cards).battagliaEffettiva).toBeNull();
  });
  it('vecchio e nuovo sulle stesse scelte: stessa nemesi giocabile e stessa riga di deck-setup', () => {
    const giocabili = nemesiVecchie.filter(n => isPlayable(db, allProducts, n));
    giocabili.forEach(vecchia => [true, false].forEach(battleMode => [2, 3, 4].forEach(players => {
      const s = { players, nemesis: vecchia.name, battleMode };
      const c = C.configurazioneDaImpostazioni(s, allProducts, schede, cards);
      const dove = `${vecchia.name} ${players}G ${battleMode}`;
      expect(c.nemesiUid, dove).not.toBeNull();
      expect(c.battagliaEffettiva, dove).toBe(battleMode ? vecchia.battle : null);
      expect(rigaDeckSetupPartita(deckSetup, c.players, c.mode, c.battagliaEffettiva), dove).toEqual(deckSetupRow(db, s));
      expect(N.nemesiAncoraValida(schede, cards, c), dove).toBe(true);
    })));
  });
});
