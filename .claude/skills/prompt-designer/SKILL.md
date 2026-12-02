---
name: prompt-designer
description: Come trattare un prompt scritto da DesignerGPT (o da un altro strumento di design) per costruire o cambiare una schermata dell'app. Usare quando il messaggio contiene un prompt di design, mockup, codice React/Tailwind o istruzioni visive da tradurre nell'app.
---

# Prompt da DesignerGPT

L'utente disegna le schermate con DesignerGPT e incolla qui il prompt che ne esce. DesignerGPT **non conosce questa app**.
Il prompt descrive come la schermata deve apparire e comportarsi: **non è codice da copiare**.

## Prima di scrivere codice
1. Leggi CLAUDE.md, CONTESTO_SVILUPPO.md (sezioni 3, 7, 8), docs/00-leggimi.md e il README.md delle cartelle che toccherai.
2. Trova la schermata o finestra che il design sostituisce o modifica, e riusa quello che c'è.
3. Se il design è in contrasto con il comportamento attuale, con le regole o con i dati disponibili, oppure è ambiguo, **fermati e chiedi** con un elenco di punti. Non scegliere tu.
4. Modifica grande: tag `ts-prima-<nome>` e push del tag.

## Come tradurre
- **Tecnologia:** niente React, Tailwind, librerie di componenti o di icone. L'app è Vite + TypeScript strict, con DOM scritto a mano.
- **Livelli:**
  - le schermate in `src/ui/schermate/`;
  - le finestre in `src/ui/finestre/`;
  - i pezzi riusabili in `src/ui/componenti/`;
  - la logica pura in `src/regole/`, con i suoi test.
- **File nuovi:**
  - intestazione in cima;
  - citati nel README della cartella;
  - aggiunti a `levelOf` in `tools/check-moduli.mjs`;
  - sotto le 500 righe.
- **Colori:** mai scritti a mano. Usa i token di `src/stili/palette.css`, e aggiungi lì quelli nuovi con un nome parlante. Spazi, raggi, durate e font (Cinzel per i titoli, Inter per l'interfaccia) stanno in `src/stili/design-tokens.css`.
- **Testi:** in `src/ui/testi-it.ts` e `src/ui/testi-en.ts`. I nomi delle carte e i termini del gioco restano in inglese.
- **Misure:** quelle del design sono un riferimento. La schermata deve funzionare da 375x812 al desktop, con almeno 16 px ai lati e senza scorrimento orizzontale.
- **Icone e immagini:**
  - icone SVG in `public/Assets/ui/icons/`, senza BOM, con `currentColor`;
  - immagini in webp.
- **Comportamento:** Indietro, Esc e X chiudono come nelle altre finestre (`closeTopForBack`). Salvataggio e undo non si toccano, se il prompt non lo chiede.
- **Dati:** usa solo i dati che l'app ha davvero (`public/*.json`). Se il design mostra un dato che non esiste, chiedi.
- **Limiti:** fai solo ciò che chiede il design.

## Verifica, documentazione, commit
- **Verifica:**
  - niente screenshot: JS e testo, a 375x812 e a 1280x800;
  - `npm run check`, `npm test` e `npm run build` verdi;
  - `npm run confronta` contro il punto di partenza.
- **Documentazione:**
  - README della cartella e CONTESTO_SVILUPPO.md;
  - `docs/`, con Mermaid di alto e basso livello, se cambia la struttura.
- **Commit:** come da CLAUDE.md, con push solo su `sviluppo`.
- **Report finale:**
  - cosa hai fatto;
  - **quali punti del design NON hai seguito e perché**;
  - esito dei controlli;
  - cosa non hai verificato (aspetto visivo, telefono vero, animazioni).
