// La Preparazione (fase 3) dal lato delle regole (src/regole/nuova-partita-preparazione.ts, composizioneMazzo, boxEntroAmbito), sui dati
// veri di public/: composizione dei 9 mazzi uguale al mazzo costruito (scenario 27), provenienza delle carte (25, 26), Tesori (12-15),
// Regole aggiuntive (7-10), controllo finale, grassetto.
import { describe, it, expect } from 'vitest';
import { preparazionePartita, pezziGrassetto } from '../src/regole/nuova-partita-preparazione.ts';
import { buildDeckConBox, composizioneMazzo, specificDellaNemesi } from '../src/regole/nuova-partita-mazzo.ts';
import { nemesiSupportate, nemesiCompatibile } from '../src/regole/nemesi-ammesse.ts';
import { boxEntroAmbito } from '../src/regole/biblioteca-box.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { cards, deckSetup, allProducts, seeded, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';
import type { ModalitaPartita } from '../src/tipi/nuova-partita.ts';

const schede: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
const supportate = nemesiSupportate(schede, cards);
const db = { cards, deckSetup };
const tutti = new Set(allProducts);
const scelte = (players: number, mode: ModalitaPartita, boxPartita: ReadonlySet<string> = tutti) => ({ players, mode, boxPartita });
const scheda = (nome: string): SchedaNemesi => must(schede.find(n => n.name === nome), nome);

describe('composizione dei 9 mazzi', () => {
  it('Standard e Expedition, 1-4 giocatori, tutte le nemesi: la griglia è il mazzo vero (scenario 27)', () => {
    for (const mode of ['standard', 'expedition'] as const) {
      for (const players of [1, 2, 3, 4]) {
        for (const n of supportate) {
          const s = scelte(players, mode);
          const prep = preparazionePartita(db, n, s);
          const costruito = buildDeckConBox(db, n, s, seeded(7));
          expect(costruito.plan).toEqual(prep.piano);
          expect(costruito.deck.length).toBe(prep.totale);
          // senza riga (la battaglia non ha quel numero di giocatori) non c'è composizione né mazzo
          if (!prep.riga) { expect(prep.piano).toEqual([]); expect(prep.pronta).toBe(false); continue; }
          // le carte del mazzo contano come la griglia: Tier per Tier e categoria per categoria
          for (const tier of [1, 2, 3]) {
            for (const [kind, cat] of [['basic', 'Basic'], ['upgraded', 'Upgraded'], ['specific', 'Specific']] as const) {
              const attese = must(prep.piano.find(p => p.tier === tier && p.kind === kind), 'piano').count;
              expect(costruito.deck.filter(c => c.tier === tier && c.category === cat).length).toBe(attese);
            }
          }
        }
      }
    }
  });

  it('Standard: Base dalla riga della battaglia 1 e nessuna Potenziata; il totale non conta carte che non sono nel mazzo', () => {
    const n = scheda('Gate Witch');
    const prep = preparazionePartita(db, n, scelte(2, 'standard'));
    const b1 = must(deckSetup.battles.find(b => b.battle === 1)?.players['2'], 'b1');
    expect(prep.battaglia).toBeNull();
    expect(prep.piano.filter(p => p.kind === 'upgraded').every(p => p.count === 0)).toBe(true);
    expect([1, 2, 3].map(t => must(prep.piano.find(p => p.tier === t && p.kind === 'basic'), 'p').count)).toEqual([b1.basic[1], b1.basic[2], b1.basic[3]]);
    expect(prep.tesori).toBeNull();
    expect(prep.regole).toEqual([]);
    expect(prep.pronta).toBe(true);
  });

  it('Expedition: la riga della battaglia effettiva, mai la 5', () => {
    for (const n of supportate) {
      const prep = preparazionePartita(db, n, scelte(3, 'expedition'));
      expect(prep.battaglia).not.toBe(5);
      expect(prep.battaglia).not.toBeNull();
      expect(prep.riga).toEqual(deckSetup.battles.find(b => b.battle === prep.battaglia)?.players['3']);
    }
  });
});

describe('provenienza delle carte', () => {
  it('le generiche vengono solo dai Box della partita (25), anche con una nemesi esterna', () => {
    const esterna = must(supportate.find(n => nemesiCompatibile(n) && n.boxCode === '1'), 'esterna della wave 1');
    const soloNewAge = new Set(['4', '4.1', '4.2']);
    const { deck } = buildDeckConBox(db, esterna, scelte(2, 'expedition', soloNewAge), seeded(3));
    const generiche = deck.filter(c => c.category !== 'Specific');
    expect(generiche.length).toBeGreaterThan(0);
    expect(generiche.every(c => soloNewAge.has(c.boxCode))).toBe(true);
  });

  it('le Specific vengono sempre dalla nemesi, anche se è esterna ai Box (26): per uid, mai per nome', () => {
    const esterna = must(supportate.find(n => nemesiCompatibile(n) && n.boxCode === '1'), 'esterna della wave 1');
    const { deck } = buildDeckConBox(db, esterna, scelte(2, 'expedition', new Set(['4'])), seeded(3));
    const specifiche = deck.filter(c => c.category === 'Specific').map(c => c.uid).sort();
    const attese = [1, 2, 3].flatMap(t => specificDellaNemesi(cards, esterna, t)).map(c => c.uid).sort();
    expect(specifiche).toEqual(attese);
    expect(specifiche.length).toBeGreaterThan(0);
    expect(specifiche.every(u => esterna.cards.some(c => c.uid === u))).toBe(true);
  });

  it('con Box senza carte a sufficienza il mazzo non si completa e il controllo finale lo dice: nessuna sostituzione', () => {
    const n = scheda('Gate Witch');
    const prep = preparazionePartita(db, n, scelte(4, 'expedition', new Set(['1'])));
    expect(prep.carenze.length).toBeGreaterThan(0);
    expect(prep.pronta).toBe(false);
  });

  it('senza Box non si può costruire', () => {
    expect(preparazionePartita(db, scheda('Gate Witch'), scelte(2, 'expedition', new Set())).pronta).toBe(false);
  });
});

describe('Tesori', () => {
  const quanti = (n: SchedaNemesi, players: number, battaglia: number) => {
    // una nemesi che ha quella battaglia come principale
    const prep = preparazionePartita(db, n, scelte(players, 'expedition'));
    return { prep, ok: prep.battaglia === battaglia };
  };

  it('Standard: niente riquadro (12)', () => {
    supportate.forEach(n => expect(preparazionePartita(db, n, scelte(2, 'standard')).tesori).toBeNull());
  });

  it('Expedition, per ogni battaglia: livelli attivi sotto la battaglia, Lv2 sempre ×1, gli altri uno a giocatore (13, 14, 15)', () => {
    for (const battaglia of [1, 2, 3, 4]) {
      const n = must(supportate.find(x => quanti(x, 2, battaglia).ok), `nemesi di battaglia ${battaglia}`);
      for (const players of [1, 2, 3, 4]) {
        const t = must(preparazionePartita(db, n, scelte(players, 'expedition')).tesori, 'tesori');
        expect(t.map(l => l.sbloccato)).toEqual([1, 2, 3, 4].map(lv => battaglia > lv));
        expect(t.map(l => l.quantita)).toEqual([1, 2, 3, 4].map(lv => (battaglia > lv ? (lv === 2 ? 1 : players) : 0)));
        // Lv4 mai attivo: nessuna nemesi gioca la battaglia 5
        expect(must(t[3], 'Lv4').sbloccato).toBe(false);
      }
    }
  });

  it('Battaglia 1: il riquadro c\'è e tutti i livelli sono inattivi (13)', () => {
    const n = must(supportate.find(x => quanti(x, 2, 1).ok), 'battaglia 1');
    const t = must(preparazionePartita(db, n, scelte(2, 'expedition')).tesori, 'tesori');
    expect(t.length).toBe(4);
    expect(t.every(l => !l.sbloccato && l.quantita === 0)).toBe(true);
  });
});

describe('Regole aggiuntive', () => {
  it('mai in Standard; in Expedition solo quelle della battaglia effettiva (7, 8, 9)', () => {
    const conRegole = schede.filter(n => Object.values(n.expeditionModifiers).some(f => f.length > 0));
    expect(conRegole.length).toBeGreaterThan(0);
    for (const n of supportate) {
      expect(preparazionePartita(db, n, scelte(2, 'standard')).regole).toEqual([]);
      const prep = preparazionePartita(db, n, scelte(2, 'expedition'));
      expect(prep.regole).toEqual(n.expeditionModifiers[String(prep.battaglia)] ?? []);
    }
    // una nemesi che ha regole solo per un'altra battaglia non ne mostra
    const altra = supportate.find(n => {
      const prep = preparazionePartita(db, n, scelte(2, 'expedition'));
      return prep.regole.length === 0 && Object.entries(n.expeditionModifiers).some(([b, f]) => b !== String(prep.battaglia) && f.length > 0);
    });
    if (altra) expect(preparazionePartita(db, altra, scelte(2, 'expedition')).regole).toEqual([]);
  });

  it('le regole della "5" non si mostrano mai, nemmeno per una nemesi che le ha', () => {
    const finta: SchedaNemesi = { ...scheda('Gate Witch'), battles: [4, 5], expeditionModifiers: { '5': ['solo la cinque'] } };
    expect(preparazionePartita(db, finta, scelte(2, 'expedition')).regole).toEqual([]);
    const con4: SchedaNemesi = { ...finta, expeditionModifiers: { '4': ['quattro'], '5': ['cinque'] } };
    expect(preparazionePartita(db, con4, scelte(2, 'expedition')).regole).toEqual(['quattro']);
  });

  it('i dati veri: Gate Witch in battaglia 4 ha almeno una regola', () => {
    const prep = preparazionePartita(db, scheda('Gate Witch'), scelte(2, 'expedition'));
    expect(prep.battaglia).toBe(4);
    expect(prep.regole.length).toBeGreaterThan(0);
  });
});

describe('grassetto delle regole', () => {
  it('divide sui soli segni **...**', () => {
    expect(pezziGrassetto('a **b** c')).toEqual([{ testo: 'a ', grassetto: false }, { testo: 'b', grassetto: true }, { testo: ' c', grassetto: false }]);
    expect(pezziGrassetto('**tutto**')).toEqual([{ testo: 'tutto', grassetto: true }]);
    expect(pezziGrassetto('senza')).toEqual([{ testo: 'senza', grassetto: false }]);
    expect(pezziGrassetto('')).toEqual([]);
  });
  it('un ** senza compagno resta com\'è; HTML e altro markup restano testo', () => {
    expect(pezziGrassetto('a **b')).toEqual([{ testo: 'a **b', grassetto: false }]);
    expect(pezziGrassetto('<b>x</b> *y* {carta:uid}')).toEqual([{ testo: '<b>x</b> *y* {carta:uid}', grassetto: false }]);
  });
  it('due grassetti di fila', () => {
    expect(pezziGrassetto('**a** e **b**').map(p => p.testo)).toEqual(['a', ' e ', 'b']);
  });
});

describe('Biblioteca dalla Preparazione: ambito dei Box della partita', () => {
  const ambito = new Set(['4', '4.1', '4.2']);
  it('le scelte restano dentro l\'ambito', () => {
    expect([...boxEntroAmbito(new Set(['4', '1']), ambito)]).toEqual(['4']);
  });
  it('filtro vuoto o tutto fuori ambito: di nuovo tutti i Box della partita, mai l\'intero catalogo (20)', () => {
    expect([...boxEntroAmbito(new Set(), ambito)].sort()).toEqual(['4', '4.1', '4.2']);
    expect([...boxEntroAmbito(new Set(['1', '2']), ambito)].sort()).toEqual(['4', '4.1', '4.2']);
  });
  it('si può restringere (19)', () => {
    expect([...boxEntroAmbito(new Set(['4.2']), ambito)]).toEqual(['4.2']);
  });
  it('non cambia i parametri', () => {
    const scelti = new Set(['1']);
    boxEntroAmbito(scelti, ambito);
    expect([...scelti]).toEqual(['1']);
    expect(ambito.size).toBe(3);
  });
});

describe('composizioneMazzo', () => {
  it('senza riga (Expedition senza battaglia) è vuota', () => {
    const senzaBattaglia: SchedaNemesi = { ...scheda('Gate Witch'), battles: [] };
    expect(composizioneMazzo(db, senzaBattaglia, scelte(2, 'expedition'))).toEqual({ riga: null, plan: [] });
    expect(buildDeckConBox(db, senzaBattaglia, scelte(2, 'expedition'), seeded(1)).deck).toEqual([]);
  });
});
