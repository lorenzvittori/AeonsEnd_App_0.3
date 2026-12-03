// La versione dell'app (src/regole/versione.ts): ultimo tag vX.Y.Z, "-dev" se ci sono commit dopo, fallback senza tag o senza git.
import { describe, it, expect } from 'vitest';
import { componiVersione, VERSIONE_PRIMA_DEL_TAG, VERSIONE_SENZA_GIT } from '../src/regole/versione.ts';

describe('componiVersione', () => {
  it('HEAD è proprio il tag: la versione è il tag (il sito pubblicato)', () => {
    expect(componiVersione(true, 'v0.4.0', 0)).toBe('v0.4.0');
    expect(componiVersione(true, 'v0.4.7', 0)).toBe('v0.4.7');
  });

  it('commit dopo il tag (lavoro non pubblicato): il tag con -dev', () => {
    expect(componiVersione(true, 'v0.4.0', 12)).toBe('v0.4.0-dev');
    expect(componiVersione(true, 'v0.4.3', 1)).toBe('v0.4.3-dev');
  });

  it('passare a 0.5 è solo un tag nuovo', () => {
    expect(componiVersione(true, 'v0.5.0', 0)).toBe('v0.5.0');
  });

  it('nessun tag vX.Y.Z ancora (git c\'è): v0.4.0-dev', () => {
    expect(componiVersione(true, null, null)).toBe(VERSIONE_PRIMA_DEL_TAG);
    expect(VERSIONE_PRIMA_DEL_TAG).toBe('v0.4.0-dev');
  });

  it('senza git: il fallback con il punto di domanda', () => {
    expect(componiVersione(false, null, null)).toBe(VERSIONE_SENZA_GIT);
    expect(componiVersione(false, 'v0.4.0', 0)).toBe(VERSIONE_SENZA_GIT);
    expect(VERSIONE_SENZA_GIT).toBe('v0.4.?');
  });

  it('un tag che non è vX.Y.Z (v0.3, main-v273) non si usa: il fallback', () => {
    expect(componiVersione(true, 'v0.3', 3)).toBe(VERSIONE_SENZA_GIT);
    expect(componiVersione(true, 'main-v273', 3)).toBe(VERSIONE_SENZA_GIT);
  });

  it('un conteggio che non è un numero intero positivo: il fallback', () => {
    expect(componiVersione(true, 'v0.4.0', null)).toBe(VERSIONE_SENZA_GIT);
    expect(componiVersione(true, 'v0.4.0', -1)).toBe(VERSIONE_SENZA_GIT);
    expect(componiVersione(true, 'v0.4.0', 1.5)).toBe(VERSIONE_SENZA_GIT);
    expect(componiVersione(true, 'v0.4.0', Number.NaN)).toBe(VERSIONE_SENZA_GIT);
  });
});
