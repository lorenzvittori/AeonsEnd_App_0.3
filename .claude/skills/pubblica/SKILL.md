---
name: pubblica
description: Pubblica il sito dell'app portando il branch sviluppo su main (solo fast-forward), dopo check, test e build verdi, e poi controlla una volta il sito. Da usare SOLO quando l'utente scrive "pubblica" o chiama /pubblica.
disable-model-invocation: true
---

# Pubblica

Porta il lavoro di `sviluppo` sul sito (`main`). Si fa SOLO su richiesta esplicita dell'utente ("pubblica").

## Passi
1. **Stato.**
   - `git fetch`, poi `git status -sb`.
   - Devi essere su `sviluppo`, allineato a `origin/sviluppo`. Nessuna modifica non committata, a parte `ToDo.md`.
   - Se non è così, fermati e dillo.
2. **Controlli.**
   - `npm run check`, `npm test`, `npm run build`: devono essere tutti verdi.
   - Se uno fallisce, fermati e riporta l'errore. Non pubblicare.
3. **Fast-forward.**
   - `git merge-base --is-ancestor origin/main origin/sviluppo` deve riuscire. Se fallisce, main ha commit che sviluppo non ha: fermati e chiedi.
   - Mai `--force`.
4. **Push.**
   - `git push origin sviluppo:main`.
   - Se l'output è "Everything up-to-date", main era già aggiornato: dillo all'utente (vuol dire che qualcuno ha pubblicato prima).
5. **Un solo controllo del sito**, dopo circa 3 minuti (il tempo di GitHub Actions). Non si ripete in loop.
   - Leggi `https://lorenzvittori.github.io/AeonsEnd_App_0.3/` con un parametro anti-cache.
   - Trova il file `app/main-<hash>.js` e verifica che contenga la versione `v0.3.<n>` attesa: n = `git rev-list --count v0.3..HEAD`.
   - Prova anche il caricamento di un'immagine a caso presa da `public/cards_supply.json`: deve rispondere 200.
6. **Report all'utente**, in italiano semplice:
   - quale commit è su main;
   - esito dei controlli;
   - versione vista sul sito;
   - cosa non è stato verificato (telefono vero, cache del service worker).

## Mai
- Pubblicare senza la parola dell'utente in questa conversazione.
- Pubblicare con controlli rossi.
- Usare `--force`.
