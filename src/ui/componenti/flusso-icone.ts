// ui/componenti/flusso-icone.ts: le icone SVG del flusso Nuova partita, come approvate dal designer (scala e spessore già
// dentro i disegni: non si cambiano e non si usa vector-effect): le tre dei moduli digitali (44x44, 38 px visibili, linee
// 1,65 px), l'ornamento sotto il titolo, il chevron del pulsante principale e la X. Solo `currentColor`: il colore lo dà il CSS.
// Livello 3 (ui/componenti/). Non dipende da niente. Usato da: ui/componenti/flusso-testata.ts, flusso-titolo.ts,
// flusso-interruttore.ts, flusso-pulsante.ts, ui/schermate/gestione-digitale.ts.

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

// X di chiusura: 14x14 px, spessore 1,7, estremità arrotondate
export const ICONA_X = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" '
  + 'stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M1.5 1.5 L12.5 12.5 M12.5 1.5 L1.5 12.5"/></svg>';
