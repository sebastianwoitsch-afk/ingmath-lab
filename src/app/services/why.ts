/** Begründung „Warum dieser Schritt?“ zu einer Regel – aus dem Modul oder dem Kern. */
import { CORE_WHY } from '@core/cas/rules/why';
import { registry } from '../registry';

let map: Map<string, string> | undefined;

export function whyFor(ruleId: string | undefined): string | undefined {
  if (!ruleId) return undefined;
  if (!map) {
    map = new Map(Object.entries(CORE_WHY));
    for (const m of registry.modules()) for (const [k, v] of Object.entries(m.why ?? {})) map.set(k, v);
  }
  return map.get(ruleId);
}

/** „Wofür brauchst du das?“ zu einem Skill. */
export function practiceUse(skillId: string): string | undefined {
  for (const m of registry.modules()) {
    const u = m.uses?.[skillId];
    if (u) return u;
  }
  return undefined;
}
