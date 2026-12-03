// tools/confronto/dati/indietro.mjs: il giro della prova "indietro" (strumento di confronto, tools/confronto/README.md):
// menu → Nuova partita (Gestione digitale, Configurazione, Preparazione) → partita → finestre una sull'altra → tasto Indietro fino al menu. Stessi passi di
// dati/schermate.mjs, più ['reg', nome] che registra dove si è (schermata, finestre, livelli aperti, messaggio) nelle due
// build: i due registri devono essere uguali. ['indietro'] manda lo stesso evento del tasto Indietro del browser.
// Per allungare il giro: altri passi in fondo (o un giro nuovo) e un ['reg', ...] dopo ogni Indietro.

const REG = nome => ['reg', nome];
const INDIETRO = ['indietro'];

export const GIRO_INDIETRO = [
  REG('menu'),
  ['js', '__c.collezioneCompleta()'],
  ['clic', '.start-home-new'], REG('Nuova partita: Gestione digitale'),
  INDIETRO, REG('Indietro dalla Gestione digitale: menu'),
  ['clic', '.start-home-options'], REG('Opzioni'),
  ['js', 'app.openCollection()'], REG('La mia collezione sopra le Opzioni'),
  INDIETRO, REG('Indietro: chiusa la collezione'),
  INDIETRO, REG('Indietro: chiuse le Opzioni'),
  ['clic', '.start-home-new'], ['clic', '#gestione-digitale-continua'], REG('Configurazione'),
  INDIETRO, REG('Indietro dalla Configurazione: Gestione digitale'),
  ['clic', '#gestione-digitale-continua'],
  ['clic', '.cfg-nemesi .cfg-riquadro'], REG('elenco delle nemesi'),
  INDIETRO, REG('Indietro: chiuso l\'elenco delle nemesi'),
  ['clic', '.cfg-nemesi .cfg-riquadro'],
  ['js', `[...document.querySelectorAll('.flusso-schermo-elenco .flusso-box-nemesi')][1].click();`],
  ['clic', '#configurazione-continua'], ['aspetta', 1500], REG('Preparazione'),
  ['clic', ".deck-build-pile[data-kind=specific][data-tier=\"1\"]"], REG('Preparazione: carte specifiche'),
  INDIETRO, REG('Indietro: chiuse le carte specifiche'),
  INDIETRO, REG('Indietro dalla Preparazione: Configurazione'),
  ['clic', '#configurazione-continua'], ['aspetta', 3000],
  ['js', 'app.runDeckBuild()'], ['aspetta', 8000], REG('partita: Pesca carta turno'),
  ['js', 'app.openSideMenu()'], REG('menu laterale'),
  ['js', 'app.openStats()'], REG('statistiche sopra il menu laterale'),
  INDIETRO, REG('Indietro: chiuse le statistiche'),
  INDIETRO, REG('Indietro: chiuso il menu laterale'),
  ['js', "app.openLifeDialog('grave')"], REG('finestra della vita'),
  ['js', 'app.openDiscard()'], REG('scarti sopra la finestra della vita'),
  INDIETRO, REG('Indietro: chiuso il primo livello (la finestra)'),
  INDIETRO, REG('Indietro: chiuso il secondo livello (gli scarti)'),
  ['scenario', 'full-queue'],
  ['js', 'app.openCardDialog(app.partita.queue[0])'],
  ['js', "app.openLifeDialog('nemesis')"], REG('scheda carta e finestra della vita'),
  INDIETRO, INDIETRO, REG('Indietro due volte: tutto chiuso'),
  ['js', 'app.openTurnScreen()'], REG('mazzo dei turni'),
  INDIETRO, REG('Indietro: chiuso il mazzo dei turni'),
  ['js', 'app.openSideMenu()'],
  ['js', 'app.openStart()'], REG('menu iniziale dalla partita'),
  ['js', 'app.openTestScreen()'], REG('schermata Test'),
  INDIETRO, REG('Indietro: chiusa la schermata Test'),
  INDIETRO, REG('Indietro dal menu senza niente da chiudere')
];
