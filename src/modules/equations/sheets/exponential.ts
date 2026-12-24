/** Themenkarte Exponentialgleichungen: Unbekannte im Exponenten, sechs Fälle mit Entscheidungshilfe. */
import type { TopicSheet } from '@core/knowledge/sheet';
import { fnSkill } from '../../functions/ids';
import { L as prLaw } from '../../powers-roots/knowledge/helpers';
import { EQ, eqSkill } from '../ids';
import { L, tex } from '../knowledge/helpers';
import { EXP_ENGINEERING, EXP_EVERYDAY } from './exponential-life';

const r = String.raw;

export const EXPONENTIAL_EQ_SHEET: TopicSheet = {
  id: 'eq/exponential',
  moduleId: EQ,
  title: 'Exponentialgleichungen',
  icon: '⏱️',
  minutes: 14,
  skills: [eqSkill('exp-equations')],
  related: [fnSkill('exp'), fnSkill('growth')],
  lead: r`Bei einer Exponentialgleichung steht die Unbekannte in der Hochzahl. Die Frage dahinter ist fast immer: „Wie lange dauert es, bis …?“`,
  sections: [
    {
      id: 'idea',
      title: '1. Worum geht es?',
      forSkills: [eqSkill('exp-equations')],
      blocks: [
        {
          kind: 'analogy',
          title: 'einen Film rückwärts anschauen',
          picture: r`Vorwärts ist es leicht: 3 Seerosen, jede Woche doppelt so viele – nach 4 Wochen sind es \(3\cdot2^4=48\). Rückwärts lautet die Frage: „Es sind 48. **Wie viele Wochen läuft der Film schon?**“ Du spulst in umgekehrter Reihenfolge zurück: erst das Mal 3 rückgängig machen, dann das Hoch.`,
          map: [
            ['Startbestand 3', r`Faktor vor der Potenz`],
            ['jede Woche verdoppeln', r`Basis 2`],
            ['gesuchte Wochen', r`\(x\) im Exponenten`],
            ['Film: es sind 48', r`\(3\cdot2^x=48\)`],
            ['Startbestand herausrechnen', r`\(2^x=16\)`],
            ['Verdopplungen zählen', r`\(x=\log_2 16=4\)`],
          ],
          limit: r`Zurückspulen klappt nur zu Beständen, die der Film überhaupt zeigt: \(3\cdot2^x\) ist immer positiv, also hat \(3\cdot2^x=-6\) keine Lösung. Und wenn zwei verschiedene Filme gemischt sind wie bei \(e^{2x}+e^x\), brauchst du einen Trick (Fall E).`,
        },
        {
          kind: 'table',
          head: ['Gleichung', 'x steht', 'Umkehrung'],
          rows: [
            [r`\(x^2=16\)`, 'in der Basis', 'Wurzel ziehen'],
            [r`\(2^x=16\)`, 'im Exponenten', 'Logarithmus'],
          ],
        },
      ],
    },
    {
      id: 'prereq',
      title: '2. Was du schon kennen musst',
      blocks: [
        { kind: 'p', text: r`Aus der Karte [[pr/logarithm|Logarithmus]] vor allem diese zwei Dinge:` },
        { kind: 'formula', latex: tex`\log_b x=y\iff b^y=x`, law: prLaw('def-log') },
        { kind: 'formula', latex: tex`\ln\left(b^x\right)=x\cdot\ln b`, law: prLaw('log-power'), check: 'identity', domain: { b: 'R+' } },
        { kind: 'p', text: r`Und Potenzgesetze zum Umschreiben: \(4^x=\left(2^2\right)^x=2^{2x}\), \(2^{x+3}=8\cdot2^x\).` },
      ],
    },
    {
      id: 'definition',
      title: '3. Wann gibt es eine Lösung?',
      blocks: [
        { kind: 'formula', latex: tex`b^x=c\iff x=\frac{\ln c}{\ln b}`, law: L('exp-equation') },
        { kind: 'p', text: r`Für \(b>0\), \(b\neq1\) gilt:` },
        {
          kind: 'list',
          items: [
            r`**\(c>0\): genau eine Lösung.** \(b^x\) wächst ständig oder fällt ständig und kommt deshalb an jedem positiven Wert genau einmal vorbei.`,
            r`**\(c\leq0\): keine Lösung.** Eine Potenz mit positiver Basis ist immer positiv. \(e^x=0\) und \(e^x=-2\) sind unlösbar, du kannst sofort \(L=\emptyset\) schreiben.`,
          ],
        },
        { kind: 'p', text: r`Aus „genau einmal“ folgt das wichtigste Werkzeug, der **Exponentenvergleich**: Ist \(b^u=b^v\), dann muss \(u=v\) sein.` },
        { kind: 'h', text: 'Welchen Logarithmus nehmen?' },
        { kind: 'p', text: r`Es ist egal, das Ergebnis ist dasselbe. Praktisch: **ln**, wenn e vorkommt, **lg**, wenn 10 vorkommt, \(\log_b\), wenn die Zahl eine Potenz von b ist.` },
      ],
    },
    {
      id: 'decide',
      title: '4. Welcher Weg passt?',
      blocks: [
        { kind: 'p', text: r`Schau dir die Gleichung an, bevor du rechnest:` },
        {
          kind: 'table',
          head: ['Du siehst …', 'Weg'],
          rows: [
            [r`beide Seiten Potenzen derselben Zahl: \(4^x=8\)`, '**A** Basis angleichen'],
            [r`eine Potenz, sonst Zahlen: \(5\cdot1{,}5^x=20\)`, '**B** freistellen, logarithmieren'],
            [r`e mit längerem Exponenten: \(e^{2x+1}=5\)`, '**C** ln, dann linear'],
            [r`zwei verschiedene Basen: \(2^{x+1}=3^x\)`, '**D** ln auf beiden Seiten'],
            [r`\(e^{2x}\) und \(e^x\) zusammen: \(e^{2x}-3e^x+2=0\)`, '**E** Substitution'],
            [r`mehrere Potenzen derselben Basis: \(2^{x+2}+2^x=40\)`, '**F** ausklammern'],
          ],
        },
      ],
    },
    {
      id: 'methods',
      title: '5. Die sechs Verfahren',
      blocks: [
        { kind: 'h', text: 'A – Basis angleichen' },
        { kind: 'p', text: r`Der schnellste Weg, wenn er geht: keine Logarithmen, exaktes Ergebnis.` },
        { kind: 'steps', title: r`\(4^x=8\)`, steps: [{ latex: tex`4^x=8` }, { latex: tex`2^{2x}=2^3`, why: '4 = 2², 8 = 2³' }, { latex: tex`2x=3`, why: 'Exponenten vergleichen' }, { latex: tex`x=\frac{3}{2}` }] },
        { kind: 'steps', title: r`\(3^{2x-1}=27\)`, steps: [{ latex: tex`3^{2x-1}=27` }, { latex: tex`2x-1=3`, why: '27 = 3³' }, { latex: tex`x=2` }] },
        { kind: 'h', text: 'B – Freistellen, dann logarithmieren' },
        { kind: 'steps', title: r`\(5\cdot1{,}5^x=20\)`, steps: [{ latex: tex`5\cdot 1{,}5^x=20` }, { latex: tex`1{,}5^x=4`, why: ':5' }, { latex: tex`x\cdot\ln 1{,}5=\ln 4`, why: 'ln, Exponent nach vorn' }, { latex: tex`x=\frac{\ln 4}{\ln 1{,}5}`, approx: '3.42' }] },
        { kind: 'h', text: 'C – e-Gleichung' },
        { kind: 'p', text: r`ln und e heben sich auf, übrig bleibt eine lineare Gleichung.` },
        { kind: 'steps', title: r`\(e^{2x+1}=5\)`, steps: [{ latex: tex`e^{2x+1}=5` }, { latex: tex`2x+1=\ln 5`, why: 'ln auf beiden Seiten' }, { latex: tex`2x=\ln 5-1` }, { latex: tex`x=\frac{\ln 5-1}{2}`, approx: '0.30' }] },
        { kind: 'h', text: 'D – Zwei verschiedene Basen' },
        { kind: 'p', text: r`ln auf beiden Seiten, Klammern nicht vergessen, dann alles mit x auf eine Seite und x ausklammern.` },
        { kind: 'steps', title: r`\(2^{x+1}=3^x\)`, steps: [{ latex: tex`2^{x+1}=3^x` }, { latex: tex`\left(x+1\right)\cdot\ln 2=x\cdot\ln 3`, why: 'ln, Potenzgesetz' }, { latex: tex`\ln 2=x\cdot\ln 3-x\cdot\ln 2`, why: 'ausmultiplizieren, sortieren' }, { latex: tex`\ln 2=x\cdot\left(\ln 3-\ln 2\right)`, why: 'x ausklammern' }, { latex: tex`x=\frac{\ln 2}{\ln 3-\ln 2}`, approx: '1.71' }] },
        { kind: 'h', text: 'E – Substitution' },
        { kind: 'p', text: r`\(e^{2x}\) ist \(\left(e^x\right)^2\). Setze \(u=e^x\), dann steht eine quadratische Gleichung da: \(u^2-3u+2=0\) mit \(u=1\) oder \(u=2\). Danach zurück zu x:` },
        { kind: 'steps', title: r`\(e^{2x}-3e^x+2=0\)`, steps: [{ latex: tex`e^{2x}-3\cdot e^x+2=0` }, { latex: tex`\left(e^x-1\right)\cdot\left(e^x-2\right)=0`, why: 'faktorisieren (oder pq-Formel)' }, { latex: tex`e^x=1\lor e^x=2` }, { latex: tex`x=0\lor x=\ln 2`, why: 'zurück zu x' }] },
        { kind: 'note', tone: 'warn', text: r`Kommt für u ein negativer Wert oder 0 heraus, entsteht daraus **keine** Lösung, denn \(e^x\) ist immer positiv.` },
        { kind: 'h', text: 'F – Ausklammern' },
        { kind: 'steps', title: r`\(2^{x+2}+2^x=40\)`, steps: [{ latex: tex`2^{x+2}+2^x=40` }, { latex: tex`4\cdot 2^x+2^x=40`, why: '2ˣ⁺² = 2²·2ˣ' }, { latex: tex`5\cdot 2^x=40`, why: 'zusammenfassen' }, { latex: tex`2^x=8`, why: ':5' }, { latex: tex`x=3` }] },
      ],
    },
    {
      id: 'mistakes',
      title: '6. Typische Fehler',
      blocks: [
        { kind: 'wrong', wrong: tex`3\cdot 2^x=6^x`, instance: tex`3\cdot 2^2=6^2`, counter: r`\(x=2\): \(3\cdot4=12\), aber \(36\). Die 3 gehört nicht zur Potenz, erst durch 3 teilen.`, right: tex`3^x\cdot 2^x=6^x` },
        { kind: 'wrong', wrong: tex`\ln\left(a+b\right)=\ln a+\ln b`, instance: tex`\ln\left(1+1\right)=\ln 1+\ln 1`, counter: r`\(\ln2\approx0{,}69\), aber \(0+0=0\). Darum bringt ln bei \(e^{2x}+e^x=6\) nichts – hier hilft Substitution.`, right: tex`\ln\left(a\cdot b\right)=\ln a+\ln b`, domain: { a: 'R+', b: 'R+' } },
        { kind: 'wrong', wrong: tex`\frac{\ln a}{\ln b}=\ln a-\ln b`, instance: tex`\frac{\ln 8}{\ln 2}=\ln 8-\ln 2`, counter: r`\(\frac{\ln8}{\ln2}=3\), aber \(\ln8-\ln2=\ln4\approx1{,}39\). Der Bruch bleibt ein Bruch.`, right: tex`\ln\frac{a}{b}=\ln a-\ln b`, domain: { a: 'R+', b: 'R+' } },
        { kind: 'wrong', wrong: tex`\ln\left(2\cdot e^x\right)=2x`, instance: tex`\ln\left(2\cdot e^1\right)=2\cdot 1`, counter: r`\(x=1\): \(\ln2+1\approx1{,}69\), nicht 2. Der Faktor wird zu einem Summanden.`, right: tex`\ln\left(2\cdot e^x\right)=\ln 2+x` },
        { kind: 'note', tone: 'tip', text: r`**Probe lohnt sich:** Setz den gerundeten Wert ein. Bei \(1{,}5^{3{,}42}\approx4\) siehst du sofort, dass es passt.` },
      ],
    },
    {
      id: 'tricks',
      title: '7. Kopfrechentricks',
      blocks: [
        {
          kind: 'list',
          items: [
            r`**Potenzen erkennen:** 8, 16, 32, 64 sind Zweierpotenzen; 27, 81, 243 Dreierpotenzen; 125, 625 Fünferpotenzen. Dann reicht Fall A.`,
            r`**Einschachteln:** \(3^x=20\) hat eine Lösung zwischen 2 und 3, weil \(9<20<27\).`,
            r`**Kleine Prozente:** \(\ln1{,}03\approx0{,}03\). Darum dauert Verdoppeln bei 3 % etwa \(\frac{0{,}69}{0{,}03}=23\) Jahre.`,
            r`**Exakt stehen lassen:** \(x=\frac{\ln5}{2}\) ist ein fertiges Ergebnis. Ohne Taschenrechner wird genau das erwartet.`,
          ],
        },
      ],
    },
    {
      id: 'life',
      title: '8. Im Alltag und in der Technik',
      blocks: [{ kind: 'p', text: r`Zum Aufklappen. Abbauraten und Verluste sind typische Annahmen.` }, { kind: 'h', text: 'Aus dem Alltag' }, ...EXP_EVERYDAY, { kind: 'h', text: 'Aus der Technik' }, ...EXP_ENGINEERING],
    },
    {
      id: 'faded',
      title: '9. Schritt für Schritt selbst',
      blocks: [
        { kind: 'p', text: r`Rechne die fehlenden Zeilen erst auf Papier, dann decke sie auf. Von Beispiel zu Beispiel fehlt mehr.` },
        { kind: 'faded', title: 'Eine Zeile fehlt', task: r`Löse \(9^x=27\).`, hide: 1, steps: [{ latex: tex`9^x=27` }, { latex: tex`3^{2x}=3^3`, why: 'gemeinsame Basis 3' }, { latex: tex`2x=3`, why: 'Exponenten vergleichen' }, { latex: tex`x=\frac{3}{2}` }] },
        { kind: 'faded', title: 'Zwei Zeilen fehlen', task: r`Löse \(4\cdot e^{5x}=28\).`, hide: 2, steps: [{ latex: tex`4\cdot e^{5x}=28` }, { latex: tex`e^{5x}=7`, why: ':4' }, { latex: tex`5x=\ln 7`, why: 'ln auf beiden Seiten' }, { latex: tex`x=\frac{\ln 7}{5}`, why: ':5', approx: '0.39' }] },
        { kind: 'faded', title: 'Vier Zeilen fehlen', task: r`Löse \(3^{x+1}-3^x=18\). (Welcher Fall ist das?)`, hide: 4, steps: [{ latex: tex`3^{x+1}-3^x=18` }, { latex: tex`3\cdot 3^x-3^x=18`, why: 'Fall F: 3ˣ⁺¹ = 3·3ˣ' }, { latex: tex`2\cdot 3^x=18` }, { latex: tex`3^x=9`, why: ':2' }, { latex: tex`x=2` }] },
      ],
    },
    {
      id: 'quiz',
      title: '10. Mini-Übung',
      blocks: [
        {
          kind: 'quiz',
          items: [
            { q: r`\(2^x=32\)`, answer: tex`x=5`, check: tex`2^5=32`, ask: r`x: 5` },
            { q: r`\(10^{x-1}=1000\)`, answer: tex`x-1=3,\ x=4`, check: tex`10^{4-1}=1000`, ask: r`x: 4` },
            { q: r`\(e^x=1\)`, answer: tex`x=0`, check: tex`e^0=1`, ask: r`x: 0` },
            { q: r`\(e^x=-3\)`, answer: tex`L=\emptyset`, ask: r`? keine Lösung / \(x=-\ln 3\) / \(x=\ln 3\)` },
            { q: r`\(7\cdot2^x=56\)`, answer: tex`2^x=8,\ x=3`, check: tex`7\cdot 2^3=56`, ask: r`x: 3` },
            { q: r`\(e^{3x}=10\)`, answer: tex`x=\frac{\ln 10}{3}`, check: tex`e^{3\cdot\frac{\ln 10}{3}}=10`, ask: r`x: \frac{\ln 10}{3}` },
          ],
        },
      ],
    },
    {
      id: 'summary',
      title: '11. Auf einen Blick',
      blocks: [
        { kind: 'box', lines: [tex`b^u=b^v\iff u=v`, tex`b^x=c\iff x=\frac{\ln c}{\ln b}\quad(c>0)`, tex`e^{kx}=c\iff x=\frac{\ln c}{k}`, tex`b^x>0\ \text{immer: }b^x=0\text{ und }b^x<0\text{ sind unlösbar}`, tex`e^{2x}=\left(e^x\right)^2\ \Rightarrow\ u=e^x`] },
        { kind: 'p', text: r`**Merksatz:** Erst freistellen, dann logarithmieren.` },
      ],
    },
  ],
  facts: [tex`3\cdot 2^4=48`, tex`\frac{\ln 16}{\ln 2}=4`, tex`2\cdot e^0-2=0`],
  numbers: [[tex`\ln 2`, '0.69'], [tex`\ln 4`, '1.39'], [tex`\ln 2+1`, '1.69'], [tex`1{,}5^{3{,}42}`, '4.0'], [tex`\ln 1{,}03`, '0.03'], [tex`\frac{0{,}69}{0{,}03}`, '23']],
};
