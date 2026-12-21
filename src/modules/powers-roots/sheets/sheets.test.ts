import { describe, expect, it } from 'vitest';
import { verifySheet } from '@core/knowledge/verify-sheet';
import { powersRootsModule } from '..';
import { LOGARITHM_SHEET } from './logarithm';

describe('Themenkarte Logarithmus', () => {
  it('jede Formel, jeder Rechenweg, jede falsche Regel und jede Zahl stimmt', () => {
    expect(verifySheet(LOGARITHM_SHEET)).toEqual([]);
  });

  it('verweist nur auf vorhandene Wissenskarten und Skills', () => {
    const laws = new Set(powersRootsModule.laws.map((l) => l.id));
    const skills = new Set(powersRootsModule.skills.map((s) => s.id));
    for (const s of LOGARITHM_SHEET.skills) expect(skills.has(s), s).toBe(true);
    for (const sec of LOGARITHM_SHEET.sections)
      for (const b of sec.blocks) if (b.kind === 'formula' && b.law) expect(laws.has(b.law), b.law).toBe(true);
  });

  it('eine falsche Formel würde auffallen', () => {
    const broken = { ...LOGARITHM_SHEET, facts: ['\\log_2 32=6' as never] };
    expect(verifySheet(broken).map((i) => i.message)).toContain('stimmt nicht: \\log_2 32=6');
  });
});
