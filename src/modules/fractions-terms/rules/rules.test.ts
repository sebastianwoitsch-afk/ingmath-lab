import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { factorCommon } from './factor';

describe('Ausklammern ohne gemeinsamen Faktor', () => {
  it('lauter Nullen: keine Umformung, kein Absturz', () => {
    expect(factorCommon.apply(parseLatex('0+0'))).toEqual([]);
    expect(factorCommon.apply(parseLatex('3\\cdot 0-0'))).toEqual([]);
  });
});
