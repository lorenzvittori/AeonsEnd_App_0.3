# 13 · Nuova partita in tre fasi — motore

**Cosa trovi qui.** La parte "che pensa" della futura Nuova partita in tre fasi: quali nemesi si possono scegliere, da dove arrivano le
carte del mazzo, cosa succede se non bastano. Sono solo funzioni di calcolo, con i loro test.

> **Il motore è collegato solo alla fase 2** ([15](15-nuova-partita-fase-2.md): nemesi ammesse, dado, riga del mazzo, carenze, tramite
> `regole/nuova-partita-vista.ts`). La costruzione del mazzo, il salvataggio dei Box e la partita sono ancora quelli di prima
> (`buildDeck`, wave, "Unisci", "Modalità battaglia"): arriveranno con la fase 3.
> Nel raggruppamento Expedition ogni gruppo di battaglia ha anche i sottogruppi per prodotto (`prodotti`).

## Le tre fasi e cosa serve a ognuna

La futura Nuova partita è un processo in tre fasi:

1. **Gestione digitale**: tre moduli (mazzo nemesi, mazzo dei turni, vite). Oggi sono sempre tutti accesi.
2. **Configurazione**: giocatori, **Standard** o **Expedition**, **Box della partita**, nemesi.
3. **Preparazione**: la schermata di oggi, con il mazzo già pronto.

Parole nuove:

- **Collezione**: i prodotti che possiedi ("4" scatola base, "4.1" mini espansione). Non cambia.
- **Box della partita**: i prodotti scelti per **questa** partita, un sottoinsieme della collezione. Una mini espansione può esserci
  **anche senza la sua scatola base** (nella collezione invece la mini espansione vuole la base).
- **Standard**: come oggi con "Modalità battaglia" spenta (riga della battaglia 1, nessuna Upgraded, niente Tesori).
  **Expedition**: la riga della battaglia della nemesi.
- **Battaglia principale** (1-4) e **compatibile con la Battaglia 5**: li dice `nemeses.json` nel campo `battles`
  (`[2, 5]` = principale 2, compatibile con la 5). **La Battaglia 5 non si gioca in questa versione**: nessuna funzione la restituisce
  come battaglia effettiva.
- **Esterna**: una nemesi il cui prodotto non è nei Box della partita (servirà per il lucchetto).

## Dal quadro generale

Il diagramma mostra come si passa dalla collezione al mazzo: i Box della partita decidono quali nemesi si possono scegliere e da quali
prodotti arrivano le carte generiche; le carte speciali della nemesi arrivano sempre dalla nemesi stessa.

```mermaid
flowchart TD
    COL["Collezione<br/>prodotti posseduti"] --> BOX["Box della partita<br/>sottoinsieme della collezione"]
    BOX --> AMM["Nemesi ammesse<br/>dei Box + (selezione libera)<br/>le compatibili esterne"]
    NEM["nemeses.json<br/>nemesi, battaglie, carte"] --> AMM
    CAR["cards_nemesis.json<br/>carte"] --> AMM
    AMM --> SCE["Nemesi scelta<br/>dall'elenco o dal dado"]
    BOX --> POOL["Pool delle carte generiche<br/>Basic e Upgraded dei soli Box"]
    CAR --> POOL
    MOD["Modalità<br/>Standard o Expedition"] --> RIGA["Riga di deck-setup.json<br/>giocatori e battaglia effettiva"]
    SCE --> RIGA
    POOL --> VAL["Validazione<br/>carte disponibili contro necessarie"]
    RIGA --> VAL
    POOL --> MAZ["Mazzo nemesi<br/>Tier per Tier, più le Specific della nemesi"]
    RIGA --> MAZ
    SCE --> MAZ
```

Passo per passo:

1. I **Box della partita** si scelgono dentro la collezione.
2. Le **nemesi ammesse** sono quelle supportate dei Box; con la **selezione libera** si aggiungono le compatibili di prodotti fuori dai Box.
3. La nemesi si sceglie dall'elenco o con il **dado**.
4. Il **pool** delle carte Basic e Upgraded contiene **solo** carte dei prodotti dei Box: niente wave della nemesi, niente "Unisci",
   nessun allargamento automatico. Le carte **Specific** vengono sempre dalla nemesi, anche se è esterna.
5. La **riga di `deck-setup.json`** dice quante carte servono per Tier; la **validazione** elenca le carenze, il **mazzo** si compone
   con lo stesso algoritmo di oggi.

## Come sono fatte le regole

**Nemesi supportata.** Ha un prodotto (niente promo), una battaglia principale e le sue carte Specific in `cards_nemesis.json`. Nemesi e
carte si collegano **per uid**, non per nome (esistono nemesi con lo stesso nome in scatole diverse). Nessuna wave è esclusa a mano:
decidono solo i dati, quindi le nemesi delle scatole nuove entreranno da sole quando le loro carte verranno importate.
Oggi le supportate sono **29** (wave 1, 2, 4 e 5).

**Compatibilità digitale.** È calcolata, nessun campo a mano. Una nemesi è compatibile se non ha carte con `section` (mazzi speciali,
Reminder...), non ha plance in più (`mats`) e non ha segnalini propri (`tokens`; i segnalini "nemesis token" generici non contano).
Oggi sono **5**: Prince of Gluttons, Gate Witch, Magus of Cloaks, Umbra Titan, Thrice-Dead Prophet.

**Ordine.** Standard: per Box (nell'ordine del catalogo: wave, scatola base, mini espansioni in ordine numerico), poi per nome.
Expedition: per battaglia principale (1-4), poi Box, poi nome. Nessun gruppo vuoto, ogni nemesi una sola volta.

**Dado.** Standard: tutte le ammesse. Expedition: tutte, oppure una battaglia 1-4 (conta la battaglia principale). L'ambito Battaglia 5
non estrae mai e il suo conteggio dice "non disponibile", che è diverso da zero.

**Dopo una modifica.** La funzione dice solo se la nemesi scelta è ancora ammessa, sì o no. **Non ne sceglie mai un'altra.**

**Regole aggiuntive Expedition.** Le frasi di `expeditionModifiers` per la battaglia effettiva, solo in Expedition (per Gate Witch in
battaglia 4 è una frase); vuote in Standard e per la "5".

## Al dettaglio: quale funzione chiama quale

Il diagramma mostra le funzioni, in quale file stanno e chi chiama chi. Le frecce vanno da chi chiama a chi è chiamato.

```mermaid
flowchart TD
    subgraph NA["regole/nemesi-ammesse.ts"]
        OBC["ordineBoxCatalogo"]
        BP["battagliaPrincipale"]
        BE["battagliaEffettiva"]
        SUP["nemesiSupportate"]
        COMP["nemesiCompatibile"]
        AMM["nemesiAmmesse"]
        EXT["nemesiEsterneAggiungibili"]
        RAG["raggruppaNemesi"]
        REG["regoleAggiuntiveExpedition"]
        VAL["nemesiAncoraValida"]
    end
    subgraph DA["regole/nuova-partita-dado.ts"]
        CONT["contatoriDado e conteggioDado"]
        EST["estraiNemesi"]
    end
    subgraph MA["regole/nuova-partita-mazzo.ts"]
        RIGA["rigaDeckSetupPartita"]
        POOL["poolGeneriche"]
        CAREN["carenzePool"]
        BUILD["buildDeckConBox"]
    end
    subgraph CF["regole/nuova-partita-config.ts"]
        PART["boxDiPartenza"]
        CFG["configurazioneDaImpostazioni"]
    end
    SUP --> BP
    BE --> BP
    AMM --> SUP
    AMM --> COMP
    EXT --> SUP
    EXT --> COMP
    RAG --> BP
    VAL --> AMM
    CONT --> BP
    EST --> BP
    CAREN --> POOL
    BUILD --> RIGA
    BUILD --> POOL
    BUILD --> BE
    CFG --> SUP
    CFG --> BE
    OBC -.->|"l'ordine si passa a"| RAG
```

Passo per passo:

1. `nemesiSupportate` e `nemesiCompatibile` sono la base: dicono quali nemesi esistono per il motore e quali sono digitali.
2. `nemesiAmmesse` le incrocia con i Box della partita; da lì partono l'elenco (`raggruppaNemesi`), il dado (`estraiNemesi`) e la
   validità (`nemesiAncoraValida`). `nemesiEsterneAggiungibili` dice se l'opzione "selezione libera" ha senso (zero = si disattiva).
3. `battagliaEffettiva` è l'unico posto dove si decide quale battaglia vale: sempre la principale (1-4) in Expedition, nessuna in Standard.
4. `buildDeckConBox` prende la riga da `rigaDeckSetupPartita` e il pool da `poolGeneriche`; `carenzePool` usa lo stesso pool per dire
   cosa manca.
5. `configurazioneDaImpostazioni` traduce le scelte di oggi nella configurazione nuova, così i test possono confrontare vecchio e
   nuovo sulle stesse scelte; `boxDiPartenza` calcola i Box con cui parte la configurazione.

## Cosa è provato

I test (`tests/nuova-partita-nemesi.test.ts`, `tests/nuova-partita-mazzo.test.ts`, `tests/nuova-partita-config.test.ts`) usano i dati
veri. Tra l'altro: con Box = tutta la collezione, "Unisci" acceso e lo stesso caso, il mazzo nuovo è **identico** al vecchio
`buildDeck`; le battaglie di `nemesis.json` (usato oggi dall'app) e di `nemeses.json` (usato dal motore) coincidono per tutte le
nemesi supportate.

## Per approfondire

- [03 · L'architettura](03-architettura.md): i livelli e perché le regole sono funzioni pure.
- [02 · La partita](02-la-partita.md): il mazzo nemesi e il Nemesis Deck Setup come si vedono oggi.
- [src/regole/README.md](../src/regole/README.md): un file per riga.
- [11 · Glossario](11-glossario.md).
