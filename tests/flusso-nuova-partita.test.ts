// tests/flusso-nuova-partita.test.ts: lo stato temporaneo del flusso Nuova partita (fase 1: moduli digitali) e il tasto
// Indietro dalla fase 1. Prova: stato/flusso-nuova-partita.ts, ui/navigazione-stato.ts.
import { describe, expect, it } from 'vitest';
import { azzeraFlusso, MODULI_BLOCCATI, moduliDigitali } from '../src/stato/flusso-nuova-partita.ts';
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
