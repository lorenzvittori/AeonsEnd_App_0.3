# 16 · Nuova partita, fase 3: Preparazione

**Cosa trovi qui.** L'ultima schermata della Nuova partita in tre fasi: cosa mostra, chi calcola i numeri, come nasce la partita e cosa
finisce nel salvataggio. Lavoro sul branch `nuova-partita`.

La fase 3 non crea niente da sola. Entrare, tornare indietro, aprire la Biblioteca o restare fermi **non creano la partita e non fanno
partire il tempo di gioco**. La partita nasce una volta sola, quando lo slider arriva in fondo.

## Il flusso completo

```mermaid
flowchart LR
    MENU["Menu iniziale"] -->|"Nuova partita"| F1["Fase 1<br/>Gestione digitale"]
    F1 -->|"Continua"| F2["Fase 2<br/>Configurazione"]
    F2 -->|"Indietro"| F1
    F2 -->|"Continua<br/>(se tutto è valido)"| F3["Fase 3<br/>Preparazione"]
    F3 -->|"Indietro"| F2
    F3 -->|"X"| MENU
    F3 -->|"Mercato / Tesori"| BIB["Biblioteca<br/>solo Box della partita"]
    BIB -->|"chiudi"| F3
    F3 -->|"slider fino in fondo"| NASCE["La partita nasce<br/>e si salva"]
    NASCE --> GIOCO["Schermata di gioco<br/>banner Partita iniziata"]
```

Le tre fasi condividono lo stato temporaneo `stato/flusso-nuova-partita.ts` (moduli e scelte della Configurazione). Si azzera con la X o
quando la partita nasce.

## Cosa si vede

Dall'alto: la testata del flusso con i tre segmenti tutti d'oro, il titolo **PREPARAZIONE**, poi

1. il **riepilogo** (nemesi, "Spedizione · Battaglia N" oppure "Standard", numero di giocatori, ritratto): è solo da leggere, per cambiare
   qualcosa si torna indietro;
2. le **Regole aggiuntive**, solo in Spedizione e solo se ce ne sono (il `**testo**` diventa grassetto, costruito con nodi DOM, mai `innerHTML`);
3. il **mazzo nemesi**: una griglia 3 × 3 (Tier 1-3 per Base, Potenziate, Specifiche) con il numero di carte di ogni mazzo. I tipi che
   in questa partita non servono sono attenuati e contano 0;
4. il riquadro **Tesori** (solo in Spedizione): i livelli Lv1-Lv4 con la quantità; i livelli non attivi restano al loro posto, attenuati;
5. il riquadro **Mercato**;
6. in basso, fisso: **Indietro** (solo il chevron) e lo **slider** "Scorri per creare il mazzo".

## Chi calcola cosa: una sola funzione

La schermata non ha regole sue. Tutto quello che mostra arriva da `preparazionePartita` in `src/regole/nuova-partita-preparazione.ts`, che
usa `composizioneMazzo` (la stessa che costruisce il mazzo vero). Per questo la griglia **è** il mazzo che nasce.

```mermaid
flowchart TD
    SC["Scelte del flusso<br/>giocatori, modalità, Box della partita, nemesi"] --> PP["preparazionePartita<br/>regole/nuova-partita-preparazione.ts"]
    DB["cards_nemesis.json, deck-setup.json,<br/>nemeses.json"] --> PP
    PP --> BAT["battaglia effettiva"]
    PP --> PIANO["piano dei 9 mazzi<br/>(composizioneMazzo)"]
    PP --> REG["Regole aggiuntive"]
    PP --> TES["Tesori per livello"]
    PP --> CAR["carenze del pool"]
    CAR --> PRONTA["pronta?"]
    PIANO --> GRIGLIA["griglia 3x3 e totale"]
    PIANO --> BUILD["buildDeckConBox<br/>costruisce il mazzo vero"]
```

Da dove vengono le carte: **Base** e **Potenziate** solo dai Box della partita; le **Specifiche** sempre dalla nemesi (anche se è esterna).
La Battaglia 5 non si gioca e i Tesori Lv4 non sono mai attivi.

## Come nasce la partita

```mermaid
sequenceDiagram
    actor U as Giocatore
    participant S as Slider (crea-mazzo-cursore.ts)
    participant P as stato/partita.ts
    participant L as Browser (salvataggio)
    participant G as Schermata di gioco
    U->>S: trascina il quadratino
    S->>S: controllo finale (stessa funzione della schermata)
    S->>S: le carte volano dai 9 mazzi al mazzo in costruzione
    S->>P: nuovaPartitaDaConfigurazione
    Note over P: mazzo con i Box della partita,<br/>scelte salvate nelle impostazioni
    P->>L: salvaInizioPartita (turno 0)
    P->>G: iniziaPartitaPreparata
    G->>U: banner "Partita iniziata"
```

Se il controllo finale non passa (per esempio i Box non bastano più), **non nasce niente**: le carte tornano nei mazzi, lo slider torna
all'inizio e compare un avviso. Prima del volo la pagina viene portata sul mazzo e il suo scorrimento si blocca; durante la costruzione
non si scorre.

## Cosa cambia nel salvataggio

Le scelte della partita (`Impostazioni`, in `tipi/partita.ts`) hanno quattro campi in più, tutti facoltativi:

```mermaid
classDiagram
    class Impostazioni {
        +number players
        +string nemesis
        +string nemesisUid
        +string mode
        +number battle
        +string[] boxPartita
        +ModuliDigitali moduli
    }
    class ModuliDigitali {
        +boolean nemesisDeck
        +boolean turnOrder
        +boolean lifeCounters
    }
    Impostazioni *-- ModuliDigitali : moduli
```

- `nemesisUid`: la nemesi per identificativo (il nome resta solo per i testi; la nemesi si trova **solo per uid**, con `nemesiDellaPartita()`);
- `mode`: `standard` o `expedition`;
- `battle`: la battaglia effettiva (quella che vale per la partita);
- `boxPartita`: i Box della partita **come lista propria**: se dopo cambi la collezione, la partita salvata non cambia;
- `moduli`: i tre moduli della Gestione digitale.

La versione del formato (`SAVE_VERSION`) è **3**: questi campi sono tutti obbligatori e i salvataggi delle versioni 1 e 2 si scartano, senza nessun ripiego sul nome della nemesi.

## La Biblioteca aperta da qui

Mercato e Tesori aprono la Biblioteca con **ambito = Box della partita**: nel menu dei Box ci sono solo quelli, si può restringere ma non
allargare, e svuotare la scelta vuol dire "tutti i Box della partita". La scelta è temporanea: non scrive preferenze e non cambia i Box
della partita. Aperta dal menu iniziale, la Biblioteca resta com'è.

## Cosa non c'è più in questa schermata

Tolti dalla Preparazione: la finestra "nemesi e giocatori" (i dati stanno nel riepilogo), il riquadro "niente tesori" in Standard (il
riquadro Tesori non compare) e le icone dei giocatori nei Tesori. Il codice della vecchia Nuova partita (le due schermate di prima, `buildDeck` e il vecchio mazzo) è stato **tolto** dal repository.
