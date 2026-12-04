# CLAUDE.md – regole fisse

Web app (Vite + TypeScript, senza framework) per il telefono: gestisce il mazzo della nemesi di *Aeon's End*.
Il proprietario scrive in italiano: si risponde in italiano, in modo semplice e corto.

**Prima di lavorare** leggi [CONTESTO_SVILUPPO.md](CONTESTO_SVILUPPO.md) e il `README.md` della cartella che tocchi.
Qui ci sono solo le regole che non si sbagliano mai; il resto è là.

Skill del repo (in `.claude/skills/`): `pubblica` (solo quando l'utente scrive "pubblica" o `/pubblica`) e
`prompt-designer` (come tradurre nell'app un prompt di DesignerGPT).

## Branch
- Si lavora e si fa push **SOLO su `sviluppo`**.
- **MAI push su `main`.** `main` è il sito pubblicato. Si aggiorna solo quando l'utente scrive "pubblica", con la skill
  `pubblica`: tag `v0.4.N` e `git push --atomic origin sviluppo:main refs/tags/v0.4.N`, solo fast-forward, mai `--force`.
  È già successo che si pubblicasse senza permesso.

## Prima di ogni commit
`npm run check`, `npm test` e `npm run build`: tutti e tre verdi.

## Commit
- `git -c user.name=Claude -c user.email=noreply@anthropic.com commit -m "..."`. Mai il nome dell'utente, mai nella config.
- Solo i file toccati, con percorsi espliciti. Mai `git add -A`.
- Poi `git show --stat HEAD` (controlla che ci siano tutti i file) e push su `sviluppo`.
- `ToDo.md` è dell'utente: non si tocca e non entra nei commit (salvo richiesta esplicita).
- Modifica grande: prima un tag di ripristino `ts-prima-<nome>`, con push del tag.

## Codice (dettagli: CONTESTO_SVILUPPO.md sezione 7 e `src/ui/README.md`)
- TypeScript `strict`: niente `any`, niente `@ts-ignore`.
- Ogni file di `src/` ha l'intestazione (`// <percorso>: cosa contiene`, `Dipende da:`, `Usato da:`).
- Livelli: un file importa solo da livelli più bassi. Niente cicli.
- Niente file sopra 500 righe, salvo il commento "Oltre 500 righe: <motivo>" in testa.
- Colori solo da `src/stili/palette.css`.
- Testi in `src/ui/testi-it.ts` **e** `src/ui/testi-en.ts`; mai testo scritto a mano nei `.ts`.
- Un file `.ts` nuovo va citato nel README della sua cartella.

## Verifiche
- **Niente screenshot** (costano troppo): si verifica con JS e testo.
- A fine lavoro `npm run confronta -- <tag o commit di partenza>`. Le differenze volute si dichiarano.

## Documentazione
- Cambia un comportamento visibile → aggiorna il README della cartella e CONTESTO_SVILUPPO.md.
- Cambia una struttura (file, flussi, campi dello stato) → aggiorna anche `docs/`, con diagrammi Mermaid di alto e basso
  livello, in italiano semplice (partenza: [docs/00-leggimi.md](docs/00-leggimi.md)).

## Modo di lavorare
- Fai solo ciò che è chiesto.
- Se qualcosa è ambiguo o in contrasto con queste regole, fermati e chiedi.
- Report finale in italiano semplice e corto: cosa è cambiato, esito dei controlli, cosa non è stato verificato.

## Dati delle carte
Arrivano dal repo `AeonsEnd_CardDatabase` tramite `tools/import-db.py`. Il DataBase si legge e **non si modifica** da qui.
