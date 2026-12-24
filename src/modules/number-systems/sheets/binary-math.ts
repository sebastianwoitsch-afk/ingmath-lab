/** Themenkarte Rechnen im Dualsystem: Addieren mit Übertrag, Nachkommastellen. */
import { analogy, box, faded, h, life, p, quiz, sec, sheet, show, steps, table, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { NS, nsLaw as L, nsSkill as S } from '../ids';

const r = String.raw;

export const BINARY_MATH_SHEET = sheet({
  id: 'ns/binary-math',
  moduleId: NS,
  title: 'Rechnen im Dualsystem',
  icon: '🧮',
  minutes: 10,
  skills: [S('binary-add'), S('binary-fraction')],
  lead: r`Du kannst Dualzahlen schon lesen. Jetzt rechnest du damit: addieren mit Übertrag und Zahlen mit Komma. Beides geht wie in der Grundschule, nur sind die Stellen schneller voll.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Eierbecher für genau ein Ei',
        r`Stell dir eine Reihe Eierbecher vor. In jeden passt **ein** Ei. Willst du in einen vollen Becher noch ein Ei legen, nimmst du beide heraus und legst dafür eines in den Becher links daneben, denn der ist doppelt so viel wert. Ist auch der voll, geht es dort genauso weiter.`,
        [
          ['ein Becher', 'eine Stelle, 0 oder 1'],
          ['zweites Ei im vollen Becher', r`\(1+1\)`],
          ['beide heraus, eines nach links', 'Übertrag'],
          ['Becher rechts vom Strich', r`Stellen hinter dem Komma: \(\frac12,\frac14,\frac18\)`],
        ],
        r`Echte Eier würden dabei verschwinden: Aus zwei wird eines. Hier zählt aber der **Wert** des Bechers, und der bleibt gleich: zwei mal 1 ist einmal 2.`,
      ),
      p(r`**Das musst du schon können:** die Stellenwerte 1, 2, 4, 8, 16 von rechts nach links.`),
    ]),
    sec('add', 'Schriftlich addieren mit Übertrag', [
      p(r`Es geht wie in der Grundschule: untereinander schreiben, rechts anfangen. Nur ist eine Stelle hier schon bei **2** voll.`),
      show(r`1_2+1_2=10_2`, L('binary-add')),
      table(['In der Spalte', 'Hinschreiben', 'Mitnehmen'], ['0 + 0', '0', '0'], ['0 + 1', '1', '0'], ['1 + 1', '0', '1'], ['1 + 1 + 1', '1', '1']),
      p(r`Beispiel \(1011_2+110_2\):`),
      table(['', '16', '8', '4', '2', '1'], ['Zahl 1', '', '1', '0', '1', '1'], ['Zahl 2', '', '', '1', '1', '0'], ['Übertrag', '1', '1', '1', '0', ''], ['Summe', '1', '0', '0', '0', '1']),
      steps('Probe', [r`1011_2+110_2`, r`11+6`, r`17`, r`10001_2`]),
    ], S('binary-add')),
    sec('fraction', 'Nachkommastellen: Halbe, Viertel, Achtel', [
      p(r`Vor dem Komma verdoppelt sich der Wert nach links. Hinter dem Komma **halbiert** er sich nach rechts: \(\frac12,\frac14,\frac18,\frac1{16}\). Denk an einen Zollstock mit halben, viertel und achtel Zoll.`),
      show(r`0{,}101_2=1\cdot 2^{-1}+0\cdot 2^{-2}+1\cdot 2^{-3}`, L('binary-fraction')),
      steps(r`\(0{,}101_2\) lesen`, [r`0{,}101_2`, r`\frac{1}{2}+\frac{1}{8}`, r`0{,}625`]),
      h('Rückweg: immer verdoppeln'),
      p(r`Verdopple den Teil hinter dem Komma. Was **vor** das Komma rutscht, ist die nächste Dualziffer. Mit dem Rest geht es weiter, bis 0 übrig bleibt.`),
      table(['Rechnung', 'Ziffer', 'Rest'], ['0,625 · 2 = 1,25', '1', '0,25'], ['0,25 · 2 = 0,5', '0', '0,5'], ['0,5 · 2 = 1', '1', '0']),
      p(r`Hier liest du **von oben nach unten**: \(0{,}101_2\).`),
      warn(r`Nicht jede Zahl hört auf. \(0{,}1\) wird im Dualsystem \(0{,}000110011\ldots\) und endet nie. Deshalb rechnet ein Computer mit 0,1 nur gerundet.`),
    ], S('binary-fraction')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`11_2+1_2=10_2`, r`3+1=2`, r`Der Übertrag ist verloren gegangen. Rechts bleibt 0 stehen, die 1 geht nach links, und dort ist es wieder voll.`, r`11_2+1_2=100_2`),
      wrong(r`0{,}1_2=0{,}1`, r`\frac{1}{2}=\frac{1}{10}`, r`Die erste Stelle hinter dem Komma ist ein **Halbes**, kein Zehntel.`, r`0{,}1_2=0{,}5`),
      ul(r`Nicht rechtsbündig untereinander schreiben: Einer gehört unter Einer, Komma unter Komma.`, r`Beim Verdoppeln die Ziffern von unten nach oben lesen. Das gilt nur beim Teilen der ganzen Zahl, hinter dem Komma geht es von oben nach unten.`, r`Nach einer Ziffer 1 vergessen, sie abzuziehen: Aus 1,25 wird 0,25, erst dann wieder verdoppeln.`),
    ]),
    sec('tricks', 'Kopfrechentricks', [
      ul(r`**Lauter Einsen plus 1:** \(111_2+1_2=1000_2\). Alle Stellen kippen um, wie beim Kilometerzähler von 999 auf 1000.`, r`**Zahl plus sich selbst:** einfach eine 0 anhängen, denn das ist mal 2.`, r`**Komma verschieben:** Eine Stelle nach links halbiert: \(101_2=5\), \(10{,}1_2=2{,}5\).`, r`**Probe:** Rechne beide Zahlen dezimal nach. Das dauert Sekunden.`),
    ]),
  ],
  everyday: [
    life({
      icon: '🤞',
      title: 'Mit den Fingern bis 31 zählen',
      situation: r`Jeder Finger einer Hand ist eine Dualstelle: 1, 2, 4, 8, 16. Du zeigst gerade 7 (drei Finger). Welche Finger zeigen die nächste Zahl?`,
      model: r`Zähl eins dazu. Rechts ist überall voll, der Übertrag läuft durch.`,
      calc: [r`111_2+1_2`, r`1000_2`, r`8`],
      result: r`Nur noch der **vierte Finger**.`,
      insight: r`Drei Finger gehen runter, einer geht hoch. Der Übertrag ist hier eine Bewegung, die du spürst.`,
    }),
    life({
      icon: '🍕',
      title: 'Pizza in Halbe, Viertel, Achtel',
      situation: r`Von einer Pizza sind ein halbes und ein achtel Stück übrig. Wie viel ist das als Dezimalzahl und als Dualzahl?`,
      model: r`Halbe, Viertel und Achtel sind genau die Stellen hinter dem Komma im Dualsystem.`,
      calc: [r`\frac{1}{2}+\frac{1}{8}`, r`0{,}625`, r`0{,}101_2`],
      result: r`0,625 Pizza, im Dualsystem **0,101**.`,
      insight: r`Wer eine Pizza immer weiter halbiert, rechnet im Dualsystem, ohne es zu merken.`,
    }),
    life({
      icon: '⚖️',
      title: 'Balkenwaage mit fünf Gewichten',
      situation: r`Du hast Gewichte zu 1, 2, 4, 8 und 16 g. Auf der Waage liegen schon 11 g (8 + 2 + 1). Jetzt kommen 6 g dazu. Welche Gewichte liegen am Ende auf?`,
      model: r`Dual addieren. Zwei gleiche Gewichte tauschst du gegen das nächstgrößere.`,
      calc: [r`1011_2+110_2`, r`10001_2`, r`16+1`, r`17`],
      result: r`Nur das **16-g- und das 1-g-Gewicht**.`,
      insight: r`Aus fünf Gewichten werden durch Tauschen zwei. Jeder Tausch ist ein Übertrag.`,
    }),
    life({
      icon: '📏',
      title: 'Zollstock: fünf achtel Zoll',
      situation: r`Ein Schraubenschlüssel hat \(\frac58\) Zoll. Wie viele Millimeter sind das? Ein Zoll sind 25,4 mm.`,
      model: r`Zollmaße teilt man immer weiter in Hälften: \(\frac58=\frac12+\frac18\).`,
      calc: [r`\frac{5}{8}\cdot 25{,}4`, r`0{,}625\cdot 25{,}4`, r`15{,}875`],
      result: r`**15,875 mm**, fast 16 mm.`,
      insight: r`Alle Zollbrüche mit 2, 4, 8 oder 16 im Nenner hören als Dualzahl auf. Ein Drittel Zoll täte es nicht.`,
    }),
  ],
  engineering: [
    life({
      icon: '🎛️',
      title: 'Analogwert im Festkommaformat',
      situation: r`Ein Regler speichert Spannungen mit vier Stellen hinter dem Komma. Im Register steht \(10{,}1100_2\) Volt. Welche Spannung ist das, und wie fein ist die Auflösung?`,
      model: r`Vor dem Komma 2 und 1, dahinter \(\frac12,\frac14,\frac18,\frac1{16}\). Der kleinste Schritt ist die letzte Stelle.`,
      calc: { 'Spannung': [r`10{,}1100_2`, r`2+\frac{1}{2}+\frac{1}{4}`, r`2{,}75`], 'Kleinster Schritt': [r`\frac{1}{16}`, r`0{,}0625`] },
      result: r`**2,75 V**, in Schritten von 0,0625 V.`,
      insight: r`Jede weitere Stelle halbiert den Fehler. Für die doppelte Genauigkeit reicht ein einziges Bit mehr.`,
    }),
    life({
      icon: '🔢',
      title: 'Zähler läuft über',
      situation: r`Ein 8-Bit-Zähler an einer Presse steht auf \(11111111_2\). Es kommt noch ein Teil. Was zeigt er danach?`,
      model: r`Addieren. Der Zähler hat nur acht Stellen, die neunte fällt weg.`,
      calc: [r`11111111_2+1_2`, r`100000000_2`, r`256`],
      result: r`Der Zähler zeigt **0**, obwohl 256 Teile gefertigt sind.`,
      insight: r`Solche Überläufe haben schon Maschinen und sogar Raketen lahmgelegt. Darum prüft man, wie groß ein Zähler werden kann.`,
    }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Addiere \(101_2+11_2\) und mach die Probe.`, 1, [r`101_2+11_2`, r`1000_2 # zwei Überträge laufen durch`, r`8 # Probe: 5 + 3`]),
    faded('Zwei Zeilen fehlen', r`Lies \(0{,}011_2\).`, 2, [r`0{,}011_2`, r`\frac{1}{4}+\frac{1}{8} # die Halben fehlen`, r`0{,}375`]),
    faded('Drei Zeilen fehlen', r`Schreib 3,25 im Dualsystem.`, 3, [r`3{,}25`, r`3+\frac{1}{4}`, r`2+1+\frac{1}{4} # in Stellenwerte zerlegen`, r`11{,}01_2 # keine Halben: dort steht 0`]),
  ],
  quiz: quiz(
    [r`\(1_2+1_2\)?`, r`10_2`, r`1_2+1_2=10_2`, r`10 @2`],
    [r`\(111_2+1_2\)?`, r`1000_2`, r`111_2+1_2=1000_2`, r`1000 @2`],
    [r`\(1010_2+101_2\)?`, r`1111_2\text{, kein Übertrag}`, r`1010_2+101_2=1111_2`, r`1111 @2`],
    [r`\(0{,}01_2\) als Dezimalzahl?`, r`0{,}25`, r`0{,}01_2=0{,}25`, r`0{,}25`],
    [r`\(0{,}75\) im Dualsystem?`, r`0{,}11_2`, r`0{,}75=0{,}11_2`, r`0{,}11 @2`],
    [r`Hört 0,1 im Dualsystem auf?`, r`\text{Nein, 10 ist keine Zweierpotenz}`, '', r`? nein / ja`],
  ),
  summary: [
    box(r`1_2+1_2=10_2\qquad 1_2+1_2+1_2=11_2`, r`\text{Stellen hinter dem Komma: }\frac{1}{2},\ \frac{1}{4},\ \frac{1}{8},\ \frac{1}{16}`, r`\text{Umwandeln: verdoppeln, Ziffer vor dem Komma notieren}`),
    p(r`**Merksatz:** Ab 2 wandert eine 1 nach links. Hinter dem Komma halbiert sich jede Stelle.`),
  ],
});
