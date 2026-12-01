# 02 · La partita, vista da chi gioca

**Cosa trovi qui.** Come funziona una partita nell'app, dal menu alla vittoria o alla sconfitta, raccontata con le parole del gioco.
Non c'è codice: i nomi dei file e delle funzioni servono solo a dire dove si guarda, per chi vuole andare a vedere.

## I protagonisti

L'app non gioca al posto tuo: i maghi e le loro carte restano sul tavolo. L'app tiene in ordine la parte della **nemesi**:

- il **mazzo nemesi** (`deck` nel codice): le carte da pescare, con il Tier 1 in cima e il Tier 3 in fondo;
- la **coda** (`queue`): le carte nemesi già in gioco (poteri, minion), in ordine di arrivo;
- gli **scarti** (`discard`): le carte nemesi uscite;
- le **vite** di Gravehold (parte da 30) e della nemesi (dipende da quale nemesi: 45, 70, 60...);
- il **mazzo dei turni**: le carte che dicono chi gioca adesso (un giocatore, il wild, oppure la nemesi). Non c'entra con il mazzo
  nemesi: è un secondo mazzo, più piccolo.

Una partita alterna quindi **turni dei giocatori** (le persone al tavolo giocano) e **turni della nemesi** (l'app guida la
risoluzione delle carte in gioco e poi la pesca di una carta nuova). Chi decide a chi tocca è il mazzo dei turni.

## Il filo della partita

Il diagramma mostra l'intera vita di una partita come una sequenza di scelte e passaggi: dal menu fino alla fine. Le parole tra
parentesi sono le funzioni o i nomi che fanno quel lavoro nel codice.

```mermaid
flowchart TD
    A["Menu iniziale<br/>Riprendi, Nuova partita, Opzioni, Biblioteca"] --> B["Nuova partita<br/>giocatori, wave, nemesi, opzioni del mazzo"]
    B -->|"Inizia partita<br/>startGame in ui/navigazione.ts"| C["Preparazione<br/>mazzo nemesi, Tesori e Mercato, il cursore porta le carte nel mazzo"]
    C -.->|"Torna alla selezione della nemesi<br/>dal menu laterale"| B
    C -->|"banner Partita iniziata"| D["Turno giocatori, in attesa<br/>pulsante Pesca carta turno"]
    D -->|"finestra Pesca nuovo turno<br/>pescaCartaTurno: esce la prima carta del mazzo dei turni"| E{"Che carta esce?"}
    E -->|"un giocatore o il wild"| F["Turno giocatori<br/>si modificano vite e costi, si salva"]
    E -->|"la nemesi"| G["Turno nemesi<br/>si risolve ogni carta in coda"]
    F -->|"Fine turno<br/>fineTurnoGiocatore, poi la finestra Pesca nuovo turno"| E
    G -->|"ultima carta risolta"| H["Passo Pesca<br/>dorso al centro, pulsante Pesca"]
    H -->|"pescaCarta<br/>la carta entra in gioco"| I["Carta nuova<br/>messa in gioco o, se è un attacco, scartata"]
    I -->|"fine turno nemesi<br/>afterNemesisTurn, poi la finestra Pesca nuovo turno"| E
    F --> J["Vittoria o Sconfitta"]
    G --> J
```

Passo per passo:

1. **Menu iniziale.** Sotto il titolo "Aeon's End · Game Companion", con la scelta della lingua in alto a sinistra. Se c'è una partita salvata compare il
   box "Partita in corso" con "Riprendi partita" e un **cestino**: toccandolo e confermando si elimina la sola partita salvata (non la collezione, i
   preferiti o le impostazioni). Altrimenti si va a "Nuova partita". Se la collezione è vuota, la Nuova partita è oscurata e si deve prima inserire la
   collezione (i prodotti che possiedi). Dal menu si apre anche la [Biblioteca](12-biblioteca.md).
2. **Nuova partita.** Si scelgono giocatori (da 1 a 4), la nemesi e le opzioni del mazzo ("Modalità battaglia", "Unisci le carte della
   collezione"). "Inizia partita" crea la partita: il mazzo nemesi viene fatto subito, estratto a caso secondo la tabella del
   *Nemesis Deck Setup* (`deck-setup.json`); **anche il mazzo dei turni è già mescolato**, con il giro a 0.
3. **Preparazione.** Una schermata scura intitolata PREPARAZIONE mostra, in piccolo, i nove mazzi da cui nasce il mazzo nemesi (Tier 1, 2, 3 per
   Base, Potenziate, Specifiche), e sotto due barre: **Tesori** (i livelli Lv1-Lv4 con quante carte prendere; i livelli non ancora sbloccati dalla
   battaglia sono oscurati) e **Mercato**. Toccando una barra si apre la [Biblioteca](12-biblioteca.md) già nella sezione giusta, con le scatole della
   tua collezione scelte nel filtro Box (solo per quella volta); la X riporta alla Preparazione. Il menu laterale qui è ridotto e ha la voce
   "Torna alla selezione della nemesi", che riapre Nuova partita con le scelte di prima. Per proseguire si trascina un cursore in basso e le carte volano
   nel mazzo in alto a sinistra, prima il Tier 3 poi il 2 poi l'1. A fine corsa compare il banner "Partita iniziata". Il mazzo vero era già pronto:
   l'animazione lo mostra soltanto. Il **tempo di gioco** del menu laterale parte da qui.
4. **Attesa della carta turno.** Il pulsante in basso dice "Pesca carta turno" e lo sfondo sta al centro: tocca e si apre la finestra
   "Pesca nuovo turno" (il dorso delle carte turno); toccando il dorso si gira e si pesca la prima carta del mazzo dei turni.
5. **Che carta esce?** Se esce un giocatore (o il wild) si gioca il turno al tavolo e nell'app si possono togliere punti vita ai
   minion e segnare i costi pagati dei poteri. Se esce la nemesi parte subito il turno nemesi.
6. **Turno giocatori.** Le modifiche sono *bozze*: non valgono finché non si tocca "Salva modifiche". "Fine turno" chiude il turno
   (le carte grigie vanno negli scarti), lo sfondo va al centro e si apre la finestra "Pesca nuovo turno", dove si pesca la carta
   dopo. Si esce dalla finestra toccando fuori; se non si è pescato il pulsante diventa "Pesca carta turno" e la riapre.
7. **Turno nemesi.** Le carte in coda si risolvono una alla volta, dalla più vecchia: un potere perde un token (all'ultimo token va
   negli scarti), un minion resta, un attacco va negli scarti. Il pulsante dice cosa succede.
8. **Passo Pesca.** Risolte tutte le carte, al centro appare il dorso del mazzo nemesi con il pulsante dorato "Pesca".
9. **Carta nuova.** La carta pescata si gira. Un attacco si risolve e va negli scarti; un potere o un minion si "mette in gioco" e
   resta in coda (il pulsante dice "Effetto risolto · Fine turno" per un attacco, "Metti in gioco · Fine turno nemesi" per le altre).
   Finito questo il turno nemesi è chiuso e si apre la finestra "Pesca nuovo turno": la carta successiva esce toccando il dorso (può
   essere di nuovo la nemesi: allora il turno nemesi ricomincia alla chiusura della finestra).
10. **Fine.** Vedi sotto.

## I giri del mazzo dei turni

Il mazzo dei turni si consuma carta dopo carta; quando finisce, un **giro** è completo. Le carte sono: con 2 giocatori G1 G1 G2 G2,
con 3 giocatori G1 G2 G3 e il *Wild*, con 4 giocatori G1 G2 G3 G4 (oppure, con l'opzione "Carte turno 1/2 e 3/4", due carte 1/2 e due
3/4); in ogni caso **due carte nemesi**. A fine giro:

- l'ultimo turno si chiude come gli altri ("Fine turno"); il mazzo dei turni viene rimescolato subito (`round` sale di uno: è il
  "Turno N" della testata);
- l'app torna in attesa e la finestra "Pesca nuovo turno" pesca la prima carta del giro nuovo (se la si chiude prima, il pulsante dice
  "Pesca la prima carta turno").

Anche **a inizio partita** il mazzo dei turni è già mescolato e pieno, ma il giro è ancora 0: nella testata non c'è "Turno N" finché non si pesca
la prima carta turno.

Il dettaglio (carte 1/2 e 3/4, Wild, rivelare e riordinare le carte) è nel [file 08](08-mazzo-dei-turni.md).

## Il menu laterale

Il pulsante **Menu** apre un pannello da destra. In cima ha il titolo e, sotto, il **tempo di gioco** (si ferma finché il menu è aperto) a sinistra e il selettore della **lingua** a destra. In partita segue una barra a tacche del
**mazzo nemesi** con i Tier (le carte già uscite sono dorate; toccando tutto il blocco si aprono le carte scartate), poi le sezioni *Partita* (Annulla, Statistiche in corso),
*Personalizzazione* (sfondi e dorso) e *Fine partita* ("Nemesi sconfitta", da tenere premuto), e in fondo "Esci dalla partita". Nella
Preparazione è ridotto: solo la personalizzazione, "Torna alla selezione della nemesi" ed Esci. Il dettaglio è nel [file 06](06-schermata-partita.md).

## I Tier

Il mazzo nemesi è diviso in tre **Tier** (livelli di difficoltà): le carte del Tier 1 sono in cima, poi il Tier 2, poi il Tier 3. Il
diagramma mostra come cambia la partita quando il mazzo si consuma.

```mermaid
stateDiagram-v2
    [*] --> Tier1: mazzo appena creato
    Tier1 --> Tier2: prima carta del Tier 2 pescata, banner Tier 2
    Tier2 --> Tier3: prima carta del Tier 3 pescata, banner Tier 3
    Tier3 --> MazzoVuoto: ultima carta pescata
    MazzoVuoto --> [*]: nessun potere né minion in gioco, Vittoria
```

Passo per passo:

1. Il mazzo parte "al Tier 1": si pesca dalla cima, che è il Tier 1.
2. Alla **prima** carta di Tier 2 o 3 appare una scritta ("Tier 2", "Tier 3"): lo decide `drawNewCard()` in `regole/turno-nemesi.ts`,
   confrontando il Tier della carta con `maxTierDrawn`, il Tier più alto già pescato. L'istante viene anche segnato nelle statistiche.
3. Il mazzo nemesi **non si rimescola mai**: quando è vuoto non si pesca più.
4. Con il mazzo vuoto la partita si vince quando non restano poteri né minion in coda (gli attacchi non contano: vanno negli scarti).

## Come finisce

Il diagramma seguente mostra i *momenti* dell'app e i passaggi tra l'uno e l'altro, comprese le due fini possibili.

```mermaid
stateDiagram-v2
    [*] --> Menu
    Menu --> NuovaPartita: Nuova partita
    NuovaPartita --> Menu: X o tasto Indietro
    NuovaPartita --> Preparazione: Inizia partita
    Preparazione --> NuovaPartita: Torna alla selezione della nemesi
    Menu --> TurnoGiocatori: Riprendi partita
    Preparazione --> AttesaCartaTurno: banner Partita iniziata
    AttesaCartaTurno --> TurnoGiocatori: esce un giocatore
    AttesaCartaTurno --> Risoluzione: esce la nemesi
    TurnoGiocatori --> AttesaCartaTurno: Fine turno (a fine giro il mazzo si rimescola)
    Risoluzione --> PassoPesca: ultima carta risolta
    PassoPesca --> AttesaCartaTurno: carta messa in gioco, fine turno nemesi
    TurnoGiocatori --> Vittoria: mazzo vuoto e niente poteri né minion
    TurnoGiocatori --> Vittoria: vita della nemesi a 0
    TurnoGiocatori --> Sconfitta: vita di Gravehold a 0 o meno
    Sconfitta --> TurnoGiocatori: Continua
    Vittoria --> Menu: Menu iniziale
    Sconfitta --> Menu: Menu iniziale
```

Passo per passo (i nomi in `CamelCase` sono i momenti; nel codice la schermata attuale si chiama `schermataAttuale()` e vale `menu`,
`nuova-partita`, `crea-mazzo`, `turno-giocatori`, `turno-nemesi`, o `mazzo-turni`, vedi il [file 06](06-schermata-partita.md)):

1. **Si parte dal Menu**; da lì o si crea una partita (NuovaPartita, poi Preparazione) o si riprende quella salvata (che porta
   direttamente al turno in cui eri). Dalla Preparazione si può tornare a NuovaPartita dal menu laterale: la partita non è ancora iniziata.
2. **AttesaCartaTurno** è il turno giocatori "vuoto" in cui la carta turno non è ancora uscita: la finestra "Pesca nuovo turno" la
   pesca (`pescaCartaTurno()`), con lo sfondo al centro. Succede a inizio partita e a **ogni fine turno** (dei giocatori o della nemesi:
   `closeTurn()` mette il turno in attesa, `turnOrder.waiting`, e a fine giro rimescola il mazzo dei turni).
3. **Risoluzione** e **PassoPesca** sono i due pezzi del turno nemesi (nel codice, entrambi con `resolving` vero; il passo Pesca è
   quello in cui `isDrawStep()` è vero).
4. Dal turno nemesi si va all'attesa della carta turno (e da lì ai giocatori, o di nuovo alla nemesi) **sempre** passando per
   `afterNemesisTurn()` in `stato/partita.ts`, che chiude il turno (risolvere, pescare a mazzo vuoto, portare a 0 la vita
   dell'ultimo minion dalla scheda: [file 07](07-turno-nemesi.md)); la carta dopo esce dalla finestra "Pesca nuovo turno". L'unica eccezione è il turno nemesi che finisce subito perché coda e
   mazzo sono vuoti: lì è Vittoria.
5. **Vittoria a mazzo vuoto:** quando si è nel turno giocatori, `isVictory()` (in `regole/turno-nemesi.ts`) è vero con
   `turn > 0`, mazzo vuoto e nessun potere né minion in coda. La finestra "Vittoria" la apre `checkVictory()` in `ui/navigazione.ts` una
   sola volta per ogni stato; se tocchi fuori dalla finestra torni alla partita, e con Undo puoi tornare indietro.
6. **Vittoria con la vita:** portando la vita della nemesi a 0 (o con la voce di menu "Nemesi uccisa") si vince subito. **Sconfitta:**
   la vita di Gravehold a 0 o meno (Gravehold può andare nei negativi; la schermata di Sconfitta ha anche "Continua", che torna alla
   partita, e non si ripropone finché la vita non risale sopra 0). Le vite si possono cambiare in qualunque momento della partita, quindi queste due fine possono arrivare
   anche durante il turno nemesi; nel diagramma sono disegnate una volta sola, dal turno giocatori, per non riempirlo di frecce.
7. Dalle due finestre si torna al Menu con "Menu iniziale". La partita salvata resta nel browser finché non se ne crea un'altra.

## Per approfondire

- Prima: [01 · Il progetto](01-il-progetto.md). Dopo: [03 · L'architettura](03-architettura.md).
- Le sette zone dello schermo e i momenti della partita: [06 · La schermata della partita](06-schermata-partita.md).
- Il turno nemesi nel dettaglio: [07 · Il turno nemesi](07-turno-nemesi.md). Il mazzo dei turni: [08](08-mazzo-dei-turni.md).
- La Biblioteca delle carte (Nemesi, Mercato, Tesori, Preferiti): [12 · La Biblioteca](12-biblioteca.md).
- Le regole di gioco scritte nel codice: [src/regole/README.md](../src/regole/README.md).
- Parole del gioco e nomi nel codice: [11 · Glossario](11-glossario.md).
