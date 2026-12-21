import { describe, expect, it } from 'vitest';
import { registry } from '../registry';
import { skillMap } from './skill-map';

describe('Lernlandkarte', () => {
  it('jeder Skill steht rechts von seinen Voraussetzungen im selben Bereich', () => {
    for (const m of registry.modules()) {
      const map = skillMap(m.manifest.id);
      expect(map.nodes).toHaveLength(m.skills.length);
      const col = new Map(map.nodes.map((n) => [n.skill.id, n.col]));
      for (const e of map.edges) expect(col.get(e.from)!).toBeLessThan(col.get(e.to)!);
    }
  });
});
