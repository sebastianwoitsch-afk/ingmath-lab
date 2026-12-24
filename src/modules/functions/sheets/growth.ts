/** Themenkarte Exponentialfunktion und Wachstum: f(t) = a·qᵗ, e-Form, ln, Verdopplungszeit, Schranke. */
import type { TopicSheet } from '@core/knowledge/sheet';
import { asLatex, type Latex } from '@core/math/types';
import { FN, fnLaw as L, fnSkill } from '../ids';
import { GROWTH_ENGINEERING, GROWTH_EVERYDAY } from './growth-life';

const r = String.raw;
const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));

export const GROWTH_SHEET: TopicSheet = {
  id: 'fn/growth',
  moduleId: FN,
  title: 'Exponentialfunktion und Wachstum',
  icon: '📈',
  minutes: 16,
  skills: [fnSkill('exp'), fnSkill('growth'), fnSkill('bounded-growth')],
  lead: r`Exponentiell heißt: In gleichen Zeiten kommt immer derselbe **Faktor** dazu, nicht derselbe Betrag. So wachsen Zinsen, Bakterien und Gerüchte, und so zerfallen Koffein, Wärme und Spannung.`,
  sections: [
    {
      id: 'idea',
      title: '1. Worum geht es?',
      blocks: [
        {
          kind: 'analogy',
          title: 'ein Schneeball, der den Hang hinunterrollt',
          picture: r`Wer jeden Tag 5 € in die Spardose steckt, bekommt immer gleich viel dazu. Ein Schneeball dagegen nimmt umso mehr Schnee mit, **je größer er schon ist**. Genau das ist Zinseszins: Auch die Zinsen bekommen Zinsen.`,
          map: [
            ['Schneeball am Start', r`Startwert \(a=f(0)\)`],
            ['pro Umdrehung 10 % größer', r`Wachstumsfaktor \(q=1{,}1\)`],
            ['Anzahl der Umdrehungen', r`Zeit \(t\)`],
            ['Größe danach', r`\(f(t)=a\cdot1{,}1^t\)`],
            ['Schneeball schmilzt um 10 %', r`\(q=0{,}9\)`],
          ],
          limit: r`Ein echter Schneeball wird nicht beliebig groß: Der Hang endet. In Wirklichkeit bremst fast jedes Wachstum irgendwann ab – dafür gibt es das beschränkte und das logistische Wachstum (Abschnitt 6).`,
        },
        { kind: 'p', text: r`Der Unterschied in Zahlen, Start jeweils bei 100:` },
        {
          kind: 'table',
          head: [r`\(t\)`, '0', '1', '2', '3', '10'],
          rows: [
            ['linear: +10', '100', '110', '120', '130', '200'],
            [r`exponentiell: \(\cdot1{,}1\)`, '100', '110', '121', '133,1', '259,4'],
          ],
        },
      ],
    },
    {
      id: 'prereq',
      title: '2. Was du schon kennen musst',
      blocks: [
        {
          kind: 'list',
          items: [
            r`**Prozent als Faktor:** 7 % mehr heißt \(\cdot1{,}07\), 7 % weniger heißt \(\cdot0{,}93\). Allgemein \(q=1\pm\frac{p}{100}\).`,
            r`**Potenzgesetze:** \(a^{m+n}=a^m\cdot a^n\) und \(a^{-n}=\frac{1}{a^n}\).`,
            r`**Logarithmus:** \(\ln\left(e^x\right)=x\). Die Karten Potenzen und Logarithmus findest du über ⋮.`,
          ],
        },
      ],
    },
    {
      id: 'e-function',
      title: '3. Die e-Funktion und ihr Gegenstück ln',
      forSkills: [fnSkill('exp')],
      blocks: [
        { kind: 'p', text: r`Jede Funktion \(b^x\) mit \(b>0,\ b\neq1\) ist eine Exponentialfunktion. Am häufigsten ist die Basis \(e\approx2{,}718\). Warum gerade die? Weil \(e^x\) an jeder Stelle genau so steil ist, wie sie hoch ist – das macht sie zum natürlichen Maßstab für Wachstum.` },
        {
          kind: 'table',
          head: ['', r`\(e^x\)`, r`\(\ln x\)`],
          rows: [
            ['Frage', '„Wie viel?“', '„Wie lange?“'],
            ['erlaubte x', 'alle', r`nur \(x>0\)`],
            ['Werte', 'nur positive', 'alle'],
            ['Punkt', r`\((0\mid1)\)`, r`\((1\mid0)\)`],
            ['Asymptote', 'x-Achse', 'y-Achse'],
            ['steigt', 'immer steiler', 'immer flacher'],
          ],
        },
        { kind: 'p', text: r`Beide heben sich gegenseitig auf, wie Quadrat und Wurzel. Im Bild sind sie an der Geraden \(y=x\) gespiegelt.` },
        { kind: 'formula', latex: tex`e^{\ln a}=a,\quad \ln\left(e^{x}\right)=x`, law: L('exp-ln') },
        { kind: 'h', text: 'Verschobene e-Funktionen lesen' },
        { kind: 'p', text: r`\(f(x)=e^{x-2}+1\): Die \(-2\) im Exponenten verschiebt um 2 nach **rechts**, die \(+1\) um 1 nach oben. Die Asymptote wandert mit: \(y=1\). Der Punkt \((0\mid1)\) landet bei \((2\mid2)\).` },
        { kind: 'steps', title: r`Schnittpunkt mit der y-Achse von \(e^{x-2}+1\), also \(x=0\)`, steps: [{ latex: tex`e^{0-2}+1` }, { latex: tex`\frac{1}{e^2}+1`, approx: '1.14' }] },
        { kind: 'steps', title: r`Wo ist \(e^{x-2}+1=4\)?`, steps: [{ latex: tex`e^{x-2}+1=4` }, { latex: tex`e^{x-2}=3`, why: '−1' }, { latex: tex`x-2=\ln 3`, why: 'ln' }, { latex: tex`x=2+\ln 3`, approx: '3.10' }] },
      ],
    },
    {
      id: 'growth',
      title: '4. Exponentielles Wachstum und Zerfall',
      forSkills: [fnSkill('growth')],
      blocks: [
        { kind: 'formula', latex: tex`f(t)=a\cdot q^{t}=a\cdot e^{kt},\quad k=\ln q`, law: L('growth') },
        {
          kind: 'list',
          items: [
            r`\(a\) ist der **Startwert**, denn \(f(0)=a\cdot q^0=a\).`,
            r`\(q\) ist der **Wachstumsfaktor** pro Zeiteinheit: \(q>1\) wächst, \(0<q<1\) schrumpft.`,
            r`\(k=\ln q\) ist die **Wachstumskonstante** in der e-Form: positiv heißt Wachstum, negativ Zerfall.`,
          ],
        },
        { kind: 'p', text: r`Warum ist der Faktor überall gleich? Rechne eine Zeiteinheit weiter:` },
        { kind: 'formula', latex: tex`a\cdot q^{t+1}=q\cdot a\cdot q^t`, check: 'identity', domain: { a: 'R+', q: 'R+' } },
        { kind: 'h', text: 'Übersetzungstabelle' },
        {
          kind: 'table',
          head: ['Im Text steht', r`\(q\)`, r`\(k=\ln q\)`],
          rows: [
            ['wächst um 5 %', '1,05', '0,049'],
            ['verdoppelt sich', '2', '0,693'],
            ['nimmt um 20 % ab', '0,8', '−0,223'],
            ['sinkt auf 20 %', '0,2', '−1,609'],
            ['halbiert sich', '0,5', '−0,693'],
          ],
        },
        { kind: 'note', tone: 'warn', text: r`**„um“ oder „auf“?** Nimmt etwas **um** 20 % ab, bleiben 80 %: \(q=0{,}8\). Sinkt es **auf** 20 %, ist \(q=0{,}2\). Dieses eine Wort entscheidet die Aufgabe.` },
      ],
    },
    {
      id: 'doubling',
      title: '5. Verdopplungs- und Halbwertszeit',
      blocks: [
        { kind: 'p', text: r`Wie lange dauert es, bis aus \(a\) das Doppelte wird? Der Startwert kürzt sich weg, deshalb ist die Verdopplungszeit **immer gleich**, egal wann du anfängst zu messen.` },
        { kind: 'steps', title: r`Verdopplung bei \(k=0{,}1\)`, steps: [{ latex: tex`e^{0{,}1t}=2`, why: 'durch a geteilt' }, { latex: tex`0{,}1t=\ln 2`, why: 'ln' }, { latex: tex`t=10\cdot\ln 2`, approx: '6.9' }] },
        { kind: 'formula', latex: tex`T_2=\frac{\ln 2}{k},\quad T_{1/2}=\frac{\ln 2}{\left|k\right|}`, law: L('doubling-time') },
        { kind: 'p', text: r`Für den Kopf reicht die **70er-Regel**: 70 geteilt durch den Prozentsatz. 7 % pro Jahr verdoppeln in etwa 10 Jahren.` },
        { kind: 'formula', latex: tex`T=\frac{\ln 2}{k}\approx\frac{70}{p}`, law: L('doubling-rule-70') },
        { kind: 'p', text: r`Umgekehrt kannst du mit der Halbwertszeit direkt rechnen: Nach \(n\) Halbwertszeiten ist \(\left(\frac12\right)^n\) übrig, also \(\frac12,\ \frac14,\ \frac18,\ldots\)` },
      ],
    },
    {
      id: 'bounded',
      title: '6. Wenn es eine Grenze gibt',
      forSkills: [fnSkill('bounded-growth')],
      blocks: [
        { kind: 'h', text: 'Beschränktes Wachstum: schnell, dann immer langsamer' },
        { kind: 'p', text: r`Eine kalte Limo erwärmt sich höchstens auf Lufttemperatur. Die Grenze heißt **Schranke** \(S\). Nicht der Bestand, sondern der **Abstand zur Schranke** schrumpft exponentiell:` },
        { kind: 'formula', latex: tex`f(t)=S-\left(S-f_0\right)\cdot e^{-kt}`, law: L('bounded-growth') },
        {
          kind: 'list',
          items: [
            r`\(S\): der Wert, dem sich alles nähert, denn \(e^{-kt}\) geht gegen 0.`,
            r`\(S-f_0\): der Abstand am Anfang. Setze \(t=0\) ein, dann bleibt \(S-(S-f_0)=f_0\).`,
            r`\(k\): wie schnell sich der Abstand verkleinert.`,
          ],
        },
        { kind: 'steps', title: r`Anfangswert von \(25-20\cdot e^{-0{,}05t}\)`, steps: [{ latex: tex`25-20\cdot e^0`, why: 't = 0' }, { latex: tex`25-20`, why: 'e⁰ = 1' }, { latex: tex`5` }] },
        { kind: 'h', text: 'Logistisches Wachstum: die S-Kurve' },
        { kind: 'p', text: r`Ein Gerücht startet langsam, geht dann schnell herum und läuft aus, wenn es fast alle kennen. Am schnellsten wächst es genau bei der **halben** Schranke.` },
        { kind: 'formula', latex: tex`g(t)=\frac{S}{1+b\cdot e^{-kt}}`, law: L('bounded-growth') },
        {
          kind: 'table',
          head: ['Beschreibung', 'Modell'],
          rows: [
            ['jede Woche derselbe Betrag dazu', 'linear'],
            ['jede Woche derselbe Prozentsatz dazu', 'exponentiell'],
            ['am Anfang schnell, dann immer langsamer', 'beschränkt'],
            ['langsam, schnell, wieder langsam', 'logistisch'],
          ],
        },
      ],
    },
    {
      id: 'methods',
      title: '7. Verfahren',
      blocks: [
        { kind: 'h', text: 'A – Funktion aus dem Text aufstellen' },
        { kind: 'p', text: r`Frag nacheinander: Womit geht es los? (\(a\)) Um wie viel ändert es sich pro Zeiteinheit? (\(q\)) Beispiel: 800 € zu 5 % ergibt \(f(t)=800\cdot1{,}05^t\).` },
        { kind: 'h', text: 'B – Funktion aus zwei Werten' },
        { kind: 'p', text: r`\(f(0)=3\) und \(f(2)=12\). Der Startwert ist direkt \(a=3\), dann:` },
        { kind: 'steps', title: 'Faktor bestimmen', domain: { q: 'R+' }, steps: [{ latex: tex`3\cdot q^2=12` }, { latex: tex`q^2=4`, why: ':3' }, { latex: tex`q=2`, why: 'nur positiv sinnvoll' }] },
        { kind: 'h', text: 'C – In die e-Form umrechnen' },
        { kind: 'steps', title: r`\(50\cdot1{,}2^t\)`, steps: [{ latex: tex`50\cdot 1{,}2^t` }, { latex: tex`50\cdot e^{\ln\left(1{,}2\right)\cdot t}`, why: 'q = e^(ln q)' }] },
        { kind: 'h', text: 'D – Zeitpunkt gesucht' },
        { kind: 'p', text: r`Das ist eine Exponentialgleichung: freistellen, dann logarithmieren. Alle Fälle stehen in der Karte [[eq/exponential|Exponentialgleichungen]].` },
        { kind: 'steps', title: r`Wann erreicht \(200\cdot e^{0{,}5t}\) den Wert 1000?`, steps: [{ latex: tex`200\cdot e^{0{,}5t}=1000` }, { latex: tex`e^{0{,}5t}=5`, why: ':200' }, { latex: tex`0{,}5t=\ln 5`, why: 'ln' }, { latex: tex`t=2\cdot\ln 5`, approx: '3.2' }] },
      ],
    },
    {
      id: 'mistakes',
      title: '8. Typische Fehler',
      blocks: [
        { kind: 'wrong', wrong: tex`a\cdot q^t=\left(a\cdot q\right)^t`, instance: tex`100\cdot 1{,}1^2=\left(100\cdot 1{,}1\right)^2`, counter: r`121, aber \(110^2=12\,100\). Der Startwert wird nicht mit potenziert.`, right: tex`a\cdot q^2=a\cdot q\cdot q` },
        { kind: 'wrong', wrong: tex`q^t=e^{q\cdot t}`, instance: tex`2^1=e^{2\cdot 1}`, counter: r`\(e^2\approx7{,}39\), nicht 2. In die e-Form gehört \(\ln q\), nicht \(q\).`, right: tex`q^t=e^{t\cdot\ln q}`, domain: { q: 'R+' } },
        { kind: 'wrong', wrong: tex`e^{a+b}=e^a+e^b`, instance: tex`e^{0+0}=e^0+e^0`, counter: r`\(1\), aber \(1+1=2\). Plus im Exponenten wird zu Mal.`, right: tex`e^{a+b}=e^a\cdot e^b` },
        {
          kind: 'table',
          head: ['Fehler', 'Richtig'],
          rows: [
            ['10 % pro Jahr sind in 5 Jahren 50 %', r`\(1{,}1^5\approx1{,}61\), also 61 %`],
            ['Halbwertszeit 5 h: nach 10 h ist alles weg', 'nach 10 h ist noch ein Viertel da'],
            [r`\(T=\frac{k}{\ln2}\)`, r`\(T=\frac{\ln2}{k}\): Wer schnell wächst (großes k), braucht wenig Zeit`],
            [r`\(S-f_0\) für die Schranke halten`, r`\(S\) ist die Zahl, die ohne e dasteht`],
          ],
        },
      ],
    },
    {
      id: 'tricks',
      title: '9. Kopfrechentricks',
      blocks: [
        {
          kind: 'list',
          items: [
            r`**70er-Regel:** 2 % → 35 Jahre, 5 % → 14 Jahre, 7 % → 10 Jahre bis zum Doppelten.`,
            r`**In Verdopplungen denken:** 10 Verdopplungen sind etwa das 1000-Fache.`,
            r`**Kleine Prozente:** \(k\approx\frac{p}{100}\), denn \(\ln1{,}02\approx0{,}02\).`,
            r`**Drei Werte merken:** \(e^{-1}\approx0{,}37\), \(e^{-2}\approx0{,}14\), \(e^{-3}\approx0{,}05\).`,
          ],
        },
      ],
    },
    {
      id: 'life',
      title: '10. Im Alltag und in der Technik',
      blocks: [{ kind: 'p', text: r`Zum Aufklappen. Raten wie „1,5 % pro Monat“ sind angenommen.` }, { kind: 'h', text: 'Aus dem Alltag' }, ...GROWTH_EVERYDAY, { kind: 'h', text: 'Aus der Technik' }, ...GROWTH_ENGINEERING],
    },
    {
      id: 'faded',
      title: '11. Schritt für Schritt selbst',
      blocks: [
        { kind: 'p', text: r`Rechne die fehlenden Zeilen erst auf Papier, dann decke sie auf. Von Beispiel zu Beispiel fehlt mehr.` },
        { kind: 'faded', title: 'Eine Zeile fehlt', task: r`600 € werden jedes Jahr um 10 % mehr. Wie viel ist es nach 2 Jahren?`, hide: 1, steps: [{ latex: tex`600\cdot 1{,}1^2`, why: 'Startwert mal Faktor hoch Zeit' }, { latex: tex`600\cdot 1{,}21` }, { latex: tex`726` }] },
        { kind: 'faded', title: 'Zwei Zeilen fehlen', task: r`Ein Bestand folgt \(f(t)=a\cdot q^t\) mit \(f(0)=5\) und \(f(3)=40\). Bestimme q.`, hide: 2, domain: { q: 'R+' }, steps: [{ latex: tex`5\cdot q^3=40` }, { latex: tex`q^3=8`, why: ':5' }, { latex: tex`q=\sqrt[3]{8}` }, { latex: tex`q=2` }] },
        { kind: 'faded', title: 'Drei Zeilen fehlen', task: r`Eine Suppe hat \(T(t)=20+60\cdot e^{-0{,}1t}\) Grad (t in Minuten). Wann sind es 50 °C?`, hide: 3, steps: [{ latex: tex`20+60\cdot e^{-0{,}1t}=50` }, { latex: tex`e^{-0{,}1t}=\frac{1}{2}`, why: '−20, dann :60' }, { latex: tex`-0{,}1t=-\ln 2`, why: 'ln, Kehrwertregel' }, { latex: tex`t=10\cdot\ln 2`, why: '·(−10)', approx: '6.9' }] },
      ],
    },
    {
      id: 'quiz',
      title: '12. Mini-Übung',
      blocks: [
        {
          kind: 'quiz',
          items: [
            { q: r`Ein Preis steigt um 3 %. Wie groß ist q?`, answer: tex`q=1{,}03`, check: tex`1+\frac{3}{100}=1{,}03`, ask: r`q: 1{,}03` },
            { q: r`Ein Wert sinkt um 30 %. Wie groß ist q?`, answer: tex`q=0{,}7`, check: tex`1-\frac{30}{100}=0{,}7`, ask: r`q: 0{,}7` },
            { q: r`\(f(t)=80\cdot0{,}5^t\). Wie groß ist \(f(3)\)?`, answer: tex`80\cdot\frac{1}{8}=10`, check: tex`80\cdot 0{,}5^3=10`, ask: r`10` },
            { q: r`Verdopplungszeit bei \(k=0{,}2\)?`, answer: tex`T=\frac{\ln 2}{0{,}2}=5\cdot\ln 2`, check: tex`\frac{\ln 2}{0{,}2}=5\cdot\ln 2`, ask: r`T: 5\ln 2` },
            { q: r`Welche Schranke hat \(50-30\cdot e^{-t}\), welchen Startwert?`, answer: tex`S=50,\ f(0)=20`, check: tex`50-30\cdot e^0=20`, ask: r`S: 50 ; f(0): 20` },
            { q: r`\(e^{\ln3+\ln4}=\,?\)`, answer: tex`3\cdot 4=12`, check: tex`e^{\ln 3+\ln 4}=12`, ask: r`12` },
          ],
        },
      ],
    },
    {
      id: 'summary',
      title: '13. Auf einen Blick',
      blocks: [
        { kind: 'box', lines: [tex`f(t)=a\cdot q^t\qquad q=1\pm\frac{p}{100}`, tex`f(t)=a\cdot e^{kt}\qquad k=\ln q`, tex`e^{\ln a}=a\qquad\ln\left(e^x\right)=x`, tex`T_2=\frac{\ln 2}{k}\approx\frac{70}{p}`, tex`f(t)=S-\left(S-f_0\right)\cdot e^{-kt}`, tex`g(t)=\frac{S}{1+b\cdot e^{-kt}}`] },
        { kind: 'p', text: r`**Merksatz:** In gleichen Zeiten der gleiche Faktor.` },
      ],
    },
  ],
  numbers: [
    [tex`100\cdot 1{,}1^3`, '133.1'], [tex`100\cdot 1{,}1^{10}`, '259.4'], [tex`\ln 1{,}05`, '0.049'], [tex`\ln 2`, '0.693'], [tex`\ln 0{,}8`, '-0.223'], [tex`\ln 0{,}2`, '-1.609'],
    [tex`1{,}1^5`, '1.61'], [tex`e^2`, '7.39'], [tex`e^{-1}`, '0.37'], [tex`e^{-2}`, '0.14'], [tex`e^{-3}`, '0.05'], [tex`\ln 1{,}02`, '0.02'], [tex`\frac{\ln 2}{\ln 1{,}07}`, '10'], [tex`\frac{\ln 2}{\ln 1{,}05}`, '14'], [tex`\frac{\ln 2}{\ln 1{,}02}`, '35'],
  ],
};
