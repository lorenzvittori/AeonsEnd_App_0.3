// regole/nemesi-ammesse.ts: quali nemesi si possono scegliere nella nuova "Nuova partita" (motore, non ancora collegato
// all'interfaccia): supportate, compatibili col digitale, ammesse dai Box della partita, ordine e gruppi, battaglia effettiva,
// regole aggiuntive Expedition, validità dopo una modifica.
// Riceve: le nemesi come SchedaNemesi[] (nemeses.json), le carte come Carta[] (cards_nemesis.json), i Box della partita
// (Set di codici prodotto), l'ordine dei Box (ordineBoxCatalogo). Restituisce valori nuovi; non cambia niente.
// Collega nemesi e carte per uid (SchedaNemesi.cards[].uid = Carta.uid), mai per nome. Nessuna wave è esclusa a mano: decidono
// solo i dati. La Battaglia 5 non si gioca in questa versione: nessuna funzione restituisce 5 come battaglia effettiva.
// Dipende da: tipi/. Usato da: regole/nuova-partita-dado.ts, regole/nuova-partita-mazzo.ts, regole/nuova-partita-config.ts,
// test in tests/nuova-partita-nemesi.test.ts.

import type { Carta, CodiceProdotto, SchedaNemesi, UidDati } from '../tipi/dati.ts';
import type { ConfigurazionePartita, GruppoNemesi, ModalitaPartita, NemesiAmmessa } from '../tipi/nuova-partita.ts';

// Battaglie che si giocano: 1-4 (la 5 si vede come compatibilità, ma non si gioca)
const BATTAGLIE_GIOCABILI = [1, 2, 3, 4] as const;

// Wave e numero del prodotto di un codice ("4.1" -> wave 4, parte 1; "4" -> parte 0 = scatola base)
function partiCodice(code: CodiceProdotto): [number, number] {
  const [wave, mini] = String(code).split('.');
  return [Number(wave), mini === undefined ? 0 : Number(mini)];
}

// Ordine dei Box del catalogo: wave, poi scatola base, poi mini espansioni in ordine numerico (non alfabetico)
export function ordineBoxCatalogo(codici: Iterable<CodiceProdotto>): CodiceProdotto[] {
  return [...codici].sort((a, b) => {
    const [wa, ma] = partiCodice(a);
    const [wb, mb] = partiCodice(b);
    return wa - wb || ma - mb;
  });
}

// Posto di un Box nell'ordine; un codice che non c'è va in fondo
function postoBox(ordine: readonly CodiceProdotto[], box: CodiceProdotto): number {
  const i = ordine.indexOf(box);
  return i < 0 ? Number.MAX_SAFE_INTEGER : i;
}

// Battaglia principale (1-4) di una nemesi, da nemeses.json (`battles`: [2, 5] = principale 2, compatibile con la 5);
// null se non ne ha
export function battagliaPrincipale(n: Pick<SchedaNemesi, 'battles'>): number | null {
  const giocabili = n.battles.filter(b => (BATTAGLIE_GIOCABILI as readonly number[]).includes(b));
  return giocabili.length ? Math.min(...giocabili) : null;
}

// Compatibile con la Battaglia 5 (solo un'informazione: la 5 non si gioca)
export function compatibileBattaglia5(n: Pick<SchedaNemesi, 'battles'>): boolean {
  return n.battles.includes(5);
}

// Gli uid delle carte Specific di cards_nemesis.json: servono a sapere se una nemesi ha le sue carte nei dati
export function uidCarteSpecific(carte: readonly Carta[]): Set<UidDati> {
  return new Set(carte.filter(c => c.category === 'Specific').map(c => c.uid));
}

// Nemesi supportata: ha un prodotto (niente promo), una battaglia principale e le sue carte Specific nei dati
export function nemesiSupportata(n: SchedaNemesi, uidSpecific: ReadonlySet<UidDati>): boolean {
  return n.boxCode !== null && battagliaPrincipale(n) !== null && n.cards.some(c => uidSpecific.has(c.uid));
}

export function nemesiSupportate(nemesi: readonly SchedaNemesi[], carte: readonly Carta[]): SchedaNemesi[] {
  const uid = uidCarteSpecific(carte);
  return nemesi.filter(n => nemesiSupportata(n, uid));
}

// Segnalino generico ("nemesis token"): non rende una nemesi incompatibile. Unico punto dove si decide cosa è generico
function tokenGenerico(nome: string): boolean {
  return /^nemesis tokens?$/i.test(nome.trim());
}

// Compatibilità digitale (calcolata): nessuna carta con `section` (mazzi speciali, Reminder...), nessuna plancia in più
// (`mats`), nessun segnalino proprio (`tokens`, oggi l'unica fonte dei token)
export function nemesiCompatibile(n: SchedaNemesi): boolean {
  return !n.cards.some(c => c.section !== null) && n.mats.length === 0 && !n.tokens.some(t => !tokenGenerico(t.name));
}

// Nemesi che si possono scegliere: le supportate dei Box della partita e, con la selezione libera, anche le supportate e
// compatibili di prodotti fuori dai Box (esterne). Nell'ordine dei dati
export function nemesiAmmesse(nemesi: readonly SchedaNemesi[], carte: readonly Carta[],
  boxPartita: ReadonlySet<CodiceProdotto>, selezioneLibera: boolean): NemesiAmmessa[] {
  const out: NemesiAmmessa[] = [];
  nemesiSupportate(nemesi, carte).forEach(n => {
    const dentro = n.boxCode !== null && boxPartita.has(n.boxCode);
    if (dentro) out.push({ nemesi: n, esterna: false });
    else if (selezioneLibera && nemesiCompatibile(n)) out.push({ nemesi: n, esterna: true });
  });
  return out;
}

// Nemesi esterne aggiungibili: supportate e compatibili con il prodotto fuori dai Box. Se sono zero l'opzione si disattiva
export function nemesiEsterneAggiungibili(nemesi: readonly SchedaNemesi[], carte: readonly Carta[],
  boxPartita: ReadonlySet<CodiceProdotto>): SchedaNemesi[] {
  return nemesiSupportate(nemesi, carte)
    .filter(n => n.boxCode !== null && !boxPartita.has(n.boxCode) && nemesiCompatibile(n));
}

// Ordine alfabetico dei nomi (inglese: i nomi sono quelli stampati sulle carte)
function perNome(a: NemesiAmmessa, b: NemesiAmmessa): number {
  return a.nemesi.name.localeCompare(b.nemesi.name, 'en');
}

// Ordine e gruppi dell'elenco. Standard: per Box, poi nome; gruppi per Box. Expedition: per battaglia principale (1-4), poi
// Box, poi nome; gruppi per battaglia, ognuno diviso per prodotto (`prodotti`). Nessun gruppo vuoto; ogni nemesi compare una sola volta (anche se compatibile con la
// Battaglia 5). Le esterne stanno al loro posto naturale
export function raggruppaNemesi(ammesse: readonly NemesiAmmessa[], mode: ModalitaPartita,
  ordineBox: readonly CodiceProdotto[]): GruppoNemesi[] {
  const posto = (a: NemesiAmmessa) => postoBox(ordineBox, a.nemesi.boxCode ?? '');
  const gruppi: GruppoNemesi[] = [];
  if (mode === 'standard') {
    const ordinate = ammesse.slice().sort((a, b) => posto(a) - posto(b) || perNome(a, b));
    ordinate.forEach(a => {
      const box = a.nemesi.boxCode ?? '';
      const ultimo = gruppi[gruppi.length - 1];
      if (ultimo && ultimo.tipo === 'box' && ultimo.box === box) ultimo.voci.push(a);
      else gruppi.push({ tipo: 'box', box, voci: [a] });
    });
    return gruppi;
  }
  const battaglia = (a: NemesiAmmessa) => battagliaPrincipale(a.nemesi) ?? Number.MAX_SAFE_INTEGER;
  const ordinate = ammesse.slice().sort((a, b) => battaglia(a) - battaglia(b) || posto(a) - posto(b) || perNome(a, b));
  ordinate.forEach(a => {
    const b = battaglia(a);
    const box = a.nemesi.boxCode ?? '';
    const ultimo = gruppi[gruppi.length - 1];
    if (ultimo && ultimo.tipo === 'battaglia' && ultimo.battaglia === b) {
      ultimo.voci.push(a);
      const sotto = ultimo.prodotti[ultimo.prodotti.length - 1];
      if (sotto.box === box) sotto.voci.push(a);
      else ultimo.prodotti.push({ box, voci: [a] });
    } else gruppi.push({ tipo: 'battaglia', battaglia: b, voci: [a], prodotti: [{ box, voci: [a] }] });
  });
  return gruppi;
}

// Battaglia effettiva: in Expedition la battaglia principale (mai 5), in Standard null
export function battagliaEffettiva(nemesi: Pick<SchedaNemesi, 'battles'> | null, mode: ModalitaPartita): number | null {
  return mode === 'expedition' && nemesi ? battagliaPrincipale(nemesi) : null;
}

// Regole aggiuntive Expedition: le frasi di expeditionModifiers[battaglia]. Solo in Expedition; vuoto in Standard, se il
// campo manca e sempre per la "5"
export function regoleAggiuntiveExpedition(nemesi: Pick<SchedaNemesi, 'expeditionModifiers'>, mode: ModalitaPartita,
  battaglia: number | null): string[] {
  if (mode !== 'expedition' || battaglia === null || battaglia === 5) return [];
  const frasi = Object.prototype.hasOwnProperty.call(nemesi.expeditionModifiers, String(battaglia))
    ? nemesi.expeditionModifiers[String(battaglia)] : undefined;
  return frasi ? frasi.slice() : [];
}

// Dopo una modifica (Box, modalità, selezione libera): la nemesi scelta è ancora ammessa? Mai sceglierne un'altra: chi chiama
// decide cosa mostrare
export function nemesiAncoraValida(nemesi: readonly SchedaNemesi[], carte: readonly Carta[],
  config: Pick<ConfigurazionePartita, 'nemesiUid' | 'boxPartita' | 'selezioneLibera'>): boolean {
  const uid = config.nemesiUid;
  if (uid === null) return false;
  return nemesiAmmesse(nemesi, carte, config.boxPartita, config.selezioneLibera).some(a => a.nemesi.uid === uid);
}
