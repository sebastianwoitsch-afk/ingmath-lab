/**
 * Bausteine für „Welches Verfahren passt?“: erst entscheiden, dann rechnen. Jeder Weg zum Ziel gilt.
 * Ist er länger als nötig, sagt die App das dazu.
 */
import { again, tx } from '@core/learning/generator/ask';
import { choiceCore } from '@core/learning/generator/choice';
import type { RewriteRule } from '@core/cas/types';
import type { BugPatternId, GeneratorId, SkillId } from '@core/ids';
import type { ChoiceOption, DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { toLatex } from '@core/math/latex';
import type { Spec } from '../story';

export interface Method {
  readonly name: string;
  /** Woran man die passende Aufgabe erkennt. */
  readonly sign: string;
  /** Rückmeldung, wenn das Verfahren hier nicht passt. */
  readonly needs: string;
}
/** Fehlwahl mit eigener Rückmeldung (und Fehlermuster) statt des allgemeinen Satzes. */
export type Special = readonly [text: string, feedback: string, bug?: BugPatternId];

export interface Family<K extends string> {
  readonly right: K;
  readonly core: (rng: Rng, d: DifficultyLevel) => TaskCore | null;
  readonly rules: readonly RewriteRule[];
  /** Führt auch zum Ziel, dauert aber länger. */
  readonly longer?: Partial<Record<K, string>>;
  readonly wrong: readonly K[];
  readonly special?: Special;
}

/** Reine Entscheidungsaufgabe: hinsehen genügt. */
export interface Look {
  readonly term: string;
  readonly right: string;
  readonly why: string;
  readonly wrong: readonly Special[];
}

interface Chooser<K extends string> {
  readonly skill: SkillId;
  readonly id: GeneratorId;
  readonly pickId: GeneratorId;
  readonly title: string;
  readonly instruction: string;
  /** „Gleichung“ oder „Term“. */
  readonly thing: string;
  readonly methods: Readonly<Record<K, Method>>;
  readonly families: Readonly<Record<string, Family<K>>>;
  /** Welche Familien auf welcher Stufe vorkommen, mit der Stufe der Rechenaufgabe dahinter. */
  readonly levels: Readonly<Record<DifficultyLevel, readonly (readonly [family: string, inner: DifficultyLevel])[]>>;
  readonly looks: (rng: Rng) => Look;
  readonly bugs: readonly BugPatternId[];
  readonly policy: (d: DifficultyLevel) => NumberPolicy;
}

const LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
const LOOK_SHARE = 0.4;
const EXPLAIN = 'Erst hinsehen, dann rechnen: Die paar Sekunden am Anfang sparen dir oft mehrere Zeilen.';
const opt = ([text, feedback, bug]: Special): ChoiceOption => ({ text, feedback, correct: false, ...(bug ? { bug } : {}) });

export function chooserGenerators<K extends string>(c: Chooser<K>): readonly Spec[] {
  const names = Object.keys(c.families);

  const choose = (rng: Rng, d: DifficultyLevel): TaskCore | null => {
    const [name, inner] = rng.pick(c.levels[d]);
    const f = c.families[name]!;
    const core = f.core(rng, inner);
    if (!core) return null;
    const way = names.indexOf(name);
    const right = c.methods[f.right];
    const longer = Object.entries(f.longer ?? {}) as [K, string][];
    const options: ChoiceOption[] = [
      { text: right.name, correct: true, feedback: `Genau. ${right.sign}` },
      ...longer.map(([k, text]): ChoiceOption => ({ text: c.methods[k].name, correct: false, longer: true, feedback: `${text} Kürzer: ${right.name}. ${right.sign}` })),
      ...(f.special ? [opt(f.special)] : []),
      ...f.wrong.map((k) => opt([c.methods[k].name, c.methods[k].needs])),
    ];
    const { plain: _plain, targetShape: _shape, ...rest } = core;
    return {
      ...rest,
      instruction: c.instruction,
      domain: { ...core.domain, params: { ...(core.domain.params ?? {}), way } },
      guide: { labels: ['Verfahren', 'Rechnen'], before: { question: 'Welcher Weg führt am schnellsten zum Ziel?', options: rng.shuffle(options.slice(0, 4)), explanation: EXPLAIN } },
    };
  };

  const look = (rng: Rng): TaskCore => {
    const l = c.looks(rng);
    return choiceCore({
      instruction: `Erst hinsehen: ${tx(l.term)}`,
      question: 'Was stimmt hier?',
      options: rng.shuffle([{ text: l.right, correct: true, feedback: l.why }, ...l.wrong.map(opt)]),
      explanation: EXPLAIN,
    });
  };

  /** Umgekehrt gefragt: Zu welcher Aufgabe passt dieses Verfahren? */
  const reverse = (rng: Rng, d: DifficultyLevel): TaskCore | null => {
    const pool = rng.shuffle(c.levels[Math.min(d, 3) as DifficultyLevel]);
    const seen = new Set<K>();
    const picked: { f: Family<K>; latex: string }[] = [];
    for (const [name, inner] of pool) {
      const f = c.families[name]!;
      if (seen.has(f.right)) continue;
      const core = f.core(rng, inner);
      if (!core) return null;
      seen.add(f.right);
      picked.push({ f, latex: toLatex(core.start) });
    }
    if (picked.length < 3) return null;
    const [first, ...others] = picked as [(typeof picked)[0], ...typeof picked];
    const m = c.methods[first.f.right];
    return choiceCore({
      instruction: `Du willst dieses Verfahren üben: ${m.name}.`,
      question: `Bei welcher ${c.thing} ist es der schnellste Weg?`,
      options: rng.shuffle([
        { text: tx(first.latex), correct: true, feedback: m.sign },
        ...others.slice(0, 3).map((o): ChoiceOption => ({ text: tx(o.latex), correct: false, feedback: `Hier geht es schneller mit: ${c.methods[o.f.right].name}. ${c.methods[o.f.right].sign}` })),
      ]),
      explanation: m.sign,
    });
  };

  const base = { skills: [c.skill], modes: ['scratchpad'] as const, provokes: c.bugs, policy: c.policy };
  return [
    {
      ...base,
      id: c.id,
      title: c.title,
      difficulties: LEVELS,
      strategy: c.families[names[0]!]!.rules,
      strategyFor: (domain) => c.families[names[Number(domain.params?.way ?? 0)]!]!.rules,
      makeCore: (rng, d) => again((r) => (d === 5 && r.chance(LOOK_SHARE) ? look(r) : choose(r, d)))(rng),
    },
    { ...base, provokes: [], id: c.pickId, title: 'Verfahren umgekehrt', difficulties: [1, 2, 3], strategy: [], makeCore: (rng, d) => again((r) => reverse(r, d))(rng) },
  ];
}
