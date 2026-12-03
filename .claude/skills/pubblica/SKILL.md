---
name: pubblica
description: Pubblica il sito dell'app portando il branch sviluppo su main (solo fast-forward) insieme a un tag di versione nuovo v0.4.N, dopo check, test e build verdi, e poi controlla una volta il sito. Da usare SOLO quando l'utente scrive "pubblica" o chiama /pubblica.
disable-model-invocation: true
---

# Pubblica

Porta il lavoro di `sviluppo` sul sito (`main`). Si fa SOLO su richiesta esplicita dell'utente ("pubblica").
Ogni pubblicazione ha una versione nuova: il tag `v0.4.N` (la prima è `v0.4.0`, poi `v0.4.1`, ...).
Passare a 0.5 lo decide l'utente: in quel caso il primo tag è `v0.5.0`.

## Passi
1. **Stato.**
   - `git fetch --tags`, poi `git status -sb`.
   - Devi essere su `sviluppo`, allineato a `origin/sviluppo`. Nessuna modifica non committata, a parte `ToDo.md`.
   - Se non è così, fermati e dillo.
2. **Controlli.**
   - `npm run check`, `npm test`, `npm run build`: devono essere tutti verdi.
   - Se uno fallisce, fermati e riporta l'errore. Non pubblicare.
3. **Fast-forward.**
   - `git merge-base --is-ancestor origin/main origin/sviluppo` deve riuscire. Se fallisce, main ha commit che sviluppo non ha: fermati e chiedi.
   - Mai `--force`.
4. **Versione nuova.**
   - Cerca l'ultimo tag `v0.4.N`: `git tag -l "v0.4.*" --sort=-v:refname` (prendi il primo). Versione nuova = N + 1.
   - Se non ce n'è nessuno: `v0.4.0`.
   - Se il tag nuovo esiste già, fermati e chiedi.
5. **Tag e push, insieme.**
   - `git -c user.name=Claude -c user.email=noreply@anthropic.com tag -a v0.4.N -m "Versione 0.4.N" HEAD` (HEAD di `sviluppo`).
   - `git push --atomic origin sviluppo:main refs/tags/v0.4.N`: main e tag partono in un solo push, così il sito costruito trova già il tag.
   - Se il push fallisce: `git tag -d v0.4.N` e fermati (riporta l'errore). Non riprovare con `--force`.
   - Se dice "Everything up-to-date", main era già aggiornato: dillo all'utente (vuol dire che qualcuno ha pubblicato prima) e togli il tag locale.
6. **Un solo controllo del sito**, dopo circa 3 minuti (il tempo di GitHub Actions). Non si ripete in loop.
   - Leggi `https://lorenzvittori.github.io/AeonsEnd_CompanionApp/` con un parametro anti-cache.
   - Trova il file `app/main-<hash>.js` e verifica che contenga esattamente la versione `v0.4.N` (non `v0.4.N-dev`).
   - Prova anche il caricamento di un'immagine a caso presa da `public/cards_supply.json`: deve rispondere 200.
7. **Report all'utente**, in italiano semplice:
   - quale commit è su main e quale versione (tag) è nata;
   - esito dei controlli;
   - versione vista sul sito;
   - cosa non è stato verificato (telefono vero, cache del service worker).

## Mai
- Pubblicare senza la parola dell'utente in questa conversazione.
- Pubblicare con controlli rossi.
- Usare `--force`.
- Creare il tag senza pubblicare, o pubblicare senza il tag.
