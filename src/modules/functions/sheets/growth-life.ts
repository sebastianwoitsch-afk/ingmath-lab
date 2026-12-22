/** Alltags- und Technikbeispiele der Themenkarte Exponentialfunktion und Wachstum. */
import type { SheetBlock } from '@core/knowledge/sheet';
import { asLatex, type Latex } from '@core/math/types';

const r = String.raw;
const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));

export const GROWTH_EVERYDAY: readonly SheetBlock[] = [
  {
    kind: 'life',
    icon: '🪙',
    title: 'Taschengeld: 5 € mehr oder jeden Tag das Doppelte?',
    situation: r`Zur Wahl stehen: jeden Tag 5 €, oder am ersten Tag 1 Cent und dann jeden Tag doppelt so viel wie am Vortag. Es geht um einen Monat mit 30 Tagen. Was nimmst du?`,
    model: r`Das erste ist **lineares** Wachstum (immer plus 5), das zweite **exponentielles** (immer mal 2). Am 30. Tag wurde 29-mal verdoppelt.`,
    calc: [
      { title: 'Linear, nach 30 Tagen zusammen', steps: [{ latex: tex`30\cdot 5` }, { latex: tex`150` }] },
      { title: 'Verdoppeln: Cent am 30. Tag', steps: [{ latex: tex`2^{29}` }, { latex: tex`\left(2^{10}\right)^3\cdot 2^{-1}`, why: '29 = 30 − 1' }, { latex: tex`536870912` }] },
    ],
    result: r`150 € gegen mehr als **5 Millionen Euro** allein am letzten Tag.`,
    insight: r`Nach 10 Tagen liegt das Verdoppeln noch hinten (am 10. Tag gibt es erst 5,12 €). Exponentielles Wachstum wird am Anfang immer unterschätzt.`,
    numbers: [[tex`\frac{2^9}{100}`, '5.12'], [tex`\frac{2^{29}}{10^8}`, '5.4']],
  },
  {
    kind: 'life',
    icon: '🪷',
    title: 'Seerosen: Wann ist der Teich halb voll?',
    situation: r`Seerosen auf einem Teich verdoppeln ihre Fläche jeden Tag. Am 48. Tag ist der ganze Teich bedeckt. Wann war er halb bedeckt?`,
    model: r`Rückwärts wird jeden Tag halbiert.`,
    calc: [{ title: 'Anteil einen Tag vorher', steps: [{ latex: tex`1\cdot 2^{-1}` }, { latex: tex`\frac{1}{2}` }] }],
    result: r`Am **47. Tag**, nicht am 24.`,
    insight: r`Am 24. Tag war erst \(2^{-24}\) des Teichs bedeckt, weniger als ein Zehnmillionstel. Deshalb kommen solche Entwicklungen „plötzlich“.`,
    numbers: [[tex`2^{-24}\cdot 10^7`, '0.6']],
  },
  {
    kind: 'life',
    icon: '🥨',
    title: 'Inflation: Was kostet die Breze in 20 Jahren?',
    situation: r`Eine Breze kostet heute 1 €. Wie viel kostet sie in 20 Jahren, wenn die Preise jedes Jahr um 2 % steigen? Und stimmt „20-mal 2 % sind 40 %“?`,
    model: r`2 % mehr heißt mal 1,02, und das 20-mal hintereinander. Jede Erhöhung baut auf der vorigen auf.`,
    calc: [{ steps: [{ latex: tex`1\cdot 1{,}02^{20}`, approx: '1.49' }] }],
    result: r`Etwa **1,49 €**, also 49 % mehr statt 40 %.`,
    insight: r`Prozente, die aufeinander aufbauen, darfst du nicht addieren, du musst die Faktoren malnehmen.`,
  },
  {
    kind: 'life',
    icon: '🏷️',
    title: 'Rabatt: Erst 20 % rauf, dann 20 % runter',
    situation: r`Ein Laden erhöht den Preis einer Jacke von 100 € um 20 % und wirbt danach mit „20 % Rabatt“. Kostet sie wieder 100 €?`,
    model: r`Rauf: mal 1,2. Runter: mal 0,8. Beide Faktoren wirken nacheinander.`,
    calc: [{ steps: [{ latex: tex`100\cdot 1{,}2\cdot 0{,}8` }, { latex: tex`120\cdot 0{,}8` }, { latex: tex`96` }] }],
    result: r`Sie kostet **96 €**.`,
    insight: r`Der Rabatt wird vom höheren Preis gerechnet. Denk in Faktoren statt in Prozenten: \(1{,}2\cdot0{,}8=0{,}96\).`,
  },
  {
    kind: 'life',
    icon: '🎬',
    title: 'Video geht viral: Wie stark wächst es pro Tag?',
    situation: r`Dein Video hatte am Montag 500 Aufrufe und am Mittwoch 4500. Wie viele sind es am Freitag, wenn es so weitergeht?`,
    model: r`Wir nehmen exponentielles Wachstum an: \(f(t)=500\cdot q^t\) mit t in Tagen seit Montag. Aus \(f(2)=4500\) folgt q.`,
    formula: tex`f(t)=500\cdot q^t`,
    calc: [
      { title: 'Wachstumsfaktor', steps: [{ latex: tex`500\cdot q^2=4500` }, { latex: tex`q^2=9`, why: ':500' }, { latex: tex`q=3`, why: 'q ist positiv' }] },
      { title: 'Freitag: t = 4', steps: [{ latex: tex`500\cdot 3^4` }, { latex: tex`500\cdot 81` }, { latex: tex`40500` }] },
    ],
    domain: { q: 'R+' },
    result: r`Am Freitag wären es **40 500** Aufrufe.`,
    insight: r`Zwei Messwerte genügen, um das Modell festzulegen. Es gilt aber nur, solange noch genügend Leute das Video nicht kennen.`,
  },
  {
    kind: 'life',
    icon: '🧃',
    title: 'Limo aus dem Kühlschrank: Wie schnell wird sie warm?',
    situation: r`Eine Limo hat 5 °C, draußen sind es 25 °C. Wie warm ist sie nach 20 Minuten, wenn \(k=0{,}05\) pro Minute gilt?`,
    model: r`Die Limo wird nie wärmer als die Luft. 25 °C ist eine **Schranke**, und der Abstand dazu (anfangs 20 Grad) schrumpft exponentiell.`,
    formula: tex`T(t)=25-20\cdot e^{-0{,}05t}`,
    calc: [{ steps: [{ latex: tex`25-20\cdot e^{-0{,}05\cdot 20}` }, { latex: tex`25-20\cdot e^{-1}`, approx: '17.6' }] }],
    result: r`Rund **17,6 °C**, also nach 20 Minuten schon deutlich zu warm.`,
    insight: r`Am Anfang geht es schnell, dann immer langsamer. Dieses Muster heißt beschränktes Wachstum.`,
  },
  {
    kind: 'life',
    icon: '🤫',
    title: 'Gerücht an der Schule: Wann wissen es alle?',
    situation: r`An einer Schule mit 1000 Leuten kennen 10 ein Gerücht. Wie viele sind es nach 5 Stunden? Und warum wächst es nicht immer weiter?`,
    model: r`Erst verbreitet es sich exponentiell, dann findet man kaum noch jemanden, der es nicht kennt. Das ergibt eine S-Kurve mit der Schranke 1000. Angenommen ist \(k=1\) pro Stunde; die 99 kommt vom Startwert, denn \(\frac{1000}{1+99}=10\).`,
    formula: tex`g(t)=\frac{1000}{1+99\cdot e^{-t}}`,
    calc: [
      { title: 'Start', steps: [{ latex: tex`\frac{1000}{1+99\cdot e^0}` }, { latex: tex`10` }] },
      { title: 'Nach 5 Stunden', steps: [{ latex: tex`\frac{1000}{1+99\cdot e^{-5}}`, approx: '600' }] },
    ],
    result: r`Nach 5 Stunden wissen es etwa **600**, nach 10 Stunden fast alle.`,
    insight: r`Echtes Wachstum stößt fast immer an eine Grenze. Die S-Kurve heißt logistisches Wachstum.`,
    numbers: [[tex`\frac{1000}{1+99\cdot e^{-10}}`, '996']],
  },
];

export const GROWTH_ENGINEERING: readonly SheetBlock[] = [
  {
    kind: 'life',
    icon: '🛞',
    title: 'Reifen: Wie viel Druck fehlt nach einem halben Jahr?',
    situation: r`Ein Autoreifen hat 2,5 bar und verliert angenommen 1,5 % seines Drucks pro Monat. Wie viel ist nach 6 Monaten noch drin?`,
    model: r`Jeden Monat bleiben 98,5 %, also mal 0,985.`,
    calc: [{ steps: [{ latex: tex`2{,}5\cdot 0{,}985^6`, approx: '2.28' }] }],
    result: r`Noch etwa **2,3 bar**.`,
    insight: r`Bei kleinen Prozenten ist die einfache Rechnung fast genauso gut: 6-mal 1,5 % sind 9 %, das wären 2,28 bar. Je größer Prozentsatz und Zeit, desto falscher wird diese Abkürzung.`,
    numbers: [[tex`2{,}5\cdot 0{,}91`, '2.28']],
  },
  {
    kind: 'life',
    icon: '⚡',
    title: 'Kondensator laden: Wann ist er zu 95 % voll?',
    situation: r`Ein Kondensator wird über einen Widerstand an 12 V geladen, die Zeitkonstante ist 2 Sekunden. Wie hoch ist die Spannung nach 6 Sekunden?`,
    model: r`Dasselbe Muster wie bei der Limo: 12 V ist die Schranke, und der Abstand dazu schrumpft exponentiell.`,
    formula: tex`U(t)=12\cdot\left(1-e^{-\frac{t}{2}}\right)`,
    calc: [{ steps: [{ latex: tex`12\cdot\left(1-e^{-\frac{6}{2}}\right)` }, { latex: tex`12\cdot\left(1-e^{-3}\right)`, approx: '11.4' }] }],
    result: r`Etwa **11,4 V**, das sind 95 % der vollen Spannung.`,
    insight: r`Drei Zeitkonstanten ergeben immer 95 %, fünf über 99 %. Diese zwei Zahlen brauchst du in der Regelungstechnik ständig.`,
    numbers: [[tex`100\cdot\left(1-e^{-3}\right)`, '95'], [tex`100\cdot\left(1-e^{-5}\right)`, '99.3']],
  },
];
