// ui/componenti/flusso-icone.ts: le icone SVG del flusso Nuova partita, come approvate dal designer (scala e spessore già
// dentro i disegni: non si cambiano e non si usa vector-effect): le tre dei moduli digitali (44x44, 38 px visibili, linee
// 1,65 px), l'ornamento sotto il titolo, i chevron, la X e quelle della Configurazione (scatola, artigli, dadi, lucchetto
// aperto, avviso, spunta). Solo `currentColor` e classi: il colore lo dà il CSS.
// Livello 3 (ui/componenti/). Non dipende da niente. Usato da: ui/componenti/flusso-testata.ts, flusso-titolo.ts,
// flusso-interruttore.ts, flusso-pulsante.ts, flusso-casella.ts, flusso-nemesi.ts, ui/schermate/gestione-digitale.ts,
// ui/schermate/configurazione*.ts.

const SVG_44 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44" fill="none" stroke="currentColor" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';

// Due carte sovrapposte, due artigli nella carta davanti
export const ICONA_MAZZO_NEMESI = SVG_44
  + '<g transform="translate(22 22)"><g transform="scale(0.8261363636) translate(-22 -25)" stroke-width="1.9972489684">'
  + '<rect x="11" y="3" width="30" height="39" rx="3"/>'
  + '<path d="M3 10 V44 Q3 47 6 47 H33"/>'
  + '<path d="M18 28 Q20 16 24 11 L22 26 L18 33 Z M26 28 Q28 16 32 11 L30 26 L26 33 Z"/>'
  + '</g></g></svg>';

// Una carta, due frecce opposte, quattro lineette sopra
export const ICONA_ORDINE_TURNI = SVG_44
  + '<g transform="translate(22 22)"><g transform="scale(0.7902173913) translate(-26 -24)" stroke-width="2.0880330124">'
  + '<rect x="11" y="8" width="30" height="39" rx="3"/>'
  + '<path d="M15 17 H32 L27 12 M32 17 L27 22 M32 31 H15 L20 26 M15 31 L20 36" transform="translate(2.5 3.5)"/>'
  + '<path d="M11 1 H15 M19.67 1 H23.67 M28.33 1 H32.33 M37 1 H41"/>'
  + '</g></g></svg>';

// Contorno circolare con tre denti, cuore col segno + (leggermente più in basso del centro, come da design)
export const ICONA_CONTATORI_VITA = SVG_44
  + '<g transform="translate(22 22) scale(18.175)" stroke-width="0.090784044">'
  + '<path d="M 0.7071067812 0.7071067812 A 1 1 0 1 1 0.7071067812 -0.7071067812 L 0.7071067812 -0.5567764363 '
  + 'L 0.8191520443 -0.5735764364 A 1 1 0 0 1 0.9063077870 -0.4226182617 L 0.8457233587 -0.3078181290 '
  + 'A 0.9 0.9 0 0 1 0.8863269777 -0.1562833599 L 0.9925461516 -0.1218693434 A 1 1 0 0 1 0.9925461516 0.1218693434 '
  + 'L 0.8863269777 0.1562833599 A 0.9 0.9 0 0 1 0.8457233587 0.3078181290 L 0.9063077870 0.4226182617 '
  + 'A 1 1 0 0 1 0.8191520443 0.5735764364 L 0.7071067812 0.5567764363 L 0.7071067812 0.7071067812 Z"/>'
  + '<g transform="translate(0 0.0492857143)">'
  + '<path transform="translate(0 -0.055)" d="M 0 -0.28 C -0.12 -0.41 -0.21 -0.48 -0.32 -0.48 '
  + 'C -0.50 -0.48 -0.62 -0.31 -0.62 -0.12 C -0.62 0.055 -0.46 0.22 -0.30 0.36 C -0.17 0.48 -0.045 0.59 0 0.59 '
  + 'C 0.045 0.59 0.17 0.48 0.30 0.36 C 0.46 0.22 0.62 0.055 0.62 -0.12 C 0.62 -0.31 0.50 -0.48 0.32 -0.48 '
  + 'C 0.21 -0.48 0.12 -0.41 0 -0.28 Z"/>'
  + '<path d="M -0.17 0 H 0.17 M 0 -0.17 V 0.17"/>'
  + '</g></g></svg>';

// Linee e rombo sotto il titolo (le linee col colore dell'ornamento, il rombo oro: classi del CSS)
export const ORNAMENTO_TITOLO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 181 8" width="181" height="8" aria-hidden="true" focusable="false">'
  + '<path class="flusso-ornamento-linea" d="M0 4 H77 M104 4 H181" fill="none" stroke-width="0.8"/>'
  + '<path class="flusso-ornamento-rombo" d="M90.5 0 L94.5 4 L90.5 8 L86.5 4 Z"/></svg>';

// Interruttore acceso e bloccato: fondo, cursore a destra e lucchetto (colori dalle classi del CSS)
export const INTERRUTTORE_BLOCCATO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 25" width="44" height="25" aria-hidden="true" focusable="false">'
  + '<rect class="flusso-interruttore-fondo" x="0" y="0" width="44" height="25" rx="12.5"/>'
  + '<circle class="flusso-interruttore-cursore" cx="31" cy="12.5" r="9.5"/>'
  + '<g class="flusso-interruttore-lucchetto" fill="none" stroke-width="1.1"><rect x="27.5" y="11" width="7" height="6" rx="1"/>'
  + '<path d="M29 11 V8.5 A2 2 0 0 1 33 8.5 V11"/></g></svg>';

export const CHEVRON_DESTRA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" '
  + 'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5 L16 12 L9 19"/></svg>';

// Doppio chevron verso destra (cursore della Preparazione)
export const DOPPIO_CHEVRON_DESTRA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" '
  + 'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 5 L12 12 L5 19 M14 5 L21 12 L14 19"/></svg>';

// Chevron verso sinistra (Indietro): la stessa geometria del destro, riflessa
export const CHEVRON_SINISTRA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" '
  + 'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5 L8 12 L15 19"/></svg>';

// --- Configurazione (fase 2): icone approvate, geometrie senza modifiche, colore da `currentColor` ---

// Scatola (la stessa della Biblioteca)
export const ICONA_BOX = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
  + '<path d="M2.5 8 L12 3.5 L21.5 8 L12 12.5 Z M2.5 8 V16.5 L12 21 L21.5 16.5 V8 M12 12.5 V21 M7 5.85 L16.5 10.35"/></svg>';

// Tre artigli (la stessa della Biblioteca)
export const ICONA_NEMESI = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 56 56" fill="none" stroke="currentColor" stroke-width="2.7" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
  + '<path d="M5 32 Q9 13 19 3 Q13 20 14 29 L7 43 Z M19 32 Q23 13 33 3 Q27 20 28 29 L21 43 Z M33 32 Q37 13 47 3 Q41 20 42 29 L35 43 Z"/></svg>';

// Due dadi sovrapposti e ruotati. Il riempimento del dado davanti (classe flusso-dadi-fronte, variabile --icon-surface del CSS)
// serve solo a nascondere le linee del dado dietro
export const ICONA_DADI = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32" fill="none" stroke="currentColor" '
  + 'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
  + '<g transform="rotate(-13 23 23)"><rect x="7" y="7" width="32" height="32" rx="5"/>'
  + '<g fill="currentColor" stroke="none"><circle cx="15" cy="15" r="2"/><circle cx="23" cy="23" r="2"/><circle cx="31" cy="31" r="2"/></g></g>'
  + '<g transform="rotate(12 41 41)"><rect class="flusso-dadi-fronte" x="25" y="25" width="32" height="32" rx="5"/>'
  + '<g fill="currentColor" stroke="none"><circle cx="33" cy="33" r="2"/><circle cx="49" cy="33" r="2"/><circle cx="41" cy="41" r="2"/>'
  + '<circle cx="33" cy="49" r="2"/><circle cx="49" cy="49" r="2"/></g></g></svg>';

// Lucchetto aperto (nemesi esterna compatibile)
export const ICONA_LUCCHETTO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 22" fill="none" stroke="currentColor" stroke-width="1.4" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
  + '<rect x="2" y="9" width="11" height="10" rx="2"/><path d="M5 9 V6 A4 4 0 0 1 13 6"/></svg>';

// Triangolo di avviso (Carte insufficienti)
export const ICONA_AVVISO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'
  + '<path d="M12 3 L22 21 H2 Z M12 9 V14"/><circle cx="12" cy="17" r="0.7" fill="currentColor" stroke="none"/></svg>';

// Spunta della casella (il colore della linea è quello del testo della casella: scuro su oro)
export const ICONA_SPUNTA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.6" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 7 L6 10 L12 3"/></svg>';

// X di chiusura: 14x14 px, spessore 1,7, estremità arrotondate
export const ICONA_X = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" '
  + 'stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"/></svg>';
