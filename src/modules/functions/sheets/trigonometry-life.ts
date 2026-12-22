/** Alltags- und Technikbeispiele zur Trigonometrie. */
import { life } from '@core/knowledge/sheet-build';

const r = String.raw;

export const TRIG_DAILY = [
  life({
    icon: '🪜',
    title: 'Leiter an der Hauswand',
    situation: r`Eine 4 m lange Leiter lehnt mit 60° Neigung zum Boden an der Wand. Bis in welche Höhe reicht sie, und wie weit steht sie von der Wand weg?`,
    model: r`Leiter, Wand und Boden bilden ein rechtwinkliges Dreieck. Die Leiter ist die lange Seite. Höhe ist der Sinus, Abstand der Kosinus, beides mal 4.`,
    calc: { 'Höhe': [r`4\cdot\sin 60^{\circ}`, r`4\cdot\frac{\sqrt{3}}{2}`, r`2\sqrt{3} # # 3.46`], 'Abstand von der Wand': [r`4\cdot\cos 60^{\circ}`, r`4\cdot\frac{1}{2}`, r`2`] },
    result: r`Sie reicht bis etwa **3,46 m** und steht **2 m** weg.`,
    insight: r`Es ist der Einheitskreis, nur viermal so groß. Steiler stellen heißt: höher, aber auch wackeliger.`,
  }),
  life({
    icon: '🎡',
    title: 'Riesenrad: Wie hoch bist du?',
    situation: r`Ein Riesenrad hat 20 m Radius, seine Achse liegt 22 m über dem Boden. Du steigst unten ein. Wie hoch bist du nach einer Drittelumdrehung (120°)?`,
    model: r`Du startest unten, also liegst du 90° hinter dem üblichen Start. Die Höhe über der Achse ist \(20\cdot\sin(x-90^{\circ})\).`,
    formula: r`h(x)=20\sin\left(x-90^{\circ}\right)+22`,
    calc: [r`20\cdot\sin(120^{\circ}-90^{\circ})+22`, r`20\cdot\sin 30^{\circ}+22`, r`20\cdot 0{,}5+22`, r`32`],
    result: r`**32 m** hoch.`,
    insight: r`Alle vier Zahlen der Sinusformel kommen vor: Radius = Ausschlag, Achse = Mittellinie, Startpunkt = Verschiebung, Drehtempo = b.`,
  }),
  life({
    icon: '🌳',
    title: 'Baumhöhe mit dem Schatten messen',
    situation: r`Die Sonne steht 45° hoch, der Schatten eines Baums ist 12 m lang. Wie hoch ist der Baum? Und wenn die Sonne nur 30° hoch steht und der Schatten 12 m misst?`,
    model: r`Höhe durch Schattenlänge ist der Tangens des Sonnenwinkels, denn der Tangens ist eine Steigung.`,
    calc: { '45°': [r`12\cdot\tan 45^{\circ}`, r`12`], '30°': [r`12\cdot\tan 30^{\circ}`, r`\frac{12}{\sqrt{3}} # # 6.9`] },
    result: r`**12 m** im ersten Fall, knapp **7 m** im zweiten.`,
    insight: r`Bei 45° ist der Schatten genauso lang wie der Gegenstand. Das ist der einfachste Höhenmesser der Welt.`,
  }),
  life({
    icon: '🌅',
    title: 'Tageslänge übers Jahr',
    situation: r`In München ist der längste Tag etwa 16 Stunden lang, der kürzeste etwa 8,4 Stunden. Welche Sinuskurve beschreibt die Tageslänge?`,
    model: r`Mittellinie ist der Mittelwert, der Ausschlag die halbe Differenz, die Periode ein Jahr mit 365 Tagen.`,
    calc: { 'Mittellinie': [r`\frac{16+8{,}4}{2}`, r`12{,}2`], 'Ausschlag': [r`\frac{16-8{,}4}{2}`, r`3{,}8`] },
    result: r`\(f(x)=3{,}8\sin\left(\frac{2\pi}{365}x\right)+12{,}2\), wobei x die Tage ab Frühlingsanfang (um den 20. März) zählt.`,
    insight: r`Um den Frühlings- und Herbstanfang ändert sich die Tageslänge am schnellsten, denn dort ist die Sinuskurve am steilsten. Im Juni merkt man kaum etwas.`,
  }),
  life({
    icon: '🎸',
    title: 'Gitarre stimmen: Was ist ein Ton?',
    situation: r`Der Kammerton A schwingt 440-mal in der Sekunde. Wie lange dauert eine Schwingung, und wie groß ist b in \(\sin(bt)\)?`,
    model: r`Die Periode ist 1 Sekunde durch 440. Und \(b=\frac{2\pi}{T}\), also \(2\pi\) mal Häufigkeit.`,
    calc: { 'Periode in Sekunden': [r`\frac{1}{440} # # 0.0023`], 'b': [r`2\pi\cdot 440`, r`880\pi # # 2765`] },
    result: r`Rund **0,0023 s** (2,3 Tausendstel), \(b\approx2765\).`,
    insight: r`Der Ausschlag a ist die Lautstärke, b die Tonhöhe. In der Technik heißt b „Kreisfrequenz“ und wird mit ω (Omega) geschrieben.`,
  }),
  life({
    icon: '🛹',
    title: 'Rampe: Wie steil ist sie wirklich?',
    situation: r`Eine Skaterampe ist 2 m lang (schräg gemessen) und 1 m hoch. Welchen Winkel hat sie?`,
    model: r`Höhe durch Schräge ist der Sinus. Gesucht ist der Winkel, also die Umkehrung.`,
    calc: [r`\arcsin\frac{1}{2} # # 0.524`, r`\frac{\pi}{6} # aus der Wurzelleiter: 30°`],
    result: r`**30°**, denn \(\sin30^{\circ}=\frac12\).`,
    insight: r`Achtung: Hier ist die Schräge gegeben, also Sinus. Wäre die waagerechte Länge gegeben, wäre es der Tangens. Auch bei 150° ist der Sinus ½, aber das wäre keine Rampe mehr.`,
  }),
];

export const TRIG_TECH = [
  life({
    icon: '🪢',
    title: 'Kraft schräg am Seil',
    situation: r`Du ziehst eine Kiste mit 200 N an einem Seil, das 30° nach oben zeigt. Welcher Teil der Kraft bewegt die Kiste vorwärts, welcher hebt sie nur an?`,
    model: r`Die Kraft ist die lange Seite eines rechtwinkligen Dreiecks. Waagerecht wirkt der Kosinus, senkrecht der Sinus.`,
    calc: { 'Vorwärts': [r`200\cdot\cos 30^{\circ}`, r`100\sqrt{3} # # 173`], 'Nach oben': [r`200\cdot\sin 30^{\circ}`, r`100`] },
    result: r`**173 N** ziehen vorwärts, **100 N** heben an.`,
    insight: r`173 und 100 ergeben zusammen mehr als 200. Das ist kein Fehler, denn sie werden mit Pythagoras addiert: \(173^2+100^2\approx200^2\).`,
  }),
  life({
    icon: '🔌',
    title: 'Steckdose: 230 Volt sind gar nicht das Maximum',
    situation: r`Die Netzspannung ist eine Sinuskurve mit 50 Schwingungen pro Sekunde. 230 V ist der sogenannte Effektivwert. Der Scheitelwert ist \(\sqrt2\)-mal so groß. Wie hoch ist er, und wie lange dauert eine Schwingung?`,
    model: r`Ausschlag gleich \(230\cdot\sqrt2\), Periode gleich 1 durch 50.`,
    calc: { 'Scheitelwert': [r`230\cdot\sqrt{2} # # 325`], 'Periode in Sekunden': [r`\frac{1}{50}`, r`0{,}02`] },
    result: r`Etwa **325 V** Spitze, eine Schwingung dauert **0,02 s**.`,
    insight: r`Bauteile müssen die Spitze aushalten, nicht den Mittelwert. Deshalb steht auf Kondensatoren oft 400 V.`,
  }),
];
