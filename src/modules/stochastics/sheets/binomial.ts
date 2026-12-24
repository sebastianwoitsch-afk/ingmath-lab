/** Themenkarte Zufallsgrößen und Binomialverteilung. */
import { analogy, box, faded, h, p, quiz, sec, sheet, show, steps, table, tip, ul, wrong } from '@core/knowledge/sheet-build';
import { ST, stLaw as L, stSkill as S } from '../ids';
import { BINOMIAL_DAILY, BINOMIAL_TECH } from './binomial-life';

const r = String.raw;

export const BINOMIAL_SHEET = sheet({
  id: 'st/binomial',
  moduleId: ST,
  title: 'Zufallsgrößen und Binomialverteilung',
  icon: '🎯',
  minutes: 20,
  skills: [S('distribution'), S('expectation'), S('bernoulli'), S('cumulative'), S('sigma-rules'), S('hypergeometric'), S('poisson')],
  lead: r`Eine Zufallsgröße macht aus Zufall eine Zahl: Gewinn in Euro, Anzahl der Treffer. Dann kannst du fragen, was im Schnitt herauskommt und wie stark es schwankt.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Kugeln, die durch ein Nagelbrett fallen',
        r`Eine Kugel fällt durch ein Brett voller Nägel. An jedem Nagel springt sie zufällig nach links oder rechts. Unten stehen Fächer. Eine einzelne Kugel ist unberechenbar, aber tausend Kugeln bilden immer denselben **Hügel**: viele in der Mitte, wenige am Rand. Das Gerät heißt Galtonbrett, und der Hügel ist die Binomialverteilung.`,
        [
          ['eine Reihe Nägel', r`ein Versuch (\(n\) Reihen)`],
          ['Sprung nach rechts', r`Treffer, Wahrscheinlichkeit \(p\)`],
          ['Fach Nummer k', r`genau \(k\) Treffer, \(X=k\)`],
          ['die Mitte des Hügels', r`Erwartungswert \(\mu=n\cdot p\)`],
          ['wie breit der Hügel ist', r`Standardabweichung \(\sigma\)`],
        ],
        r`Ist das Brett schief gestellt (\(p\neq0{,}5\)), rutscht der Hügel zur Seite. Im Labor „Galtonbrett“ kannst du das ausprobieren.`,
      ),
    ]),
    sec('distribution', 'Zufallsgröße und Verteilung', [
      p(r`Eine **Zufallsgröße** X ordnet jedem Ergebnis eine Zahl zu. Großes X ist die Größe („Anzahl der Sechsen“), kleines x oder k ein möglicher Wert. Die **Verteilung** ist die Tabelle dazu.`),
      p(r`Beispiel: Ein Los kostet nichts und zahlt 0 €, 2 € oder 10 € aus.`),
      table(['Gewinn x', '0 €', '2 €', '10 €'], ['P(X = x)', '0,7', '0,2', '0,1']),
      p(r`**Alle Wahrscheinlichkeiten ergeben zusammen 1.** Fehlt eine, ist sie der Rest: \(1-0{,}2-0{,}1=0{,}7\).`),
      steps(r`\(P(X\geq2)\)`, [r`0{,}2+0{,}1`, r`0{,}3`]),
    ], S('distribution')),
    sec('expectation', 'Erwartungswert und Streuung', [
      p(r`Der **Erwartungswert** \(E(X)\) oder \(\mu\) (griechisch „mü“) ist der Durchschnitt auf lange Sicht. Du wiegst jeden Wert mit seiner Wahrscheinlichkeit:`),
      show(r`E(X)=x_1\cdot P(X=x_1)+\ldots+x_n\cdot P(X=x_n)`, L('expectation')),
      steps('Das Los', [r`0\cdot 0{,}7+2\cdot 0{,}2+10\cdot 0{,}1`, r`0{,}4+1`, r`1{,}4`]),
      p(r`Im Schnitt 1,40 € pro Los. Kein Los zahlt genau 1,40 €, das macht nichts. **Faires Spiel** heißt: Einsatz gleich Erwartungswert.`),
      h('Wie stark schwankt es?'),
      p(r`Die **Varianz** \(V(X)\) ist die durchschnittliche **quadrierte** Abweichung vom Mittelwert. Quadriert wird, damit sich Plus und Minus nicht aufheben. Weil dabei Euro zu Euro² werden, zieht man am Ende die Wurzel: Das ist die **Standardabweichung** \(\sigma\) („sigma“).`),
      show(r`V(X)=\sum(x_i-\mu)^2\cdot P(X=x_i),\quad\sigma=\sqrt{V(X)}`, L('variance')),
      p(r`Das Zeichen \(\sum\) (großes Sigma) heißt „alles davon zusammenzählen“. Schneller geht es mit dem **Verschiebungssatz**: Mittelwert der Quadrate minus Quadrat des Mittelwerts.`),
      show(r`V(X)=E(X^2)-\mu^2`, L('shift-formula')),
      steps('Das Los', [r`0^2\cdot 0{,}7+2^2\cdot 0{,}2+10^2\cdot 0{,}1-1{,}4^2`, r`10{,}8-1{,}96`, r`8{,}84 # Wurzel daraus: σ ≈ 2,97`]),
      h('Alle Werte umrechnen'),
      show(r`E(aX+b)=a\cdot E(X)+b,\quad V(aX+b)=a^2\cdot V(X)`, L('linearity')),
      p(r`Verdoppelst du alle Gewinne und ziehst 3 € Einsatz ab, ist der Schnitt \(2\cdot1{,}4-3=-0{,}2\). Das Abziehen verschiebt nur, es streut nicht: b kommt in V nicht vor.`),
    ], S('expectation')),
    sec('bernoulli', 'Die Bernoulli-Formel', [
      p(r`**Bernoulli-Kette:** Du wiederholst denselben Versuch n-mal, unabhängig, mit nur zwei Ausgängen: Treffer (p) oder Niete (\(1-p\), oft q genannt).`),
      show(r`P(X=k)=\binom{n}{k}\cdot p^k\cdot(1-p)^{n-k}`, L('bernoulli')),
      p(r`**Woher kommt sie?** Aus dem Baum. Ein Pfad mit k Treffern und \(n-k\) Nieten hat die Wahrscheinlichkeit \(p^k(1-p)^{n-k}\). Und \(\binom nk\) zählt, auf wie viele Arten sich die k Treffer auf die n Versuche verteilen.`),
      steps('5 Versuche mit p = 0,4: genau 2 Treffer', [r`\binom{5}{2}\cdot 0{,}4^2\cdot 0{,}6^3`, r`10\cdot 0{,}16\cdot 0{,}216`, r`0{,}3456`]),
      tip(r`Kontrolle: Die Exponenten müssen zusammen n ergeben.`),
      p(r`Tauschst du Treffer und Nieten, liest du dieselbe Verteilung rückwärts:`),
      show(r`P_{n;p}(X\le k)=P_{n;1-p}(Y\ge n-k)`, L('binomial-distribution-symmetry')),
    ], S('bernoulli')),
    sec('cumulative', 'Höchstens, mindestens, zwischen', [
      p(r`Tafeln und Taschenrechner geben **kumulierte** (aufsummierte) Werte: \(P(X\leq k)\), also „höchstens k“. Alles andere führst du darauf zurück:`),
      table(['Text', 'Umschreiben'], ['höchstens 5', r`\(P(X\leq5)\)`], ['weniger als 5', r`\(P(X\leq4)\)`], ['mindestens 5', r`\(1-P(X\leq4)\)`], ['mehr als 5', r`\(1-P(X\leq5)\)`], ['genau 5', r`\(P(X\leq5)-P(X\leq4)\)`], ['3 bis 5', r`\(P(X\leq5)-P(X\leq2)\)`]),
      show(r`P(X\ge3)=1-P(X\le2)`, L('cumulative-complement')),
      p(r`**Warum beim Mindestens eins weniger?** Von „3, 4, 5, …“ bleibt als Rest „0, 1, 2“. Die 3 selbst gehört ja dazu und darf nicht abgezogen werden.`),
    ], S('cumulative')),
    sec('sigma', 'μ, σ und die σ-Regeln', [
      show(r`\mu=n\cdot p,\quad\sigma=\sqrt{n\cdot p\cdot(1-p)}`, L('binomial-parameters')),
      p(r`100 Münzwürfe: Du erwartest \(100\cdot0{,}5=50\)-mal Kopf. Schwankung:`),
      steps('σ für 100 Münzwürfe', [r`\sqrt{100\cdot 0{,}5\cdot 0{,}5}`, r`\sqrt{25}`, r`5`]),
      table(['Bereich um μ', 'enthält etwa'], [r`\(\pm1\sigma\)`, '68 % der Fälle'], [r`\(\pm2\sigma\)`, '95 %'], [r`\(\pm3\sigma\)`, '99,7 %']),
      p(r`Bei 100 Würfen sind also 40 bis 60 Köpfe normal. 70 wären 4σ entfernt: Da stimmt etwas mit der Münze nicht. Faustregel: Die σ-Regeln passen gut, wenn \(\sigma>3\) ist.`),
    ], S('sigma-rules')),
    sec('relatives', 'Zwei Verwandte: hypergeometrisch und Poisson', [
      h('Ohne Zurücklegen: hypergeometrisch'),
      p(r`Bernoulli braucht in jedem Versuch dasselbe p. Ziehst du ohne Zurücklegen aus einer kleinen Menge, ändert sich p. Dann zählst du mit Kombinationen: M Treffer unter N Stück, n werden gezogen.`),
      show(r`P(X=k)=\frac{\binom{M}{k}\cdot\binom{N-M}{n-k}}{\binom{N}{n}}`, L('hypergeometric')),
      steps('10 Lose, 4 Gewinne, 3 ziehen: genau 2 Gewinne', [r`\frac{\binom{4}{2}\cdot\binom{6}{1}}{\binom{10}{3}}`, r`\frac{6\cdot 6}{120}`, r`0{,}3`]),
      h('Viele Chancen, seltenes Ereignis: Poisson'),
      p(r`Wie viele Anrufe kommen in einer Stunde? Es gibt kein festes n, nur einen Schnitt \(\lambda\) (griechisch „lambda“). Dann gilt die Poisson-Verteilung:`),
      show(r`P(X=k)=\frac{\lambda^k}{k!}\cdot e^{-\lambda}`, L('poisson')),
      steps('Im Schnitt 2 Anrufe: genau 3', [r`\frac{2^3}{3!}\cdot e^{-2}`, r`\frac{4}{3}\cdot e^{-2} # # 0.180`]),
      p(r`Sie nähert auch die Binomialverteilung gut an, wenn n groß und p klein ist. Dann nimmst du \(\lambda=n\cdot p\).`),
    ], S('hypergeometric'), S('poisson')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`P(X=2)=p^2(1-p)^{3}`, r`0{,}4^2\cdot 0{,}6^3=0{,}3456`, r`Das ist nur **ein** Pfad (0,03456). Es gibt \(\binom52=10\) davon.`, r`\binom{5}{2}\cdot 0{,}4^2\cdot 0{,}6^3=0{,}3456`),
      wrong(r`V(2X)=2\cdot V(X)`, r`2^2=2`, r`Die Varianz ist quadratisch: Faktor \(2^2=4\). Nur σ verdoppelt sich.`, r`2^2=4`, undefined, r`V(2X)=4\cdot V(X)`),
      wrong(r`E(X^2)=E(X)^2`, r`10{,}8=1{,}4^2`, r`Beim Los: 10,8 gegen 1,96. Der Unterschied ist genau die Varianz.`, r`10{,}8-1{,}4^2=8{,}84`, undefined, r`E(X^2)-E(X)^2=V(X)`),
      ul(r`\(P(X\geq5)=1-P(X\leq5)\): Dann fehlt die 5. Richtig ist \(1-P(X\leq4)\).`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Wahrscheinlichster Wert:** liegt immer direkt bei \(\mu=np\).`, r`**σ bei p = 0,5:** \(\frac{\sqrt n}{2}\). Für 100 also 5, für 400 also 10.`, r`**Viermal so viele Versuche** verdoppeln die absolute Schwankung, halbieren aber die prozentuale.`),
    ]),
  ],
  everyday: BINOMIAL_DAILY,
  engineering: BINOMIAL_TECH,
  practice: [
    faded('Eine Zeile fehlt', r`4 Münzwürfe: genau 3-mal Kopf.`, 1, [r`\binom{4}{3}\cdot 0{,}5^3\cdot 0{,}5`, r`4\cdot 0{,}5^4`, r`0{,}25`]),
    faded('Zwei Zeilen fehlen', r`Werte 1, 2, 5 mit 0,5; 0,3; 0,2. Berechne E(X).`, 2, [r`1\cdot 0{,}5+2\cdot 0{,}3+5\cdot 0{,}2`, r`0{,}5+0{,}6+1`, r`2{,}1`]),
    faded('Drei Zeilen fehlen', r`\(n=150\), \(p=0{,}4\). Berechne σ.`, 3, [r`\sqrt{150\cdot 0{,}4\cdot(1-0{,}4)}`, r`\sqrt{60\cdot 0{,}6} # μ = 60`, r`\sqrt{36}`, r`6`]),
  ],
  quiz: quiz(
    [r`Erwartungswert eines Würfels?`, r`\frac{1+2+3+4+5+6}{6}=3{,}5`, r`\frac{1+2+3+4+5+6}{6}=3{,}5`, r`3{,}5`],
    [r`\(n=50\), \(p=0{,}2\). \(\mu\)?`, r`10`, r`50\cdot 0{,}2=10`, r`10`],
    [r`„Mehr als 7“ mit der Tafel?`, r`1-P(X\leq7)`, '', r`? \(1-P(X\leq7)\) / \(1-P(X\leq6)\) / \(P(X\leq7)\)`],
    [r`\(E(X)=4\). \(E(3X+1)\)?`, r`13`, r`3\cdot 4+1=13`, r`13`],
    [r`\(V(X)=5\). \(V(3X+1)\)?`, r`45`, r`3^2\cdot 5=45`, r`45`],
    [r`Poisson mit \(\lambda=1\): \(P(X=0)\)?`, r`e^{-1}\approx0{,}37`, '', r`e^{-1}`],
  ),
  summary: [
    box(r`E(X)=\sum x_i\cdot P(X=x_i)\qquad V(X)=E(X^2)-\mu^2`, r`P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}`, r`\mu=np\qquad\sigma=\sqrt{np(1-p)}`, r`P(X\geq k)=1-P(X\leq k-1)`, r`\text{ohne Zurücklegen: hypergeometrisch}`, r`\text{selten, nur Schnitt bekannt: Poisson}`),
    p(r`**Merksatz:** Ein Pfad mal Anzahl der Pfade.`),
  ],
  facts: [r`1-0{,}2-0{,}1=0{,}7`, r`2\cdot 1{,}4-3=-0{,}2`],
  numbers: [r`\sqrt{8{,}84} # 2.97`, r`e^{-1} # 0.37`, r`0{,}4^2\cdot 0{,}6^3 # 0.03456`, r`\Phi(1)-\Phi(-1) # 0.68`, r`\Phi(2)-\Phi(-2) # 0.95`, r`\Phi(3)-\Phi(-3) # 0.997`],
});
