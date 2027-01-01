/** Wissenskarten MX1–MX20 Matrizen. Geprüft wird jeweils die Beispielrechnung. */
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex } from '@core/math/types';
import { MX, mxBug as B, mxLab, mxLaw as L, mxSkill as S } from './ids';

const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
const C: DomainSpec = { variables: [] };
const law = (l: Omit<Law, 'moduleId' | 'tags' | 'rules' | 'check' | 'conditions'>): Law => ({ moduleId: MX, tags: ['formelsammlung', 'ingenieur'], rules: [], check: 'none', conditions: C, ...l });
const steps = (...rows: (readonly [Latex, string])[]) => rows.map(([latex, because]) => ({ latex, because }));
const LAB = mxLab('warp');

export const MX_LAWS: readonly Law[] = [
  law({
    id: L('read'), kind: 'definition', code: 'MX1', title: 'Matrix: Einträge, Summe, Transponierte', statement: tex`a_{ij}:\;\text{Zeile }i\text{, Spalte }j,\quad(A+B)_{ij}=a_{ij}+b_{ij},\quad(A^T)_{ij}=a_{ji}`,
    conditionsText: 'addieren geht nur bei gleicher Größe; transponieren geht immer', derivedFrom: [],
    derivation: { idea: 'Steht in A an der Stelle 2, 3 eine 7 und in B dort eine −2, steht in der Summe:', kind: 'argument', steps: steps([tex`7+(-2)`, 'gleicher Platz zu gleichem Platz'], [tex`5`, 'in der Transponierten steht das dann an der Stelle 3, 2']) },
    howTo: ['Erst die Zeile abzählen, dann die Spalte.', 'Addieren: gleicher Platz zu gleichem Platz.', 'Transponieren: Zeilen werden Spalten, die Diagonale bleibt.'],
    mnemonics: [{ text: 'Zeilen zuerst, Spalten später. Im Kino: Reihe, dann Platz.', type: 'satz' }], pitfalls: [B('row-col')], skills: [S('read')],
  }),
  law({
    id: L('mat-vec'), kind: 'definition', code: 'MX2', title: 'Matrix mal Vektor', statement: tex`\begin{pmatrix}a&b\\c&d\end{pmatrix}\cdot\begin{pmatrix}x\\y\end{pmatrix}=\begin{pmatrix}ax+by\\cx+dy\end{pmatrix}`,
    conditionsText: 'der Vektor hat so viele Einträge, wie die Matrix Spalten hat', derivedFrom: [L('read')],
    derivation: { idea: 'Die Matrix mit den Zeilen (2 | 1) und (0 | 3) mal (4 | 5), oben:', kind: 'argument', steps: steps([tex`2\cdot 4+1\cdot 5`, 'erste Zeile mal Vektor'], [tex`13`, 'unten kommt 0 · 4 + 3 · 5, also 15, heraus']) },
    howTo: ['Erste Zeile auf den Vektor legen, malnehmen, addieren.', 'Mit jeder weiteren Zeile genauso.'],
    mnemonics: [{ text: 'Die Zeile legt sich auf den Vektor.', type: 'bild' }, { text: 'Das Ergebnis ist eine Mischung der Spalten: x-mal die erste plus y-mal die zweite.', type: 'muster' }], pitfalls: [B('column-first')], skills: [S('mat-vec')], visual: LAB,
  }),
  law({
    id: L('mat-mul'), kind: 'definition', code: 'MX3', title: 'Matrix mal Matrix', statement: tex`(A\cdot B)_{ij}=\text{Zeile }i\text{ von }A\;\cdot\;\text{Spalte }j\text{ von }B`,
    conditionsText: 'A hat so viele Spalten wie B Zeilen; die Reihenfolge darf man nicht tauschen', derivedFrom: [L('mat-vec')],
    derivation: { idea: 'A mit den Zeilen (1 | 2), (0 | 1) und B mit den Zeilen (3 | 0), (1 | 1). Oben links einmal A · B, einmal B · A:', kind: 'argument', steps: steps([tex`1\cdot 3+2\cdot 1`, 'Zeile von A mal Spalte von B'], [tex`5`, 'bei B · A stünde dort 3 · 1 + 0 · 0, also 3']) },
    howTo: ['Größen prüfen: Die inneren Zahlen müssen gleich sein, die äußeren bleiben übrig.', 'Zeile links mal Spalte rechts, für jeden Platz.'],
    mnemonics: [{ text: 'Zeile mal Spalte. Z kommt im Spruch vor S: „Zuerst Socken“.', type: 'satz' }], pitfalls: [B('entrywise'), B('commutes')], skills: [S('mat-mul')], visual: LAB,
  }),
  law({
    id: L('gauss'), kind: 'law', code: 'MX4', title: 'Gauß-Verfahren mit Matrix', statement: tex`(A\,|\,\vec{b})\;\rightarrow\;\text{Zeilenstufenform}`,
    conditionsText: 'erlaubt: Zeilen tauschen, Zeile mal Zahl (nicht 0), Vielfaches einer anderen Zeile dazu, immer auch rechts vom Strich', derivedFrom: [L('mat-vec')],
    derivation: { idea: 'Zeilen (1 | 2 | 8) und (3 | 1 | 9). II minus 3 mal I, hinten gerechnet:', kind: 'argument', steps: steps([tex`9-3\cdot 8`, 'auch die rechte Seite'], [tex`-15`, 'in der Mitte steht 1 − 3 · 2 = −5, also ist y = 3']) },
    howTo: ['Oben links eine Zahl, die nicht 0 ist. Notfalls tauschen.', 'Darunter Nullen erzeugen, Spalte für Spalte.', 'Von unten nach oben auflösen.'],
    mnemonics: [{ text: 'Eine Treppe aus Nullen, von links unten nach rechts oben.', type: 'bild' }], pitfalls: [B('rhs-forgotten')], skills: [S('system')],
  }),
  law({
    id: L('rank'), kind: 'law', code: 'MX5', title: 'Rang und Lösbarkeit', statement: tex`\operatorname{rg}(A)<\operatorname{rg}(A|\vec{b}):\text{ keine Lösung},\quad\operatorname{rg}(A)=\operatorname{rg}(A|\vec{b})=n:\text{ genau eine}`,
    conditionsText: 'n ist die Zahl der Unbekannten; sind beide Ränge gleich und kleiner als n, gibt es unendlich viele Lösungen', derivedFrom: [L('gauss')],
    derivation: { idea: 'Zeilen (1 | 2) und (2 | 4): II minus 2 mal I.', kind: 'argument', steps: steps([tex`4-2\cdot 2`, 'zweite Spalte, in der ersten steht auch 0'], [tex`0`, 'die Zeile verschwindet, der Rang ist 1']) },
    howTo: ['Zeilenstufenform herstellen.', 'Zeilen zählen, die nicht nur aus Nullen bestehen.', 'Letzte Zeile lesen: 0 = 0 heißt frei, 0 = 5 heißt unlösbar.'],
    mnemonics: [{ text: 'Null gleich null: eine Gleichung zu viel. Null gleich fünf: eine Lüge zu viel.', type: 'satz' }], pitfalls: [B('zero-row'), B('rank-rows')], skills: [S('rank')],
  }),
  law({
    id: L('inverse2'), kind: 'law', code: 'MX6', title: 'Inverse 2×2', statement: tex`\begin{pmatrix}a&b\\c&d\end{pmatrix}^{-1}=\frac{1}{ad-bc}\cdot\begin{pmatrix}d&-b\\-c&a\end{pmatrix}`,
    conditionsText: 'nur wenn ad − bc nicht 0 ist', derivedFrom: [L('mat-mul')],
    derivation: { idea: 'A mit den Zeilen (2 | 1), (5 | 3). Determinante 1, Inverse mit den Zeilen (3 | −1), (−5 | 2). Probe oben links und oben rechts:', kind: 'argument', steps: steps([tex`2\cdot 3+1\cdot(-5)`, 'erste Zeile mal erste Spalte'], [tex`1`, 'daneben kommt 2 · (−1) + 1 · 2 = 0 heraus, das ist die Einheitsmatrix']) },
    howTo: ['Diagonale tauschen.', 'Bei den anderen beiden das Vorzeichen drehen.', 'Durch die Determinante teilen.'],
    mnemonics: [{ text: 'Tauschen, drehen, teilen.', type: 'satz' }], pitfalls: [B('inverse-entries'), B('inverse-no-det')], skills: [S('inverse2')],
  }),
  law({
    id: L('inverse'), kind: 'law', code: 'MX7', title: 'Inverse mit Gauß-Jordan', statement: tex`(A\,|\,E)\;\rightarrow\;(E\,|\,A^{-1}),\quad(A\cdot B)^{-1}=B^{-1}\cdot A^{-1}`,
    conditionsText: 'nur quadratische Matrizen mit Determinante ungleich 0', derivedFrom: [L('gauss'), L('inverse2')],
    derivation: { idea: 'Warum die Reihenfolge wechselt, zeigt schon eine Rechnung mit Zahlen: erst mal 2, dann plus 3. Rückwärts von 11:', kind: 'argument', steps: steps([tex`\frac{11-3}{2}`, 'erst die 3 weg, dann durch 2'], [tex`4`, 'Probe: 4 · 2 + 3 = 11']) },
    howTo: ['Links A, rechts die Einheitsmatrix.', 'Nullen unter die Diagonale, Einsen auf sie, Nullen darüber.', 'Rechts steht dann die Inverse.'],
    mnemonics: [{ text: 'Erst Socken, dann Schuhe. Zurück: erst Schuhe, dann Socken.', type: 'bild' }], pitfalls: [B('inverse-order')], skills: [S('inverse3')],
  }),
  law({
    id: L('independent'), kind: 'definition', code: 'MX8', title: 'Linear unabhängig', statement: tex`r\cdot\vec{a}+s\cdot\vec{b}+t\cdot\vec{c}=\vec{0}\;\Rightarrow\;r=s=t=0`,
    conditionsText: 'drei Vektoren im Raum sind genau dann unabhängig, wenn ihre Determinante nicht 0 ist', derivedFrom: [L('rank')],
    derivation: { idea: 'Ist (5 | −1) eine Mischung aus (1 | 1) und (2 | −1)? Mit 1-mal und 2-mal, oben:', kind: 'argument', steps: steps([tex`1\cdot 1+2\cdot 2`, 'obere Zeile'], [tex`5`, 'unten: 1 · 1 + 2 · (−1) = −1, passt auch']) },
    howTo: ['Vektoren in eine Matrix schreiben.', 'Rang oder Determinante ausrechnen.', 'Voller Rang heißt unabhängig.'],
    mnemonics: [{ text: 'Unabhängig heißt: Keiner lässt sich aus den anderen zusammenbauen.', type: 'satz' }], pitfalls: [B('pairwise')], skills: [S('independent')],
  }),
  law({
    id: L('basis'), kind: 'definition', code: 'MX9', title: 'Hülle, Basis, Dimension', statement: tex`\dim=\text{Zahl der unabhängigen Vektoren}=\text{Rang}`,
    conditionsText: 'eine Basis spannt alles auf und enthält keinen überflüssigen Vektor', derivedFrom: [L('independent')],
    derivation: { idea: '(1 | 0 | 0), (0 | 1 | 0) und (1 | 1 | 0): Der dritte ist die Summe der ersten beiden.', kind: 'argument', steps: steps([tex`3-1`, 'drei Vektoren, einer ist überflüssig'], [tex`2`, 'sie spannen nur eine Ebene auf']) },
    howTo: ['Vektoren als Zeilen schreiben, Zeilenstufenform.', 'Die Zeilen, die übrig bleiben, sind eine Basis.', 'Ihre Anzahl ist die Dimension.'],
    mnemonics: [{ text: 'Eins ist Gerade, zwei ist Ebene, drei ist Raum.', type: 'satz' }], pitfalls: [B('dimension-count')], skills: [S('basis')],
  }),
  law({
    id: L('transform'), kind: 'law', code: 'MX10', title: 'Drehen, spiegeln, hintereinander', statement: tex`R=\begin{pmatrix}\cos\varphi&-\sin\varphi\\\sin\varphi&\cos\varphi\end{pmatrix},\quad B\cdot A\cdot\vec{x}:\text{ erst }A\text{, dann }B`,
    conditionsText: 'Drehung um den Nullpunkt gegen den Uhrzeigersinn; die Spalten der Matrix sind die Bilder von (1 | 0) und (0 | 1)', derivedFrom: [L('mat-mul')],
    derivation: { idea: 'Der Punkt (3 | 1) um 90° gedreht. Der Kosinus ist 0, der Sinus 1. Oben:', kind: 'argument', steps: steps([tex`0\cdot 3+(-1)\cdot 1`, 'erste Zeile mal Punkt'], [tex`-1`, 'unten kommt 3 heraus, der Punkt landet bei (−1 | 3)']) },
    howTo: ['Wohin kommen (1 | 0) und (0 | 1)? Das sind die Spalten.', 'Mehrere Schritte: Der erste steht ganz rechts.', 'Um einen anderen Punkt drehen: hinschieben, drehen, zurückschieben.'],
    mnemonics: [{ text: 'Was dem Punkt am nächsten steht, packt ihn zuerst.', type: 'bild' }], pitfalls: [B('transform-order'), B('rotate-backwards')], skills: [S('transform')], visual: LAB,
  }),
  law({
    id: L('det'), kind: 'definition', code: 'MX11', title: 'Determinante', statement: tex`\det\begin{pmatrix}a&b\\c&d\end{pmatrix}=ad-bc`,
    conditionsText: 'für 3×3 gibt es die Regel von Sarrus: drei Diagonalen plus, drei minus; ab 4×4 gilt Sarrus nicht mehr', derivedFrom: [L('read')],
    derivation: { idea: 'Zeilen (3 | 1) und (2 | 4):', kind: 'argument', steps: steps([tex`3\cdot 4-1\cdot 2`, 'Diagonale minus Gegendiagonale'], [tex`10`, 'Flächen werden mit dieser Matrix zehnmal so groß']) },
    howTo: ['2×2: Diagonale malnehmen, Gegendiagonale abziehen.', '3×3: erste zwei Spalten daneben noch einmal schreiben, drei Diagonalen nach rechts unten plus, drei nach links unten minus.'],
    mnemonics: [{ text: 'Die Determinante ist der Flächenfaktor. Null heißt plattgedrückt.', type: 'bild' }], pitfalls: [B('det-plus')], skills: [S('det')], visual: LAB,
  }),
  law({
    id: L('det-rules'), kind: 'law', code: 'MX12', title: 'Rechenregeln für Determinanten', statement: tex`\det(A\cdot B)=\det A\cdot\det B,\quad\det(k\cdot A)=k^n\cdot\det A,\quad\det A^T=\det A`,
    conditionsText: 'n ist die Zahl der Zeilen; für A + B gibt es keine Regel', derivedFrom: [L('det')],
    derivation: { idea: 'Zeilen (1 | 2), (3 | 4) haben die Determinante −2. Alles verdoppelt:', kind: 'argument', steps: steps([tex`2\cdot 8-4\cdot 6`, 'Determinante von (2 | 4), (6 | 8)'], [tex`-8`, 'ausgerechnet'], [tex`2^2\cdot(-2)`, 'der Faktor kommt zweimal heraus']) },
    howTo: ['Zwei Zeilen tauschen: Vorzeichen dreht sich.', 'Eine Zeile mal k: Determinante mal k.', 'Vielfaches einer anderen Zeile dazu: nichts ändert sich.', 'Entwickeln nach der Zeile mit den meisten Nullen, Vorzeichen wie ein Schachbrett.'],
    mnemonics: [{ text: 'Jede Zeile zahlt den Faktor einzeln.', type: 'satz' }], pitfalls: [B('det-factor'), B('det-sum')], skills: [S('det-rules')],
  }),
  law({
    id: L('kernel'), kind: 'definition', code: 'MX13', title: 'Kern und Bild', statement: tex`\text{Kern}(A)=\{\vec{v}:\;A\cdot\vec{v}=\vec{0}\},\quad\dim\text{Kern}+\operatorname{rg}(A)=n`,
    conditionsText: 'n ist die Zahl der Spalten', derivedFrom: [L('rank'), L('mat-vec')],
    derivation: { idea: 'Zeilen (1 | 2), (2 | 4) und der Vektor (2 | −1), oben:', kind: 'argument', steps: steps([tex`1\cdot 2+2\cdot(-1)`, 'erste Zeile mal Vektor'], [tex`0`, 'unten genauso, also liegt er im Kern']) },
    howTo: ['System mit lauter Nullen rechts lösen.', 'Freie Unbekannte gleich 1 setzen, den Rest ausrechnen.', 'Keine freie Unbekannte: Im Kern liegt nur der Nullvektor.'],
    mnemonics: [{ text: 'Der Kern ist, was unter der Presse verschwindet.', type: 'bild' }], pitfalls: [B('kernel-trivial')], skills: [S('kernel')],
  }),
  law({
    id: L('gram-schmidt'), kind: 'law', code: 'MX14', title: 'Gram-Schmidt', statement: tex`\vec{w}_2=\vec{b}-\frac{\vec{b}\cdot\vec{a}}{\vec{a}\cdot\vec{a}}\cdot\vec{a},\quad\vec{e}=\frac{\vec{w}}{|\vec{w}|}`,
    conditionsText: 'für unabhängige Vektoren; bei drei Vektoren werden beim dritten zwei Schatten abgezogen', derivedFrom: [L('independent')],
    derivation: { idea: 'a = (1 | 1), b = (4 | 2). Der Schatten ist 3 · (1 | 1), übrig bleibt (1 | −1). Probe:', kind: 'argument', steps: steps([tex`1\cdot 1+(-1)\cdot 1`, 'Rest mal a'], [tex`0`, 'steht senkrecht']) },
    howTo: ['Ersten Vektor behalten.', 'Vom zweiten den Schatten auf den ersten abziehen.', 'Am Ende jeden durch seine Länge teilen.'],
    mnemonics: [{ text: 'Schatten weg, was bleibt, steht gerade.', type: 'bild' }], pitfalls: [B('gs-undivided')], skills: [S('gram-schmidt')],
  }),
  law({
    id: L('eigenvalues'), kind: 'law', code: 'MX15', title: 'Eigenwerte', statement: tex`\det(A-\lambda E)=0,\quad\text{bei 2×2: }\lambda^2-\operatorname{sp}(A)\cdot\lambda+\det A=0`,
    conditionsText: 'Summe der Eigenwerte ist die Spur, Produkt ist die Determinante', derivedFrom: [L('det')],
    derivation: { idea: 'Zeilen (4 | 1), (2 | 3): Spur 7, Determinante 10. Probe mit λ = 5:', kind: 'argument', steps: steps([tex`5^2-7\cdot 5+10`, 'eingesetzt'], [tex`0`, 'passt, der andere Eigenwert ist 7 − 5 = 2']) },
    howTo: ['Spur und Determinante ausrechnen.', 'Quadratische Gleichung lösen.', 'Probe: Summe gleich Spur, Produkt gleich Determinante.'],
    mnemonics: [{ text: 'Spur ist Summe, Determinante ist Produkt.', type: 'satz' }], pitfalls: [B('eigen-diagonal')], skills: [S('eigenvalues')], visual: LAB,
  }),
  law({
    id: L('eigenvectors'), kind: 'definition', code: 'MX16', title: 'Eigenvektoren', statement: tex`A\cdot\vec{v}=\lambda\cdot\vec{v}\;\Leftrightarrow\;(A-\lambda E)\cdot\vec{v}=\vec{0}`,
    conditionsText: 'v ist nicht der Nullvektor; jedes Vielfache zählt genauso', derivedFrom: [L('eigenvalues'), L('kernel')],
    derivation: { idea: 'Zeilen (4 | 1), (2 | 3), Vektor (1 | 1). Oben:', kind: 'argument', steps: steps([tex`4\cdot 1+1\cdot 1`, 'erste Zeile mal Vektor'], [tex`5\cdot 1`, 'das 5-Fache, unten kommt auch 5 heraus']) },
    howTo: ['Eigenwert auf der Diagonale abziehen.', 'Eine Zeile nehmen, die nicht null ist.', 'Bei 2×2: ihre Zahlen tauschen, ein Vorzeichen drehen. Fertig.'],
    mnemonics: [{ text: 'Eigenvektoren bleiben auf ihrer Linie. Alle anderen werden verdreht.', type: 'bild' }], pitfalls: [B('lambda-plus')], skills: [S('eigenvectors')], visual: LAB,
  }),
  law({
    id: L('diagonalize'), kind: 'consequence', code: 'MX17', title: 'Diagonalisieren', statement: tex`A=P\cdot D\cdot P^{-1}\;\Rightarrow\;A^k=P\cdot D^k\cdot P^{-1}`,
    conditionsText: 'P enthält die Eigenvektoren als Spalten, D die Eigenwerte in derselben Reihenfolge; es müssen genug unabhängige Eigenvektoren da sein', derivedFrom: [L('eigenvectors'), L('inverse2')],
    derivation: { idea: 'Zu λ = 5 und λ = 2 gehören (1 | 1) und (1 | −2). Für (2 | −1), ihre Summe, nach zwei Schritten, oben:', kind: 'argument', steps: steps([tex`5^2\cdot 1+2^2\cdot 1`, 'jeder Teil wird für sich gestreckt'], [tex`29`, 'Probe mit A · (A · v): dasselbe']) },
    howTo: ['Eigenwerte und Eigenvektoren bestimmen.', 'Nur die Diagonale von D hoch nehmen.', 'P davor, Inverse dahinter.'],
    mnemonics: [{ text: 'Hin zu den bequemen Achsen, dort strecken, wieder zurück.', type: 'bild' }], pitfalls: [B('power-entries')], skills: [S('diagonalize')],
  }),
  law({
    id: L('definite'), kind: 'law', code: 'MX18', title: 'Definitheit', statement: tex`A\text{ positiv definit}\;\Leftrightarrow\;\text{alle Hauptminoren}>0\;\Leftrightarrow\;\text{alle }\lambda>0`,
    conditionsText: 'nur für symmetrische Matrizen; negativ definit: Hauptminoren abwechselnd minus, plus, minus …', derivedFrom: [L('eigenvalues'), L('det')],
    derivation: { idea: 'Zeilen (2 | 1), (1 | 2): links oben steht 2, und die Determinante ist:', kind: 'argument', steps: steps([tex`2\cdot 2-1\cdot 1`, 'zweiter Hauptminor'], [tex`3`, 'beide positiv, also positiv definit']) },
    howTo: ['Prüfen: symmetrisch?', 'Ecke links oben, dann 2×2, dann 3×3: Determinanten ausrechnen.', 'Alle positiv: positiv definit.'],
    mnemonics: [{ text: 'Positiv ist eine Schale, negativ eine Kuppe, indefinit ein Sattel.', type: 'bild' }], pitfalls: [B('positive-entries')], skills: [S('definite')],
  }),
  law({
    id: L('cholesky'), kind: 'law', code: 'MX19', title: 'Cholesky-Zerlegung', statement: tex`A=L\cdot L^T,\quad l_{11}=\sqrt{a_{11}},\quad l_{21}=\frac{a_{21}}{l_{11}},\quad l_{22}=\sqrt{a_{22}-l_{21}^2}`,
    conditionsText: 'nur für symmetrische, positiv definite Matrizen', derivedFrom: [L('definite'), L('mat-mul')],
    derivation: { idea: 'Zeilen (4 | 2), (2 | 5): oben links √4 = 2, darunter 2 : 2 = 1. Unten rechts:', kind: 'argument', steps: steps([tex`\sqrt{5-1^2}`, 'erst abziehen, dann Wurzel'], [tex`2`, 'Probe: 1² + 2² = 5']) },
    howTo: ['Spalte für Spalte, von oben nach unten.', 'Diagonale: Eintrag minus Quadrate links davon, Wurzel.', 'Darunter: Eintrag minus Produkte links, durch die Diagonale.'],
    mnemonics: [{ text: 'Die Wurzel aus einer Matrix, als Dreieck.', type: 'bild' }], pitfalls: [B('chol-roots')], skills: [S('cholesky')],
  }),
  law({
    id: L('svd'), kind: 'law', code: 'MX20', title: 'Singulärwerte', statement: tex`\sigma_i=\sqrt{\lambda_i(A^T\cdot A)},\quad A=U\cdot\Sigma\cdot V^T`,
    conditionsText: 'geht für jede Matrix, auch für rechteckige; Singulärwerte sind nie negativ', derivedFrom: [L('eigenvalues'), L('mat-mul')],
    derivation: { idea: 'Zeilen (3 | 0), (4 | 0): AᵀA hat oben links', kind: 'argument', steps: steps([tex`\sqrt{3\cdot 3+4\cdot 4}`, 'Eigenwert 25, davon die Wurzel'], [tex`5`, 'der andere Singulärwert ist 0']) },
    howTo: ['Transponierte mal Matrix.', 'Eigenwerte davon.', 'Wurzeln ziehen, der größte zuerst.'],
    mnemonics: [{ text: 'Aus einem Kreis wird eine Ellipse. Die Singulärwerte sind ihre Halbachsen.', type: 'bild' }], pitfalls: [B('sv-no-root'), B('sv-eigen')], skills: [S('svd')],
  }),
];
