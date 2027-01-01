/** Dreiecke: Pythagoras, sin/cos/tan, Sinussatz und Kosinussatz. */
import { vgBug as B, vgGen, vgSkill } from '../ids';
import { ALL, ask, askExact, d, de, DEG, m, QUADS, rd, type Spec, TRIPLES, TWO, until, VALUES, ONE } from './common';
import * as Q from '@core/math/rational';

const S = (s: string) => [vgSkill(s)];
const T2 = 0.011;
const sin = (g: number) => Math.sin(g * DEG);
const cos = (g: number) => Math.cos(g * DEG);
const tan = (g: number) => Math.tan(g * DEG);

const pythag: Spec = {
  id: vgGen('pythag'), title: 'Seite im rechtwinkligen Dreieck', skills: S('pythagoras'), difficulties: ALL, provokes: [B('pythag-added')], ...VALUES,
  makeCore(rng, l) {
    if (l === 1) {
      const [a, b, c] = until(() => { const t = rng.pick(TRIPLES); const k = rng.pick([1, 2, 3]); return [t[0] * k, t[1] * k, t[2] * k] as const; });
      const what = rng.pick([`Ein Blech ist ${a * 10} mm breit und ${b * 10} mm hoch. Wie lang ist die Diagonale in cm?`, `Ein Blech ist ${a} cm breit und ${b} cm hoch. Wie lang ist die Diagonale in cm?`, `Ein Rasen ist ${a} m breit und ${b} m lang. Wie viele Meter läufst du, wenn du quer von Ecke zu Ecke gehst?`, `Ein Kran steht ${a} m neben der Last, der Ausleger endet ${b} m hoch. Wie lang ist das Seil schräg von der Spitze zur Last in Metern?`]);
      return ask({ instruction: what, find: [{ name: 'c', value: c, wrong: [[a + b, 'Das ist der Weg am Rand entlang. Quer ist es kürzer: Quadrate addieren, dann die Wurzel ziehen.', B('pythag-added')], [a * a + b * b, 'Das ist schon das Quadrat der Länge. Zieh noch die Wurzel.']] }], hints: ['Die beiden bekannten Seiten bilden den rechten Winkel. Ihre Quadrate ergeben zusammen das Quadrat der langen Seite.', m(`${a}^2+${b}^2=${a * a + b * b}`)], solution: `${m(`c=\\sqrt{${a}^2+${b}^2}=\\sqrt{${a * a + b * b}}=${c}`)}.` });
    }
    if (l === 2) {
      const [x, y, c] = until(() => { const t = rng.pick(TRIPLES); const k = rng.pick([1, 2, 3]); return [t[0] * k, t[1] * k, t[2] * k] as const; });
      const [b, a] = rng.chance(0.5) ? [x, y] : [y, x];
      const what = rng.pick([`Eine ${c} dm lange Leiter lehnt an der Wand, unten steht sie ${b} dm davon weg. Wie viele dm hoch reicht sie?`, `Ein Abspannseil ist ${c} m lang und ${b} m neben dem Mast im Boden verankert. Wie viele Meter hoch ist es befestigt?`, `Im rechtwinkligen Dreieck ist die längste Seite ${c} cm lang, eine andere ${b} cm. Wie lang ist die dritte in cm?`]);
      return ask({ instruction: what, find: [{ name: 'a', value: a, wrong: [[c - b, 'Die Längen selbst darfst du nicht abziehen, nur ihre Quadrate.', B('pythag-added')], [rd(Math.hypot(c, b), 2), 'So wäre die kurze Seite länger als die längste. Hier wird abgezogen.', B('leg-as-hyp')]] }], hints: ['Die lange Seite liegt dem rechten Winkel gegenüber, und die kennst du schon.', m(`a^2=${c}^2-${b}^2=${a * a}`)], solution: `${m(`a=\\sqrt{${c}^2-${b}^2}=\\sqrt{${a * a}}=${a}`)}.` });
    }
    if (l === 3) {
      const leg = rng.chance(0.5);
      const [p, q] = until(() => { const v = [rng.int(8, 60) / 10, rng.int(8, 60) / 10].sort((u, w) => w - u) as [number, number]; const r = leg ? v[0] ** 2 - v[1] ** 2 : v[0] ** 2 + v[1] ** 2; return v[0] - v[1] < 0.5 || Number.isInteger(Math.sqrt(rd(r * 100))) ? null : v; });
      const r = leg ? Math.sqrt(p * p - q * q) : Math.hypot(p, q);
      return ask({
        instruction: (leg ? `Ein ${m(d(p))} m langes Brett lehnt an einer ${m(d(q))} m hohen Mauerkante. Wie weit steht es unten von der Mauer weg, in Metern?` : `Ein Dachbalken überbrückt ${m(d(p))} m in der Breite und ${m(d(q))} m in der Höhe. Wie lang muss er sein, in Metern?`) + ` ${TWO}`,
        find: [{ name: leg ? 'a' : 'c', value: rd(r, 2), tolerance: T2, wrong: [[leg ? p - q : p + q, 'Erst die Quadrate, dann die Wurzel. Die Längen selbst rechnet man nicht zusammen.', B('pythag-added')], ...(leg ? [[rd(Math.hypot(p, q), 2), 'Das Brett ist die längste Seite. Zieh ab, statt zu addieren.', B('leg-as-hyp')] as const] : [])] }],
        hints: ['Such zuerst die längste Seite. Sie liegt dem rechten Winkel gegenüber.', m(leg ? `a^2=${d(p)}^2-${d(q)}^2` : `c^2=${d(p)}^2+${d(q)}^2`)],
        solution: `${m(`\\sqrt{${d(p)}^2${leg ? '-' : '+'}${d(q)}^2}=\\sqrt{${d(p * p + (leg ? -1 : 1) * q * q)}}\\approx ${d(r, 2)}`)}.`,
      });
    }
    if (l === 4) {
      const t = rng.pick(QUADS); const k = rng.pick([1, 10]); const [a, b, c, e] = [t[0] * k, t[1] * k, t[2] * k, t[3] * k]; const [x, y, z] = rng.shuffle([a, b, c]) as [number, number, number];
      return ask({ instruction: `Eine Kiste ist innen ${x} cm lang, ${y} cm breit und ${z} cm hoch. Wie lang darf ein dünner Stab höchstens sein, damit er schräg hineinpasst, in cm?`, find: [{ name: 'd', value: e, wrong: [[x + y + z, 'Das ist der Weg an den Kanten entlang.', B('pythag-added')], [rd(Math.hypot(x, y), 2), 'Das ist nur die Diagonale am Boden. Die Höhe kommt noch dazu.']] }], hints: ['Rechne zweimal Pythagoras: erst die Diagonale am Boden, dann mit der Höhe zusammen. Oder alle drei Quadrate auf einmal.', m(`d^2=${x}^2+${y}^2+${z}^2=${e * e}`)], solution: `${m(`d=\\sqrt{${x}^2+${y}^2+${z}^2}=\\sqrt{${e * e}}=${e}`)}. Die Diagonale am Boden steht im rechten Winkel zur Höhe, darum passt Pythagoras noch einmal.` });
    }
    const [h, half, s] = until(() => { const t = rng.pick(TRIPLES); const k = rng.pick([1, 2, 3]); const v = [t[0] * k, t[1] * k, t[2] * k] as const; return rng.chance(0.5) ? v : ([v[1], v[0], v[2]] as const); });
    return ask({ instruction: `Ein Hausgiebel ist unten ${2 * half} dm breit, beide Dachschrägen sind ${s} dm lang. Wie hoch ist der Giebel in dm, und wie groß ist seine Fläche in dm²?`, find: [{ name: 'h', value: h, wrong: [[rd(Math.hypot(s, half), 2), 'Die Dachschräge ist die längste Seite. Hier wird abgezogen.', B('leg-as-hyp')], [s - half, 'Nicht die Längen abziehen, sondern ihre Quadrate.', B('pythag-added')], [rd(Math.sqrt(Math.abs(s * s - 4 * half * half)), 2), 'Die Höhe teilt die Grundseite in zwei Hälften. Nimm nur die halbe Breite.']] }, { name: 'A', value: h * half, wrong: [[2 * h * half, 'Das wäre ein Rechteck. Ein Dreieck ist die Hälfte davon.']] }], hints: ['Zeichne die Höhe ein. Sie teilt das Dreieck in zwei gleiche rechtwinklige Dreiecke.', m(`h^2=${s}^2-${half}^2=${h * h}`)], solution: `${m(`h=\\sqrt{${s}^2-${half}^2}=${h}`)} und ${m(`A=\\frac{${2 * half}\\cdot ${h}}{2}=${h * half}`)}.` });
  },
};

const ratio: Spec = {
  id: vgGen('trig-ratio'), title: 'sin, cos und tan ablesen', skills: S('right-trig'), difficulties: [1, 2], provokes: [B('opp-adj-swapped')], ...VALUES,
  makeCore(rng, l) {
    const t = rng.pick(TRIPLES); const k = rng.int(1, 3); const [g, a] = (rng.chance(0.5) ? [t[0], t[1]] : [t[1], t[0]]).map((x) => x * k) as [number, number]; const h = t[2] * k;
    const f = (x: number, y: number) => Q.rat(x, y);
    const swap = 'Du hast Gegenkathete und Ankathete vertauscht. Die Gegenkathete berührt den Winkel nicht.';
    const flip = 'Der Bruch steht auf dem Kopf.';
    const rows = [
      { name: '\\sin\\alpha', value: f(g, h), wrong: [[f(a, h), swap, B('opp-adj-swapped')], [f(h, g), flip]] as const },
      { name: '\\cos\\alpha', value: f(a, h), wrong: [[f(g, h), swap, B('opp-adj-swapped')], [f(h, a), flip]] as const },
      { name: '\\tan\\alpha', value: f(g, a), wrong: [[f(a, g), swap, B('opp-adj-swapped')]] as const },
    ];
    return askExact({
      instruction: l === 1 ? `Ein rechtwinkliges Dreieck hat die Seiten ${g} cm, ${a} cm und ${h} cm. Der Winkel α liegt der ${g} cm langen Seite gegenüber. Gib sin α, cos α und tan α als Bruch an.` : `Ein rechtwinkliges Dreieck hat eine ${h} cm lange Hypotenuse. Die Ankathete von α ist ${a} cm lang. Rechne erst die Gegenkathete aus, dann sin α, cos α und tan α als Bruch.`,
      find: l === 1 ? rows : [{ name: '\\text{Gegenkathete}', value: g, wrong: [[h - a, 'Mit Pythagoras: Quadrate abziehen, dann Wurzel.']] }, ...rows],
      hints: ['Gegenkathete: liegt α gegenüber. Ankathete: liegt an α an. Hypotenuse: die längste.', `Hier ist die Gegenkathete ${g}, die Ankathete ${a} und die Hypotenuse ${h}.`],
      solution: `${m(`\\sin\\alpha=\\frac{${g}}{${h}}`)}, ${m(`\\cos\\alpha=\\frac{${a}}{${h}}`)}, ${m(`\\tan\\alpha=\\frac{${g}}{${a}}`)}. Gekürzt oder nicht, beides zählt.`,
    });
  },
};

const side: Spec = {
  id: vgGen('trig-side'), title: 'Seite oder Winkel berechnen', skills: S('right-trig'), difficulties: [2, 3, 4, 5], provokes: [B('opp-adj-swapped')], ...VALUES,
  makeCore(rng, l) {
    const swap = 'Hier sind Sinus und Kosinus vertauscht. Liegt die Seite dem Winkel gegenüber, gehört der Sinus dazu.';
    if (l === 2) {
      const [c, w, up] = [rng.int(2, 40), rng.pick([20, 25, 30, 35, 40, 50, 55, 60, 65, 70]), rng.chance(0.5)]; const v = c * (up ? sin(w) : cos(w));
      return ask({ instruction: `Ein ${c} m langer Kranausleger ist ${w}° gegen den Boden geneigt. ${up ? 'Wie hoch liegt seine Spitze über dem Drehpunkt' : 'Wie weit reicht er waagerecht'}, in Metern? ${TWO}`, find: [{ name: up ? 'h' : 'x', value: rd(v, 2), tolerance: T2, wrong: [[rd(c * (up ? cos(w) : sin(w)), 2), swap, B('opp-adj-swapped')], [rd(c / (up ? sin(w) : cos(w)), 2), 'Der Ausleger ist die längste Seite. Das Ergebnis muss kleiner sein als er.']] }], hints: ['Der Ausleger ist die Hypotenuse. Liegt die gesuchte Seite dem Winkel gegenüber oder an ihm an?', m(`${up ? '\\sin' : '\\cos'} ${w}°=\\frac{${up ? 'h' : 'x'}}{${c}}`)], solution: `${m(`${c}\\cdot ${up ? '\\sin' : '\\cos'} ${w}°\\approx ${d(v, 2)}`)} m.` });
    }
    if (l === 3) {
      const [h, w] = [rng.int(4, 60) / 2, rng.pick([5, 8, 10, 12, 15, 20, 30, 35, 40])]; const len = rng.chance(0.5); const v = len ? h / sin(w) : h / tan(w);
      return ask({ instruction: `Eine Rampe führt ${m(d(h))} m hoch und steigt mit ${w}°. ${len ? 'Wie lang ist die Fahrbahn der Rampe' : 'Wie viel Platz braucht sie am Boden'}, in Metern? ${TWO}`, find: [{ name: len ? 'c' : 'x', value: rd(v, 2), tolerance: T2, wrong: [[rd(len ? h / cos(w) : h * tan(w), 2), 'Schau noch einmal, welche Seite dem Winkel gegenüberliegt. Das ist hier die Höhe.', B('opp-adj-swapped')], [rd(len ? h * sin(w) : h / sin(w), 2), len ? 'Die Rampe ist länger als hoch. Du musst teilen, nicht malnehmen.' : 'Das ist die Länge der Fahrbahn, nicht der Platz am Boden.']] }], hints: ['Die Höhe ist die Gegenkathete. Welches Verhältnis verbindet sie mit der gesuchten Seite?', m(len ? `\\sin ${w}°=\\frac{${d(h)}}{c}` : `\\tan ${w}°=\\frac{${d(h)}}{x}`)], solution: `${m(`\\frac{${d(h)}}{${len ? '\\sin' : '\\tan'} ${w}°}\\approx ${d(v, 2)}`)} m.` });
    }
    if (l === 4) {
      const [a, g] = until(() => { const v = [rng.int(3, 40), rng.int(1, 30)] as const; return v[0] === v[1] ? null : v; }); const kind = rng.int(0, 2); const c = Math.hypot(a, g); const w = Math.atan2(g, a) / DEG;
      const text = [`Eine Treppe steigt auf ${a} dm Länge um ${g} dm. Wie steil ist sie, in Grad?`, `Ein Förderband ist ${m(d(c, 1))} m lang und hebt Kies ${g} m hoch. Wie viel Grad Neigung hat es?`, `Ein ${m(d(c, 1))} m langes Spannseil ist ${a} m neben dem Mast verankert. Welchen Winkel bildet es mit dem Boden, in Grad?`][kind]!;
      const val = [w, Math.asin(Math.min(1, g / rd(c, 1))) / DEG, Math.acos(Math.min(1, a / rd(c, 1))) / DEG][kind]!;
      return ask({ instruction: `${text} ${ONE}`, find: [{ name: '\\alpha', value: rd(val, 1), tolerance: 0.11, wrong: [[rd(90 - val, 1), 'Das ist der andere spitze Winkel, oben an der Spitze. Gegenkathete und Ankathete sind vertauscht.', B('opp-adj-swapped')]] }], hints: ['Zwei Seiten sind bekannt. Welches Verhältnis bilden sie, vom gesuchten Winkel aus gesehen?', m([`\\tan\\alpha=\\frac{${g}}{${a}}`, `\\sin\\alpha=\\frac{${g}}{${d(c, 1)}}`, `\\cos\\alpha=\\frac{${a}}{${d(c, 1)}}`][kind]!)], solution: `${m([`\\alpha=\\arctan\\left(\\frac{${g}}{${a}}\\right)`, `\\alpha=\\arcsin\\left(\\frac{${g}}{${d(c, 1)}}\\right)`, `\\alpha=\\arccos\\left(\\frac{${a}}{${d(c, 1)}}\\right)`][kind]!)}, rund ${de(val, 1)}°. Der Taschenrechner muss auf Grad stehen (D).` });
    }
    const [x, w, v] = until(() => { const t = [rng.int(5, 60), rng.int(20, 60), rng.int(5, 30)] as const; return t[1] > t[2] + 5 && t[1] + t[2] < 82 ? t : null; });
    const [up, more] = [x * tan(w), x * tan(w) + x * tan(v)];
    return ask({ instruction: `Du stehst am Fenster, ${x} m vor einem Kran. Die Spitze siehst du unter ${w}° nach oben, den Fuß unter ${v}° nach unten. Wie hoch liegt die Spitze über deinem Auge, und wie hoch ist der ganze Kran, in Metern? ${TWO}`, find: [{ name: 'h_1', value: rd(up, 2), tolerance: T2, wrong: [[rd(x / tan(w), 2), 'Die Höhe ist die Gegenkathete und steht beim Tangens oben.', B('opp-adj-swapped')]] }, { name: 'h', value: rd(more, 2), tolerance: 0.021, wrong: [[rd(x * tan(w + v), 2), 'Die Winkel darfst du nicht zusammenzählen. Rechne beide Höhen einzeln.']] }], hints: ['Die waagerechte Linie vom Auge zum Kran teilt ihn in zwei rechtwinklige Dreiecke.', `Oben ${m(`${x}\\cdot\\tan ${w}°`)}, unten ${m(`${x}\\cdot\\tan ${v}°`)}.`], solution: `${m(`${x}\\cdot\\tan ${w}°\\approx ${d(up, 2)}`)}, dazu ${m(`${x}\\cdot\\tan ${v}°\\approx ${d(more - up, 2)}`)}, zusammen ${de(more, 2)} m.` });
  },
};

const sineRule: Spec = {
  id: vgGen('sine-rule'), title: 'Sinussatz', skills: S('sine-cosine'), difficulties: [1, 2, 3], provokes: [B('sine-rule-flipped')], ...VALUES,
  makeCore(rng, l) {
    const [A, C] = until(() => { const v = [rng.int(5, 16) * 5, rng.int(5, 16) * 5] as const; const c = 180 - v[0] - v[1]; return v[0] === v[1] || c < 20 || Math.abs(sin(v[0]) - sin(v[1])) < 0.05 ? null : v; });
    const a = rng.int(4, 40); const b = (a * sin(C)) / sin(A);
    if (l === 1) return ask({ instruction: `In einem Dreieck ist ${m(`a=${a}`)} cm, ${m(`\\alpha=${A}°`)} und ${m(`\\beta=${C}°`)}. Wie lang ist b in cm? ${TWO}`, find: [{ name: 'b', value: rd(b, 2), tolerance: T2, wrong: [[rd((a * sin(A)) / sin(C), 2), 'Der Bruch steht auf dem Kopf. Der Sinus von β gehört nach oben, zu b.', B('sine-rule-flipped')], [rd((a * C) / A, 2), 'Nicht die Winkel selbst stehen im gleichen Verhältnis wie die Seiten, sondern ihre Sinuswerte.']] }], hints: ['Seite durch Sinus des Winkels gegenüber ist in einem Dreieck immer gleich.', m(`\\frac{b}{\\sin ${C}°}=\\frac{${a}}{\\sin ${A}°}`)], solution: `${m(`b=${a}\\cdot\\frac{\\sin ${C}°}{\\sin ${A}°}\\approx ${d(b, 2)}`)} cm.` });
    if (l === 2) {
      // Zur kleineren Seite gehört immer ein spitzer Winkel, die Lösung ist eindeutig.
      const [p, q, P] = until(() => { const v = [rng.int(6, 30), rng.int(4, 29), rng.int(6, 22) * 5] as const; return v[1] < v[0] - 1 ? v : null; });
      const be = Math.asin((q * sin(P)) / p) / DEG; const bad = (p * sin(P)) / q;
      return ask({ instruction: `In einem Dreieck ist ${m(`a=${p}`)} cm, ${m(`b=${q}`)} cm und ${m(`\\alpha=${P}°`)}. Wie groß ist β in Grad? ${ONE}`, find: [{ name: '\\beta', value: rd(be, 1), tolerance: 0.11, wrong: [[bad <= 1 ? rd(Math.asin(bad) / DEG, 1) : rd((P * p) / q, 1), 'Zur kürzeren Seite gehört der kleinere Winkel. Der Bruch steht auf dem Kopf.', B('sine-rule-flipped')], [rd((P * q) / p, 1), 'Nicht die Winkel stehen im Verhältnis der Seiten, sondern ihre Sinuswerte.']] }], hints: ['Stell den Sinussatz mit dem gesuchten Sinus nach oben auf.', m(`\\sin\\beta=\\frac{${q}\\cdot\\sin ${P}°}{${p}}`)], solution: `${m(`\\sin\\beta=\\frac{${q}\\cdot\\sin ${P}°}{${p}}\\approx ${d(sin(be), 4)}`)}, also β rund ${de(be, 1)}°. Weil b kürzer als a ist, kann β nicht stumpf sein.` });
    }
    const c = rng.int(5, 40) * 10; const G = 180 - A - C; const x = (c * sin(A)) / sin(G);
    return ask({ instruction: `Zwei Messpunkte am Ufer liegen ${c} m auseinander. Ein Baum am anderen Ufer erscheint am ersten Punkt unter ${m(`${C}°`)}, am zweiten unter ${m(`${A}°`)}, jeweils gemessen zur Uferlinie. Wie groß ist der Winkel am Baum in Grad, und wie weit ist der Baum vom ersten Punkt entfernt, in Metern? ${TWO}`, find: [{ name: '\\gamma', value: G, wrong: [[180 - G, 'Das ist die Summe der beiden anderen Winkel. Zieh sie von 180° ab.']] }, { name: 'x', value: rd(x, 2), tolerance: 0.06, wrong: [[rd((c * sin(G)) / sin(A), 2), 'Der Bruch steht auf dem Kopf. Zur bekannten Uferstrecke gehört der Winkel am Baum.', B('sine-rule-flipped')], [rd((c * sin(C)) / sin(G), 2), 'Das ist die Entfernung vom zweiten Punkt. Gegenüber der gesuchten Seite liegt der Winkel am zweiten Punkt.']] }], hints: ['Alle drei Winkel ergeben zusammen 180°. Die Uferstrecke liegt dem Winkel am Baum gegenüber.', m(`\\frac{x}{\\sin ${A}°}=\\frac{${c}}{\\sin ${G}°}`)], solution: `${m(`\\gamma=180°-${A}°-${C}°=${G}°`)}, dann ${m(`x=${c}\\cdot\\frac{\\sin ${A}°}{\\sin ${G}°}\\approx ${d(x, 2)}`)} m.` });
  },
};

const cosineRule: Spec = {
  id: vgGen('cosine-rule'), title: 'Kosinussatz', skills: S('sine-cosine'), difficulties: [2, 3, 4, 5], provokes: [B('cosine-sign')], ...VALUES,
  makeCore(rng, l) {
    const sides = () => until(() => { const v = [rng.int(3, 20), rng.int(3, 20)] as const; return v[0] === v[1] ? null : v; });
    if (l === 2 || l === 3) {
      const [a, b] = sides(); const w = l === 2 ? 60 : rng.pick([25, 35, 40, 50, 70, 75, 110, 120, 130]); const c = Math.sqrt(a * a + b * b - 2 * a * b * cos(w)); const bad = Math.sqrt(a * a + b * b + 2 * a * b * cos(w));
      return ask({ instruction: (l === 2 ? `Zwei Seiten eines Dreiecks sind ${a} cm und ${b} cm lang, dazwischen liegt ein Winkel von 60°. Wie lang ist die dritte Seite in cm?` : `Zwei Kranseile sind ${a} m und ${b} m lang und hängen am selben Haken. Zwischen ihnen liegt ein Winkel von ${w}°. Wie weit sind ihre oberen Enden auseinander, in Metern?`) + ` ${TWO}`, find: [{ name: 'c', value: rd(c, 2), tolerance: T2, wrong: [[rd(bad, 2), 'Die Korrektur wird abgezogen, nicht addiert.', B('cosine-sign')], [rd(Math.hypot(a, b), 2), 'Das wäre richtig, wenn der Winkel 90° hätte. Die Korrektur fehlt.']] }], hints: ['Erst wie bei Pythagoras, dann zweimal a mal b mal Kosinus abziehen.', m(`c^2=${a}^2+${b}^2-2\\cdot ${a}\\cdot ${b}\\cdot\\cos ${w}°`)], solution: `${m(`c^2\\approx ${d(c * c, 2)}`)}, also ${m(`c\\approx ${d(c, 2)}`)}.${w > 90 ? ' Bei einem stumpfen Winkel ist der Kosinus negativ. Die dritte Seite wird dadurch länger als bei 90°.' : ''}` });
    }
    if (l === 4) {
      const [a, b, c] = until(() => { const v = [rng.int(4, 16), rng.int(4, 16), rng.int(4, 20)] as const; const k = (v[0] ** 2 + v[1] ** 2 - v[2] ** 2) / (2 * v[0] * v[1]); return Math.abs(k) < 0.94 && Math.abs(k) > 0.03 ? v : null; });
      const k = (a * a + b * b - c * c) / (2 * a * b); const g = Math.acos(k) / DEG;
      return ask({ instruction: `Aus drei Stäben von ${a} dm, ${b} dm und ${c} dm wird ein Dreieck geschweißt. Wie groß ist der Winkel gegenüber dem ${c} dm langen Stab, in Grad? ${ONE}`, find: [{ name: '\\gamma', value: rd(g, 1), tolerance: 0.11, wrong: [[rd(180 - g, 1), 'Das Vorzeichen ist vertauscht. Oben steht: die Quadrate der anliegenden Seiten minus das Quadrat der Seite gegenüber.', B('cosine-sign')]] }], hints: ['Stell den Kosinussatz nach dem Kosinus um. Die Seite gegenüber dem Winkel wird oben abgezogen.', m(`\\cos\\gamma=\\frac{${a}^2+${b}^2-${c}^2}{2\\cdot ${a}\\cdot ${b}}`)], solution: `${m(`\\cos\\gamma\\approx ${d(k, 4)}`)}, also rund ${de(g, 1)}°.${k < 0 ? ' Negativer Kosinus heißt: Der Winkel ist größer als 90°.' : ''}` });
    }
    const [a, b] = sides(); const w = rng.pick([35, 40, 50, 55, 70, 80, 100, 110]); const c = Math.sqrt(a * a + b * b - 2 * a * b * cos(w)); const al = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / DEG;
    return ask({ instruction: `Ein Schiff fährt ${b} km, dreht und fährt dann ${a} km weiter. Zwischen den beiden Strecken liegt ein Winkel von ${w}°. Wie weit ist es jetzt vom Start entfernt, in km, und wie groß ist der Winkel am Start in Grad? Runde die Entfernung auf zwei Stellen, den Winkel auf eine.`, find: [{ name: 'c', value: rd(c, 2), tolerance: T2, wrong: [[rd(Math.sqrt(a * a + b * b + 2 * a * b * cos(w)), 2), 'Die Korrektur wird abgezogen, nicht addiert.', B('cosine-sign')], [a + b, 'So weit wäre es nur bei gerader Fahrt.']] }, { name: '\\alpha', value: rd(al, 1), tolerance: 0.21, wrong: [[rd(180 - al, 1), 'Mit dem Sinussatz bekommst du nur den spitzen Winkel, oder ein Vorzeichen ist vertauscht.', B('cosine-sign')], [rd(180 - w - al, 1), 'Das ist der Winkel am Ziel.']] }], hints: ['Erst die Entfernung mit dem Kosinussatz. Der Winkel am Start liegt der zweiten Strecke gegenüber.', `${m(`c^2=${a}^2+${b}^2-2\\cdot ${a}\\cdot ${b}\\cdot\\cos ${w}°`)}, danach ${m(`\\cos\\alpha=\\frac{${b}^2+c^2-${a}^2}{2\\cdot ${b}\\cdot c}`)}.`], solution: `${m(`c\\approx ${d(c, 2)}`)} km und α rund ${de(al, 1)}°. Mit dem Kosinussatz bekommst du auch stumpfe Winkel richtig heraus, mit dem Sinussatz musst du aufpassen.` });
  },
};

export const TRIANGLE_GENERATORS: readonly Spec[] = [pythag, ratio, side, sineRule, cosineRule];
