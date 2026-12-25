/** Aufgaben mehrerer Quellen so mischen, dass zu einem Skill möglichst nie zwei direkt aufeinander folgen. */
import type { PlannedItem } from '../types';

export function spread(core: readonly PlannedItem[], groups: readonly (readonly PlannedItem[])[]): PlannedItem[] {
  // Jede Quelle verteilt sich gleichmäßig über die Sitzung; bei Gleichstand zuerst Bekanntes zum Aufwärmen
  const at = [core, ...groups].flatMap((list, g) => list.map((item, i) => ({ item, pos: (i + 0.5) / list.length, g })));
  const rest = at.sort((a, b) => a.pos - b.pos || a.g - b.g).map((x) => x.item);
  const out: PlannedItem[] = [];
  while (rest.length) {
    const last = out.at(-1)?.skillId;
    const i = rest.findIndex((x) => x.skillId !== last);
    out.push(...rest.splice(Math.max(0, i), 1));
  }
  return out;
}
