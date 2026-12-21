import { describe, expect, it } from 'vitest';
import { bugPatternId, moduleId, namespaceOf, skillId } from './ids';

describe('IDs', () => {
  it('baut namespaced IDs', () => {
    const pr = moduleId('pr');
    expect(skillId(pr, 'power-of-power')).toBe('pr.power-of-power');
    expect(bugPatternId('core', 'root-of-sum')).toBe('core/root-of-sum');
    expect(namespaceOf('pr.power-of-power')).toBe('pr');
    expect(namespaceOf('core/root-of-sum')).toBe('core');
  });

  it('lehnt ungültige Slugs ab', () => {
    expect(() => moduleId('Potenzen')).toThrow();
    expect(() => skillId(moduleId('pr'), 'a b')).toThrow();
  });
});
