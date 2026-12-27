/** Themenkarte Produkt-, Quotienten-, Kettenregel, verbunden, zweite Ableitung. */
import { analogy, box, faded, h, life, ol, p, quiz, sec, sheet, show, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { DF, dfLaw as L, dfSkill as S } from '../ids';

const r = String.raw;
const X = { x: 'R+' as const };

export const PRODUCT_CHAIN_SHEET = sheet({
  id: 'df/product-chain',
  moduleId: DF,
  title: 'Produkt, Bruch und Kette',
  icon: '⛓️',
  minutes: 16,
  skills: [S('product'), S('quotient'), S('chain'), S('combined')],
  lead: r`Bei Summen durftest du jeden Teil einzeln ableiten. Bei einem Produkt, einem Bruch oder einer Funktion in einer Funktion geht das nicht mehr. Dafür gibt es drei weitere Regeln. Jede hat ein Bild, mit dem du sie dir jederzeit wieder herholen kannst.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Ein Rechteck, das in zwei Richtungen wächst',
        r`Stell dir ein Beet vor, 4 m breit und 3 m tief. Es soll größer werden: 1 m breiter und 2 m tiefer. Wie viel Fläche kommt dazu? Rechts ein Streifen, oben ein Streifen. Wer nur 1 mal 2 rechnet, bekommt allein das winzige Eckstück und übersieht beide Streifen. Bei der Ableitung sind die Änderungen so klein, dass das Eckstück gar nicht mehr zählt. Übrig bleiben genau die **zwei Streifen**.`,
        [
          ['Breite und Tiefe', r`die Faktoren \(u\) und \(v\)`],
          ['Streifen rechts', r`\(u'\cdot v\)`],
          ['Streifen oben', r`\(u\cdot v'\)`],
          ['Eckstück', 'fällt weg, weil es winzig ist'],
        ],
        r`Bei echten Beeten ist das Eckstück noch da. Erst wenn die Änderungen beliebig klein werden, darfst du es vergessen.`,
      ),
      p(r`In Zahlen: Vorher sind es 12 m². Rechts kommen 1 · 3 = 3 dazu, in der Tiefe 4 · 2 = 8. Das Eckstück hat 2.`),
      p(r`**Das musst du schon können:** Potenzen, \(e^x\), \(\ln x\), \(\sin x\) und \(\cos x\) ableiten, siehe [[df/rules|Ableiten mit Regeln]].`),
    ]),
    sec('product', 'Die Produktregel', [
      p(r`Nenn den ersten Faktor \(u\) und den zweiten \(v\). Dann brauchst du zwei Summanden: einmal wird der erste abgeleitet, einmal der zweite.`),
      show(r`(u\cdot v)'=u'\cdot v+u\cdot v'`, L('product')),
      steps(r`\(x^2\cdot e^x\) ableiten`, [r`\left(x^2\cdot e^x\right)'`, r`(x^2)'\cdot e^x+x^2\cdot(e^x)' # erst der eine, dann der andere`, r`2x\cdot e^x+x^2\cdot e^x`, r`(x^2+2x)\cdot e^x # eˣ ausgeklammert`], X),
      tip(r`Das Ausklammern am Ende lohnt sich fast immer. Suchst du später die Stellen mit Steigung 0, musst du nur noch die Klammer ansehen, denn \(e^x\) wird nie 0.`),
      p(r`Ist einer der Faktoren nur eine **Zahl**, brauchst du die Produktregel nicht. Dann bleibt die Zahl einfach stehen.`),
    ], S('product')),
    sec('quotient', 'Die Quotientenregel', [
      p(r`Bei einem Bruch ziehen Zähler und Nenner in verschiedene Richtungen: Wächst der Zähler, wird der Bruch größer. Wächst der Nenner, wird er kleiner. Daher steht zwischen den beiden Teilen ein **Minus**.`),
      show(r`\left(\frac{u}{v}\right)'=\frac{u'\cdot v-u\cdot v'}{v^2}`, L('quotient')),
      steps(r`\(\frac{x}{x^2+1}\) ableiten`, [r`\left(\frac{x}{x^2+1}\right)'`, r`\frac{1\cdot(x^2+1)-x\cdot 2x}{(x^2+1)^2} # u′v − uv′ durch v²`, r`\frac{x^2+1-2x^2}{(x^2+1)^2}`, r`\frac{1-x^2}{(x^2+1)^2}`], X),
      warn(r`Die Reihenfolge zählt. Es beginnt immer mit dem **abgeleiteten Zähler**. Den Nenner lässt du als Quadrat stehen, ausmultiplizieren macht nur Arbeit.`),
      p(r`Steht unten nur \(x\) oder \(x^3\), geht es oft schneller: Schreib den Bruch als Potenz und nimm die Potenzregel.`),
    ], S('quotient')),
    sec('chain', 'Die Kettenregel', [
      p(r`Bei \((3x+1)^5\) steckt etwas in etwas anderem: innen \(3x+1\), außen „hoch 5“. Denk an eine Gangschaltung. Dreht sich das erste Zahnrad dreimal so schnell wie die Kurbel und das zweite fünfmal so schnell wie das erste, dann dreht sich das zweite **fünfzehnmal** so schnell. Hintereinandergeschaltete Tempofaktoren nimmst du mal.`),
      ol('**Außen ableiten** und das Innere dabei einfach abschreiben.', '**Mal die Ableitung des Inneren.**'),
      steps(r`\((3x+1)^5\) ableiten`, [r`\left((3x+1)^5\right)'`, r`5(3x+1)^4\cdot(3x+1)' # außen abgeleitet`, r`5(3x+1)^4\cdot 3 # innen abgeleitet`, r`15(3x+1)^4`], X),
      show(r`\left(f(u)\right)'=f'(u)\cdot u'`, L('chain')),
      table(['Term', 'innen', 'Ableitung'], [r`\(e^{-2x}\)`, r`\(-2x\)`, r`\(-2e^{-2x}\)`], [r`\(\sin(4x)\)`, r`\(4x\)`, r`\(4\cos(4x)\)`], [r`\(\ln(x^2+1)\)`, r`\(x^2+1\)`, r`\(\frac{2x}{x^2+1}\)`], [r`\(\sqrt{6x+1}\)`, r`\(6x+1\)`, r`\(\frac{3}{\sqrt{6x+1}}\)`]),
      p(r`Den häufigsten Fall merkst du dir als Abkürzung: Steht oben nur eine Zahl mal x, kommt diese Zahl als Faktor nach vorn.`),
      show(r`(e^{kx})'=k\cdot e^{kx}`, L('exp-linear')),
    ], S('chain')),
    sec('combined', 'Alles zusammen, und zweimal', [
      p(r`Bei \(x\cdot e^{-x}\) brauchst du zwei Regeln. Welche zuerst? Frag, was **ganz außen** steht. Hier ist es ein Produkt, also beginnt die Produktregel. Die Kettenregel kommt erst dran, wenn du \(e^{-x}\) ableitest.`),
      steps(r`\(x\cdot e^{-x}\) ableiten`, [r`\left(x\cdot e^{-x}\right)'`, r`1\cdot e^{-x}+x\cdot\left(e^{-x}\right)' # Produktregel`, r`e^{-x}-x\cdot e^{-x} # Kettenregel`, r`(1-x)\cdot e^{-x} # ausgeklammert`], X),
      p(r`Null wird diese Ableitung nur, wenn die Klammer 0 ist, also bei x = 1. Dort ist die Kurve am höchsten.`),
      h('Zweimal ableiten'),
      p(r`Zwei Striche heißen: Leite das Ergebnis noch einmal ab. Beim Weg ist die erste Ableitung das **Tempo**, die zweite die **Beschleunigung**.`),
      show(r`f''(x)=\left(f'(x)\right)'`, L('second')),
      steps(r`Noch einmal von vorn`, [r`\left((1-x)\cdot e^{-x}\right)'`, r`-1\cdot e^{-x}+(1-x)\cdot(-e^{-x})`, r`(x-2)\cdot e^{-x}`], X),
      tip(r`Räum die erste Ableitung immer auf, bevor du weitermachst. Das spart in der zweiten Runde die halbe Arbeit.`),
    ], S('combined')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`(x^2\cdot e^x)'=2x\cdot e^x`, r`(x^2\cdot e^x)'=2x\cdot e^x`, r`Das ist nur einer der beiden Streifen. Der zweite Faktor ändert sich ja auch.`, r`(x^2\cdot e^x)'=2x\cdot e^x+x^2\cdot e^x`),
      wrong(r`((3x+1)^5)'=5(3x+1)^4`, r`((3x+1)^5)'=5(3x+1)^4`, r`Die innere Ableitung 3 fehlt.`, r`((3x+1)^5)'=15(3x+1)^4`),
      wrong(r`\left(\frac{x}{x+2}\right)'=1`, r`\left(\frac{x}{x+2}\right)'=1`, r`Oben und unten einzeln abzuleiten geht nicht. Der Bruch steigt immer langsamer, seine Steigung kann nicht überall 1 sein.`, r`\left(\frac{x}{x+2}\right)'=\frac{2}{(x+2)^2}`),
      ul(r`Beim äußeren Ableiten auch das Innere verändern: Aus \(\sin(2x)\) wird \(2\cos(2x)\), nicht \(\cos(2)\).`),
    ]),
  ],
  everyday: [
    life({ icon: '🎈', title: 'Der Luftballon wird größer', situation: r`Du bläst einen Ballon auf. Sein Radius ist gerade 10 cm und wächst um 0,5 cm je Sekunde. Wie viel Luft pustest du dabei je Sekunde hinein? Das Volumen einer Kugel ist \(\frac43\pi r^3\).`, model: r`Das Volumen hängt vom Radius ab, der Radius von der Zeit. Das ist eine Kette: \(4\pi r^2\) (außen) mal 0,5 (innen).`, calc: [r`4\cdot\pi\cdot 10^2\cdot 0{,}5`, r`200\cdot\pi`], numbers: [r`200\cdot\pi # 628.3`], result: r`Rund **628 cm³ je Sekunde**, also gut ein halber Liter.`, insight: r`Bei doppeltem Radius bräuchtest du für dieselben 0,5 cm viermal so viel Luft. Darum wächst ein Ballon am Anfang so schnell und später scheinbar kaum noch.` }),
    life({ icon: '🍿', title: 'Kinopreise und Besucher', situation: r`Ein kleines Kino verlangt 8 € und hat 100 Besucher am Abend. Aus Erfahrung kostet jeder Euro mehr 5 Besucher. Der Chef überlegt, den Preis ganz langsam zu erhöhen. Steigen oder fallen dadurch die Einnahmen?`, model: r`Einnahmen sind Preis mal Besucher, ein Produkt. Je Euro mehr gilt: Preis ändert sich um 1, Besucher um −5.`, calc: [r`1\cdot 100+8\cdot(-5)`, r`100-40`, r`60`], result: r`Die Einnahmen **steigen**, und zwar um etwa 60 € je Euro Preiserhöhung.`, insight: r`Die Produktregel zeigt beide Wirkungen getrennt: 100 € mehr von denen, die bleiben, 40 € weniger durch die, die wegbleiben. Erst wenn beide gleich groß sind, ist der beste Preis erreicht.` }),
    life({ icon: '☕', title: 'Wann kühlt der Kaffee am schnellsten?', situation: r`Ein Kaffee ist nach t Minuten \(20+60e^{-0{,}1t}\) Grad warm. Du möchtest wissen, wie schnell er direkt nach dem Einschenken abkühlt und wie schnell nach 10 Minuten.`, model: r`Die 20 fällt beim Ableiten weg. Bei der e-Funktion kommt −0,1 als innere Ableitung nach vorn: \(-6e^{-0{,}1t}\).`, calc: { 'am Anfang': [r`-6\cdot e^{0}`, r`-6`], 'nach 10 Minuten': [r`-6\cdot e^{-0{,}1\cdot 10}`, r`-6\cdot e^{-1} # # -2.21`] }, result: r`Zuerst verliert er **6 Grad je Minute**, nach 10 Minuten nur noch gut **2 Grad**.`, insight: r`Je näher er der Zimmertemperatur kommt, desto langsamer wird es. Willst du ihn schnell trinkbar haben, gieß die kalte Milch erst spät dazu: Vorher kühlt er am heißesten Punkt von selbst am schnellsten.` }),
  ],
  engineering: [
    life({ icon: '🔩', title: 'Ein Stoßdämpfer in Bewegung', situation: r`Nach einem Schlagloch schwingt ein Rad aus. Seine Auslenkung in Zentimetern ist \(4t\cdot e^{-2t}\), t in Sekunden. Der Hersteller will wissen, wann das Rad am weitesten ausgelenkt ist. Dort ist sein Tempo gerade null.`, model: r`Ableiten mit Produkt- und Kettenregel, ausklammern, gleich null setzen. Die e-Funktion wird nie null, also zählt nur die Klammer.`, calc: { 'Tempo': [r`\left(4t\cdot e^{-2t}\right)'`, r`4e^{-2t}-8t\cdot e^{-2t}`, r`(4-8t)\cdot e^{-2t}`], 'Klammer ist null': [r`4-8t=0`, r`t=0{,}5`] }, domain: { t: 'R' }, result: r`Nach **0,5 Sekunden** ist die Auslenkung am größten, danach kommt das Rad zur Ruhe.`, insight: r`Ohne Ausklammern stünden da zwei e-Funktionen, und das Auflösen wäre mühsam. Das ist der Grund, warum man die Ableitung zuerst aufräumt.` }),
    life({ icon: '💰', title: 'Kosten pro Stück', situation: r`Eine Maschine verursacht bei x Teilen am Tag Kosten von \(x^2+400\) Euro. Pro Stück sind das \(\frac{x^2+400}{x}\) Euro. Bei wenigen Teilen ist jedes teuer, bei sehr vielen wieder, weil Überstunden anfallen. Welche Menge ist die günstigste?`, model: r`Im besten Punkt ist die Steigung null. Bei einem Bruch genügt es, den Zähler der Ableitung anzusehen.`, calc: { 'Ableitung': [r`\left(\frac{x^2+400}{x}\right)'`, r`\frac{2x\cdot x-(x^2+400)}{x^2}`, r`\frac{x^2-400}{x^2}`], 'Zähler ist null': [r`x^2-400=0`, r`x=20`] }, domain: { x: 'R+' }, result: r`Bei **20 Teilen am Tag** ist jedes am billigsten, dann kostet es 40 €.`, insight: r`Der Nenner \(x^2\) ist immer positiv und spielt für die Frage keine Rolle. Deshalb lässt man ihn stehen und rechnet nur mit dem Zähler weiter.` }),
    life({ icon: '🌡️', title: 'Ein Sensor hinter dem anderen', situation: r`Ein Fühler wandelt Temperatur in Widerstand um: je Grad 0,4 Ohm mehr. Dahinter macht ein Messverstärker aus jedem Ohm 50 Millivolt. Der Ofen erwärmt sich gerade um 3 Grad je Minute. Wie schnell steigt die Spannung am Ausgang?`, model: r`Drei Tempofaktoren hintereinander, also eine Kette. Alle werden malgenommen.`, calc: [r`50\cdot 0{,}4\cdot 3`, r`20\cdot 3`, r`60`], result: r`Die Spannung steigt um **60 Millivolt je Minute**.`, insight: r`Das ist die Kettenregel ohne eine einzige Formel mit x. Die Einheiten zeigen, dass es stimmt: Millivolt je Ohm mal Ohm je Grad mal Grad je Minute ergibt Millivolt je Minute.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Leite \(x\cdot\sin(x)\) ab.`, 1, [r`\left(x\cdot\sin(x)\right)'`, r`1\cdot\sin(x)+x\cdot(\sin(x))'`, r`\sin(x)+x\cdot\cos(x)`], X),
    faded('Zwei Zeilen fehlen', r`Leite \((x^2-3)^4\) ab.`, 2, [r`\left((x^2-3)^4\right)'`, r`4(x^2-3)^3\cdot(x^2-3)'`, r`4(x^2-3)^3\cdot 2x`, r`8x(x^2-3)^3`], X),
    faded('Drei Zeilen fehlen', r`Leite \(\frac{2x}{x+5}\) ab.`, 3, [r`\left(\frac{2x}{x+5}\right)'`, r`\frac{2(x+5)-2x\cdot 1}{(x+5)^2}`, r`\frac{2x+10-2x}{(x+5)^2}`, r`\frac{10}{(x+5)^2}`], X),
  ],
  quiz: quiz(
    [r`Leite \(e^{4x}\) ab.`, r`4e^{4x}`, '', r`4e^{4x}`],
    [r`Leite \((2x+7)^3\) ab.`, r`6(2x+7)^2`, '', r`6(2x+7)^2`],
    [r`\(u=2\), \(v=5\), \(u'=3\), \(v'=1\): Wie groß ist \((u\cdot v)'\)?`, r`17`, r`3\cdot 5+2\cdot 1=17`, r`17`],
    [r`Leite \(\frac{x}{x+3}\) ab.`, r`\frac{3}{(x+3)^2}`, '', r`\frac{3}{(x+3)^2}`],
    [r`Welche Regel kommt bei \(x^2\cdot\sin(3x)\) zuerst?`, r`\text{Produktregel}`, '', r`? Produktregel / Kettenregel / Quotientenregel`],
    [r`Leite \(x^4\) zweimal ab.`, r`12x^2`, '', r`12x^2`],
  ),
  summary: [
    box(r`(u\cdot v)'=u'v+uv'`, r`\left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}`, r`\left(f(u)\right)'=f'(u)\cdot u'`),
    p(r`**Merksatz:** Schau, was ganz außen steht. Diese Regel zuerst, und die innere Ableitung nie vergessen.`),
  ],
});
