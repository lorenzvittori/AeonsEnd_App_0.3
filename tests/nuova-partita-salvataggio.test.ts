// La partita nata dalla Preparazione (src/stato/partita.ts, nuovaPartitaDaConfigurazione + salvaInizioPartita) e il suo salvataggio:
// la nemesi per uid, la modalità, la battaglia effettiva, i Box della partita come lista propria e i moduli stanno nelle scelte
// salvate; i Box della partita non seguono la collezione (scenario 33). Un controllo finale che non passa non crea niente (scenario 36).
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { caricaCatalogo } from '../src/stato/catalogo.ts';
import { preferenze } from '../src/stato/preferenze.ts';
import * as P from '../src/stato/partita.ts';
import { readSave } from '../src/stato/salvataggio.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { cards, deckSetup, nemeses, products, allProducts, seeded, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';

const schede: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
const nemesi = must(schede.find(n => n.name === 'Carapace Queen'), 'Carapace Queen');
const moduli = { nemesisDeck: true, turnOrder: true, lifeCounters: true };
const memoria = new Map<string, string>();

describe('partita dalla Preparazione e salvataggio', () => {
  beforeAll(() => {
    caricaCatalogo({ cards, nemeses, deckSetup, products, nemesisArt: {} });
  });
  beforeEach(() => {
    memoria.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => memoria.get(k) ?? null, setItem: (k: string, v: string) => { memoria.set(k, v); },
      removeItem: (k: string) => { memoria.delete(k); }
    });
    vi.spyOn(Math, 'random').mockImplementation(seeded(3));
    preferenze.collection = new Set(allProducts);
    preferenze.settings = { players: 2, nemesis: 'Maggoth', battleMode: true, mergeCollection: true };
    P.nuovaPartita();
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('nasce solo con l\'esito ok: scelte, mazzo e salvataggio nel formato nuovo', () => {
    const boxPartita = new Set(allProducts);
    expect(memoria.size).toBe(0);
    const esito = P.nuovaPartitaDaConfigurazione(nemesi, { players: 2, mode: 'expedition', boxPartita, moduli });
    expect(esito.ok).toBe(true);
    expect(P.partita.deck.length).toBeGreaterThan(0);
    P.salvaInizioPartita();
    const salvata = must(readSave(), 'salvataggio');
    expect(salvata.settings.nemesis).toBe('Carapace Queen');
    expect(salvata.settings.nemesisUid).toBe(nemesi.uid);
    expect(salvata.settings.mode).toBe('expedition');
    expect(salvata.settings.battle).toBe(1);
    expect(salvata.settings.players).toBe(2);
    expect(salvata.settings.moduli).toEqual(moduli);
    expect(new Set(salvata.settings.boxPartita)).toEqual(boxPartita);
  });

  it('i Box della partita restano quelli salvati anche se la collezione cambia dopo (scenario 33)', () => {
    const boxPartita = new Set(allProducts);
    P.nuovaPartitaDaConfigurazione(nemesi, { players: 2, mode: 'standard', boxPartita, moduli });
    P.salvaInizioPartita();
    preferenze.collection = new Set([[...allProducts][0]]);
    const salvata = must(readSave(), 'salvataggio');
    expect(new Set(salvata.settings.boxPartita)).toEqual(boxPartita);
    // la lista è una copia: cambiare il Set di partenza non tocca la partita
    boxPartita.clear();
    expect(P.partita.deck.length).toBeGreaterThan(0);
    expect(preferenze.settings.boxPartita?.length).toBe(allProducts.size);
  });

  it('controllo finale non passato: niente partita, niente salvataggio, scelte invariate (scenario 36)', () => {
    const prima = preferenze.settings;
    const mazzoPrima = P.partita.deck.map(c => c.uid);
    const esito = P.nuovaPartitaDaConfigurazione(nemesi, { players: 2, mode: 'expedition', boxPartita: new Set<string>(), moduli });
    expect(esito.ok).toBe(false);
    expect(P.partita.deck.map(c => c.uid)).toEqual(mazzoPrima);
    expect(preferenze.settings).toBe(prima);
    expect(memoria.size).toBe(0);
  });
});
