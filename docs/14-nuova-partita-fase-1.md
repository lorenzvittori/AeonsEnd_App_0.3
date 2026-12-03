# 14 · Nuova partita, fase 1: Gestione digitale

**Cosa trovi qui.** La prima schermata della futura Nuova partita in tre fasi: dove sta, come ci si arriva, quali pezzi la compongono e cosa
resta ancora com'era. Lavoro sul branch `nuova-partita`.

> **Il flusso non è finito.** Le fasi 2 (Configurazione) e 3 (Preparazione nuova) non esistono ancora. Dopo la fase 1 si apre la
> Nuova partita **di oggi** (giocatori, wave, nemesi), che resta com'è. Il motore ([13](13-nuova-partita-motore.md)) non è ancora collegato.

## Dal quadro generale

"Nuova partita" nel menu iniziale apre la fase 1. Continua porta alla Nuova partita di oggi; la X (e il tasto Indietro) tornano al menu
senza creare né cambiare nessuna partita.

```mermaid
flowchart LR
    MENU["Menu iniziale"] -->|"Nuova partita"| F1["Fase 1<br/>Gestione digitale"]
    F1 -->|"Continua"| OGGI["Nuova partita di oggi<br/>giocatori, wave, nemesi"]
    F1 -->|"X o Indietro"| MENU
    OGGI -->|"X"| MENU
    OGGI -->|"Inizia partita"| PREP["Preparazione<br/>(com'è oggi)"]
    F1 -.->|"moduli digitali"| ST["Stato temporaneo del flusso<br/>stato/flusso-nuova-partita.ts"]
```

I tre moduli (mazzo nemesi, ordine dei turni, contatori vita) stanno nello stato temporaneo `moduliDigitali`: sempre tutti `true`, non
modificabili, non salvati. Il formato del salvataggio non cambia.

## Al dettaglio: i pezzi

La schermata `ui/schermate/gestione-digitale.ts` sta dentro la pagina iniziale (`#start`) e la mostra `setStartMode('gestione-digitale')`
(`Inizio = 'gestione-digitale'`, classe `is-fase1` che nasconde menu e Nuova partita di oggi). I pezzi riusabili stanno in
`ui/componenti/flusso-*.ts` e sono gli stessi che useranno le fasi 2 e 3.

```mermaid
flowchart TD
    NAV["ui/navigazione.ts<br/>setStartMode"] --> GD["schermate/gestione-digitale.ts<br/>disegnaGestioneDigitale"]
    MENUTS["schermate/menu.ts<br/>Nuova partita"] -->|"vaiA gestione-digitale"| NAV
    GD --> TES["componenti/flusso-testata.ts<br/>titolo, 1/3, X, avanzamento"]
    GD --> TIT["componenti/flusso-titolo.ts<br/>titolo, ornamento, sottotitolo"]
    GD --> INT["componenti/flusso-interruttore.ts<br/>acceso e bloccato"]
    GD --> PUL["componenti/flusso-pulsante.ts<br/>Continua"]
    TES --> ICO["componenti/flusso-icone.ts<br/>SVG approvati"]
    TIT --> ICO
    INT --> ICO
    PUL --> ICO
    GD --> ICO
    GD --> STA["stato/flusso-nuova-partita.ts<br/>moduliDigitali"]
```

Cose da sapere:

- **Icone.** I tre SVG dei moduli hanno scala e spessore già dentro il disegno (altezza visibile 38 px, linea 1,65 px): non si
  ridisegnano e non si usa `vector-effect`. Il colore viene da `currentColor`.
- **Interruttore.** `creaInterruttoreFlusso(etichetta, acceso, bloccato)`: oggi si chiama sempre con `true, true`; ha `role="switch"`,
  `aria-checked` e `aria-disabled`, nessun gestore. Gli stati modificabili arriveranno senza cambiare i chiamanti.
- **Misure.** Quelle del design (375×812) sono variabili in `ui/schermate/gestione-digitale.css`; con meno altezza si stringono e il contenuto
  scorre. Su desktop il contenuto sta in una colonna da 480 px.
- **Colori.** Tutti da `stili/palette.css`, gruppo "Nuova partita in tre fasi" (`--flusso-*`); l'unico colore nuovo è il cursore
  dell'interruttore (`--colore-interruttore-cursore`).

## Per approfondire

- [13 · Il motore](13-nuova-partita-motore.md) · [06 · La schermata della partita](06-schermata-partita.md) (le schermate e Indietro).
- [src/ui/schermate/README.md](../src/ui/schermate/README.md) · [src/ui/componenti/README.md](../src/ui/componenti/README.md).
