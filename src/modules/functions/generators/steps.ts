/** Auswahl zu Ablesefehlern (p30): Steigung, Verwandlungen, Einsetzen, Wachstumsrate, Umkehren. */
import { which, WHICH } from '@core/learning/generator/which';
import { bugPatternId } from '@core/ids';
import { fnBug as b, fnGen, fnSkill } from '../ids';
import { m, type Spec } from './common';

const readTermGen: Spec = {
  id: fnGen('read-term'),
  title: 'Steigung, Startwert, Nullstelle am Term',
  skills: [fnSkill('linear')],
  difficulties: [1, 2, 3],
  provokes: [b('slope-first-number'), b('zero-vs-intercept')],
  ...WHICH,
  makeCore(rng, d) {
    const a = rng.int(2, 5);
    const t = a * rng.int(2, 4);
    if (d <= 1)
      return which(rng, `Eine Taxifahrt kostet ${m(`f(x)=${t}+${a}x`)} Euro für x Kilometer. Wie groß ist die Steigung?`, [`${a}`, `Mit jedem Kilometer kommen ${a} € dazu. Die Steigung ist die Zahl vor dem x.`],
        [[`${t}`, `Das ist der Grundpreis. Er steht vorn, ändert sich aber nicht mit den Kilometern.`, b('slope-first-number')], [`${t + a}`, `Das ist der Preis für genau einen Kilometer.`]], 'Die Steigung ist die Zahl vor dem x, egal wo sie steht.', 'Welche Zahl ist die Steigung?');
    if (d === 2)
      return which(rng, `Ein Tank läuft leer: ${m(`f(x)=${t}-${a}x`)} Liter nach x Minuten. Wie groß ist die Steigung?`, [`-${a}`, `Jede Minute werden es ${a} Liter weniger.`],
        [[`${t}`, 'Das ist der Inhalt am Anfang, nicht die Änderung je Minute.', b('slope-first-number')], [`${a}`, 'Der Tank wird leerer. Das Minus gehört zur Steigung.']], 'Zur Zahl vor dem x gehört auch ihr Vorzeichen.', 'Welche Zahl ist die Steigung?');
    return which(rng, `Ein Tank läuft leer: ${m(`f(x)=${t}-${a}x`)} Liter nach x Minuten. Wann ist er leer?`, [`x=${t / a}`, `Leer heißt f(x) = 0, also ${t} = ${a}x.`],
      [[`x=${t}`, `${t} ist f(0), der Inhalt am Anfang. Gesucht ist die Zeit, zu der f(x) = 0 ist.`, b('zero-vs-intercept')], [`x=${t * a}`, `Hier wurde malgenommen. Frag, wie oft ${a} Liter in ${t} Liter stecken.`]], 'Die Nullstelle ist das x mit f(x) = 0. f(0) ist der Startwert.', 'Welcher Zeitpunkt stimmt?');
  },
};

const moveGraphGen: Spec = {
  id: fnGen('move-graph'),
  title: 'Spiegeln, stauchen, schieben',
  skills: [fnSkill('transformations')],
  difficulties: [2, 3, 4],
  provokes: [b('mirror-axis'), b('stretch-x-confused'), b('phase-c-not-cb')],
  ...WHICH,
  makeCore(rng, d) {
    if (d === 2) {
      const [x, y] = [rng.int(1, 6), rng.int(1, 6) + 6];
      const outer = rng.chance(0.5);
      const [up, side] = [`(${x}\\mid -${y})`, `(-${x}\\mid ${y})`];
      return which(rng, `Der Punkt ${m(`(${x}\\mid ${y})`)} liegt auf dem Graphen von f. Welcher Punkt liegt auf dem Graphen von ${m(outer ? 'g(x)=-f(x)' : 'g(x)=f(-x)')}?`, [outer ? up : side, outer ? 'Das Minus steht vor f(x), also dreht sich die Höhe um: Spiegelung an der x-Achse.' : 'Das Minus steht beim x, also werden links und rechts getauscht: Spiegelung an der y-Achse.'],
        [[outer ? side : up, outer ? 'So sähe f(−x) aus. Hier steht das Minus vor dem ganzen f(x).' : 'So sähe −f(x) aus. Hier steht das Minus beim x.', b('mirror-axis')], [`(-${x}\\mid -${y})`, 'Hier wurde beides umgedreht. Es gibt aber nur ein Minus.']], 'Minus außen: oben und unten tauschen. Minus innen: links und rechts tauschen.', 'Welcher Punkt stimmt?');
    }
    const k = rng.int(2, 4);
    if (d === 3) {
      const z = k * rng.int(2, 4);
      return which(rng, `Der Graph von f hat seinen Hochpunkt bei x = ${z}. Wo liegt der Hochpunkt von ${m(`g(x)=f(${k}x)`)}?`, [`x=${z / k}`, `${k}x muss ${z} ergeben, das passiert schon bei x = ${z / k}.`],
        [[`x=${k * z}`, `Mal ${k} im Inneren macht den Graphen schmaler, nicht breiter. Alles passiert früher.`, b('stretch-x-confused')], [`x=${z}`, 'Das gilt, wenn die Zahl vor f(x) steht. Sie steht aber beim x.']], 'Ein Faktor beim x staucht: Alle x-Werte werden durch ihn geteilt.', 'Welche Stelle stimmt?');
    }
    const c = rng.int(1, 5);
    return which(rng, `Der Graph von ${m(`f(x)=(${k}x)^2`)} wird verschoben. Heraus kommt ${m(`g(x)=(${k}x-${k * c})^2`)}. Wie weit wurde verschoben?`, [`§um ${c} nach rechts`, `Ausklammern: ${k}x − ${k * c} = ${k}(x − ${c}). Der Scheitel liegt bei x = ${c}.`],
      [[`§um ${k * c} nach rechts`, `Setz x = ${k * c} ein: Die Klammer wird ${k * k * c - k * c}, nicht 0. Klammere erst die ${k} aus.`, b('phase-c-not-cb')], [`§um ${c} nach links`, 'x minus eine Zahl schiebt nach rechts.', b('shift-direction')]], 'Erst den Faktor vor dem x ausklammern, dann die Verschiebung ablesen.', 'Welche Verschiebung stimmt?');
  },
};

const insertTermGen: Spec = {
  id: fnGen('insert-term'),
  title: 'Einen Term einsetzen: f(x + 3)',
  skills: [fnSkill('composition')],
  difficulties: [1, 3],
  provokes: [b('composition-order')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, k] = [rng.int(2, 6), rng.int(2, 5)];
    if (d <= 1)
      return which(rng, `Eine quadratische Platte mit der Kante x hat die Fläche ${m('f(x)=x^2')}. Jetzt wird die Kante um ${a} länger.`, [`f(x+${a})=\\left(x+${a}\\right)^2`, `Überall, wo x stand, steht jetzt x + ${a}, mit Klammer.`],
        [[`f(x+${a})=x^2+${a}`, `So wird nur die Fläche um ${a} größer, nicht die Kante länger.`, b('composition-order')], [`f(x+${a})=x^2+${a * a}`, `Beim Ausmultiplizieren fehlt das Mittelglied ${2 * a}x.`, bugPatternId('core', 'binomial-missing-cross-term')]], 'Der ganze Term kommt an die Stelle von x.');
    return which(rng, `Eine Werkstatt berechnet ${m(`f(x)=${k}x+${a}`)} Euro für x Teile. Es kommen 3 Teile dazu.`, [`f(x+3)=${k}x+${3 * k + a}`, `${k} · (x + 3) + ${a}: Auch die 3 neuen Teile kosten je ${k} €.`],
      [[`f(x+3)=${k}x+${a + 3}`, `Hier wurden 3 € dazugezählt. Es sind aber 3 Teile zu je ${k} €.`, b('composition-order')], [`f(x+3)=${k}x+${3 * k}`, `Die ${a} € Grundpreis fehlen.`]], 'Der ganze Term kommt an die Stelle von x, und die Zahl davor gilt für ihn als Ganzes.');
  },
};

const rateFromFactorGen: Spec = {
  id: fnGen('rate-from-factor'),
  title: 'Abkühlen: Faktor oder k?',
  skills: [fnSkill('bounded-growth')],
  difficulties: [3, 4],
  provokes: [b('factor-k-confused')],
  ...WHICH,
  makeCore(rng, d) {
    const [S, gap] = [rng.pick([18, 20, 22]), rng.pick([40, 50, 60])];
    const [q, Q1] = rng.pick([[0.9, '0{,}9'], [0.8, '0{,}8'], [0.7, '0{,}7']] as const);
    const drop = Math.round((1 - q) * 100);
    const plainQ = Q1.replace('{,}', ',');
    const k = String(Number((-Math.log(q)).toFixed(3))).replace('.', ',');
    return d <= 3
      ? which(rng, `Tee kühlt in einem ${S} °C warmen Zimmer ab. Der Abstand zur Zimmertemperatur ist am Anfang ${gap} °C und schrumpft jede Minute auf das ${plainQ}-Fache.`, [`f(t)=${S}+${gap}\\cdot e^{\\ln(${Q1})\\cdot t}`, `e hoch ln ${plainQ} ist genau ${plainQ}, der Faktor je Minute.`],
          [[`f(t)=${S}+${gap}\\cdot e^{${Q1}\\cdot t}`, `e hoch ${plainQ} ist größer als 1. Der Tee würde immer heißer.`, b('factor-k-confused')], [`f(t)=${S + gap}\\cdot ${Q1}^t`, `So würde sich der Tee immer mehr 0 °C nähern. Er wird aber nie kälter als das Zimmer.`]], 'In die Hochzahl gehört k = ln q, nicht der Faktor q.')
      : which(rng, `Der Abstand zur Raumtemperatur sinkt jede Minute um ${drop} %. In ${m(`f(t)=${S}+${gap}\\cdot e^{-k\\cdot t}`)} ist k gesucht.`, [`k=-\\ln(${Q1})`, `Aus e^(−k) = ${plainQ} folgt k = −ln ${plainQ} ≈ ${k}.`],
          [[`k=${Q1}`, `${plainQ} ist der Faktor je Minute. In der Hochzahl steht sein Logarithmus.`, b('factor-k-confused')], [`k=\\frac{${drop}}{100}`, `Das passt nur ungefähr. Genau ist es ${k}.`, b('factor-k-confused')]], 'e^(−k) ist der Faktor je Minute, also k = −ln q.');
  },
};

const undoFunctionGen: Spec = {
  id: fnGen('undo-function'),
  title: 'Umkehrfunktion einer bijektiven Funktion',
  skills: [fnSkill('bijective')],
  difficulties: [2, 4],
  provokes: [b('inverse-not-swapped')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, c] = [rng.int(2, 5), rng.int(1, 9)];
    if (d <= 2)
      return which(rng, `${m(`f(x)=${a}x+${c}`)} ist bijektiv, also gibt es eine Umkehrfunktion. Sie soll wieder von x abhängen.`, [`f^{-1}(x)=\\frac{x-${c}}{${a}}`, `Erst ${c} abziehen, dann durch ${a} teilen, dann x und y tauschen.`],
        [[`x=\\frac{y-${c}}{${a}}`, 'Das ist nach x aufgelöst, aber noch nicht getauscht.', b('inverse-not-swapped')], [`f^{-1}(x)=\\frac{1}{${a}x+${c}}`, 'Das ist der Kehrwert. Die Umkehrfunktion macht die Rechnung rückgängig.', b('inverse-reciprocal')]], 'Nach x auflösen, dann x und y tauschen.', 'Welche Zeile ist fertig und richtig?');
    return which(rng, `${m(`f:[0;\\infty)\\to[${c};\\infty),\\ f(x)=x^2+${c}`)} ist bijektiv. Die Umkehrfunktion soll wieder von x abhängen.`, [`f^{-1}(x)=\\sqrt{x-${c}}`, `Mit x ab ${c}, denn D und W tauschen die Plätze.`],
      [[`x=\\sqrt{y-${c}}`, 'Das ist nach x aufgelöst, aber noch nicht getauscht.', b('inverse-not-swapped')], [`f^{-1}(x)=-\\sqrt{x-${c}}`, 'Der Definitionsbereich von f hat nur Zahlen ab 0. Heraus muss also etwas Positives kommen.']], 'Nach x auflösen, dann x und y tauschen. D und W tauschen mit.', 'Welche Zeile ist fertig und richtig?');
  },
};

export const FN_STEP_GENERATORS: readonly Spec[] = [readTermGen, moveGraphGen, insertTermGen, rateFromFactorGen, undoFunctionGen];
