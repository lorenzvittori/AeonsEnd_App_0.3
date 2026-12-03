// regole/nuova-partita-mazzo.ts: il mazzo della nuova "Nuova partita" con i Box della partita (motore, non ancora collegato
// all'interfaccia): riga di deck-setup.json, pool delle carte generiche, validazione del pool, composizione del mazzo.
// Riceve: carte (cards_nemesis.json), deck-setup.json, i Box della partita (Set di codici prodotto), la nemesi (SchedaNemesi), la
// modalità, i giocatori e il caso (`random`). Non cambia niente di quello che riceve.
// Differenze dal mazzo di oggi (regole/mazzo-nemesi.ts, che resta quello usato dall'app): Basic e Upgraded vengono solo dai Box
// della partita (niente wave della nemesi, niente "Unisci", nessun allargamento automatico, nessuna eccezione per le carte senza
// prodotto); le Specific vengono sempre dalla nemesi (per uid), anche se è esterna ai Box. Le quantità sono quelle di deck-setup.json.
// Standard = battaglia 1 con le Upgraded a 0; Expedition = battaglia principale della nemesi (mai la 5).
// Dipende da: regole/caso.ts, regole/nemesi-ammesse.ts, tipi/. Usato da: stato/partita.ts (buildDeckConBox),
// regole/nuova-partita-preparazione.ts, regole/nuova-partita-vista.ts, ui/schermate/crea-mazzo*.ts, test in tests/nuova-partita-mazzo.test.ts.

import { pickRandom, shuffle } from './caso.ts';
import type { Caso } from './caso.ts';
import { battagliaEffettiva } from './nemesi-ammesse.ts';
import type { Carta, CodiceProdotto, DeckSetup, RigaDeckSetup, SchedaNemesi } from '../tipi/dati.ts';
import type { PianoMazzo } from '../tipi/partita.ts';
import type { CarenzaPool, ModalitaPartita } from '../tipi/nuova-partita.ts';

const TIERS = [1, 2, 3] as const;

// Riga di deck-setup.json: Standard = battaglia 1 con le Upgraded a 0; Expedition = la battaglia effettiva (1-4). null se la
// riga non c'è o la battaglia non si gioca (5, null)
export function rigaDeckSetupPartita(deckSetup: DeckSetup, players: number, mode: ModalitaPartita,
  battaglia: number | null): RigaDeckSetup | null {
  const voluta = mode === 'standard' ? 1 : battaglia;
  if (voluta === null || voluta < 1 || voluta > 4) return null;
  const riga = deckSetup.battles.find(b => b.battle === voluta)?.players[String(players)];
  if (!riga) return null;
  return mode === 'standard' ? { basic: riga.basic, upgradedBasic: { 1: 0, 2: 0, 3: 0 } } : riga;
}

// Carte Basic o Upgraded ammesse per un Tier: nel mazzo nemesi, di quel Tier e del prodotto di un Box della partita
export function poolGeneriche(carte: readonly Carta[], boxPartita: ReadonlySet<CodiceProdotto>,
  categoria: 'Basic' | 'Upgraded', tier: number): Carta[] {
  return carte.filter(c => c.category === categoria && c.inNemesisDeck === true && c.tier === tier
    && !!c.boxCode && boxPartita.has(c.boxCode));
}

// Validazione del pool: per Tier 1-3 e tipo (Basic, Upgraded) le carte disponibili e quelle necessarie secondo la riga.
// Restituisce tutte le carenze (vuoto se va tutto bene; vuoto anche senza riga: non c'è niente da chiedere)
export function carenzePool(carte: readonly Carta[], boxPartita: ReadonlySet<CodiceProdotto>,
  riga: RigaDeckSetup | null): CarenzaPool[] {
  if (!riga) return [];
  const out: CarenzaPool[] = [];
  TIERS.forEach(tier => {
    const voci = [{ tipo: 'basic', categoria: 'Basic', necessarie: riga.basic[tier] || 0 },
      { tipo: 'upgraded', categoria: 'Upgraded', necessarie: riga.upgradedBasic[tier] || 0 }] as const;
    voci.forEach(v => {
      const disponibili = poolGeneriche(carte, boxPartita, v.categoria, tier).length;
      if (disponibili < v.necessarie) out.push({ tier, tipo: v.tipo, disponibili, necessarie: v.necessarie });
    });
  });
  return out;
}

// Le carte Specific del mazzo di una nemesi (collegate per uid, mai per nome), nell'ordine di cards_nemesis.json
export function specificDellaNemesi(carte: readonly Carta[], nemesi: Pick<SchedaNemesi, 'cards'>, tier: number): Carta[] {
  const uid = new Set(nemesi.cards.map(c => c.uid));
  return carte.filter(c => c.category === 'Specific' && uid.has(c.uid) && c.inNemesisDeck === true && c.tier === tier);
}

// Scelte della partita che contano per il mazzo
export interface SceltePerMazzoBox {
  players: number;
  mode: ModalitaPartita;
  boxPartita: ReadonlySet<CodiceProdotto>;
}

// Composizione del mazzo (i 9 mazzi: Tier 1-3 per Basic, Upgraded, Specific) e riga usata. È l'unico posto dove si decide
// quante carte vengono da ogni mazzo: la schermata Preparazione la mostra e buildDeckConBox la usa per costruire il mazzo vero.
// Basic e Upgraded: quelle della riga (meno, se il pool dei Box non basta: allora carenzePool lo segnala); Specific: tutte
// quelle della nemesi. Senza riga: composizione vuota
export function composizioneMazzo(db: { cards: readonly Carta[]; deckSetup: DeckSetup }, nemesi: SchedaNemesi,
  s: SceltePerMazzoBox): { riga: RigaDeckSetup | null; plan: PianoMazzo[] } {
  const riga = rigaDeckSetupPartita(db.deckSetup, s.players, s.mode, battagliaEffettiva(nemesi, s.mode));
  if (!riga) return { riga: null, plan: [] };
  const plan: PianoMazzo[] = [];
  // Stesso ordine del piano di buildDeck (Tier 3, 2, 1)
  ([3, 2, 1] as const).forEach(tier => {
    const basic = Math.min(riga.basic[tier] || 0, poolGeneriche(db.cards, s.boxPartita, 'Basic', tier).length);
    const upgraded = Math.min(riga.upgradedBasic[tier] || 0, poolGeneriche(db.cards, s.boxPartita, 'Upgraded', tier).length);
    plan.push({ tier, kind: 'basic', count: basic }, { tier, kind: 'upgraded', count: upgraded },
      { tier, kind: 'specific', count: specificDellaNemesi(db.cards, nemesi, tier).length });
  });
  return { riga, plan };
}

// Mazzo nemesi con i Box della partita: { deck, plan }, stesso algoritmo e stesso ordine del caso di buildDeck (Tier 3, 2, 1:
// Basic, Upgraded, poi mescola le carte del Tier; si pesca dalla fine). Le quantità sono quelle di composizioneMazzo. La
// battaglia è quella effettiva calcolata dalla nemesi e dalla modalità. Senza riga di deck-setup.json: mazzo e plan vuoti
export function buildDeckConBox(db: { cards: readonly Carta[]; deckSetup: DeckSetup }, nemesi: SchedaNemesi,
  s: SceltePerMazzoBox, random: Caso): { deck: Carta[]; plan: PianoMazzo[] } {
  const { riga, plan } = composizioneMazzo(db, nemesi, s);
  if (!riga) return { deck: [], plan };
  const conta = (tier: number, kind: PianoMazzo['kind']) => plan.find(p => p.tier === tier && p.kind === kind)?.count ?? 0;
  const deck: Carta[] = [];
  ([3, 2, 1] as const).forEach(tier => {
    const basic = pickRandom(poolGeneriche(db.cards, s.boxPartita, 'Basic', tier), conta(tier, 'basic'), random);
    const upgraded = pickRandom(poolGeneriche(db.cards, s.boxPartita, 'Upgraded', tier), conta(tier, 'upgraded'), random);
    deck.push(...shuffle([...basic, ...upgraded, ...specificDellaNemesi(db.cards, nemesi, tier)], random));
  });
  return { deck, plan };
}
