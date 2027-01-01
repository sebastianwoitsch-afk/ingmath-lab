/** Wissenskarten VG1–VG21 Vektoren und Geometrie. Geprüft wird jeweils die Beispielrechnung. */
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex } from '@core/math/types';
import { VG, vgBug as B, vgLab, vgLaw as L, vgSkill as S } from './ids';

const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
const C: DomainSpec = { variables: [] };
const law = (l: Omit<Law, 'moduleId' | 'tags' | 'rules' | 'check' | 'conditions'> & Partial<Pick<Law, 'check' | 'conditions' | 'tags'>>): Law => ({ moduleId: VG, tags: ['formelsammlung', 'ingenieur'], rules: [], check: 'none', conditions: C, ...l });
const steps = (...rows: (readonly [Latex, string])[]) => rows.map(([latex, because]) => ({ latex, because }));
const [HOOK, SPACE] = [vgLab('hook'), vgLab('space')];

export const VG_LAWS: readonly Law[] = [
  law({
    id: L('pythagoras'), kind: 'law', code: 'VG1', title: 'Satz des Pythagoras', statement: tex`c^2=a^2+b^2`,
    conditionsText: 'nur im rechtwinkligen Dreieck; c liegt dem rechten Winkel gegenüber und ist die längste Seite', derivedFrom: [],
    derivation: { idea: 'In ein Quadrat mit der Seite a + b passen vier gleiche Dreiecke und in der Mitte das Quadrat über c. Mit 3 und 4 nachgerechnet:', kind: 'argument', steps: steps([tex`(3+4)^2-4\cdot\frac{3\cdot 4}{2}`, 'großes Quadrat minus vier Dreiecke'], [tex`49-24`, 'ausgerechnet'], [tex`3^2+4^2`, 'das sind genau die beiden kleinen Quadrate'], [tex`25`, 'also ist c gleich 5']) },
    howTo: ['Such den rechten Winkel. Ihm gegenüber liegt c.', 'c gesucht: Quadrate addieren, Wurzel ziehen.', 'Kurze Seite gesucht: Quadrate abziehen, Wurzel ziehen.'],
    mnemonics: [{ text: '3, 4, 5: So knoten Maurer ein Seil für den rechten Winkel.', type: 'bild' }], pitfalls: [B('pythag-added'), B('leg-as-hyp')], skills: [S('pythagoras')],
  }),
  law({
    id: L('ratios'), kind: 'definition', code: 'VG2', title: 'Sinus, Kosinus, Tangens', statement: tex`\sin\alpha=\frac{\text{Gegenkathete}}{\text{Hypotenuse}},\quad\cos\alpha=\frac{\text{Ankathete}}{\text{Hypotenuse}},\quad\tan\alpha=\frac{\text{Gegenkathete}}{\text{Ankathete}}`,
    conditionsText: 'nur im rechtwinkligen Dreieck; Gegenkathete und Ankathete immer vom Winkel α aus gesehen', derivedFrom: [L('pythagoras')],
    derivation: { idea: 'Im Dreieck mit 3, 4 und 5 ergeben Sinus und Kosinus zum Quadrat zusammen 1. Das ist Pythagoras, geteilt durch c².', kind: 'argument', steps: steps([tex`\left(\frac{3}{5}\right)^2+\left(\frac{4}{5}\right)^2`, 'Sinus² plus Kosinus²'], [tex`\frac{9+16}{25}`, 'zusammengefasst'], [tex`1`, 'das gilt für jeden Winkel']) },
    howTo: ['Winkel markieren, dann die drei Seiten benennen.', 'Welche zwei Seiten sind im Spiel? Danach sin, cos oder tan wählen.', 'Gleichung nach der gesuchten Seite umstellen.'],
    mnemonics: [{ text: 'Die Gegenkathete liegt gegenüber und fasst den Winkel nie an.', type: 'satz' }, { text: 'GAGA Hühnerhof AG: G/H, A/H, G/A, A/G für sin, cos, tan, cot.', type: 'satz' }], pitfalls: [B('opp-adj-swapped')], skills: [S('right-trig')],
  }),
  law({
    id: L('sine-rule'), kind: 'law', code: 'VG3', title: 'Sinussatz', statement: tex`\frac{a}{\sin\alpha}=\frac{b}{\sin\beta}=\frac{c}{\sin\gamma}`,
    conditionsText: 'in jedem Dreieck; jede Seite gehört zum Winkel gegenüber', derivedFrom: [L('ratios')],
    derivation: { idea: 'Zeichne die Höhe auf c. Links ist sie b mal Sinus α, rechts a mal Sinus β. Mit b = 10 und sin α = 3/5, a = 12 und sin β = 1/2:', kind: 'argument', steps: steps([tex`10\cdot\frac{3}{5}`, 'Höhe, von links gerechnet'], [tex`12\cdot\frac{1}{2}`, 'dieselbe Höhe, von rechts gerechnet'], [tex`6`, 'also steht jede Seite im gleichen Verhältnis zu ihrem Sinus']) },
    howTo: ['Du brauchst ein vollständiges Paar: eine Seite und den Winkel gegenüber.', 'Das Gesuchte nach oben schreiben.', 'Ist ein Winkel gesucht, kann auch 180° minus Ergebnis passen. Der längeren Seite liegt der größere Winkel gegenüber.'],
    mnemonics: [{ text: 'Große Seite, großer Winkel.', type: 'satz', caveat: 'Die Seiten wachsen mit dem Sinus, nicht mit dem Winkel selbst.' }], pitfalls: [B('sine-rule-flipped')], skills: [S('sine-cosine')],
  }),
  law({
    id: L('cosine-rule'), kind: 'law', code: 'VG4', title: 'Kosinussatz', statement: tex`c^2=a^2+b^2-2ab\cos\gamma`,
    conditionsText: 'in jedem Dreieck; γ liegt zwischen a und b, c liegt ihm gegenüber', derivedFrom: [L('pythagoras'), L('ratios')],
    derivation: { idea: 'Seiten 5 und 8 mit 60° dazwischen. Der Kosinus von 60° ist ein Halb.', kind: 'argument', steps: steps([tex`5^2+8^2-2\cdot 5\cdot 8\cdot\frac{1}{2}`, 'Pythagoras minus Korrektur'], [tex`89-40`, 'ausgerechnet'], [tex`49`, 'die dritte Seite ist 7 lang']) },
    howTo: ['Zwei Seiten und der Winkel dazwischen: einsetzen, Wurzel ziehen.', 'Drei Seiten: nach cos γ umstellen.', 'Bei γ = 90° fällt die Korrektur weg, und Pythagoras bleibt übrig.'],
    mnemonics: [{ text: 'Pythagoras mit Korrektur. Spitz macht kürzer, stumpf macht länger.', type: 'satz' }], pitfalls: [B('cosine-sign')], skills: [S('sine-cosine')],
  }),
  law({
    id: L('connect'), kind: 'definition', code: 'VG5', title: 'Verbindungsvektor', statement: tex`\overrightarrow{AB}=\begin{pmatrix}b_1-a_1\\b_2-a_2\\b_3-a_3\end{pmatrix}`,
    conditionsText: 'gilt für alle Punkte, in der Ebene mit zwei, im Raum mit drei Einträgen', derivedFrom: [],
    derivation: { idea: 'Von x = 1 nach x = 4 kommst du mit 3 Schritten. Probe für die erste Koordinate:', kind: 'argument', steps: steps([tex`1+(4-1)`, 'Anfang plus Weg'], [tex`4`, 'du landest am Ende']) },
    howTo: ['Ende minus Anfang, Eintrag für Eintrag.', 'Probe: Anfang plus Weg muss das Ende ergeben.'],
    mnemonics: [{ text: 'Spitze minus Fuß.', type: 'satz' }], pitfalls: [B('start-minus-end')], skills: [S('points')],
  }),
  law({
    id: L('combine'), kind: 'definition', code: 'VG6', title: 'Vektoren addieren und strecken', statement: tex`r\cdot\begin{pmatrix}a_1\\a_2\end{pmatrix}+s\cdot\begin{pmatrix}b_1\\b_2\end{pmatrix}=\begin{pmatrix}r\cdot a_1+s\cdot b_1\\r\cdot a_2+s\cdot b_2\end{pmatrix}`,
    conditionsText: 'beide Vektoren mit gleich vielen Einträgen', derivedFrom: [L('connect')],
    derivation: { idea: 'Zweimal (1 | 3) minus (4 | 1), hier die zweite Zeile:', kind: 'argument', steps: steps([tex`2\cdot 3-1`, 'nur die unteren Einträge'], [tex`5`, 'oben kommt genauso 2 minus 4, also −2, heraus']) },
    howTo: ['Jeden Eintrag mit der Zahl davor malnehmen.', 'Dann Zeile für Zeile addieren.'],
    mnemonics: [{ text: 'Pfeile hängen sich Spitze an Fuß aneinander.', type: 'bild' }], pitfalls: [B('scalar-one-entry')], skills: [S('combine')], visual: HOOK,
  }),
  law({
    id: L('length'), kind: 'law', code: 'VG7', title: 'Betrag und Einheitsvektor', statement: tex`|\vec{a}|=\sqrt{a_1^2+a_2^2+a_3^2},\quad\vec{e}=\frac{1}{|\vec{a}|}\cdot\vec{a}`,
    conditionsText: 'für den Einheitsvektor darf der Vektor nicht der Nullvektor sein', derivedFrom: [L('pythagoras')],
    derivation: { idea: 'Pythagoras zweimal: erst die Diagonale am Boden, dann mit der Höhe. Für (2 | 3 | 6):', kind: 'argument', steps: steps([tex`\sqrt{2^2+3^2+6^2}`, 'alle drei Quadrate auf einmal'], [tex`\sqrt{49}`, 'addiert'], [tex`7`, 'so lang ist der Pfeil']) },
    howTo: ['Einträge quadrieren, addieren, Wurzel ziehen.', 'Für Länge 1: jeden Eintrag durch die Länge teilen.', 'Für eine bestimmte Länge: danach mit ihr malnehmen.'],
    mnemonics: [{ text: 'Richtung mal Stärke ergibt Kraft.', type: 'satz' }], pitfalls: [B('length-added'), B('ones-unit')], skills: [S('length')], visual: HOOK,
  }),
  law({
    id: L('dot'), kind: 'law', code: 'VG8', title: 'Skalarprodukt und Winkel', statement: tex`\vec{a}\cdot\vec{b}=a_1b_1+a_2b_2+a_3b_3=|\vec{a}|\cdot|\vec{b}|\cdot\cos\varphi`,
    conditionsText: 'φ ist der Winkel zwischen den Pfeilen, wenn beide im selben Punkt beginnen', derivedFrom: [L('cosine-rule'), L('length')],
    derivation: { idea: 'Stehen (2 | 1 | −2) und (3 | 0 | 3) senkrecht aufeinander?', kind: 'argument', steps: steps([tex`2\cdot 3+1\cdot 0+(-2)\cdot 3`, 'Zeile mal Zeile, dann addieren'], [tex`6-6`, 'ausgerechnet'], [tex`0`, 'null heißt: ja, senkrecht']) },
    howTo: ['Gleiche Zeilen malnehmen, alles addieren.', 'Für den Winkel durch beide Längen teilen, dann arccos.', 'Plus heißt spitz, null heißt 90°, minus heißt stumpf.'],
    mnemonics: [{ text: 'Skalar heißt Zahl. Heraus kommt nie ein Pfeil.', type: 'satz' }], pitfalls: [B('dot-as-vector')], skills: [S('dot')],
  }),
  law({
    id: L('project'), kind: 'law', code: 'VG9', title: 'Projektion und Kraftkomponenten', statement: tex`\vec{a}_b=\frac{\vec{a}\cdot\vec{b}}{|\vec{b}|^2}\cdot\vec{b},\quad F_x=F\cdot\cos\alpha,\quad F_y=F\cdot\sin\alpha`,
    conditionsText: 'b ist nicht der Nullvektor; α ist der Winkel zwischen der Kraft und der x-Richtung', derivedFrom: [L('dot'), L('ratios')],
    derivation: { idea: 'Anteil von (4 | 3) in Richtung (1 | 1): Wie oft steckt die Richtung drin?', kind: 'argument', steps: steps([tex`\frac{4\cdot 1+3\cdot 1}{1^2+1^2}`, 'Skalarprodukt durch Länge im Quadrat'], [tex`\frac{7}{2}`, 'also dreieinhalbmal (1 | 1)'], [tex`3{,}5`, 'der Anteil ist (3,5 | 3,5)']) },
    howTo: ['Skalarprodukt ausrechnen.', 'Durch b mal b teilen und mit b malnehmen.', 'Mit Winkel: am Winkel anliegend Kosinus, gegenüber Sinus.'],
    mnemonics: [{ text: 'Der Schatten von a auf b, wenn die Sonne senkrecht auf b scheint.', type: 'bild' }], pitfalls: [B('proj-square'), B('force-sin-cos')], skills: [S('project')], visual: HOOK,
  }),
  law({
    id: L('cross'), kind: 'definition', code: 'VG10', title: 'Kreuzprodukt', statement: tex`\vec{a}\times\vec{b}=\begin{pmatrix}a_2b_3-a_3b_2\\a_3b_1-a_1b_3\\a_1b_2-a_2b_1\end{pmatrix}`,
    conditionsText: 'nur im Raum; die Reihenfolge zählt, vertauscht zeigt der Vektor in die Gegenrichtung', derivedFrom: [L('dot')],
    derivation: { idea: '(1 | 0 | 2) × (0 | 3 | 1) ergibt (−6 | −1 | 3). Probe: Mal a muss 0 herauskommen.', kind: 'argument', steps: steps([tex`1\cdot(-6)+0\cdot(-1)+2\cdot 3`, 'Skalarprodukt mit a'], [tex`-6+6`, 'ausgerechnet'], [tex`0`, 'also steht das Ergebnis senkrecht auf a']) },
    howTo: ['Zeile zudecken, die anderen beiden über Kreuz malnehmen und abziehen.', 'In der mittleren Zeile von unten nach oben rechnen.', 'Probe: Skalarprodukt mit beiden Vektoren muss 0 sein.'],
    mnemonics: [{ text: 'Rechte Hand: Daumen a, Zeigefinger b, Mittelfinger zeigt das Ergebnis.', type: 'bild' }, { text: 'Schreib die Vektoren zweimal untereinander, streich die erste und letzte Zeile, dann dreimal über Kreuz.', type: 'muster' }], pitfalls: [B('cross-middle-sign'), B('cross-commutes')], skills: [S('cross')],
  }),
  law({
    id: L('area'), kind: 'consequence', code: 'VG11', title: 'Fläche mit dem Kreuzprodukt', statement: tex`A_{\text{Parallelogramm}}=|\vec{a}\times\vec{b}|,\quad A_{\text{Dreieck}}=\frac{1}{2}|\vec{a}\times\vec{b}|`,
    conditionsText: 'a und b sind zwei Kanten aus derselben Ecke', derivedFrom: [L('cross'), L('length')],
    derivation: { idea: 'Kanten (3 | 0 | 0) und (0 | 4 | 0): Das Kreuzprodukt ist (0 | 0 | 12).', kind: 'argument', steps: steps([tex`\frac{1}{2}\cdot\sqrt{0^2+0^2+12^2}`, 'halbe Länge des Kreuzprodukts'], [tex`\frac{3\cdot 4}{2}`, 'dasselbe wie Grundseite mal Höhe durch 2'], [tex`6`, 'die Dreiecksfläche']) },
    howTo: ['Zwei Kanten aus derselben Ecke aufstellen.', 'Kreuzprodukt, dann seine Länge.', 'Beim Dreieck halbieren.'],
    mnemonics: [{ text: 'Ein Parallelogramm hat zwei Dreiecke.', type: 'bild' }], pitfalls: [B('triangle-half')], skills: [S('cross')],
  }),
  law({
    id: L('triple'), kind: 'consequence', code: 'VG12', title: 'Spatprodukt und Volumen', statement: tex`V_{\text{Spat}}=|(\vec{a}\times\vec{b})\cdot\vec{c}|,\quad V_{\text{Dreieckspyramide}}=\frac{1}{6}|(\vec{a}\times\vec{b})\cdot\vec{c}|`,
    conditionsText: 'alle drei Kanten beginnen in derselben Ecke', derivedFrom: [L('area'), L('dot')],
    derivation: { idea: 'Eine Kiste mit 2, 3 und 4: a × b zeigt nach oben und ist 6 lang.', kind: 'argument', steps: steps([tex`0\cdot 0+0\cdot 0+6\cdot 4`, 'Kreuzprodukt mal dritte Kante'], [tex`2\cdot 3\cdot 4`, 'Länge mal Breite mal Höhe'], [tex`24`, 'das Volumen']) },
    howTo: ['Kreuzprodukt der ersten beiden Kanten.', 'Skalarprodukt mit der dritten, Betrag nehmen.', 'Dreieckspyramide: durch 6 teilen.'],
    mnemonics: [{ text: 'Grundfläche mal Höhe, nur schief.', type: 'satz' }], pitfalls: [B('tetra-third')], skills: [S('triple')],
  }),
  law({
    id: L('line'), kind: 'definition', code: 'VG13', title: 'Gerade in Parameterform', statement: tex`\vec{x}=\vec{a}+t\cdot(\vec{b}-\vec{a})`,
    conditionsText: 'A und B sind zwei verschiedene Punkte; t ist jede beliebige Zahl', derivedFrom: [L('connect'), L('combine')],
    derivation: { idea: 'Von x = 1 in Richtung x = 3: Bei t = 1 musst du genau in B sein.', kind: 'argument', steps: steps([tex`1+1\cdot(3-1)`, 'Start plus einmal der Weg'], [tex`3`, 'du bist in B']) },
    howTo: ['Einen Punkt als Start nehmen.', 'Richtung: Ende minus Anfang.', 'Punktprobe: Jede Zeile muss dasselbe t ergeben.'],
    mnemonics: [{ text: 'Startpunkt plus t-mal Schritt.', type: 'satz' }], pitfalls: [B('points-as-direction')], skills: [S('line-param')], visual: SPACE,
  }),
  law({
    id: L('two-lines'), kind: 'law', code: 'VG14', title: 'Lage zweier Geraden', statement: tex`\vec{a}+r\cdot\vec{u}=\vec{b}+s\cdot\vec{v}`,
    conditionsText: 'im Raum; jede Gerade hat ihren eigenen Parameter', derivedFrom: [L('line')],
    derivation: { idea: 'Richtungen (1 | 2) und (2 | 4): Sind sie Vielfache? Über Kreuz malnehmen zeigt es.', kind: 'argument', steps: steps([tex`1\cdot 4-2\cdot 2`, 'über Kreuz'], [tex`0`, 'null heißt: gleiche Richtung, also parallel oder dieselbe Gerade']) },
    howTo: ['Richtungen vergleichen. Vielfache? Dann Punktprobe: dieselbe oder parallel.', 'Keine Vielfachen? Gleichsetzen, aus zwei Zeilen r und s.', 'Dritte Zeile prüfen: passt sie, gibt es einen Schnittpunkt, sonst sind sie windschief.'],
    mnemonics: [{ text: 'Erst die Richtung, dann der Punkt.', type: 'satz' }], pitfalls: [B('same-parameter'), B('parallel-same')], skills: [S('line-line')],
  }),
  law({
    id: L('plane-param'), kind: 'definition', code: 'VG15', title: 'Ebene in Parameterform', statement: tex`\vec{x}=\vec{a}+r\cdot\vec{u}+s\cdot\vec{v}`,
    conditionsText: 'u und v sind keine Vielfachen voneinander', derivedFrom: [L('line')],
    derivation: { idea: 'Start bei x = 2, Richtungen 1 und 3, mit r = 2 und s = 1:', kind: 'argument', steps: steps([tex`2+2\cdot 1+1\cdot 3`, 'Start plus beide Schritte'], [tex`7`, 'die x-Koordinate des Punkts']) },
    howTo: ['Drei Punkte: einen als Start, zwei Wege als Richtungen.', 'Gerade und Punkt: Richtung der Geraden und der Weg zum Punkt.'],
    mnemonics: [{ text: 'Ein Punkt und zwei Straßen, schon kommst du überallhin.', type: 'bild' }], pitfalls: [B('points-as-direction')], skills: [S('plane-param')], visual: SPACE,
  }),
  law({
    id: L('plane-normal'), kind: 'law', code: 'VG16', title: 'Normalenform und Koordinatenform', statement: tex`\vec{n}\cdot(\vec{x}-\vec{a})=0\;\Leftrightarrow\;n_1x+n_2y+n_3z=\vec{n}\cdot\vec{a}`,
    conditionsText: 'n steht senkrecht auf der Ebene und ist nicht der Nullvektor', derivedFrom: [L('dot'), L('cross'), L('plane-param')],
    derivation: { idea: 'n = (2 | 1 | −1) und der Punkt (1 | 3 | 1): Welche Zahl steht rechts?', kind: 'argument', steps: steps([tex`2\cdot 1+1\cdot 3+(-1)\cdot 1`, 'n mal Punkt'], [tex`4`, 'die Ebene heißt 2x + y − z = 4']) },
    howTo: ['Normalenvektor: Kreuzprodukt der beiden Richtungen.', 'Seine Einträge vor x, y und z schreiben.', 'Einen Punkt einsetzen, das ergibt die rechte Seite.'],
    mnemonics: [{ text: 'Der Normalenvektor ist der Nagel im Brett.', type: 'bild' }], pitfalls: [B('normal-as-direction')], skills: [S('plane-normal')], visual: SPACE,
  }),
  law({
    id: L('line-plane'), kind: 'law', code: 'VG17', title: 'Gerade schneidet Ebene', statement: tex`\vec{n}\cdot(\vec{a}+t\cdot\vec{u})=d\;\Rightarrow\;S=\vec{a}+t\cdot\vec{u}`,
    conditionsText: 'n mal u ist nicht 0; sonst verläuft die Gerade parallel zur Ebene oder in ihr', derivedFrom: [L('plane-normal'), L('line')],
    derivation: { idea: 'Gerade (1 | 0 | 0) + t · (1 | 1 | 1), Ebene x + y + z = 7. Probe für t = 2:', kind: 'argument', steps: steps([tex`(1+2)+2+2`, 'die drei Zeilen eingesetzt'], [tex`7`, 'passt, der Schnittpunkt ist (3 | 2 | 2)']) },
    howTo: ['Zeilen der Geraden für x, y, z in die Ebene einsetzen.', 'Nach t auflösen.', 't in die Gerade einsetzen.'],
    mnemonics: [{ text: 't ist die Uhrzeit, S ist der Treffpunkt.', type: 'bild' }], pitfalls: [B('t-as-answer'), B('normal-as-direction')], skills: [S('line-plane')], visual: SPACE,
  }),
  law({
    id: L('two-planes'), kind: 'law', code: 'VG18', title: 'Zwei Ebenen', statement: tex`\vec{u}=\vec{n}_1\times\vec{n}_2`,
    conditionsText: 'u ist die Richtung der Schnittgeraden; die Normalenvektoren sind keine Vielfachen voneinander', derivedFrom: [L('plane-normal'), L('cross')],
    derivation: { idea: 'x + y = 3 und z = 1: Die Richtung (1 | −1 | 0) muss in der ersten Ebene liegen.', kind: 'argument', steps: steps([tex`1\cdot 1+1\cdot(-1)+0\cdot 0`, 'Normalenvektor mal Richtung'], [tex`0`, 'passt']) },
    howTo: ['Normalenvektoren vergleichen. Vielfache heißt parallel oder dieselbe Ebene.', 'Sonst eine Koordinate gleich t setzen und die anderen damit ausdrücken.', 'Probe: Der Punkt erfüllt beide Gleichungen.'],
    mnemonics: [{ text: 'Zwei Wände treffen sich in einer Kante, drei in einer Ecke.', type: 'bild' }], pitfalls: [B('planes-point')], skills: [S('plane-plane')],
  }),
  law({
    id: L('angles'), kind: 'law', code: 'VG19', title: 'Schnittwinkel', statement: tex`\cos\alpha=\frac{|\vec{u}\cdot\vec{v}|}{|\vec{u}|\cdot|\vec{v}|},\quad\sin\alpha=\frac{|\vec{u}\cdot\vec{n}|}{|\vec{u}|\cdot|\vec{n}|}`,
    conditionsText: 'Kosinus bei zwei Geraden und bei zwei Ebenen (mit ihren Normalenvektoren), Sinus bei Gerade und Ebene', derivedFrom: [L('dot')],
    derivation: { idea: 'Warum Sinus? Der Normalenvektor steht senkrecht auf der Fläche. Sind es 30° zu ihm, bleiben zur Fläche:', kind: 'argument', steps: steps([tex`90-30`, 'der Rest bis zum rechten Winkel'], [tex`60`, 'Grad zur Fläche']) },
    howTo: ['Richtungen oder Normalenvektoren heraussuchen.', 'Skalarprodukt oben mit Betrag, durch beide Längen teilen.', 'Gerade und Ebene: arcsin. Sonst: arccos.'],
    mnemonics: [{ text: 'Gleich und gleich: Kosinus. Gemischt: Sinus.', type: 'satz' }], pitfalls: [B('angle-complement'), B('angle-obtuse')], skills: [S('angles')],
  }),
  law({
    id: L('distance'), kind: 'law', code: 'VG20', title: 'Abstand eines Punkts', statement: tex`d(P,E)=\frac{|n_1p_1+n_2p_2+n_3p_3-d|}{|\vec{n}|},\quad d(P,g)=\frac{|\overrightarrow{AP}\times\vec{u}|}{|\vec{u}|}`,
    conditionsText: 'links zur Ebene, rechts zur Geraden durch A mit der Richtung u', derivedFrom: [L('plane-normal'), L('area')],
    derivation: { idea: 'P(1 | 2 | 3) zur Ebene 2x + 2y + z = 0:', kind: 'argument', steps: steps([tex`\frac{|2\cdot 1+2\cdot 2+1\cdot 3-0|}{\sqrt{2^2+2^2+1^2}}`, 'eingesetzt, durch die Länge von n'], [tex`\frac{9}{3}`, 'ausgerechnet'], [tex`3`, 'so weit ist es auf dem kürzesten Weg']) },
    howTo: ['Ebene: alles auf eine Seite, Punkt einsetzen, Betrag, durch die Länge von n teilen.', 'Gerade: Kreuzprodukt aus dem Weg zu P und der Richtung, Länge, durch die Länge der Richtung teilen.'],
    mnemonics: [{ text: 'Einsetzen, Betrag, durch die Länge.', type: 'satz' }], pitfalls: [B('distance-not-normed')], skills: [S('distance')],
  }),
  law({
    id: L('skew'), kind: 'consequence', code: 'VG21', title: 'Abstand windschiefer Geraden', statement: tex`d=\frac{|(\vec{b}-\vec{a})\cdot(\vec{u}\times\vec{v})|}{|\vec{u}\times\vec{v}|}`,
    conditionsText: 'u und v sind keine Vielfachen voneinander; kommt 0 heraus, schneiden sich die Geraden', derivedFrom: [L('distance'), L('triple')],
    derivation: { idea: 'Straße entlang x, Brücke entlang y, 5 m darüber. u × v ist (0 | 0 | 1), der Weg zwischen den Startpunkten (2 | 3 | 5):', kind: 'argument', steps: steps([tex`\frac{|2\cdot 0+3\cdot 0+5\cdot 1|}{1}`, 'nur der Teil nach oben zählt'], [tex`5`, 'die Höhe der Brücke']) },
    howTo: ['Kreuzprodukt der beiden Richtungen.', 'Skalarprodukt mit dem Weg zwischen den Startpunkten.', 'Betrag, durch die Länge des Kreuzprodukts teilen.'],
    mnemonics: [{ text: 'Spatvolumen durch Grundfläche ergibt die Höhe.', type: 'satz' }], pitfalls: [B('skew-parallel'), B('distance-not-normed')], skills: [S('skew')],
  }),
];
