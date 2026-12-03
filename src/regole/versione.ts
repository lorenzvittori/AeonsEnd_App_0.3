// regole/versione.ts: la versione dell'app (v0.4.x) composta dall'ultimo tag vX.Y.Z e dai commit venuti dopo.
// Riceve: se git si legge, il tag (per esempio "v0.4.2", l'ultimo vX.Y.Z da `git describe`) e il numero di commit dopo il tag (`git rev-list --count`).
// Restituisce "v0.4.2" se HEAD è proprio il tag (il sito pubblicato), "v0.4.2-dev" se ci sono commit dopo il tag (lavoro su
// sviluppo non pubblicato), "v0.4.0-dev" se non esiste ancora nessun tag vX.Y.Z, VERSIONE_SENZA_GIT se git non si legge.
// Non dipende da niente. Usato da: vite.config.ts (la versione diventa la costante __VERSIONE__), test.

// Versione quando git non si legge: il punto di domanda dice che il numero non si conosce
export const VERSIONE_SENZA_GIT = 'v0.4.?';

// Versione prima della prima pubblicazione 0.4: il tag v0.4.0 nasce con la prossima pubblicazione
export const VERSIONE_PRIMA_DEL_TAG = 'v0.4.0-dev';

export function componiVersione(gitLeggibile: boolean, tag: string | null, commit: number | null): string {
  if (!gitLeggibile) return VERSIONE_SENZA_GIT;
  if (tag === null) return VERSIONE_PRIMA_DEL_TAG;
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) return VERSIONE_SENZA_GIT;
  if (commit === null || !Number.isInteger(commit) || commit < 0) return VERSIONE_SENZA_GIT;
  return commit === 0 ? tag : `${tag}-dev`;
}
