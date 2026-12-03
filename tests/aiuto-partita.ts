// Aiuti per i test che hanno bisogno di una partita vera (npm test): le scelte complete di una partita (Impostazioni, per uid) e la
// partita nata dal motore nuovo (nuovaPartitaDaConfigurazione, con tutta la collezione come Box della partita), come dopo lo slider
// della Preparazione. Il catalogo (caricaCatalogo) lo carica il test prima di chiamarli.
import { impostaSchedeNemesi } from '../src/dati/schede-nemesi.ts';
import { checkSchedeNemesi } from '../src/dati/controllo.ts';
import { battagliaEffettiva } from '../src/regole/nemesi-ammesse.ts';
import { preferenze } from '../src/stato/preferenze.ts';
import * as P from '../src/stato/partita.ts';
import { allProducts, must, readJson } from './aiuto.ts';
import type { SchedaNemesi } from '../src/tipi/dati.ts';
import type { Impostazioni } from '../src/tipi/partita.ts';
import type { ModalitaPartita, ModuliDigitali } from '../src/tipi/nuova-partita.ts';

export const schedeNemesi: SchedaNemesi[] = checkSchedeNemesi(readJson('nemeses.json')).value;
export const moduliAccesi: ModuliDigitali = { nemesisDeck: true, turnOrder: true, lifeCounters: true };

// La scheda di una nemesi per nome (solo nei test: nei dati veri i nomi sono unici)
export function schedaPerNome(nome: string): SchedaNemesi {
  return must(schedeNemesi.find(n => n.name === nome), 'nemesi ' + nome);
}

// Le schede lette, come all'avvio dell'app (la nemesi di una partita si trova per uid)
export function leggiSchedeNemesi(): void {
  impostaSchedeNemesi(schedeNemesi);
}

// Le scelte complete di una partita (Expedition con la battaglia principale, o Standard), tutti i Box
export function scelte(nome: string, players: number, mode: ModalitaPartita = 'expedition'): Impostazioni {
  const nemesi = schedaPerNome(nome);
  return { players, nemesis: nemesi.name, nemesisUid: nemesi.uid, mode, battle: battagliaEffettiva(nemesi, mode),
    boxPartita: [...allProducts], moduli: { ...moduliAccesi } };
}

// Partita nuova con le scelte e il mazzo del motore nuovo (usa Math.random: i test lo fissano con vi.spyOn); le scelte restano
// in preferenze.settings. Lancia se il controllo finale non passa
export function nuovaPartitaDiProva(nome: string, players: number, mode: ModalitaPartita = 'expedition'): void {
  leggiSchedeNemesi();
  const esito = P.nuovaPartitaDaConfigurazione(schedaPerNome(nome), { players, mode, boxPartita: allProducts, moduli: { ...moduliAccesi } });
  if (!esito.ok) throw new Error(`partita di prova ${nome} ${players}G non nata: carenze ${JSON.stringify(esito.carenze)}`);
}

// Come nuovaPartitaDiProva, ma le scelte si possono ritoccare prima (preferenze.settings) senza creare il mazzo
export function impostaScelte(nome: string, players: number, mode: ModalitaPartita = 'expedition'): void {
  leggiSchedeNemesi();
  preferenze.settings = scelte(nome, players, mode);
}
