// tests/flusso-nuova-partita.test.ts: lo stato temporaneo del flusso Nuova partita (fase 1: moduli digitali, fase 2:
// Configurazione) e il tasto Indietro dalle prime due fasi. Prova: stato/flusso-nuova-partita.ts, ui/navigazione-stato.ts.
import { describe, expect, it } from 'vitest';
import {
  azzeraFlusso, configurazione, iniziaConfigurazione, MODULI_BLOCCATI, moduliDigitali, riallineaBoxAllaCollezione
} from '../src/stato/flusso-nuova-partita.ts';
import { cosaChiudeIndietro } from '../src/ui/navigazione-stato.ts';

describe('flusso Nuova partita, fase 1', () => {
  it('i tre moduli partono accesi e bloccati', () => {
    expect(moduliDigitali).toEqual({ nemesisDeck: true, turnOrder: true, lifeCounters: true });
    expect(MODULI_BLOCCATI).toBe(true);
  });

  it('azzeraFlusso rimette i moduli come all\'inizio', () => {
    moduliDigitali.turnOrder = false;
    azzeraFlusso();
    expect(moduliDigitali.turnOrder).toBe(true);
  });

  it('Indietro dalla fase 1 torna al menu iniziale', () => {
    const nessuno = { finestre: 0, annullaSospeso: false, pescaCarta: false, schermiCollezione: 0, scarti: false };
    expect(cosaChiudeIndietro(nessuno, 'gestione-digitale')).toBe('menu');
  });
});

describe('flusso Nuova partita, fase 2', () => {
  const collezione = new Set(['1', '4']);

  it('le scelte di partenza si prendono una volta sola per flusso', () => {
    azzeraFlusso();
    iniziaConfigurazione({ players: 3, mode: 'expedition', collezione, ultimiBox: ['4'] });
    expect(configurazione.players).toBe(3);
    expect(configurazione.mode).toBe('expedition');
    expect([...configurazione.boxPartita]).toEqual(['4']);
    configurazione.players = 2;
    iniziaConfigurazione({ players: 4, mode: 'standard', collezione, ultimiBox: null });
    expect(configurazione.players).toBe(2);
    expect(configurazione.mode).toBe('expedition');
  });

  it('senza ultimi Box si parte da tutta la collezione; niente nemesi e casella esterne spenta', () => {
    azzeraFlusso();
    iniziaConfigurazione({ players: 1, mode: 'standard', collezione, ultimiBox: null });
    expect([...configurazione.boxPartita].sort()).toEqual(['1', '4']);
    expect(configurazione.nemesiUid).toBeNull();
    expect(configurazione.selezioneLibera).toBe(false);
  });

  it('se la collezione cambia i Box usciti si tolgono e non se ne aggiunge nessuno; se non resta niente, tutta la collezione', () => {
    azzeraFlusso();
    iniziaConfigurazione({ players: 1, mode: 'standard', collezione: new Set(['1', '4']), ultimiBox: null });
    riallineaBoxAllaCollezione(new Set(['4', '5']));
    expect([...configurazione.boxPartita]).toEqual(['4']);
    riallineaBoxAllaCollezione(new Set(['5', '6']));
    expect([...configurazione.boxPartita].sort()).toEqual(['5', '6']);
  });

  it('azzeraFlusso cancella le scelte della Configurazione', () => {
    configurazione.nemesiUid = 'x';
    configurazione.selezioneLibera = true;
    azzeraFlusso();
    expect(configurazione.inizializzata).toBe(false);
    expect(configurazione.nemesiUid).toBeNull();
    expect(configurazione.selezioneLibera).toBe(false);
    expect(configurazione.boxPartita.size).toBe(0);
  });

  it('Indietro dalla Configurazione torna alla fase 1', () => {
    const nessuno = { finestre: 0, annullaSospeso: false, pescaCarta: false, schermiCollezione: 0, scarti: false };
    expect(cosaChiudeIndietro(nessuno, 'configurazione')).toBe('gestione-digitale');
  });
});
