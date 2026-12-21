/**
 * Jede Wissenskarte wird maschinell geprüft: Aussage auf dem Gültigkeitsbereich,
 * Notwendigkeit der Bedingung, jeder Herleitungsschritt, Vollständigkeit.
 */
import { describe, expect, it } from 'vitest';
import { CORE_BUG_PATTERNS } from '@core/cas/bugs/library';
import { CORE_TARGET_FORMS } from '@core/cas/target-forms';
import { counterexampleForPattern, isDerivable, verifyLaw } from '@core/knowledge/verify';
import { createRegistry } from '@core/plugin/registry';
import { powersRootsModule } from '..';
import { PR_BUG_PATTERNS } from '../bugs';
import { PR_LAWS } from '.';

describe('Wissenskarten Potenzen & Wurzeln', () => {
  it.each(PR_LAWS.map((l) => [`${l.code} ${l.title}`, l] as const))('%s ist korrekt und vollständig', (_name, law) => {
    expect(verifyLaw(law)).toEqual([]);
  });

  it('Herleitungsmodus ist für die algebraisch herleitbaren Gesetze verfügbar', () => {
    const derivable = PR_LAWS.filter(isDerivable).map((l) => l.code);
    expect(derivable).toEqual(expect.arrayContaining(['F1', 'F2', 'F3', 'F5', 'F6', 'F7', 'F8', 'F10', 'F11', 'F12']));
  });

  it('jedes Fehlermuster hat einen automatischen Zahlen-Gegenbeweis für seine „falsche Regel“', () => {
    for (const p of [...CORE_BUG_PATTERNS, ...PR_BUG_PATTERNS]) {
      expect(counterexampleForPattern(p), p.id).toBeDefined();
    }
  });

  it('Registry: Verweise gültig, kein Zirkelschluss, Rückwärts-Links', () => {
    const reg = createRegistry({ bugPatterns: CORE_BUG_PATTERNS, targetForms: CORE_TARGET_FORMS });
    reg.register(powersRootsModule);
    expect(reg.validate()).toEqual([]);
    expect(reg.allLaws()).toHaveLength(PR_LAWS.length);
    expect(reg.consequencesOf('pr/quotient-same-base' as never).map((l) => l.code)).toEqual(expect.arrayContaining(['F1', 'F2']));
    expect(reg.lawsForRule('pr/product-same-base' as never)[0]?.code).toBe('P1');
    expect(reg.lawsForBug('pr/missing-absolute' as never)[0]?.code).toBe('D2');
  });

  it('erkennt einen Zirkelschluss', () => {
    const reg = createRegistry({ bugPatterns: CORE_BUG_PATTERNS, targetForms: CORE_TARGET_FORMS });
    const broken = PR_LAWS.map((l) => (l.code === 'P1' ? { ...l, derivedFrom: [...l.derivedFrom, 'pr/power-of-power' as never] } : l));
    reg.register({ ...powersRootsModule, laws: broken });
    expect(reg.validate().map((i) => i.code)).toContain('cyclic-derivation');
  });

  it('eine falsche Aussage würde auffallen', () => {
    const p1 = PR_LAWS.find((l) => l.code === 'P1')!;
    const wrong = { ...p1, statement: 'a^m\\cdot a^n=a^{m\\cdot n}' as never };
    expect(verifyLaw(wrong).map((i) => i.message)).toContain('Aussage gilt auf dem Gültigkeitsbereich nicht');
  });
});
