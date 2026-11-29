// Il filtro Meccaniche del Mercato con le carte supply vere (public/cards_supply.json) e le meccaniche vere
// (public/mechanics.json): tutte le meccaniche con il numero di carte e i tipi in cui compaiono, e le voci fuori categoria.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkMechanics, checkSupplyCards } from '../src/dati/controllo.ts';
import type { CartaSupply, Meccanica } from '../src/tipi/dati.ts';
import { meccanicheConTipi, meccanicheDiCategoria } from '../src/regole/biblioteca.ts';

const public_ = join(process.cwd(), 'public');
const carte: CartaSupply[] = checkSupplyCards(JSON.parse(readFileSync(join(public_, 'cards_supply.json'), 'utf8'))).value;
const meccaniche: Meccanica[] = checkMechanics(JSON.parse(readFileSync(join(public_, 'mechanics.json'), 'utf8'))).value;

describe('meccanicheConTipi (filtro Meccaniche del Mercato)', () => {
  it('elenca tutte le meccaniche delle carte, in ordine alfabetico, ciascuna con il numero di carte', () => {
    const voci = meccanicheConTipi(carte, meccaniche);
    const nomi = voci.map(v => v.name);
    expect(nomi).toEqual([...nomi].sort((a, b) => a.localeCompare(b, 'en')));
    const usate = new Set(carte.flatMap(c => c.mechanics));
    expect(new Set(nomi)).toEqual(new Set([...usate].filter(m => meccaniche.some(x => x.name === m))));
    for (const v of voci) {
      expect(v.carte, v.name).toBe(carte.filter(c => c.mechanics.includes(v.name)).length);
    }
  });

  it('ogni meccanica ha i tipi in cui compare davvero, nell\'ordine Gemme, Reliquie, Incantesimi', () => {
    for (const v of meccanicheConTipi(carte, meccaniche)) {
      const attesi = (['Gem', 'Relic', 'Spell'] as const).filter(t => carte.some(c => c.type === t && c.mechanics.includes(v.name)));
      expect(v.tipi, v.name).toEqual(attesi);
    }
  });

  it('le meccaniche delle categorie sono un sottoinsieme di tutte: le altre restano visibili ma fuori categoria', () => {
    const tutte = new Set(meccanicheConTipi(carte, meccaniche).map(v => v.name));
    for (const cat of ['Gem', 'Relic', 'Spell'] as const) {
      for (const v of meccanicheDiCategoria(carte, meccaniche, cat)) expect(tutte.has(v.name)).toBe(true);
    }
  });
});
