/** Alltags- und Technikbeispiele der Themenkarte Logarithmus, vom Leichten zum Schweren. */
import type { SheetBlock } from '@core/knowledge/sheet';
import { tex } from '../knowledge/helpers';

const r = String.raw;

export const LOG_EVERYDAY: readonly SheetBlock[] = [
  {
    kind: 'life',
    icon: '🏆',
    title: 'K.-o.-Turnier: Wie viele Runden?',
    situation: r`64 Leute melden sich zum Kickerturnier an. In jeder Runde scheidet die Hälfte aus. Wie viele Runden brauchst du bis zum Sieger?`,
    model: r`Rückwärts gedacht verdoppelt sich die Zahl der Leute mit jeder Runde: 1 Sieger, 2 im Finale, 4 im Halbfinale … Nach n Runden sind es \(2^n\). Gesucht ist der Exponent.`,
    calc: [{ steps: [{ latex: tex`2^n=64` }, { latex: tex`n=\log_2 64`, why: 'Definition' }, { latex: tex`n=6`, why: '64 = 2⁶' }] }],
    result: r`**6 Runden.** Bei 128 Leuten sind es 7 – doppelt so viele Teilnehmer kosten nur eine Runde mehr.`,
    insight: r`„Wie oft muss ich halbieren?“ ist immer die Frage nach \(\log_2\).`,
  },
  {
    kind: 'life',
    icon: '🎹',
    title: 'Klavier: Wie viele Oktaven liegen dazwischen?',
    situation: r`Der Kammerton a¹ schwingt mit 440 Hz. Ein tiefes A auf dem Klavier hat 55 Hz. Wie viele Oktaven liegen dazwischen?`,
    model: r`Eine Oktave höher heißt: doppelte Frequenz. Nach n Oktaven ist die Frequenz \(55\cdot 2^n\).`,
    calc: [{ steps: [{ latex: tex`55\cdot 2^n=440` }, { latex: tex`2^n=8`, why: ':55' }, { latex: tex`n=\log_2 8` }, { latex: tex`n=3` }] }],
    result: r`**3 Oktaven.**`,
    insight: r`Dein Ohr hört logarithmisch: Gleiche Schritte auf der Tastatur sind gleiche Faktoren bei der Frequenz, nicht gleiche Abstände.`,
  },
  {
    kind: 'life',
    icon: '🔢',
    title: 'Zahlenraten: Mit wie vielen Fragen findest du jede Zahl?',
    situation: r`Jemand denkt sich eine Zahl von 1 bis 100. Du fragst immer „größer als die Mitte?“ und halbierst so den Bereich. Dasselbe tut ein Programm, das in einer sortierten Liste sucht.`,
    model: r`Nach n Fragen kannst du \(2^n\) Fälle unterscheiden. Das müssen mindestens 100 sein, bei einer Liste mit einer Million Einträgen mindestens \(10^6\).`,
    calc: [
      { title: 'Zahlen von 1 bis 100', steps: [{ latex: tex`\log_2 100` }, { latex: tex`\frac{\lg 100}{\lg 2}`, why: 'Basiswechsel' }, { latex: tex`\frac{2}{\lg 2}`, approx: '6.6' }] },
      { title: 'Eine Million Einträge', steps: [{ latex: tex`\log_2 10^6` }, { latex: tex`\frac{6}{\lg 2}`, why: 'Basiswechsel', approx: '19.9' }] },
    ],
    result: r`**7 Fragen** reichen immer. Und für eine Million Einträge genügen **20 Schritte**.`,
    insight: r`Aufrunden, weil es keine halben Fragen gibt. Zehnmal so viele Einträge kosten nur gut 3 Schritte mehr – deshalb finden Datenbanken so schnell etwas.`,
    numbers: [[tex`\log_2 10`, '3.32']],
  },
  {
    kind: 'life',
    icon: '🐷',
    title: 'Sparen: Wann hat sich mein Geld verdoppelt?',
    situation: r`Du legst Geld zu 3 % Zinsen pro Jahr an und lässt es liegen. Nach wie vielen Jahren ist es doppelt so viel?`,
    model: r`3 % mehr heißt: mal 1,03. Nach n Jahren ist es das \(1{,}03^n\)-Fache. Gesucht ist das n, bei dem daraus 2 wird. Der Startbetrag ist egal.`,
    calc: [{ steps: [{ latex: tex`1{,}03^n=2` }, { latex: tex`n\cdot\ln 1{,}03=\ln 2`, why: 'ln auf beiden Seiten, Potenzgesetz' }, { latex: tex`n=\frac{\ln 2}{\ln 1{,}03}`, approx: '23.4' }] }],
    result: r`Nach gut **23 Jahren**. Die Faustregel \(\frac{70}{3}\approx 23\) trifft es fast genau.`,
    insight: r`Der Logarithmus holt die gesuchte Zeit aus der Hochzahl herunter. Dieselbe Rechnung zeigt die Kehrseite: Bei 2 % Inflation ist Geld nach 35 Jahren nur noch halb so viel wert.`,
    numbers: [[tex`\frac{70}{3}`, '23'], [tex`\frac{\ln 2}{\ln 1{,}02}`, '35']],
  },
  {
    kind: 'life',
    icon: '🔊',
    title: 'Lautstärke: Zwei Rasenmäher sind nicht doppelt so laut',
    situation: r`Ein Rasenmäher ist in deiner Nähe 80 dB laut. Der Nachbar startet einen zweiten, gleich lauten. Wie viel Dezibel sind es dann?`,
    model: r`Dezibel vergleicht die Schallintensität \(I\) mit der Hörschwelle \(I_0\), und zwar logarithmisch, weil das Ohr einen riesigen Bereich verarbeitet. Zwei Mäher liefern die doppelte Intensität.`,
    formula: tex`L=10\cdot\lg\frac{I}{I_0}`,
    calc: [
      { title: 'Pegel des einen Mähers: 80 dB, also Faktor 10⁸. Verdoppelt:', steps: [{ latex: tex`10\cdot\lg\left(2\cdot 10^8\right)` }, { latex: tex`10\cdot\left(\lg 2+\lg 10^8\right)`, why: 'Produktgesetz' }, { latex: tex`10\cdot\lg 2+80`, approx: '83.0' }] },
      { title: 'Zehn Mäher', steps: [{ latex: tex`10\cdot\lg\left(10\cdot 10^8\right)` }, { latex: tex`90` }] },
    ],
    result: r`**83 dB**, nicht 160 dB. Erst zehn Mäher ergeben 90 dB.`,
    insight: r`Verdoppeln heißt +3 dB, verzehnfachen heißt +10 dB. Das Produktgesetz macht aus „mal“ ein „plus“. Darum sind 3 dB mehr am Arbeitsplatz keine Kleinigkeit: Es kommt doppelt so viel Schallenergie an.`,
    numbers: [[tex`10\cdot\lg 2`, '3.0']],
  },
  {
    kind: 'life',
    icon: '🥤',
    title: 'pH-Wert: Wie viel saurer ist Cola als Kaffee?',
    situation: r`Kaffee hat ungefähr pH 5, Cola ungefähr pH 2,5. Das klingt nach „doppelt so sauer“. Stimmt das?`,
    model: r`Der pH-Wert ist der negative Zehnerlogarithmus der Säurekonzentration \(c\) (genauer: der Wasserstoffionen in mol pro Liter). Umgekehrt ist \(c=10^{-pH}\).`,
    formula: tex`pH=-\lg c`,
    calc: [{ title: 'Verhältnis Cola zu Kaffee', steps: [{ latex: tex`\frac{10^{-2{,}5}}{10^{-5}}` }, { latex: tex`10^{-2{,}5+5}`, why: 'gleiche Basis dividieren' }, { latex: tex`10^{2{,}5}`, approx: '316' }] }],
    result: r`Cola ist rund **300-mal** so sauer wie Kaffee.`,
    insight: r`Jede ganze pH-Stufe ist ein Faktor 10. Wer logarithmische Skalen wie gewöhnliche Zahlen liest, unterschätzt Unterschiede gewaltig.`,
  },
  {
    kind: 'life',
    icon: '☕',
    title: 'Kaffee: Wann kann ich ihn trinken?',
    situation: r`Frischer Kaffee hat 90 °C, der Raum 20 °C. Nach 10 Minuten misst du 62,5 °C. Wann sind es angenehme 50 °C?`,
    model: r`Nicht die Temperatur selbst nimmt exponentiell ab, sondern der **Unterschied zum Raum**: anfangs 70 Grad, dann immer weniger. \(k\) sagt, wie schnell deine Tasse abkühlt.`,
    formula: tex`T(t)=20+70\cdot e^{-k\cdot t}`,
    calc: [
      { title: 'Erst k aus der Messung bestimmen', steps: [{ latex: tex`70\cdot e^{-10k}=42{,}5`, why: '62,5 − 20' }, { latex: tex`e^{-10k}=\frac{42{,}5}{70}`, why: ':70' }, { latex: tex`-10k=\ln\frac{42{,}5}{70}`, why: 'ln' }, { latex: tex`k=\frac{1}{10}\cdot\ln\frac{70}{42{,}5}`, approx: '0.05' }] },
      { title: 'Dann die Zeit bis 50 °C, mit k = 0,05', steps: [{ latex: tex`70\cdot e^{-0{,}05t}=30`, why: '50 − 20' }, { latex: tex`e^{-0{,}05t}=\frac{3}{7}`, why: ':70' }, { latex: tex`-0{,}05t=\ln\frac{3}{7}`, why: 'ln' }, { latex: tex`t=20\cdot\ln\frac{7}{3}`, why: '·(−20), Kehrwertregel', approx: '17' }] },
    ],
    result: r`Nach etwa **17 Minuten**.`,
    insight: r`Zweimal derselbe Handgriff: erst die e-Potenz allein stellen, dann ln. Genauso bestimmt man, wann ein Werkstück nach dem Härten angefasst werden kann.`,
  },
  {
    kind: 'life',
    icon: '📄',
    title: 'Papier falten: Wie oft bis zum Mond?',
    situation: r`Ein Blatt Papier ist etwa 0,1 mm dick. Mit jedem Falten verdoppelt sich die Dicke. Wie oft müsstest du falten, bis der Stapel 1 m hoch ist? Und bis zum Mond (384 400 km)?`,
    model: r`Nach n-mal Falten ist der Stapel \(0{,}1\cdot 2^n\) Millimeter dick. 1 m sind 1000 mm, der Mond ist \(3{,}844\cdot10^{11}\) mm entfernt.`,
    calc: [
      { title: '1 Meter', steps: [{ latex: tex`0{,}1\cdot 2^n=1000` }, { latex: tex`2^n=10000`, why: '·10' }, { latex: tex`n=\frac{\lg 10000}{\lg 2}`, why: 'Basiswechsel' }, { latex: tex`n=\frac{4}{\lg 2}`, approx: '13.3' }] },
      { title: 'Bis zum Mond', steps: [{ latex: tex`2^n=3{,}844\cdot 10^{12}` }, { latex: tex`n=\frac{\lg 3{,}844+12}{\lg 2}`, why: 'Produktgesetz', approx: '41.8' }] },
    ],
    result: r`**14-mal** für einen Meter, **42-mal** bis zum Mond.`,
    insight: r`Verdoppeln ist schneller als jede Intuition. In der Praxis ist bei einem normalen Blatt nach etwa 7 Faltungen Schluss.`,
  },
];

export const LOG_ENGINEERING: readonly SheetBlock[] = [
  {
    kind: 'life',
    icon: '⚓',
    title: 'Seil um einen Poller: Ein Mensch hält ein Schiff',
    situation: r`Ein Schiff zieht mit 20 000 N am Tau. Der Festmacher kann dauerhaft nur mit 20 N halten. Wie oft muss er das Tau um den Poller wickeln? Dasselbe Prinzip steckt in Bandbremsen und Riementrieben.`,
    model: r`Die Seilreibung (Euler-Eytelwein) wächst exponentiell mit dem Umschlingungswinkel \(\alpha\) im Bogenmaß. \(\mu\) ist die Reibungszahl, hier mit 0,3 angenommen. Das Kraftverhältnis ist \(\frac{20000}{20}=1000\).`,
    formula: tex`F_1=F_2\cdot e^{\mu\cdot\alpha}`,
    calc: [
      { title: 'Winkel (mit x statt α)', steps: [{ latex: tex`e^{0{,}3x}=1000` }, { latex: tex`0{,}3x=\ln 1000`, why: 'ln' }, { latex: tex`0{,}3x=3\cdot\ln 10`, why: 'Potenzgesetz, 1000 = 10³' }, { latex: tex`x=10\cdot\ln 10`, why: ':0,3', approx: '23.0' }] },
      { title: 'Umrechnung in Windungen: eine Windung ist 2π', steps: [{ latex: tex`\frac{10\cdot\ln 10}{2\pi}`, approx: '3.7' }] },
    ],
    result: r`**4 Windungen** reichen.`,
    insight: r`Jede volle Windung vervielfacht die haltbare Kraft um etwa 6,6. Der Logarithmus beantwortet die Konstruktionsfrage: „Wie viel Umschlingung brauche ich?“`,
    numbers: [[tex`e^{0{,}3\cdot 2\pi}`, '6.6']],
  },
  {
    kind: 'life',
    icon: '⚡',
    title: 'Kondensator: Wie lange warten vor der Wartung?',
    situation: r`Ein Kondensator in einer Steuerung ist auf 24 V geladen und entlädt sich nach dem Abschalten über einen Widerstand (10 kΩ, 100 µF). Wann ist die Spannung halbiert, wann unter 1 %?`,
    model: r`Die Zeitkonstante ist \(\tau=R\cdot C=10\,000\ \Omega\cdot 0{,}0001\ F=1\ s\). Damit fällt die Spannung wie \(e^{-t}\) (t in Sekunden).`,
    formula: tex`U(t)=U_0\cdot e^{-\frac{t}{\tau}}`,
    calc: [
      { title: 'Halbe Spannung', steps: [{ latex: tex`e^{-t}=\frac{1}{2}` }, { latex: tex`-t=\ln\frac{1}{2}`, why: 'ln' }, { latex: tex`t=\ln 2`, why: 'Kehrwertregel', approx: '0.69' }] },
      { title: 'Noch 1 %', steps: [{ latex: tex`e^{-t}=\frac{1}{100}` }, { latex: tex`t=\ln 100`, why: 'Kehrwertregel' }, { latex: tex`t=2\cdot\ln 10`, why: 'Potenzgesetz', approx: '4.6' }] },
    ],
    result: r`Nach **0,69 s** ist die Spannung halbiert, nach **4,6 s** ist sie unter 1 %. Daher kommt die Faustregel „nach \(5\tau\) ist er praktisch leer“.`,
    insight: r`Die Halbwertszeit ist immer \(\tau\cdot\ln 2\), egal bei welcher Startspannung – dieselbe Formel wie beim radioaktiven Zerfall.`,
    numbers: [[tex`10000\cdot 0{,}0001`, '1.0'], [tex`100\cdot e^{-5}`, '0.67']],
  },
];
