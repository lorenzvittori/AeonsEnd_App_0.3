// Motore della nuova "Nuova partita": nemesi supportate e compatibili, nemesi ammesse dai Box, ordine e gruppi, dado, battaglia
// effettiva, regole aggiuntive Expedition, validità dopo una modifica. Sui dati veri di public/ (nemeses.json + cards_nemesis.json).
import { describe, it, expect } from 'vitest';
import * as N from '../src/regole/nemesi-ammesse.ts';
import * as D from '../src/regole/nuova-partita-dado.ts';
import { livelliPreparazione } from '../src/regole/preparazione.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { cards, nemeses as nemesiVecchie, allProducts, seeded, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';

const schede: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
const scheda = (nome: string): SchedaNemesi => must(schede.find(n => n.name === nome), nome);
const box = (...codici: string[]) => new Set(codici);
const nomi = (l: readonly { nemesi: SchedaNemesi }[]) => l.map(a => a.nemesi.name).sort();
const COMPATIBILI = ['Gate Witch', 'Magus of Cloaks', 'Prince of Gluttons', 'Thrice-Dead Prophet', 'Umbra Titan'];

describe('nemesi supportate e compatibili', () => {
  it('le supportate delle wave 1, 2, 4, 5 sono 29 e non c\'è nessuna promo', () => {
    const sup = N.nemesiSupportate(schede, cards);
    expect(sup.length).toBe(29);
    expect(sup.every(n => n.boxCode !== null && N.battagliaPrincipale(n) !== null)).toBe(true);
    expect(sup.every(n => ['1', '2', '4', '5'].includes(String(n.boxCode).split('.')[0]))).toBe(true);
  });
  it('le compatibili sono 5: Prince of Gluttons, Gate Witch, Magus of Cloaks, Umbra Titan, Thrice-Dead Prophet', () => {
    const comp = N.nemesiSupportate(schede, cards).filter(N.nemesiCompatibile);
    expect(comp.map(n => n.name).sort()).toEqual([...COMPATIBILI].sort());
  });
  it('una nemesi con carte con section, plance in più o token propri non è compatibile; i token generici non contano', () => {
    const gate = scheda('Gate Witch');
    const token = { uid: null, name: 'Fly', quantity: 1, image: null, thumb: null };
    expect(N.nemesiCompatibile(gate)).toBe(true);
    expect(N.nemesiCompatibile({ ...gate, tokens: [token] })).toBe(false);
    expect(N.nemesiCompatibile({ ...gate, tokens: [{ ...token, name: 'Nemesis Token' }] })).toBe(true);
    expect(N.nemesiCompatibile({ ...gate, mats: [must(gate.mat, 'mat')].map(m => ({ ...m, name: 'Tracciato' })) })).toBe(false);
    expect(N.nemesiCompatibile({ ...gate, cards: gate.cards.map(c => ({ ...c, section: 'Corruption Deck' })) })).toBe(false);
  });
  it('le carte si collegano per uid, non per nome', () => {
    const gate = scheda('Gate Witch');
    const rinominata = { ...gate, name: 'Un altro nome', uid: 'Altro|nemesis:X' };
    expect(N.nemesiSupportata(rinominata, N.uidCarteSpecific(cards))).toBe(true);
    // uid delle carte che non esistono nei dati: non supportata
    expect(N.nemesiSupportata({ ...gate, cards: gate.cards.map(c => ({ ...c, uid: c.uid + '?' })) }, N.uidCarteSpecific(cards))).toBe(false);
    // senza prodotto o senza battaglia principale (solo la 5): non supportata
    expect(N.nemesiSupportata({ ...gate, boxCode: null }, N.uidCarteSpecific(cards))).toBe(false);
    expect(N.nemesiSupportata({ ...gate, battles: [5] }, N.uidCarteSpecific(cards))).toBe(false);
  });
});

describe('battaglie: nemesis.json e nemeses.json', () => {
  it('per tutte le nemesi supportate battaglia principale e compatibilità con la 5 coincidono tra le due fonti', () => {
    const differenze: string[] = [];
    N.nemesiSupportate(schede, cards).forEach(n => {
      const vecchia = nemesiVecchie.find(o => o.name === n.name && o.boxCode === n.boxCode);
      if (!vecchia) { differenze.push(`${n.name}: manca in nemesis.json`); return; }
      if (vecchia.battle !== N.battagliaPrincipale(n)) differenze.push(`${n.name}: battaglia ${vecchia.battle} / ${N.battagliaPrincipale(n)}`);
      if ((vecchia.flagBattle5 !== null) !== N.compatibileBattaglia5(n)) differenze.push(`${n.name}: B5 ${vecchia.flagBattle5} / ${n.battles}`);
    });
    expect(differenze).toEqual([]);
  });
  it('la battaglia effettiva non è mai 5 e il livello 4 dei Tesori non si sblocca', () => {
    schede.forEach(n => {
      const e = N.battagliaEffettiva(n, 'expedition');
      expect(e === null || (e >= 1 && e <= 4), n.name).toBe(true);
      expect(N.battagliaEffettiva(n, 'standard'), n.name).toBeNull();
      expect(livelliPreparazione(e, 2).find(l => l.livello === 4)?.sbloccato, n.name).toBe(false);
    });
    expect(N.battagliaPrincipale({ battles: [2, 5] })).toBe(2);
    expect(N.battagliaPrincipale({ battles: [5] })).toBeNull();
  });
});

describe('nemesi ammesse dai Box', () => {
  it('una mini espansione nei Box senza la sua base: le sue nemesi ci sono', () => {
    const solo = N.nemesiAmmesse(schede, cards, box('2.2'), false);
    expect(nomi(solo)).toEqual(['Thrice-Dead Prophet', 'Wraithmonger']);
    expect(solo.every(a => !a.esterna)).toBe(true);
  });
  it('la nemesi esterna compatibile è ammessa solo con la selezione libera', () => {
    const senza = N.nemesiAmmesse(schede, cards, box('4'), false);
    expect(nomi(senza).includes('Gate Witch')).toBe(false);
    const con = N.nemesiAmmesse(schede, cards, box('4'), true);
    const gate = must(con.find(a => a.nemesi.name === 'Gate Witch'), 'Gate Witch');
    expect(gate.esterna).toBe(true);
    // le nemesi dei Box non sono mai esterne; le esterne sono le 5 compatibili, nessun'altra
    expect(con.filter(a => !a.esterna).every(a => a.nemesi.boxCode === '4')).toBe(true);
    expect(nomi(con.filter(a => a.esterna))).toEqual([...COMPATIBILI].sort());
  });
  it('una nemesi esterna non compatibile non è mai ammessa', () => {
    const fuori = N.nemesiSupportate(schede, cards).filter(n => n.boxCode !== '4' && !N.nemesiCompatibile(n));
    expect(fuori.length).toBeGreaterThan(0);
    const con = nomi(N.nemesiAmmesse(schede, cards, box('4'), true));
    fuori.forEach(n => expect(con.includes(n.name), n.name).toBe(false));
  });
  it('il lucchetto (esterna) sparisce quando il Box della nemesi entra nella partita', () => {
    const prima = N.nemesiAmmesse(schede, cards, box('4'), true).find(a => a.nemesi.name === 'Gate Witch');
    const dopo = N.nemesiAmmesse(schede, cards, box('4', '2'), true).find(a => a.nemesi.name === 'Gate Witch');
    expect(prima?.esterna).toBe(true);
    expect(dopo?.esterna).toBe(false);
  });
  it('nemesi esterne aggiungibili: zero se le 5 compatibili sono tutte nei Box', () => {
    expect(N.nemesiEsterneAggiungibili(schede, cards, box('4')).map(n => n.name).sort()).toEqual([...COMPATIBILI].sort());
    expect(N.nemesiEsterneAggiungibili(schede, cards, box('1', '2', '2.2'))).toEqual([]);
    expect(N.nemesiEsterneAggiungibili(schede, cards, allProducts)).toEqual([]);
  });
  it('con tutti i Box ci sono le 29 supportate, ognuna una volta sola e nessuna esterna', () => {
    const tutte = N.nemesiAmmesse(schede, cards, allProducts, true);
    expect(tutte.length).toBe(29);
    expect(new Set(tutte.map(a => a.nemesi.uid)).size).toBe(29);
    expect(tutte.some(a => a.esterna)).toBe(false);
  });
});

describe('ordine e gruppi', () => {
  const ordine = N.ordineBoxCatalogo(allProducts);
  it('l\'ordine dei Box è per wave, base, mini espansioni in ordine numerico', () => {
    expect(N.ordineBoxCatalogo(['4.10', '4.2', '4', '10', '1', '2'])).toEqual(['1', '2', '4', '4.2', '4.10', '10']);
  });
  it('Standard: gruppi per Box nell\'ordine del catalogo, poi per nome', () => {
    const gruppi = N.raggruppaNemesi(N.nemesiAmmesse(schede, cards, allProducts, false), 'standard', ordine);
    const codici = gruppi.map(g => (g.tipo === 'box' ? g.box : '?'));
    expect(codici).toEqual(ordine.filter(c => codici.includes(c)));
    gruppi.forEach(g => {
      const n = g.voci.map(v => v.nemesi.name);
      expect(n).toEqual([...n].sort((a, b) => a.localeCompare(b, 'en')));
      expect(g.voci.length).toBeGreaterThan(0);
    });
  });
  it('Expedition: gruppi per battaglia principale 1-4, poi Box, poi nome; niente gruppi vuoti; ogni nemesi una volta', () => {
    const ammesse = N.nemesiAmmesse(schede, cards, allProducts, false);
    const gruppi = N.raggruppaNemesi(ammesse, 'expedition', ordine);
    const battaglie = gruppi.map(g => (g.tipo === 'battaglia' ? g.battaglia : 0));
    expect(battaglie).toEqual([...new Set(battaglie)].sort());
    expect(battaglie.every(b => b >= 1 && b <= 4)).toBe(true);
    const tutte = gruppi.flatMap(g => g.voci);
    expect(tutte.length).toBe(ammesse.length);
    expect(new Set(tutte.map(v => v.nemesi.uid)).size).toBe(ammesse.length);
    gruppi.forEach(g => {
      expect(g.voci.length).toBeGreaterThan(0);
      const posti = g.voci.map(v => ordine.indexOf(v.nemesi.boxCode ?? ''));
      expect(posti).toEqual([...posti].sort((a, b) => a - b));
    });
    // Gate Witch (4, 5) sta solo nel gruppo della battaglia 4
    const dove = gruppi.filter(g => g.voci.some(v => v.nemesi.name === 'Gate Witch'));
    expect(dove.length).toBe(1);
    expect(dove[0].tipo === 'battaglia' && dove[0].battaglia).toBe(4);
  });
  it('Expedition: ogni gruppo di battaglia ha i sottogruppi per prodotto, nell\'ordine del catalogo, e dentro le stesse nemesi', () => {
    const gruppi = N.raggruppaNemesi(N.nemesiAmmesse(schede, cards, allProducts, false), 'expedition', ordine);
    gruppi.forEach(g => {
      if (g.tipo !== 'battaglia') throw new Error('atteso un gruppo di battaglia');
      expect(g.prodotti.length).toBeGreaterThan(0);
      expect(g.prodotti.flatMap(p => p.voci)).toEqual(g.voci);
      const posti = g.prodotti.map(p => ordine.indexOf(p.box));
      expect(posti).toEqual([...posti].sort((a, b) => a - b));
      expect(new Set(posti).size).toBe(posti.length);
      g.prodotti.forEach(p => p.voci.forEach(v => expect(v.nemesi.boxCode).toBe(p.box)));
    });
  });
  it('le esterne stanno al loro posto naturale', () => {
    const gruppi = N.raggruppaNemesi(N.nemesiAmmesse(schede, cards, box('4'), true), 'standard', ordine);
    const codici = gruppi.map(g => (g.tipo === 'box' ? g.box : '?'));
    expect(codici).toEqual(ordine.filter(c => codici.includes(c)));
    expect(codici.includes('1')).toBe(true);
  });
});

describe('dado', () => {
  const ammesse = N.nemesiAmmesse(schede, cards, allProducts, false);
  it('i contatori: tutte, battaglie 1-4 (somma = tutte, ognuna una volta) e la 5 "non disponibile"', () => {
    const c = D.contatoriDado(ammesse);
    expect(c.tutte).toBe(29);
    const somma = c.battaglie[1] + c.battaglie[2] + c.battaglie[3] + c.battaglie[4];
    expect(somma).toBe(c.tutte);
    expect(c.battaglia5).toBe('non-disponibile');
    expect(D.conteggioDado(ammesse, 'expedition', 5)).toBe('non-disponibile');
    expect(D.conteggioDado(ammesse, 'expedition', 'tutte')).toBe(29);
    expect(D.conteggioDado(ammesse, 'expedition', 4)).toBe(c.battaglie[4]);
    expect(D.conteggioDado([], 'expedition', 2)).toBe(0);
  });
  it('la Battaglia 5 non si estrae mai, qualunque sia il caso e la modalità', () => {
    for (let i = 0; i < 200; i++) {
      expect(D.estraiNemesi(ammesse, 'expedition', 5, seeded(i))).toBeNull();
      expect(D.estraiNemesi(ammesse, 'standard', 5, seeded(i))).toBeNull();
    }
  });
  it('una nemesi compatibile con la B5 conta una sola volta in "tutte" e si estrae solo dalla sua principale', () => {
    expect(ammesse.filter(a => a.nemesi.name === 'Gate Witch').length).toBe(1);
    expect(D.conteggioDado(ammesse, 'expedition', 'tutte')).toBe(ammesse.length);
    for (let i = 0; i < 100; i++) {
      const estratta = D.estraiNemesi(ammesse, 'expedition', 4, seeded(i));
      expect(N.battagliaPrincipale(must(estratta, 'estratta').nemesi)).toBe(4);
    }
    // ogni nemesi della battaglia 4 prima o poi esce (estrazione uniforme)
    const uscite = new Set<string>();
    for (let i = 0; i < 400; i++) uscite.add(must(D.estraiNemesi(ammesse, 'expedition', 4, seeded(i)), 'x').nemesi.uid);
    expect(uscite.size).toBe(D.conteggioDado(ammesse, 'expedition', 4));
  });
  it('Standard estrae tra tutte le ammesse: i due estremi del caso danno la prima e l\'ultima', () => {
    expect(D.estraiNemesi(ammesse, 'standard', 'tutte', () => 0)).toBe(ammesse[0]);
    expect(D.estraiNemesi(ammesse, 'standard', 'tutte', () => 0.999999)).toBe(ammesse[ammesse.length - 1]);
    expect(D.estraiNemesi([], 'standard', 'tutte', () => 0.5)).toBeNull();
  });
});

describe('regole aggiuntive Expedition', () => {
  const gate = scheda('Gate Witch');
  it('Gate Witch in Expedition battaglia 4: una frase; in Standard: nessuna', () => {
    expect(N.regoleAggiuntiveExpedition(gate, 'expedition', 4).length).toBe(1);
    expect(N.regoleAggiuntiveExpedition(gate, 'standard', 4)).toEqual([]);
    expect(N.regoleAggiuntiveExpedition(gate, 'standard', null)).toEqual([]);
  });
  it('sempre vuoto per la "5", senza battaglia o se il campo manca', () => {
    expect(N.regoleAggiuntiveExpedition(gate, 'expedition', 5)).toEqual([]);
    expect(N.regoleAggiuntiveExpedition(gate, 'expedition', null)).toEqual([]);
    expect(N.regoleAggiuntiveExpedition(gate, 'expedition', 1)).toEqual([]);
    expect(N.regoleAggiuntiveExpedition({ expeditionModifiers: {} }, 'expedition', 4)).toEqual([]);
  });
  it('restituisce una copia', () => {
    const a = N.regoleAggiuntiveExpedition(gate, 'expedition', 4);
    a.push('x');
    expect(N.regoleAggiuntiveExpedition(gate, 'expedition', 4).length).toBe(1);
  });
});

describe('validità dopo una modifica', () => {
  const gate = scheda('Gate Witch');
  const config = (b: string[], libera: boolean, uid: string | null = gate.uid) => ({ nemesiUid: uid, boxPartita: new Set(b), selezioneLibera: libera });
  it('ancora ammessa: nel Box, o esterna compatibile con la selezione libera', () => {
    expect(N.nemesiAncoraValida(schede, cards, config(['2'], false))).toBe(true);
    expect(N.nemesiAncoraValida(schede, cards, config(['4'], true))).toBe(true);
  });
  it('non più valida dopo un cambio dei Box: lo dice e non propone sostituti (solo sì/no)', () => {
    const r = N.nemesiAncoraValida(schede, cards, config(['4'], false));
    expect(r).toBe(false);
    expect(typeof r).toBe('boolean');
    expect(N.nemesiAncoraValida(schede, cards, config([], true))).toBe(true);
  });
  it('senza nemesi scelta, o con un uid sconosciuto: non valida', () => {
    expect(N.nemesiAncoraValida(schede, cards, config(['2'], false, null))).toBe(false);
    expect(N.nemesiAncoraValida(schede, cards, config(['2'], false, 'Boh|nemesis:Boh'))).toBe(false);
  });
  it('una non compatibile esterna non torna valida con la selezione libera', () => {
    const maggoth = scheda('Maggoth');
    expect(N.nemesiCompatibile(maggoth)).toBe(false);
    expect(N.nemesiAncoraValida(schede, cards, config(['2'], true, maggoth.uid))).toBe(false);
  });
});
