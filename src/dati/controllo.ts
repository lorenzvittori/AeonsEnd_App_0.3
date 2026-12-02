// dati/controllo.ts: controllo leggero dei JSON letti all'avvio (cards_nemesis.json, nemesis.json, products.json,
// deck-setup.json, nemesis-art.json) e di quelli della biblioteca (cards_supply.json, cards_treasure.json, mechanics.json,
// nemeses.json, mages.json, letti dopo):
// campi obbligatori, tipo di ogni campo e valori ammessi dei tipi in tipi/dati.ts.
// I file li produce tools/import-db.py dal DataBase: se qualcosa non torna, l'errore dice quale carta (id) o nemesi
// (nome) e quale campo. Una carta o una nemesi sbagliata si scarta (l'app continua con le altre) e si segnala in console;
// un file con la forma sbagliata (non un elenco, non un oggetto) è un errore che ferma l'avvio.
// Riceve il contenuto dei file (`unknown`); restituisce i dati con il loro tipo e l'elenco dei problemi.
// Dipende da: regole/json.ts (isRecord), tipi/dati.ts. Usato da: avvio.ts, test in tests/dati-json.test.ts.

import { isRecord } from '../regole/json.ts';
import type { ArteNemesi, ArteNemesiTutte, BattagliaDeckSetup, Carta, CartaSupply, CartaTesoro, Categoria, CartePerTier, DeckSetup,
  Meccanica, Nemesi, Prodotti, RigaDeckSetup, SchedaMago, SchedaNemesi, TipoCarta, TipoSupply, TipoTesoro } from '../tipi/dati.ts';

// Valori ammessi
const CATEGORIE: readonly Categoria[] = ['Basic', 'Upgraded', 'Specific'];
const TIPI: readonly TipoCarta[] = ['Power', 'Minion', 'Attack', 'Corruption', 'Strike', 'Gem', 'Curse', 'Rush', 'Reminder'];

// Esito di un controllo: i dati buoni e i problemi trovati (uno per riga, con l'id)
export interface Controllato<T> {
  value: T;
  problems: string[];
}

// Controlli dei singoli campi: restituiscono la descrizione del problema, o null se il valore va bene
type Regola = (v: unknown) => string | null;
const str: Regola = v => (typeof v === 'string' ? null : 'deve essere un testo');
const strOrNull: Regola = v => (v === null || typeof v === 'string' ? null : 'deve essere un testo o null');
const num: Regola = v => (typeof v === 'number' && Number.isFinite(v) ? null : 'deve essere un numero');
const numOrNull: Regola = v => (v === null || (typeof v === 'number' && Number.isFinite(v)) ? null : 'deve essere un numero o null');
const bool: Regola = v => (typeof v === 'boolean' ? null : 'deve essere true o false');
const listaDiTesti: Regola = v => (Array.isArray(v) && v.every(x => typeof x === 'string') ? null : 'deve essere un elenco di testi');
const oneOf = (allowed: readonly string[]): Regola => v => (typeof v === 'string' && allowed.includes(v) ? null : `deve essere uno di ${allowed.join(', ')}`);
const tier: Regola = v => (v === null || v === '9+' || (typeof v === 'number' && Number.isInteger(v)) ? null : "deve essere un numero intero, '9+' o null");

const REGOLE_CARTA: Record<keyof Omit<Carta, 'thumb' | 'back'>, Regola> = {
  uid: v => (typeof v === 'string' && v.length > 0 ? null : 'deve essere un testo non vuoto'),
  id: v => (typeof v === 'string' && v.length > 0 ? null : 'deve essere un testo non vuoto'),
  name: str, boxCode: str, box: strOrNull, miniExpansion: strOrNull, mechanics: listaDiTesti, category: oneOf(CATEGORIE), nemesis: strOrNull, tier, type: str, subType: strOrNull,
  hp: numOrNull, hpVariable: bool, shield: numOrNull, powerTokens: numOrNull, removalCost: numOrNull, removable: bool,
  inNemesisDeck: bool, quantity: num, effect: str, toDiscardSpend: numOrNull, image: str
};

const REGOLE_NEMESI: Record<keyof Nemesi, Regola> = {
  name: v => (typeof v === 'string' && v.length > 0 ? null : 'deve essere un testo non vuoto'),
  boxCode: strOrNull, waveOrder: num, battle: numOrNull, flagBattle5: strOrNull, owned: bool, life: numOrNull,
  difficulty: numOrNull
};

// Problemi di un oggetto secondo le regole (campo mancante o sbagliato)
function problemsOf(item: Record<string, unknown>, rules: Record<string, Regola>): string[] {
  return Object.entries(rules).flatMap(([field, rule]) => {
    if (!(field in item)) return [`campo ${field} mancante`];
    const p = rule(item[field]);
    return p ? [`${field} ${p} (è ${JSON.stringify(item[field])})`] : [];
  });
}

// Coerenza tra campi delle carte del mazzo nemesi: Specific con la sua nemesi, Tier 1-3
function cardConsistency(c: Carta): string[] {
  const out: string[] = [];
  if (c.category === 'Specific' && !c.nemesis) out.push('carta Specific senza nemesi');
  if (c.inNemesisDeck && !(c.tier === 1 || c.tier === 2 || c.tier === 3)) out.push(`carta del mazzo nemesi con tier ${JSON.stringify(c.tier)} (ammessi 1, 2, 3)`);
  if (c.inNemesisDeck && !['Attack', 'Minion', 'Power'].includes(c.type)) out.push(`carta del mazzo nemesi con type ${JSON.stringify(c.type)} (ammessi Attack, Minion, Power)`);
  return out;
}

// Controlla ogni campo: dopo questo l'oggetto ha la forma di T (è il punto in cui un dato letto diventa tipizzato)
function hasShape<T>(item: Record<string, unknown>, rules: Record<string, Regola>): item is Record<string, unknown> & T {
  return problemsOf(item, rules).length === 0;
}

// cards_nemesis.json: elenco di carte. Le carte sbagliate si scartano con il loro id nei problemi
export function checkCards(data: unknown): Controllato<Carta[]> {
  if (!Array.isArray(data)) throw new Error('cards_nemesis.json non è un elenco di carte');
  const value: Carta[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  data.forEach((item: unknown, i) => {
    if (!isRecord(item)) { problems.push(`cards_nemesis.json, posizione ${i}: non è un oggetto`); return; }
    const id = typeof item.id === 'string' ? item.id : `(posizione ${i})`;
    const own = problemsOf(item, REGOLE_CARTA);
    if ('back' in item && typeof item.back !== 'string') own.push(`back deve essere un testo (è ${JSON.stringify(item.back)})`);
    if (!own.length && hasShape<Carta>(item, REGOLE_CARTA)) {
      own.push(...cardConsistency(item));
      if (seen.has(item.id)) own.push('id ripetuto');
      seen.add(item.id);
      if (!own.length) { value.push(item); return; }
    }
    problems.push(...own.map(p => `cards_nemesis.json, carta ${id}: ${p}`));
  });
  return { value, problems };
}

// Carte della biblioteca (cards_supply.json, cards_treasure.json): non si leggono all'avvio, ma il controllo è lo stesso
// di cards_nemesis.json (campi, tipi, valori ammessi; le carte sbagliate si scartano con il loro id). Immagine e
// miniatura devono stare nella cartella giusta (Data/Supply/..., thumbs/Supply/...)
const TIPI_SUPPLY: readonly TipoSupply[] = ['Gem', 'Relic', 'Spell'];
const TIPI_TESORO: readonly TipoTesoro[] = ['Treasured Gem', 'Treasured Spell', 'Treasured Relic', 'Treasure Level 1',
  'Treasure Level 2', 'Treasure Level 3'];
const testoNonVuoto: Regola = v => (typeof v === 'string' && v.length > 0 ? null : 'deve essere un testo non vuoto');
const livello: Regola = v => (v === 1 || v === 2 || v === 3 ? null : 'deve essere 1, 2 o 3');

const REGOLE_SUPPLY: Record<keyof CartaSupply, Regola> = {
  uid: testoNonVuoto, id: testoNonVuoto, name: testoNonVuoto, boxCode: str, box: strOrNull, miniExpansion: strOrNull, type: oneOf(TIPI_SUPPLY),
  cost: num, mechanics: listaDiTesti,
  effect: strOrNull, image: str, thumb: str
};

const REGOLE_TESORO: Record<keyof CartaTesoro, Regola> = {
  uid: testoNonVuoto, id: testoNonVuoto, name: testoNonVuoto, boxCode: str, box: strOrNull, miniExpansion: strOrNull, type: oneOf(TIPI_TESORO),
  level: livello, cost: numOrNull, mechanics: listaDiTesti, effect: strOrNull, image: str, thumb: str
};

// public/mechanics.json (per la biblioteca, non letto all'avvio): elenco delle meccaniche delle supply. Quella sbagliata si scarta
const REGOLE_MECCANICA: Record<keyof Meccanica, Regola> = {
  name: testoNonVuoto, dbName: testoNonVuoto, it: strOrNull, cards: num
};

export function checkMechanics(data: unknown): Controllato<Meccanica[]> {
  if (!Array.isArray(data)) throw new Error('mechanics.json non è un elenco di meccaniche');
  const value: Meccanica[] = [];
  const problems: string[] = [];
  data.forEach((item: unknown, i) => {
    if (!isRecord(item)) { problems.push(`mechanics.json, posizione ${i}: non è un oggetto`); return; }
    const name = typeof item.name === 'string' ? item.name : `(posizione ${i})`;
    const own = problemsOf(item, REGOLE_MECCANICA);
    if (!own.length && hasShape<Meccanica>(item, REGOLE_MECCANICA)) { value.push(item); return; }
    problems.push(...own.map(p => `mechanics.json, meccanica ${name}: ${p}`));
  });
  return { value, problems };
}

// ---- nemeses.json e mages.json (per la Biblioteca, non letti all'avvio): una voce per nemesi o mago. Una voce sbagliata si
// scarta con il suo nome. In più dei campi: uid unici, e ogni immagine nella cartella giusta (Data/Nemesis/<boxCode>_..., Data/Mages/
// <boxCode>_...) con la miniatura nello stesso posto sotto thumbs/; un'immagine è null solo insieme alla sua miniatura.
const listaNumeri: Regola = v => (Array.isArray(v) && v.every(x => typeof x === 'number') ? null : 'deve essere un elenco di numeri');
const modificatori: Regola = v => (isRecord(v) && Object.values(v).every(x => Array.isArray(x) && x.every(t => typeof t === 'string'))
  ? null : 'deve essere un oggetto { battaglia: [testi] }');

// Oggetto annidato con le sue regole (i campi in `facoltativi` possono mancare): il primo problema trovato
function problemiAnnidati(v: unknown, regole: Record<string, Regola>, facoltativi: readonly string[]): string | null {
  if (!isRecord(v)) return 'deve essere un oggetto';
  const p = Object.entries(regole).flatMap(([field, rule]) => {
    if (!(field in v)) return facoltativi.includes(field) ? [] : [`campo ${field} mancante`];
    const r = rule(v[field]);
    return r ? [`${field} ${r}`] : [];
  });
  return p.length ? p.join('; ') : null;
}
const oggetto = (regole: Record<string, Regola>, facoltativi: readonly string[] = []): Regola => v => problemiAnnidati(v, regole, facoltativi);
const oggettoONull = (regole: Record<string, Regola>): Regola => v => (v === null ? null : problemiAnnidati(v, regole, []));
const elenco = (regole: Record<string, Regola>, facoltativi: readonly string[] = []): Regola => v => {
  if (!Array.isArray(v)) return 'deve essere un elenco';
  const items: unknown[] = v;
  for (let i = 0; i < items.length; i++) {
    const p = problemiAnnidati(items[i], regole, facoltativi);
    if (p) return `voce ${i + 1}: ${p}`;
  }
  return null;
};

const FACCIA = { image: strOrNull, thumb: strOrNull };
const DUE_FACCE = { ...FACCIA, imageBack: strOrNull, thumbBack: strOrNull };
const R_MAT = { uid: testoNonVuoto, ...DUE_FACCE };
const R_MAT_EXTRA = { ...R_MAT, name: testoNonVuoto, position: numOrNull };
const R_TOKEN = { uid: strOrNull, name: testoNonVuoto, quantity: numOrNull, ...FACCIA };
const R_CARTA_NEMESI = { uid: testoNonVuoto, id: str, name: testoNonVuoto, tier, section: strOrNull, campaign: strOrNull, ...DUE_FACCE };
const R_CARTA_MAGO = { uid: testoNonVuoto, id: str, name: testoNonVuoto, starter: bool, ...FACCIA };
const R_INIZIALE = { uid: strOrNull, name: testoNonVuoto, quantity: num };
const R_ABILITA = { name: strOrNull, cost: numOrNull, chargeSpaces: numOrNull, timing: strOrNull, effect: strOrNull };

const R_SCHEDA = { uid: testoNonVuoto, name: testoNonVuoto, box: strOrNull, miniExpansion: strOrNull, boxCode: strOrNull,
  portrait: strOrNull, portraitThumb: strOrNull, mat: oggettoONull(R_MAT), tokens: elenco(R_TOKEN), errata: listaDiTesti, rulings: listaDiTesti };

const REGOLE_SCHEDA_NEMESI: Record<keyof SchedaNemesi, Regola> = { ...R_SCHEDA,
  life: numOrNull, lifeVariable: bool, difficulty: numOrNull, battles: listaNumeri, unleash: strOrNull, increasedDifficulty: strOrNull,
  rules: strOrNull, setup: strOrNull, mats: elenco(R_MAT_EXTRA, ['position']),
  cards: elenco(R_CARTA_NEMESI, ['imageBack', 'thumbBack']), expeditionModifiers: modificatori };

const REGOLE_SCHEDA_MAGO: Record<keyof SchedaMago, Regola> = { ...R_SCHEDA,
  title: strOrNull, complexity: numOrNull, breaches: listaDiTesti, uniqueBreaches: elenco(R_MAT_EXTRA), ability: oggetto(R_ABILITA),
  rules: strOrNull, startingHand: elenco(R_INIZIALE), startingDeck: elenco(R_INIZIALE), cards: elenco(R_CARTA_MAGO) };

// Ogni { image, thumb, imageBack, thumbBack, portrait... } di una voce: cartella giusta, miniatura corrispondente
function percorsiScheda(cartella: string, s: { boxCode: string | null; portrait: string | null; portraitThumb: string | null;
  mat: unknown; tokens: unknown[]; cards: unknown[]; extra: unknown[] }, cartePropria: boolean): string[] {
  const out: string[] = [];
  const coppia = (image: unknown, thumb: unknown, dove: string, propria: boolean): void => {
    if ((image === null || image === undefined) !== (thumb === null || thumb === undefined)) { out.push(`${dove}: immagine e miniatura devono esserci tutte e due o nessuna`); return; }
    if (typeof image !== 'string' || typeof thumb !== 'string') return;
    const base = `Data/${cartella}/`;
    if (!image.startsWith(base)) out.push(`${dove}: ${image} deve essere in ${base}`);
    else if (propria && !(s.boxCode && image.startsWith(`${base}${s.boxCode}_`))) out.push(`${dove}: ${image} deve stare nella cartella "${s.boxCode ?? '?'}_<scatola>"`);
    if (thumb !== `thumbs/${image.slice(5)}`) out.push(`${dove}: la miniatura ${thumb} non corrisponde a ${image}`);
  };
  const facce = (x: unknown, dove: string, propria: boolean): void => {
    if (!isRecord(x)) return;
    coppia(x.image, x.thumb, `${dove} image`, propria);
    if ('imageBack' in x || 'thumbBack' in x) coppia(x.imageBack, x.thumbBack, `${dove} imageBack`, propria);
  };
  coppia(s.portrait, s.portraitThumb, 'portrait', true);
  facce(s.mat, 'mat', true);
  s.extra.forEach((x, i) => facce(x, `mat/varco ${i + 1}`, true));
  s.tokens.forEach((x, i) => facce(x, `token ${i + 1}`, true));
  s.cards.forEach((x, i) => facce(x, `carta ${i + 1}`, cartePropria));
  return out;
}

function checkSchede<T extends { uid: string; name: string }>(data: unknown, file: string, regole: Record<string, Regola>,
  coerenza: (s: T) => string[]): Controllato<T[]> {
  if (!Array.isArray(data)) throw new Error(`${file} non è un elenco`);
  const value: T[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  data.forEach((item: unknown, i) => {
    if (!isRecord(item)) { problems.push(`${file}, posizione ${i}: non è un oggetto`); return; }
    const name = typeof item.name === 'string' ? item.name : `(posizione ${i})`;
    const own = problemsOf(item, regole);
    if (!own.length && hasShape<T>(item, regole)) {
      own.push(...coerenza(item));
      if (seen.has(item.uid)) own.push('uid ripetuto');
      seen.add(item.uid);
      if (!own.length) { value.push(item); return; }
    }
    problems.push(...own.map(p => `${file}, ${name}: ${p}`));
  });
  return { value, problems };
}

// nemeses.json: le carte della nemesi sono quelle di cards_nemesis.json (stessa cartella Data/Nemesis/, collegate per uid)
export function checkSchedeNemesi(data: unknown): Controllato<SchedaNemesi[]> {
  return checkSchede<SchedaNemesi>(data, 'nemeses.json', REGOLE_SCHEDA_NEMESI, s => percorsiScheda('Nemesis', { ...s, extra: s.mats }, false));
}

// mages.json: tutte le immagini sono nuove, in Data/Mages/<boxCode>_...
export function checkSchedeMaghi(data: unknown): Controllato<SchedaMago[]> {
  return checkSchede<SchedaMago>(data, 'mages.json', REGOLE_SCHEDA_MAGO, s => percorsiScheda('Mages', { ...s, extra: s.uniqueBreaches }, true));
}

// Livello del tesoro dal suo Type: "Treasure Level N" -> N; "Treasured ..." -> 1; altro -> null
function livelloDi(tipo: string): number | null {
  const m = /^Treasure Level (\d)$/.exec(tipo);
  if (m) return Number(m[1]);
  return tipo.startsWith('Treasured ') ? 1 : null;
}

// Immagine e miniatura nella cartella della carta (Data/<cartella>/ e thumbs/<cartella>/), dentro la sottocartella della
// scatola "<boxCode>_<BoxName>" (es. Data/Supply/1.1_The_Depths/...): il nome dopo il codice non si controlla
function percorsi(cartella: string) {
  return (c: { image: string; thumb: string; boxCode: string }): string[] => [
    ...(c.image.startsWith(`Data/${cartella}/`) ? [] : [`image deve essere in Data/${cartella}/`]),
    ...(c.thumb.startsWith(`thumbs/${cartella}/`) ? [] : [`thumb deve essere in thumbs/${cartella}/`]),
    ...(c.image.startsWith(`Data/${cartella}/${c.boxCode}_`) ? [] : [`image deve stare nella cartella "${c.boxCode}_<scatola>"`]),
    ...(c.thumb.startsWith(`thumbs/${cartella}/${c.boxCode}_`) ? [] : [`thumb deve stare nella cartella "${c.boxCode}_<scatola>"`])
  ];
}

// Elenco di carte della biblioteca: come checkCards, con la coerenza propria di ogni tipo di carta
function checkElencoCarte<T extends { id: string }>(data: unknown, file: string, rules: Record<string, Regola>,
  coerenza: (c: T) => string[]): Controllato<T[]> {
  if (!Array.isArray(data)) throw new Error(`${file} non è un elenco di carte`);
  const value: T[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  data.forEach((item: unknown, i) => {
    if (!isRecord(item)) { problems.push(`${file}, posizione ${i}: non è un oggetto`); return; }
    const id = typeof item.id === 'string' ? item.id : `(posizione ${i})`;
    const own = problemsOf(item, rules);
    if (!own.length && hasShape<T>(item, rules)) {
      own.push(...coerenza(item));
      if (typeof item.id === 'string') {
        if (seen.has(item.id)) own.push('id ripetuto');
        seen.add(item.id);
      }
      if (!own.length) { value.push(item); return; }
    }
    problems.push(...own.map(p => `${file}, carta ${id}: ${p}`));
  });
  return { value, problems };
}

// cards_supply.json: carte supply (Gem, Relic, Spell), costo numerico in Æ
export function checkSupplyCards(data: unknown): Controllato<CartaSupply[]> {
  return checkElencoCarte<CartaSupply>(data, 'cards_supply.json', REGOLE_SUPPLY, percorsi('Supply'));
}

// cards_treasure.json: carte tesoro; il livello deve corrispondere al Type
export function checkTreasureCards(data: unknown): Controllato<CartaTesoro[]> {
  return checkElencoCarte<CartaTesoro>(data, 'cards_treasure.json', REGOLE_TESORO, c => [
    ...percorsi('Treasure')(c),
    ...(livelloDi(c.type) === c.level ? [] : [`level ${c.level} non corrisponde al Type "${c.type}"`])
  ]);
}

// nemesis.json: elenco di nemesi. Le nemesi sbagliate si scartano con il loro nome nei problemi
export function checkNemeses(data: unknown): Controllato<Nemesi[]> {
  if (!Array.isArray(data)) throw new Error('nemesis.json non è un elenco di nemesi');
  const value: Nemesi[] = [];
  const problems: string[] = [];
  data.forEach((item: unknown, i) => {
    if (!isRecord(item)) { problems.push(`nemesis.json, posizione ${i}: non è un oggetto`); return; }
    const name = typeof item.name === 'string' ? item.name : `(posizione ${i})`;
    if (hasShape<Nemesi>(item, REGOLE_NEMESI)) { value.push(item); return; }
    problems.push(...problemsOf(item, REGOLE_NEMESI).map(p => `nemesis.json, nemesi ${name}: ${p}`));
  });
  return { value, problems };
}

// products.json: codice -> nome. Un prodotto con il nome sbagliato si scarta
export function checkProducts(data: unknown): Controllato<Prodotti> {
  if (!isRecord(data)) throw new Error('products.json non è un oggetto { codice: nome }');
  const value: Prodotti = {};
  const problems: string[] = [];
  Object.entries(data).forEach(([code, name]) => {
    if (!/^\d+(\.\d+)?$/.test(code)) problems.push(`products.json, prodotto ${code}: il codice deve essere "N" o "N.M"`);
    else if (typeof name !== 'string' || !name) problems.push(`products.json, prodotto ${code}: il nome deve essere un testo non vuoto`);
    else value[code] = name;
  });
  return { value, problems };
}

// Carte per Tier di deck-setup.json ({ "1": n, "2": n, "3": n })
function isPerTier(v: unknown): v is CartePerTier {
  return isRecord(v) && typeof v['1'] === 'number' && typeof v['2'] === 'number' && typeof v['3'] === 'number';
}

function isRiga(v: unknown): v is RigaDeckSetup {
  return isRecord(v) && isPerTier(v.basic) && isPerTier(v.upgradedBasic);
}

function isBattaglia(v: unknown): v is BattagliaDeckSetup {
  return isRecord(v) && typeof v.battle === 'number' && isRecord(v.players) && Object.values(v.players).every(isRiga);
}

// deck-setup.json: tutta la tabella deve essere giusta (senza una riga il mazzo non si può fare): errore, con la
// battaglia sbagliata, se non lo è. Restituisce i dati così come sono nel file
export function checkDeckSetup(data: unknown): DeckSetup {
  if (!isRecord(data) || !Array.isArray(data.battles)) throw new Error('deck-setup.json: manca l\'elenco "battles"');
  const battles: unknown[] = data.battles;
  const bad = battles.findIndex(b => !isBattaglia(b));
  if (bad >= 0) {
    throw new Error(`deck-setup.json: battaglia in posizione ${bad}: servono "battle" e, per ogni numero di giocatori, "basic" e "upgradedBasic" con i Tier 1, 2, 3`);
  }
  if (data.description !== undefined && typeof data.description !== 'string') throw new Error('deck-setup.json: "description" deve essere un testo');
  const description = data.description;
  if (!battles.every(isBattaglia)) throw new Error('deck-setup.json: battaglie non valide');
  return Object.assign(data, { battles, description });
}

function isArte(v: unknown): v is ArteNemesi {
  return isRecord(v) && typeof v.card === 'string' && (v.portrait === undefined || typeof v.portrait === 'string')
    && (v.ratio === undefined || typeof v.ratio === 'number') && (v.back === undefined || typeof v.back === 'string');
}

// nemesis-art.json (facoltativo): nome -> immagini. Le voci sbagliate si scartano
export function checkNemesisArt(data: unknown): Controllato<ArteNemesiTutte> {
  const value: ArteNemesiTutte = {};
  const problems: string[] = [];
  if (!isRecord(data)) return { value, problems: ['nemesis-art.json non è un oggetto { nome: immagini }'] };
  Object.entries(data).forEach(([name, art]) => {
    if (isArte(art)) value[name] = art;
    else problems.push(`nemesis-art.json, nemesi ${name}: serve "card" (testo); "portrait" e "back" testi, "ratio" numero`);
  });
  return { value, problems };
}

// Problemi in console, uno per riga (con l'id della carta o il nome della nemesi)
export function reportProblems(problems: readonly string[]): void {
  problems.forEach(p => console.error('Dati non validi: ' + p));
}
