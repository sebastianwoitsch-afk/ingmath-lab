/** Themenkarte Potenzen: Zählen von Faktoren, alle fünf Gesetze, Null- und negative Exponenten. */
import type { TopicSheet } from '@core/knowledge/sheet';
import { PR, prSkill } from '../ids';
import { L, tex } from '../knowledge/helpers';
import { POWERS_ENGINEERING, POWERS_EVERYDAY } from './powers-life';

const r = String.raw;

export const POWERS_SHEET: TopicSheet = {
  id: 'pr/powers',
  moduleId: PR,
  title: 'Potenzen',
  icon: '🧫',
  minutes: 15,
  skills: [prSkill('power-definition'), prSkill('product-same-base'), prSkill('quotient-same-base'), prSkill('power-of-power'), prSkill('same-exponent'), prSkill('zero-negative-exponent'), prSkill('mixed-simplification')],
  lead: r`Eine Potenz ist die Kurzschreibweise für wiederholtes Malnehmen. Alle Potenzgesetze musst du nicht auswendig lernen – du kannst sie dir durch Zählen der Faktoren jederzeit selbst herleiten.`,
  sections: [
    {
      id: 'idea',
      title: '1. Worum geht es?',
      forSkills: [prSkill('power-definition')],
      blocks: [
        {
          kind: 'analogy',
          title: 'Zellen, die sich teilen',
          picture: r`Eine Zelle teilt sich jede Stunde in zwei. Nach einer Stunde sind es 2, dann 4, dann 8. Der Exponent zählt, **wie oft verdoppelt wurde** – nicht, wie viele Zellen da sind.`,
          map: [
            ['jede Stunde verdoppeln', r`Basis 2`],
            ['5 Stunden', r`Exponent 5`],
            ['Zellen nach 5 Stunden', r`\(2^5=32\)`],
            ['noch keine Teilung: eine Zelle', r`\(2^0=1\)`],
            ['erst 3 Stunden, dann noch 4', r`\(2^3\cdot2^4=2^7\)`],
            ['eine Stunde früher: halb so viele', r`\(2^{-1}=\frac12\)`],
          ],
          limit: r`Bei \(2^{-1}\) gibt es keine halbe Zelle, das Bild wird hier zur reinen Rechnung „zurückspulen heißt teilen“. Und negative Basen wie \((-2)^3\) haben gar kein Zellbild.`,
        },
        { kind: 'p', text: r`Malnehmen ist die Abkürzung für wiederholtes Plus, Potenzieren die Abkürzung für wiederholtes Mal:` },
        {
          kind: 'table',
          head: ['Kurz', 'Ausgeschrieben', 'Ergebnis'],
          rows: [
            [r`\(5\cdot3\)`, r`\(3+3+3+3+3\)`, '15'],
            [r`\(3^5\)`, r`\(3\cdot3\cdot3\cdot3\cdot3\)`, '243'],
          ],
        },
        { kind: 'note', tone: 'warn', text: r`\(3^5\) ist **nicht** \(3\cdot5\). Der Exponent ist kein Faktor, er ist ein Zähler.` },
      ],
    },
    {
      id: 'prereq',
      title: '2. Was du schon kennen musst',
      blocks: [
        {
          kind: 'list',
          items: [
            r`**Reihenfolge:** Klammer vor Potenz vor Punkt vor Strich. \(2\cdot3^2=2\cdot9=18\), nicht \(6^2\).`,
            r`**Minus mal Minus:** \((-2)\cdot(-2)=4\).`,
            r`**Brüche kürzen:** gleiche Faktoren oben und unten streichen, \(\frac{3\cdot x}{x}=3\) für \(x\neq0\).`,
          ],
        },
      ],
    },
    {
      id: 'definition',
      title: '3. Definition und Schreibweisen',
      blocks: [
        { kind: 'formula', latex: tex`a^n=a\cdot a\cdot\ldots\cdot a`, law: L('def-power') },
        { kind: 'p', text: r`\(a\) heißt **Basis**, \(n\) heißt **Exponent** oder Hochzahl, \(a^n\) heißt **Potenz**. Es stehen genau n Faktoren da. Gesprochen: „a hoch n“.` },
        {
          kind: 'list',
          items: [
            r`\(a^1=a\): ein einzelner Faktor. Darum ist \(x\cdot x^3=x^1\cdot x^3\).`,
            r`\(a^2\) heißt „a Quadrat“, weil es die Fläche eines Quadrats ist; \(a^3\) heißt Kubikzahl, weil es das Volumen eines Würfels ist.`,
          ],
        },
        { kind: 'h', text: 'Das Minus: Klammer oder keine?' },
        { kind: 'p', text: r`Der Exponent gehört nur zu dem, was **direkt** davor steht. Mit Klammer wird das Minus mit malgenommen, ohne Klammer kommt es erst am Schluss dazu.` },
        {
          kind: 'table',
          head: ['Aufgabe', 'Bedeutung', 'Ergebnis'],
          rows: [
            [r`\((-2)^4\)`, r`\((-2)\cdot(-2)\cdot(-2)\cdot(-2)\)`, r`\(16\)`],
            [r`\(-2^4\)`, r`\(-(2\cdot2\cdot2\cdot2)\)`, r`\(-16\)`],
            [r`\((-2)^3\)`, r`\((-2)\cdot(-2)\cdot(-2)\)`, r`\(-8\)`],
          ],
        },
        { kind: 'p', text: r`**Merke:** Bei negativer Basis macht ein gerader Exponent das Ergebnis positiv, ein ungerader lässt es negativ.` },
      ],
    },
    {
      id: 'zero-negative',
      title: '4. Null und negative Exponenten',
      forSkills: [prSkill('zero-negative-exponent')],
      blocks: [
        { kind: 'p', text: r`Was soll „null Faktoren“ oder „minus zwei Faktoren“ bedeuten? Geh die Treppe hinunter: Mit jeder Stufe wird der Exponent um 1 kleiner und das Ergebnis **durch die Basis geteilt**.` },
        {
          kind: 'table',
          head: [r`\(2^3\)`, r`\(2^2\)`, r`\(2^1\)`, r`\(2^0\)`, r`\(2^{-1}\)`, r`\(2^{-2}\)`, r`\(2^{-3}\)`],
          rows: [['8', '4', '2', '1', r`\(\frac12\)`, r`\(\frac14\)`, r`\(\frac18\)`]],
        },
        { kind: 'p', text: r`Das Muster lässt keine Wahl: Nach 8, 4, 2 kommt 1. So ist \(a^0=1\) festgelegt, damit alle Gesetze weiter gelten.` },
        { kind: 'formula', latex: tex`a^0=1`, law: L('zero-exponent'), check: 'identity', domain: { a: 'R*' } },
        { kind: 'formula', latex: tex`a^{-n}=\frac{1}{a^n}`, law: L('negative-exponent'), check: 'identity', domain: { a: 'R*', n: 'N+' } },
        { kind: 'p', text: r`Ein negativer Exponent heißt „**Kehrwert**“, nicht „negative Zahl“: \(2^{-3}=\frac18\), und das ist positiv. Beides gilt für \(a\neq0\), weil man durch 0 nicht teilen darf.` },
        { kind: 'h', text: 'Bei Brüchen: umdrehen' },
        { kind: 'formula', latex: tex`\left(\frac{a}{b}\right)^{-n}=\left(\frac{b}{a}\right)^n`, law: L('reciprocal-fraction'), check: 'identity', domain: { a: 'R*', b: 'R*', n: 'N+' } },
        { kind: 'steps', title: r`\(\left(\frac23\right)^{-2}\)`, steps: [{ latex: tex`\left(\frac{2}{3}\right)^{-2}` }, { latex: tex`\left(\frac{3}{2}\right)^2`, why: 'Bruch umdrehen, Minus weg' }, { latex: tex`\frac{9}{4}` }] },
      ],
    },
    {
      id: 'laws',
      title: '5. Die fünf Potenzgesetze',
      blocks: [
        { kind: 'p', text: r`Vor jedem Gesetz steht dieselbe Frage: **Was ist gleich – die Basis oder der Exponent?** Ist nichts gleich, gibt es keine Abkürzung.` },
      ],
    },
    {
      id: 'same-base',
      title: '5a. Gleiche Basis: malnehmen und teilen',
      forSkills: [prSkill('product-same-base'), prSkill('quotient-same-base')],
      blocks: [
        { kind: 'h', text: 'Malnehmen: Exponenten addieren' },
        { kind: 'formula', latex: tex`a^m\cdot a^n=a^{m+n}`, law: L('product-same-base'), check: 'identity', domain: { a: 'R+' } },
        { kind: 'p', text: r`Zähl die Faktoren: \(a^3\cdot a^4=\underbrace{a\cdot a\cdot a}_{3}\cdot\underbrace{a\cdot a\cdot a\cdot a}_{4}=a^7\). Im Bild: erst 3 Stunden wachsen, dann noch 4.` },
        { kind: 'steps', title: r`\(2^3\cdot2^4\)`, steps: [{ latex: tex`2^3\cdot 2^4` }, { latex: tex`2^{3+4}`, why: 'Basis bleibt, Exponenten addieren' }, { latex: tex`2^7` }, { latex: tex`128` }] },
        { kind: 'h', text: 'Teilen: Exponenten subtrahieren' },
        { kind: 'formula', latex: tex`\frac{a^m}{a^n}=a^{m-n}`, law: L('quotient-same-base'), check: 'identity', domain: { a: 'R+' } },
        { kind: 'p', text: r`Kürzen ist nichts anderes: \(\frac{a^5}{a^2}=\frac{a\cdot a\cdot a\cdot a\cdot a}{a\cdot a}=a^3\). Zwei Faktoren unten streichen zwei oben.` },
        { kind: 'steps', title: r`\(\frac{x^2}{x^5}\)`, domain: { x: 'R*' }, steps: [{ latex: tex`\frac{x^2}{x^5}` }, { latex: tex`x^{2-5}`, why: 'oben minus unten' }, { latex: tex`x^{-3}` }, { latex: tex`\frac{1}{x^3}`, why: 'Kehrwert' }] },
      ],
    },
    {
      id: 'power-of-power',
      title: '5b. Potenz einer Potenz',
      forSkills: [prSkill('power-of-power')],
      blocks: [
        { kind: 'formula', latex: tex`\left(a^m\right)^n=a^{m\cdot n}`, law: L('power-of-power'), check: 'identity', domain: { a: 'R+' } },
        { kind: 'p', text: r`\((a^3)^2\) heißt: zwei Päckchen mit je drei Faktoren, zusammen sechs. **Päckchen zählt man mit Mal.**` },
        { kind: 'steps', title: r`\((x^3)^4\)`, steps: [{ latex: tex`\left(x^3\right)^4` }, { latex: tex`x^{3\cdot 4}`, why: 'Exponenten malnehmen' }, { latex: tex`x^{12}` }] },
        { kind: 'note', tone: 'tip', text: r`Verwechslungsgefahr: \(a^3\cdot a^2=a^5\) (plus), aber \((a^3)^2=a^6\) (mal). Im Zweifel ausschreiben und zählen.` },
      ],
    },
    {
      id: 'same-exponent',
      title: '5c. Gleicher Exponent',
      forSkills: [prSkill('same-exponent')],
      blocks: [
        { kind: 'formula', latex: tex`a^n\cdot b^n=\left(a\cdot b\right)^n`, law: L('same-exponent-product'), check: 'identity', domain: { a: 'R+', b: 'R+' } },
        { kind: 'formula', latex: tex`\frac{a^n}{b^n}=\left(\frac{a}{b}\right)^n`, law: L('same-exponent-quotient'), check: 'identity', domain: { a: 'R+', b: 'R+' } },
        { kind: 'p', text: r`Umsortieren genügt: \(a^3\cdot b^3=(ab)\cdot(ab)\cdot(ab)=(ab)^3\). Das Gesetz funktioniert in beide Richtungen – mal zusammenfassen, mal auflösen.` },
        { kind: 'steps', title: r`Kopfrechnen: \(2^4\cdot5^4\)`, steps: [{ latex: tex`2^4\cdot 5^4` }, { latex: tex`\left(2\cdot 5\right)^4`, why: 'gleicher Exponent' }, { latex: tex`10^4` }, { latex: tex`10000` }] },
        { kind: 'steps', title: r`Auflösen: \((3x)^2\)`, steps: [{ latex: tex`\left(3x\right)^2` }, { latex: tex`3^2\cdot x^2`, why: 'jeder Faktor bekommt den Exponenten' }, { latex: tex`9x^2` }] },
      ],
    },
    {
      id: 'methods',
      title: '6. Verfahren: gemischte Terme vereinfachen',
      forSkills: [prSkill('mixed-simplification')],
      blocks: [
        {
          kind: 'list',
          ordered: true,
          items: [
            r`**Klammern auflösen:** Potenz einer Potenz und gleicher Exponent.`,
            r`**Sortieren:** Zahlen zu Zahlen, x zu x, y zu y.`,
            r`**Zusammenfassen:** gleiche Basis, Exponenten addieren oder subtrahieren.`,
            r`**Aufräumen:** negative Exponenten als Bruch schreiben.`,
          ],
        },
        { kind: 'steps', title: 'Klammer und Bruch', domain: { x: 'R*' }, steps: [{ latex: tex`\frac{\left(2x^3\right)^2}{4x^4}` }, { latex: tex`\frac{4x^6}{4x^4}`, why: 'Klammer auflösen' }, { latex: tex`x^{6-4}`, why: '4 kürzen, Exponenten abziehen' }, { latex: tex`x^2` }] },
        { kind: 'steps', title: 'Negative Exponenten', domain: { x: 'R*', y: 'R*' }, steps: [{ latex: tex`\frac{x^5\cdot y^{-2}}{x^2\cdot y}` }, { latex: tex`x^{5-2}\cdot y^{-2-1}`, why: 'je Basis: oben minus unten' }, { latex: tex`x^3\cdot y^{-3}` }, { latex: tex`\frac{x^3}{y^3}`, why: 'Kehrwert' }] },
        { kind: 'h', text: 'Verschiedene Basen? Gleich machen!' },
        { kind: 'steps', title: r`\(\frac{8^2}{4^2}\cdot2\)`, steps: [{ latex: tex`\frac{8^2}{4^2}\cdot 2` }, { latex: tex`\frac{\left(2^3\right)^2}{\left(2^2\right)^2}\cdot 2`, why: '8 = 2³, 4 = 2²' }, { latex: tex`\frac{2^6}{2^4}\cdot 2`, why: 'Potenz einer Potenz' }, { latex: tex`2^{6-4+1}` }, { latex: tex`8` }] },
      ],
    },
    {
      id: 'mistakes',
      title: '7. Typische Fehler',
      blocks: [
        { kind: 'p', text: r`Diese „Regeln“ gibt es nicht. Prüf im Zweifel mit kleinen Zahlen nach:` },
        { kind: 'wrong', wrong: tex`a^m+a^n=a^{m+n}`, instance: tex`2^2+2^3=2^5`, counter: r`\(4+8=12\), aber \(2^5=32\). Für Plus gibt es kein Potenzgesetz, nur Ausklammern:`, right: tex`a^2+a^3=a^2\cdot\left(1+a\right)` },
        { kind: 'wrong', wrong: tex`\left(a+b\right)^2=a^2+b^2`, instance: tex`\left(3+4\right)^2=3^2+4^2`, counter: r`\(7^2=49\), aber \(9+16=25\)`, right: tex`\left(a+b\right)^2=a^2+2ab+b^2` },
        { kind: 'wrong', wrong: tex`a^m\cdot a^n=a^{m\cdot n}`, instance: tex`2^2\cdot 2^3=2^6`, counter: r`\(4\cdot8=32=2^5\), aber \(2^6=64\)`, right: tex`a^2\cdot a^3=a^5` },
        { kind: 'wrong', wrong: tex`a^{-n}=-a^n`, instance: tex`2^{-2}=-4`, counter: r`Der Kehrwert von 4 ist \(\frac14\), und der ist positiv.`, right: tex`a^{-2}=\frac{1}{a^2}`, domain: { a: 'R*' } },
        { kind: 'wrong', wrong: tex`2x^3=\left(2x\right)^3`, instance: tex`2\cdot 2^3=\left(2\cdot 2\right)^3`, counter: r`\(x=2\): \(2\cdot8=16\), aber \(4^3=64\). Ohne Klammer gehört die 3 nur zum x.`, right: tex`\left(2x\right)^3=8x^3` },
      ],
    },
    {
      id: 'tricks',
      title: '8. Kopfrechentricks',
      blocks: [
        {
          kind: 'table',
          head: [r`\(n\)`, '2', '3', '4', '5', '6', '7', '8'],
          rows: [
            [r`\(2^n\)`, '4', '8', '16', '32', '64', '128', '256'],
            [r`\(3^n\)`, '9', '27', '81', '243', '729', '–', '–'],
            [r`\(5^n\)`, '25', '125', '625', '3125', '–', '–', '–'],
          ],
        },
        {
          kind: 'list',
          items: [
            r`**\(2^{10}\approx1000\):** genau 1024. Damit ist \(2^{20}\) etwa eine Million.`,
            r`**2 und 5 zu Zehnern machen:** \(2^4\cdot5^6=(2\cdot5)^4\cdot5^2=10^4\cdot25=250\,000\).`,
            r`**Quadrate mit 5 am Ende:** \(35^2\): \(3\cdot4=12\), dahinter 25, also 1225.`,
            r`**Große Exponenten zerlegen:** \(3^6=(3^3)^2=27^2=729\).`,
          ],
        },
      ],
    },
    {
      id: 'life',
      title: '9. Im Alltag und in der Technik',
      blocks: [{ kind: 'p', text: r`Zum Aufklappen, vom Leichten zum Schweren.` }, { kind: 'h', text: 'Aus dem Alltag' }, ...POWERS_EVERYDAY, { kind: 'h', text: 'Aus der Technik' }, ...POWERS_ENGINEERING],
    },
    {
      id: 'faded',
      title: '10. Schritt für Schritt selbst',
      blocks: [
        { kind: 'p', text: r`Rechne die fehlenden Zeilen erst auf Papier, dann decke sie auf. Von Beispiel zu Beispiel fehlt mehr.` },
        { kind: 'faded', title: 'Eine Zeile fehlt', task: r`Vereinfache \(\frac{x^7}{x^2\cdot x^3}\).`, hide: 1, domain: { x: 'R*' }, steps: [{ latex: tex`\frac{x^7}{x^2\cdot x^3}` }, { latex: tex`\frac{x^7}{x^5}`, why: 'unten addieren' }, { latex: tex`x^2`, why: 'oben minus unten' }] },
        { kind: 'faded', title: 'Zwei Zeilen fehlen', task: r`Vereinfache \((3x^2)^3\cdot x\).`, hide: 2, steps: [{ latex: tex`\left(3x^2\right)^3\cdot x` }, { latex: tex`3^3\cdot\left(x^2\right)^3\cdot x`, why: 'jeder Faktor hoch 3' }, { latex: tex`27\cdot x^6\cdot x`, why: 'Potenz einer Potenz' }, { latex: tex`27x^7`, why: 'x ist x¹' }] },
        { kind: 'faded', title: 'Drei Zeilen fehlen', task: r`Berechne \(6^4:3^4\cdot2^{-1}\).`, hide: 3, steps: [{ latex: tex`\frac{6^4}{3^4}\cdot 2^{-1}` }, { latex: tex`2^4\cdot 2^{-1}`, why: 'gleicher Exponent: 6 : 3 = 2' }, { latex: tex`2^3`, why: '4 + (−1)' }, { latex: tex`8` }] },
      ],
    },
    {
      id: 'quiz',
      title: '11. Mini-Übung',
      blocks: [
        {
          kind: 'quiz',
          items: [
            { q: r`\((-3)^2=\,?\) und \(-3^2=\,?\)`, answer: tex`9\text{ und }-9`, check: tex`\left(-3\right)^2+\left(-3^2\right)=0`, ask: r`\left(-3\right)^2: 9 ; -3^2: -9` },
            { q: r`\(5^0+5^{-1}=\,?\)`, answer: tex`1+\frac{1}{5}=\frac{6}{5}`, check: tex`5^0+5^{-1}=\frac{6}{5}`, ask: r`\frac{6}{5}` },
            { q: r`\(a^4\cdot a\cdot a^2=\,?\)`, answer: tex`a^7`, check: tex`a^4\cdot a\cdot a^2=a^7`, ask: r`a^7` },
            { q: r`\(\left(10^3\right)^2=\,?\)`, answer: tex`10^6=1\,000\,000`, check: tex`\left(10^3\right)^2=1000000`, ask: r`1000000 @pow` },
            { q: r`\(2^5\cdot5^5=\,?\)`, answer: tex`10^5=100\,000`, check: tex`2^5\cdot 5^5=100000`, ask: r`100000 @pow` },
            { q: r`\(\left(\frac12\right)^{-3}=\,?\)`, answer: tex`2^3=8`, check: tex`\left(\frac{1}{2}\right)^{-3}=8`, ask: r`8` },
          ],
        },
      ],
    },
    {
      id: 'summary',
      title: '12. Auf einen Blick',
      blocks: [
        {
          kind: 'box',
          lines: [tex`a^m\cdot a^n=a^{m+n}`, tex`\frac{a^m}{a^n}=a^{m-n}`, tex`\left(a^m\right)^n=a^{m\cdot n}`, tex`a^n\cdot b^n=(a\cdot b)^n`, tex`\frac{a^n}{b^n}=\left(\frac{a}{b}\right)^n`, tex`a^0=1\qquad a^{-n}=\frac{1}{a^n}\quad(a\neq0)`],
        },
      ],
    },
  ],
  facts: [tex`3^5=243`, tex`\left(-2\right)^4=16`, tex`-2^4=-16`, tex`\left(-2\right)^3=-8`, tex`3^6=729`, tex`5^5=3125`, tex`2^8=256`, tex`2^4\cdot 5^6=250000`, tex`35^2=1225`, tex`2^{10}=1024`],
};
