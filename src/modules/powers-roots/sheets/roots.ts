/** Themenkarte Wurzeln: Umkehrung des Potenzierens, Wurzel als Potenz, Wurzelgesetze, Nenner rational machen. */
import type { TopicSheet } from '@core/knowledge/sheet';
import { PR, prSkill } from '../ids';
import { L, tex } from '../knowledge/helpers';
import { ROOTS_ENGINEERING, ROOTS_EVERYDAY } from './roots-life';

const r = String.raw;

export const ROOTS_SHEET: TopicSheet = {
  id: 'pr/roots',
  moduleId: PR,
  title: 'Wurzeln',
  icon: '🌱',
  minutes: 14,
  skills: [prSkill('root-definition'), prSkill('rational-exponent'), prSkill('root-laws'), prSkill('rationalize-denominator'), prSkill('pythagoras')],
  lead: r`Die Wurzel macht das Potenzieren rückgängig: „Welche Zahl hoch n ergibt a?“ Und weil jede Wurzel auch als Potenz geschrieben werden kann, gelten alle Potenzgesetze weiter.`,
  sections: [
    {
      id: 'idea',
      title: '1. Worum geht es?',
      forSkills: [prSkill('root-definition')],
      blocks: [
        {
          kind: 'analogy',
          title: 'vom Teppich zur Seitenlänge',
          picture: r`Ein quadratischer Teppich hat 9 m² Fläche. Wie lang ist eine Seite? Du suchst die Zahl, die **mit sich selbst** malgenommen 9 ergibt: 3. Genau das ist die Quadratwurzel.`,
          map: [
            ['Seite bekannt, Fläche gesucht', r`Quadrieren: \(3^2=9\)`],
            ['Fläche bekannt, Seite gesucht', r`Wurzel: \(\sqrt9=3\)`],
            ['Würfel: Volumen bekannt, Kante gesucht', r`\(\sqrt[3]{27}=3\)`],
            ['viermal so große Fläche', r`nur doppelte Seite: \(\sqrt{4\cdot9}=2\cdot3\)`],
            ['zwei Teppiche nebeneinander ergeben kein größeres Quadrat', r`\(\sqrt{9+16}\neq3+4\)`],
          ],
          limit: r`Eine Seitenlänge ist nie negativ, eine Lösung von \(x^2=9\) schon: Dort sind es \(3\) und \(-3\). Und für vierte Wurzeln gibt es keinen Körper mehr, da hilft nur die Frage „welche Zahl hoch 4?“.`,
        },
      ],
    },
    {
      id: 'prereq',
      title: '2. Was du schon kennen musst',
      blocks: [
        { kind: 'p', text: r`Die Quadratzahlen und ein paar Kubikzahlen solltest du erkennen, dann siehst du die meisten Wurzeln sofort:` },
        {
          kind: 'table',
          head: [r`\(n\)`, '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '15'],
          rows: [
            [r`\(n^2\)`, '4', '9', '16', '25', '36', '49', '64', '81', '100', '121', '144', '225'],
            [r`\(n^3\)`, '8', '27', '64', '125', '216', '343', '512', '729', '1000', '–', '–', '–'],
          ],
        },
        { kind: 'p', text: r`Außerdem die Potenzgesetze, vor allem dieses:` },
        { kind: 'formula', latex: tex`\left(a^m\right)^n=a^{m\cdot n}`, law: L('power-of-power'), check: 'identity', domain: { a: 'R+' } },
      ],
    },
    {
      id: 'definition',
      title: '3. Definition und Schreibweisen',
      blocks: [
        { kind: 'formula', latex: tex`\left(\sqrt[n]{a}\right)^n=a`, law: L('def-root') },
        { kind: 'p', text: r`\(n\) heißt **Wurzelexponent**, \(a\) heißt **Radikand**. Steht kein n da, ist die Quadratwurzel gemeint: \(\sqrt a=\sqrt[2]{a}\).` },
        {
          kind: 'list',
          items: [
            r`**Die Wurzel ist nie negativ:** \(\sqrt9=3\), nicht \(\pm3\). Das Zeichen \(\sqrt{\ }\) meint immer den nicht negativen Wert.`,
            r`**Unter einer geraden Wurzel darf nichts Negatives stehen:** \(\sqrt{-4}\) gibt es nicht, weil jede reelle Zahl mal sich selbst mindestens 0 ist.`,
            r`**Ungerade Wurzeln** gehen auch bei negativen Zahlen: \(\sqrt[3]{-8}=-2\), denn \((-2)^3=-8\).`,
          ],
        },
        { kind: 'h', text: 'Wurzel ziehen oder Gleichung lösen?' },
        { kind: 'p', text: r`Das wird am häufigsten verwechselt. \(\sqrt9\) ist **eine Zahl**, nämlich 3. Die **Gleichung** \(x^2=9\) fragt dagegen nach allen passenden Zahlen, und das sind zwei:` },
        { kind: 'steps', title: r`\(x^2=9\)`, steps: [{ latex: tex`x^2=9` }, { latex: tex`x=3\lor x=-3`, why: 'beide Vorzeichen prüfen' }] },
        { kind: 'h', text: 'Wurzel aus einem Quadrat' },
        { kind: 'formula', latex: tex`\sqrt{a^2}=\left|a\right|`, law: L('root-of-square'), check: 'identity', domain: { a: 'R' } },
        { kind: 'p', text: r`Der Betrag ist nötig: Für \(a=-5\) ist \(\sqrt{(-5)^2}=\sqrt{25}=5\), nicht \(-5\).` },
      ],
    },
    {
      id: 'as-power',
      title: '4. Wurzeln als Potenzen',
      forSkills: [prSkill('rational-exponent')],
      blocks: [
        { kind: 'p', text: r`Was könnte \(a^{\frac12}\) bedeuten? Probier es mit dem Potenzgesetz aus: \(\left(a^{\frac12}\right)^2=a^{\frac12\cdot2}=a^1=a\). Eine Zahl, die quadriert \(a\) ergibt, ist aber genau \(\sqrt a\).` },
        { kind: 'formula', latex: tex`\sqrt[n]{a}=a^{\frac{1}{n}}`, law: L('root-as-power'), check: 'identity', verifyAs: tex`\sqrt[3]{a}=a^{\frac{1}{3}}`, domain: { a: 'R+' } },
        { kind: 'formula', latex: tex`a^{\frac{m}{n}}=\sqrt[n]{a^m}=\left(\sqrt[n]{a}\right)^m`, law: L('rational-exponent'), check: 'identity', verifyAs: tex`a^{\frac{2}{3}}=\left(\sqrt[3]{a}\right)^2`, domain: { a: 'R+' } },
        { kind: 'p', text: r`Merkhilfe: **Der Nenner ist die Wurzel, der Zähler die Potenz.** Im Kopf zuerst die Wurzel ziehen, dann bleiben die Zahlen klein:` },
        { kind: 'steps', title: r`\(8^{\frac23}\)`, steps: [{ latex: tex`8^{\frac{2}{3}}` }, { latex: tex`\left(\sqrt[3]{8}\right)^2`, why: 'Nenner 3: dritte Wurzel' }, { latex: tex`2^2` }, { latex: tex`4` }] },
        { kind: 'steps', title: r`\(25^{-\frac12}\)`, steps: [{ latex: tex`25^{-\frac{1}{2}}` }, { latex: tex`\frac{1}{25^{\frac{1}{2}}}`, why: 'Minus: Kehrwert' }, { latex: tex`\frac{1}{5}`, why: 'Wurzel aus 25' }] },
        { kind: 'steps', title: r`\(\sqrt x\cdot\sqrt[3]x\)`, domain: { x: 'R+' }, steps: [{ latex: tex`\sqrt{x}\cdot\sqrt[3]{x}` }, { latex: tex`x^{\frac{1}{2}}\cdot x^{\frac{1}{3}}`, why: 'als Potenzen schreiben' }, { latex: tex`x^{\frac{1}{2}+\frac{1}{3}}`, why: 'gleiche Basis: addieren' }, { latex: tex`x^{\frac{5}{6}}` }] },
      ],
    },
    {
      id: 'laws',
      title: '5. Wurzelgesetze – alle aus den Potenzgesetzen',
      forSkills: [prSkill('root-laws')],
      blocks: [
        { kind: 'h', text: 'Mal und geteilt: zusammen unter eine Wurzel' },
        { kind: 'formula', latex: tex`\sqrt[n]{a}\cdot\sqrt[n]{b}=\sqrt[n]{a\cdot b}`, law: L('root-product'), check: 'identity', verifyAs: tex`\sqrt{a}\cdot\sqrt{b}=\sqrt{a\cdot b}`, domain: { a: 'R+', b: 'R+' } },
        { kind: 'formula', latex: tex`\frac{\sqrt[n]{a}}{\sqrt[n]{b}}=\sqrt[n]{\frac{a}{b}}`, law: L('root-quotient'), check: 'identity', verifyAs: tex`\frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}`, domain: { a: 'R+', b: 'R+' } },
        { kind: 'p', text: r`Das ist „gleicher Exponent“ mit dem Exponenten \(\frac1n\): \(a^{\frac1n}\cdot b^{\frac1n}=(a\cdot b)^{\frac1n}\). Beispiel: \(\sqrt2\cdot\sqrt{18}=\sqrt{36}=6\).` },
        { kind: 'h', text: 'Wurzel aus einer Wurzel' },
        { kind: 'formula', latex: tex`\sqrt[m]{\sqrt[n]{a}}=\sqrt[m\cdot n]{a}`, law: L('root-of-root'), check: 'identity', verifyAs: tex`\sqrt{\sqrt[3]{a}}=\sqrt[6]{a}`, domain: { a: 'R+' } },
        { kind: 'p', text: r`Das ist „Potenz einer Potenz“: \(\left(a^{\frac1n}\right)^{\frac1m}=a^{\frac{1}{m\cdot n}}\).` },
        { kind: 'h', text: 'Teilweise Wurzel ziehen' },
        { kind: 'formula', latex: tex`\sqrt{a^2\cdot b}=a\cdot\sqrt{b}`, law: L('partial-root'), check: 'identity', domain: { a: 'R+', b: 'R+' } },
        { kind: 'p', text: r`Such die **größte Quadratzahl**, die in der Zahl steckt, und hol sie heraus:` },
        { kind: 'steps', title: r`\(\sqrt{72}\)`, steps: [{ latex: tex`\sqrt{72}` }, { latex: tex`\sqrt{36\cdot 2}`, why: 'größte Quadratzahl: 36' }, { latex: tex`\sqrt{36}\cdot\sqrt{2}`, why: 'Produktgesetz' }, { latex: tex`6\sqrt{2}` }] },
        { kind: 'h', text: 'Plus und Minus: nur gleiche Wurzeln' },
        { kind: 'p', text: r`Wurzeln verhalten sich beim Addieren wie Variablen: \(5\sqrt2-2\sqrt2=3\sqrt2\), so wie \(5x-2x=3x\). Verschiedene Wurzeln bleiben stehen – aber zieh vorher teilweise die Wurzel, oft werden sie dann gleich:` },
        { kind: 'steps', title: r`\(\sqrt{50}-\sqrt8\)`, steps: [{ latex: tex`\sqrt{50}-\sqrt{8}` }, { latex: tex`5\sqrt{2}-2\sqrt{2}`, why: '50 = 25·2, 8 = 4·2' }, { latex: tex`3\sqrt{2}` }] },
      ],
    },
    {
      id: 'rationalize',
      title: '6. Nenner rational machen',
      forSkills: [prSkill('rationalize-denominator')],
      blocks: [
        { kind: 'p', text: r`Eine Wurzel im Nenner ist nicht falsch, aber unpraktisch: Durch 1,414… zu teilen ist im Kopf mühsam. Durch **Erweitern** wandert sie in den Zähler, der Wert des Bruchs bleibt gleich.` },
        { kind: 'h', text: 'Fall A: eine einzelne Wurzel' },
        { kind: 'formula', latex: tex`\frac{a}{\sqrt{b}}=\frac{a\cdot\sqrt{b}}{b}`, law: L('rationalize'), check: 'identity', domain: { a: 'R', b: 'R+' } },
        { kind: 'steps', title: r`\(\frac{6}{\sqrt3}\)`, steps: [{ latex: tex`\frac{6}{\sqrt{3}}` }, { latex: tex`\frac{6\cdot\sqrt{3}}{\sqrt{3}\cdot\sqrt{3}}`, why: 'oben und unten mal √3' }, { latex: tex`\frac{6\sqrt{3}}{3}`, why: '√3·√3 = 3' }, { latex: tex`2\sqrt{3}`, why: 'kürzen' }] },
        { kind: 'h', text: 'Fall B: Summe oder Differenz mit Wurzel' },
        { kind: 'p', text: r`Erweitere mit demselben Ausdruck, aber **umgedrehtem Vorzeichen**. Die dritte binomische Formel \((x-y)(x+y)=x^2-y^2\) lässt die Wurzel verschwinden.` },
        { kind: 'formula', latex: tex`\frac{1}{\sqrt{a}-\sqrt{b}}=\frac{\sqrt{a}+\sqrt{b}}{a-b}`, law: L('rationalize-binomial') },
        { kind: 'steps', title: r`\(\frac{2}{3-\sqrt5}\)`, steps: [{ latex: tex`\frac{2}{3-\sqrt{5}}` }, { latex: tex`\frac{2\cdot\left(3+\sqrt{5}\right)}{\left(3-\sqrt{5}\right)\cdot\left(3+\sqrt{5}\right)}`, why: 'mit 3 + √5 erweitern' }, { latex: tex`\frac{2\cdot\left(3+\sqrt{5}\right)}{9-5}`, why: '3. Binom' }, { latex: tex`\frac{3+\sqrt{5}}{2}`, why: 'kürzen' }] },
      ],
    },
    {
      id: 'pythagoras',
      title: '7. Pythagoras-Zahlen: die Wurzel, die glatt aufgeht',
      forSkills: [prSkill('pythagoras')],
      blocks: [
        { kind: 'p', text: r`Ein Maurer will eine Ecke genau rechtwinklig anlegen. Er misst an der einen Wand 3 m ab, an der anderen 4 m. Liegen zwischen beiden Punkten genau 5 m, stimmt der Winkel. Denn im rechtwinkligen Dreieck ergeben die Quadrate der kurzen Seiten zusammen das Quadrat der langen:` },
        { kind: 'steps', title: '3, 4 und 5', steps: [{ latex: tex`\sqrt{3^2+4^2}` }, { latex: tex`\sqrt{9+16}`, why: 'erst zusammenzählen' }, { latex: tex`\sqrt{25}` }, { latex: tex`5` }] },
        { kind: 'p', text: r`Meistens kommt eine krumme Wurzel heraus. Bei diesen vier Mustern geht es glatt auf, und das nutzen Klausuren gern:` },
        { kind: 'table', head: ['Muster', 'mal 2', 'mal 3', 'mal 10'], rows: [['3-4-5', '6-8-10', '9-12-15', '30-40-50'], ['5-12-13', '10-24-26', '15-36-39', '50-120-130'], ['8-15-17', '16-30-34', '24-45-51', '80-150-170'], ['7-24-25', '14-48-50', '21-72-75', '70-240-250']] },
        { kind: 'formula', latex: tex`(3\cdot k)^2+(4\cdot k)^2=(5\cdot k)^2`, law: L('pythagoras-numbers'), check: 'identity', domain: { k: 'R+' } },
        { kind: 'p', text: r`**So gehst du vor:** Teile beide Seiten durch ihren gemeinsamen Teiler. Aus 18 und 24 wird 3 und 4, der Teiler ist 6. Also fehlt \(5\cdot 6=30\).` },
        { kind: 'note', tone: 'warn', text: r`Die größte Zahl gehört immer zur langen Seite gegenüber dem rechten Winkel. Sind 5 und 3 die beiden **kurzen** Seiten, hilft das Muster nicht: \(\sqrt{34}\) ist nicht glatt.` },
      ],
    },
    {
      id: 'mistakes',
      title: '8. Typische Fehler',
      blocks: [
        { kind: 'wrong', wrong: tex`\sqrt{a+b}=\sqrt{a}+\sqrt{b}`, instance: tex`\sqrt{9+16}=\sqrt{9}+\sqrt{16}`, counter: r`\(\sqrt{25}=5\), aber \(3+4=7\). Nur bei Mal und Geteilt darf man trennen.`, right: tex`\sqrt{a\cdot b}=\sqrt{a}\cdot\sqrt{b}`, domain: { a: 'R+', b: 'R+' } },
        { kind: 'wrong', wrong: tex`\sqrt{a^2}=a`, instance: tex`\sqrt{\left(-5\right)^2}=-5`, counter: r`\(\sqrt{25}=5\). Für negative \(a\) fehlt der Betrag.`, right: tex`\sqrt{a^2}=\left|a\right|` },
        { kind: 'wrong', wrong: tex`\sqrt{4x}=4\sqrt{x}`, instance: tex`\sqrt{4\cdot 9}=4\cdot\sqrt{9}`, counter: r`\(\sqrt{36}=6\), aber \(4\cdot3=12\). Aus der 4 muss man auch die Wurzel ziehen.`, right: tex`\sqrt{4x}=2\sqrt{x}`, domain: { x: 'R+' } },
        { kind: 'wrong', wrong: tex`a^{\frac{1}{2}}=\frac{1}{a^2}`, instance: tex`9^{\frac{1}{2}}=\frac{1}{9^2}`, counter: r`\(9^{\frac12}=3\), aber \(\frac{1}{81}\) gehört zu \(9^{-2}\). Bruch heißt Wurzel, Minus heißt Kehrwert.`, right: tex`a^{\frac{1}{2}}=\sqrt{a}`, domain: { a: 'R+' } },
        { kind: 'note', tone: 'warn', text: r`Beim Lösen von \(x^2=9\) die zweite Lösung \(-3\) zu vergessen ist kein Wurzelfehler, sondern ein Gleichungsfehler. Er kostet in Klausuren schnell Punkte.` },
      ],
    },
    {
      id: 'tricks',
      title: '9. Kopfrechentricks',
      blocks: [
        {
          kind: 'list',
          items: [
            r`**Einschachteln:** \(\sqrt{50}\) liegt knapp über 7, weil \(7^2=49\).`,
            r`**Genauer werden:** Nimm die nächste Quadratzahl und teile den Rest durch das Doppelte der Wurzel: \(\sqrt{10}\approx3+\frac{1}{2\cdot3}\approx3{,}17\) (genau 3,162).`,
            r`**Zwei Werte merken:** \(\sqrt2\approx1{,}414\), \(\sqrt3\approx1{,}732\). Damit ist \(\sqrt{12}=2\sqrt3\approx3{,}46\).`,
            r`**Nullen paarweise:** \(\sqrt{4900}=70\), denn aus zwei Nullen wird eine. \(\sqrt{490}\) ist dagegen nicht 7 mit irgendetwas, sondern etwa 22.`,
            r`**Kommazahlen als Bruch:** \(\sqrt{0{,}25}=\sqrt{\frac14}=\frac12\). Die Wurzel aus einer Zahl unter 1 ist größer als die Zahl.`,
          ],
        },
      ],
    },
    {
      id: 'life',
      title: '10. Im Alltag und in der Technik',
      blocks: [{ kind: 'p', text: r`Zum Aufklappen, vom Leichten zum Schweren.` }, { kind: 'h', text: 'Aus dem Alltag' }, ...ROOTS_EVERYDAY, { kind: 'h', text: 'Aus der Technik' }, ...ROOTS_ENGINEERING],
    },
    {
      id: 'faded',
      title: '11. Schritt für Schritt selbst',
      blocks: [
        { kind: 'p', text: r`Rechne die fehlenden Zeilen erst auf Papier, dann decke sie auf. Von Beispiel zu Beispiel fehlt mehr.` },
        { kind: 'faded', title: 'Eine Zeile fehlt', task: r`Ziehe teilweise die Wurzel: \(\sqrt{45}\).`, hide: 1, steps: [{ latex: tex`\sqrt{45}` }, { latex: tex`\sqrt{9\cdot 5}`, why: 'größte Quadratzahl: 9' }, { latex: tex`3\sqrt{5}` }] },
        { kind: 'faded', title: 'Zwei Zeilen fehlen', task: r`Berechne \(16^{\frac34}\).`, hide: 2, steps: [{ latex: tex`16^{\frac{3}{4}}` }, { latex: tex`\left(\sqrt[4]{16}\right)^3`, why: 'Nenner ist die Wurzel' }, { latex: tex`2^3`, why: '2⁴ = 16' }, { latex: tex`8` }] },
        { kind: 'faded', title: 'Drei Zeilen fehlen', task: r`Mach den Nenner rational: \(\frac{10}{\sqrt5}\).`, hide: 3, steps: [{ latex: tex`\frac{10}{\sqrt{5}}` }, { latex: tex`\frac{10\cdot\sqrt{5}}{\sqrt{5}\cdot\sqrt{5}}`, why: 'mit √5 erweitern' }, { latex: tex`\frac{10\sqrt{5}}{5}` }, { latex: tex`2\sqrt{5}`, why: 'kürzen' }] },
      ],
    },
    {
      id: 'quiz',
      title: '12. Mini-Übung',
      blocks: [
        {
          kind: 'quiz',
          items: [
            { q: r`\(\sqrt{144}=\,?\)`, answer: tex`12`, check: tex`\sqrt{144}=12`, ask: r`12` },
            { q: r`\(\sqrt[3]{64}=\,?\)`, answer: tex`4`, check: tex`\sqrt[3]{64}=4`, ask: r`4` },
            { q: r`\(\sqrt3\cdot\sqrt{12}=\,?\)`, answer: tex`\sqrt{36}=6`, check: tex`\sqrt{3}\cdot\sqrt{12}=6`, ask: r`6` },
            { q: r`\(27^{\frac23}=\,?\)`, answer: tex`3^2=9`, check: tex`27^{\frac{2}{3}}=9`, ask: r`9` },
            { q: r`\(\sqrt{18}+\sqrt2=\,?\)`, answer: tex`3\sqrt{2}+\sqrt{2}=4\sqrt{2}`, check: tex`\sqrt{18}+\sqrt{2}=4\sqrt{2}`, ask: r`4\sqrt{2}` },
            { q: r`\(\frac{1}{\sqrt2}=\,?\) (Nenner rational)`, answer: tex`\frac{\sqrt{2}}{2}`, check: tex`\frac{1}{\sqrt{2}}=\frac{\sqrt{2}}{2}`, ask: r`\frac{\sqrt{2}}{2} @rational` },
          ],
        },
      ],
    },
    {
      id: 'summary',
      title: '13. Auf einen Blick',
      blocks: [
        {
          kind: 'box',
          lines: [tex`\sqrt[n]{a}=a^{\frac{1}{n}}\qquad a^{\frac{m}{n}}=\left(\sqrt[n]{a}\right)^m`, tex`\sqrt{a}\cdot\sqrt{b}=\sqrt{a\cdot b}\qquad\frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}`, tex`\sqrt{a^2\cdot b}=a\cdot\sqrt{b}\quad(a\geq0)`, tex`\sqrt{a^2}=\left|a\right|`, tex`\frac{a}{\sqrt{b}}=\frac{a\cdot\sqrt{b}}{b}`, tex`\sqrt{a+b}\neq\sqrt{a}+\sqrt{b}`],
        },
      ],
    },
  ],
  facts: [tex`\sqrt{9+16}=5`, tex`\sqrt[3]{-8}=-2`, tex`\sqrt{2}\cdot\sqrt{18}=6`, tex`\sqrt{4900}=70`, tex`\sqrt{0{,}25}=\frac{1}{2}`, tex`7^3=343`, tex`9^3=729`, tex`15^2=225`, tex`8^3=512`],
  numbers: [[tex`\sqrt{2}`, '1.414'], [tex`\sqrt{3}`, '1.732'], [tex`\sqrt{12}`, '3.46'], [tex`3+\frac{1}{6}`, '3.17'], [tex`\sqrt{10}`, '3.162'], [tex`\sqrt{490}`, '22']],
};
