/** Micro-Skill-Graph „Differenzialgleichungen 1. Ordnung“. */
import type { SkillNode } from '@core/learning/types';
import { DG, dgBug as b, dgLab, dgSkill as s } from './ids';

const node = (n: Omit<SkillNode, 'moduleId' | 'tier'>): SkillNode => ({ moduleId: DG, tier: 1, ...n });
const FIELD = dgLab('field');

export const DG_SKILLS: readonly SkillNode[] = [
  node({ id: s('classify'), title: 'Differenzialgleichungen einordnen', canDo: 'bei \\(y\'\'+3y=\\sin x\\) Ordnung, linear und homogen erkennen', prerequisites: [], typicalBugs: [b('order-power'), b('x-nonlinear')] }),
  node({ id: s('check'), title: 'Lösung durch Einsetzen prüfen', canDo: 'prüfen, ob \\(2e^{3x}\\) die Gleichung \\(y\'=3y\\) löst', prerequisites: [], typicalBugs: [b('check-half')], labs: [FIELD] }),
  node({ id: s('separate'), title: 'Trennung der Variablen', canDo: '\\(y\'=x\\cdot y\\) lösen', prerequisites: [s('check')], typicalBugs: [b('not-separated'), b('constant-late'), b('constant-missing')], labs: [FIELD] }),
  node({ id: s('initial'), title: 'Anfangswert einsetzen', canDo: 'aus \\(y=C\\cdot e^{2x}\\) mit \\(y(0)=5\\) die eine passende Kurve finden', prerequisites: [s('separate')], typicalBugs: [b('start-is-c')], labs: [FIELD] }),
  node({ id: s('homogeneous'), title: 'Lineare homogene Gleichung', canDo: '\\(y\'+2y=0\\) auf einen Blick lösen', prerequisites: [s('separate')], typicalBugs: [b('sign-lost')] }),
  node({ id: s('variation'), title: 'Variation der Konstanten', canDo: '\\(y\'+y=x\\) lösen', prerequisites: [s('homogeneous')], typicalBugs: [b('variation-stop'), b('c-not-divided')] }),
  node({ id: s('ansatz'), title: 'Störansatz', canDo: '\\(y\'+2y=6\\) ohne Integral lösen', prerequisites: [s('homogeneous')], typicalBugs: [b('stationary'), b('resonance')] }),
  node({ id: s('apply'), title: 'Abkühlen, Bremsen, Laden', canDo: 'ausrechnen, wann der Kaffee trinkbar ist', prerequisites: [s('initial')], typicalBugs: [b('room-forgotten'), b('straight-line')], labs: [FIELD] }),
];
