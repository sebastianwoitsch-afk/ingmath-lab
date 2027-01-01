/** Bewohner: Figuren mit je zwei Wünschen. Sie bringen Geschichte und etwas fürs Auge, keinen Rechenvorteil. */
import { addStock, decorById } from './design';
import { cityHour, isResting } from './income';
import { RESIDENT_SHARE } from './prices';
import { ms } from './time';
import type { CityState, CityWorld } from './types';

export interface Wish {
  readonly text: string;
  readonly hours: number;
  /** Dankeschön: ein Schmuckteil fürs Lager. */
  readonly gift: string;
  /** Das Stück Geschichte danach. */
  readonly story: string;
}
export interface Resident {
  readonly id: string;
  readonly district: string;
  /** 0 = zieht mit dem ersten Haus ein. */
  readonly order: 0 | 1 | 2;
  readonly name: string;
  readonly job: string;
  readonly intro: string;
  readonly wishes: readonly [Wish, Wish];
}

const w = (text: string, hours: number, gift: string, story: string): Wish => ({ text, hours, gift, story });
const r = (id: string, order: 0 | 1 | 2, name: string, job: string, intro: string, a: Wish, b: Wish): Resident => ({ id, district: id.slice(0, 2), order, name, job, intro, wishes: [a, b] });

export const RESIDENTS: readonly Resident[] = [
  r('st-otto', 0, 'Otto Anteil', 'Marktschreier', 'Ich sage nie „alle“, ich sage „höchstwahrscheinlich alle“. Seitdem gibt es weniger Beschwerden.',
    w('Eine Bank neben meinem Stand. Rufen macht müde.', 2, 'bench', 'Otto rief früher Lose aus. An dem Tag, als er ausrechnete, wie selten eines gewinnt, wechselte er zu Gemüse.'),
    w('Einen Brunnen, damit die Leute länger bleiben.', 5, 'fountain', 'Am Brunnen führt Otto jetzt eine Strichliste: Wer bleibt stehen, wer kauft? Er nennt es „die ehrlichste Zahl der Stadt“.')),
  r('st-ida', 1, 'Ida Urne', 'Losverkäuferin', 'In meinem Krug liegen genau so viele rote Kugeln, wie draufsteht. Du darfst nachzählen.',
    w('Eine Laterne, damit abends jeder den Aushang lesen kann.', 2, 'lantern', 'Ida hängt alle Chancen groß aus, weil ihr Vater einmal auf ein Spiel hereinfiel, bei dem sie sehr klein standen.'),
    w('Ein Blumenbeet in drei Farben, streng zufällig gepflanzt.', 4, 'flowers', 'Dreimal Rot nebeneinander, und alle riefen: Das ist doch kein Zufall! „Doch“, sagte Ida. „Genau so sieht er aus.“')),
  r('st-kurt', 2, 'Kurt Glocke', 'Waagemeister', 'Ein Brot wiegt nie genau tausend Gramm. Aber wie weit es danebenliegt, das ist erstaunlich ordentlich.',
    w('Einen Wegweiser zur Waage, sie steht etwas versteckt.', 3, 'signpost', 'Kurt wog ein Jahr lang jedes Brot und trug es ein. Am Ende hatte sein Heft die Form einer Glocke.'),
    w('Einen kleinen Park. Zum Danebensitzen.', 6, 'park', 'Im Park sitzt Kurt meistens in der Mitte der Bank. Manchmal links, selten ganz am Rand. Er behauptet, das sei keine Absicht.')),
  r('eq-lotte', 0, 'Lotte Lot', 'Brückenwärterin', 'Auf beiden Ufern muss dasselbe stehen, sonst kippt die Brücke. Bei Gleichungen ist das nicht anders.',
    w('Eine Laterne ans Geländer, bitte. Nachts zähle ich die Pfeiler im Dunkeln.', 2, 'lantern', 'Lotte erbte das Amt von ihrer Großmutter, und mit ihm einen Satz: Was du links tust, tu auch rechts.'),
    w('Eine Hecke, damit die Kinder nicht auf die Böschung klettern.', 4, 'hedge', 'Hinter der Hecke haben die Kinder jetzt eine Wippe gebaut. Lotte tut so, als wüsste sie nichts davon, und prüft heimlich das Gleichgewicht.')),
  r('eq-emil', 1, 'Emil Mitternacht', 'Nachtwächter', 'Wenn mich jemand nachts weckt, sage ich eine Formel auf. Dann lässt man mich in Ruhe.',
    w('Eine Bank für die lange Schicht zwischen zwei und vier.', 2, 'bench', 'Emil lernte die Formel wirklich nachts, weil er tagsüber schlief. Seitdem trägt er ihren Namen.'),
    w('Einen Teich. Im stillen Wasser sieht man jede Wurzel doppelt.', 6, 'pond', 'Am Teich fragte ein Kind, warum es zwei Lösungen gibt. Emil zeigte auf den Mond am Himmel und den Mond im Wasser und sagte: „Die eine passt, die andere musst du prüfen.“')),
  r('eq-tilda', 2, 'Tilda Probe', 'Seilprüferin', 'Ich glaube niemandem. Ich hänge etwas dran und schaue, ob es hält.',
    w('Einen Baum, an dem ich neue Seile testen kann.', 3, 'tree', 'Tilda sprang als Kind von jeder Brücke, die ihr Bruder für sicher erklärte. Sie wurde eine gute Schwimmerin und eine sehr gründliche Prüferin.'),
    w('Einen Brunnen für die Werkstatt, die Seile müssen nass geprüft werden.', 6, 'fountain', 'Das älteste Seil in Tildas Schrank hält seit vierzig Jahren. Daran hängt ein Zettel: „Eingesetzt, stimmt.“')),
  r('fn-bruno', 0, 'Bruno Steigung', 'Kutscher', 'Drei hoch auf fünf vor. Ich brauche keine Karte, ich spüre das im Rücken.',
    w('Eine Bank an der Haltestelle, für mich und das Pferd.', 2, 'bench', 'Das Pferd heißt Konstante. Es läuft immer gleich schnell, egal was Bruno ruft.'),
    w('Bäume am Hang, damit man sieht, wie schräg er ist.', 4, 'tree', 'Seit die Bäume stehen, glauben die Fahrgäste endlich, dass die Straße steigt. Die Bäume wachsen gerade, nur die Straße nicht.')),
  r('fn-wanda', 1, 'Wanda Welle', 'Hafenmeisterin', 'Ebbe, Flut, Ebbe, Flut. Wer den Takt kennt, muss nie auf das Wasser warten.',
    w('Eine Laterne an der Mole, die im gleichen Takt blinkt.', 3, 'lantern', 'Wanda schrieb als Mädchen jede Stunde den Wasserstand auf. Nach zwei Wochen wusste sie die nächsten zwei.'),
    w('Einen Teich zum Üben, nur für ganz kleine Wellen.', 6, 'pond', 'Im Teich lässt Wanda Papierboote schwimmen. Die Kinder setzen auf das schnellste, Wanda auf das, das gerade oben ist.')),
  r('fn-paul', 2, 'Paul Pol', 'Streckenwärter', 'Es gibt Stellen, denen kommt man beliebig nah und erreicht sie nie. Ich passe auf, dass es auch keiner versucht.',
    w('Einen Wegweiser: „Ab hier wird es steil“.', 3, 'signpost', 'Paul lief als junger Mann jeden Tag die halbe Reststrecke zum Leuchtturm. Er kann ihn sehr genau beschreiben.'),
    w('Einen Park als Zwischenhalt, an einer völlig ungefährlichen Stelle.', 6, 'park', 'Im Park ist jetzt immer etwas los. „Hier ist die Strecke stetig“, sagt Paul zufrieden, „man kommt ohne Sprung durch.“')),
  r('fr-greta', 0, 'Greta Kürzer', 'Schreinerin', 'Zwölf Achtzehntel Brett? Sag doch gleich zwei Drittel, dann ist der Tag auch kürzer.',
    w('Einen Baum vor die Werkstatt. Einen, den ich nicht zersäge.', 2, 'tree', 'Gretas erster Tisch hatte vier verschieden lange Beine. Sie kürzte reihum, bis er ein sehr schönes Tablett war.'),
    w('Eine Hecke gegen den Sägestaub.', 4, 'hedge', 'Die Hecke schneidet Greta selbst, immer auf zwei Drittel. Die Nachbarn nennen sie „vollständig gekürzt“.')),
  r('fr-hugo', 1, 'Hugo Klammer', 'Uhrmacher', 'Erst das Innere, dann das Äußere. Wer andersherum anfängt, hat am Ende Zahnräder übrig.',
    w('Eine Laterne über die Werkbank am Fenster.', 2, 'lantern', 'Hugo ließ einmal eine Klammer weg und baute eine Uhr, die rückwärts ging. Er verkaufte sie an jemanden, der gern jünger wäre.'),
    w('Einen Brunnen. Sein Plätschern gibt mir den Takt.', 5, 'fountain', 'Der Brunnen tropft genau zweimal je Sekunde. Hugo hat ihn nachgestellt, nachts, mit einem sehr kleinen Schraubenschlüssel.')),
  r('fr-elsa', 2, 'Elsa Nenner', 'Papiermüllerin', 'Man kann alles teilen, nur nicht durch nichts. Das steht über meiner Tür.',
    w('Blumen am Mühlbach, ich mache Farbe daraus.', 3, 'flowers', 'Elsas Papier hat immer das gleiche Verhältnis von Länge zu Breite. Faltet man es, stimmt es wieder. Sie hat drei Jahre dafür gebraucht.'),
    w('Einen Teich als Vorrat für trockene Sommer.', 6, 'pond', 'Am Teich steht ein Schild: „Ein Drittel für die Mühle, zwei Drittel für die Enten.“ Die Enten halten sich nicht daran.')),
  r('pr-fritz', 0, 'Fritz Hochmut', 'Müllergeselle', 'Doppelt so große Flügel, doppelt so viel Mehl, dachte ich. Es war viermal so viel. Und eine Woche Aufräumen.',
    w('Eine Bank, um dem Wind zuzusehen.', 2, 'bench', 'Seit dem Tag mit dem Mehl rechnet Fritz Quadrate, bevor er etwas größer baut. Seine Mütze ist bis heute weiß.'),
    w('Eine Hecke, damit das Mehl beim nächsten Mal im Garten bleibt.', 4, 'hedge', 'Es gab kein nächstes Mal. Trotzdem ist die Hecke jeden Winter weiß, und Fritz sagt jedes Mal, das sei nur Schnee.')),
  r('pr-rosa', 1, 'Rosa Wurzel', 'Gärtnerin', 'Alle schauen auf die Krone. Ich frage immer, was untendrunter ist.',
    w('Einen Baum. Such du die Krone aus, ich kümmere mich um den Rest.', 2, 'tree', 'Rosa grub einmal einen Baum aus und maß alles nach. Seine Wurzel war ein Quadrat, behauptet sie. Gesehen hat es niemand.'),
    w('Ein Blumenbeet, neun mal neun.', 4, 'flowers', 'Als eine Reihe erfror, war das Beet nur noch acht mal neun. Rosa pflanzte so lange um, bis es wieder ein Quadrat war.')),
  r('pr-albert', 2, 'Albert Zehner', 'Kesselwärter', 'Eins, zehn, hundert, tausend. Auf meinem Druckmesser sind das vier gleich große Schritte.',
    w('Einen Wegweiser zum Notventil.', 3, 'signpost', 'Alberts Vorgänger las den Druck in ganzen Zahlen ab. Alberts Kessel ist der zweite an dieser Stelle.'),
    w('Einen Park, in dem es ganz leise ist.', 6, 'park', 'Albert misst im Park die Stille. Sie ist zehnmal leiser als sein Kessel, sagt er, also nur einen Strich weiter unten.')),
  r('ns-nele', 0, 'Nele Bit', 'Lampenbotin', 'Licht an, Licht aus. Mehr brauche ich nicht, um dir einen ganzen Roman zu schicken.',
    w('Eine Laterne für mein erstes eigenes Zeichen.', 2, 'lantern', 'Neles erste Nachricht über den Fluss hieß 101. Ihr Bruder kam mit fünf Broten zurück, es stimmte also.'),
    w('Eine Hecke, hinter der ich Zeichen üben kann.', 4, 'hedge', 'Hinter der Hecke übt Nele das Rechnen mit Lampen. Bei 1 plus 1 geht eine aus und die daneben an. „Übertrag“, flüstert sie dann.')),
  r('ns-anton', 1, 'Anton Sechzehn', 'Telegrafist', 'Nach neun kommt A. Nach F wird es wieder übersichtlich.',
    w('Eine Bank unter dem Draht, da summt es so schön.', 2, 'bench', 'Anton kürzte seine Nachrichten so lange, bis vier Lampen in ein Zeichen passten. Seine Liebesbriefe sind sehr knapp.'),
    w('Einen Brunnen mit sechzehn Düsen.', 6, 'fountain', 'Sechzehn waren zu teuer, es wurde einer mit einer. „Dann eben in Einheiten von sechzehn Minuten“, sagte Anton.')),
  r('ns-mara', 2, 'Mara Prüfziffer', 'Postmeisterin', 'Eine Ziffer mehr auf dem Umschlag, und ich merke jeden Tippfehler. Fast jeden.',
    w('Einen Wegweiser zum Schalter für verlorene Sendungen.', 3, 'signpost', 'In Maras Regal liegt ein einziger Brief, der nie ankam. Zwei Ziffern waren vertauscht. Seitdem gibt es die Prüfziffer.'),
    w('Einen Park für die Brieftauben im Ruhestand.', 6, 'park', 'Die Tauben sitzen in Achterreihen auf dem Pavillon. Mara schwört, sie hätten das von selbst angefangen.')),
  r('gr-karl', 0, 'Karl Minus', 'Kellermeister', 'Mein Keller liegt bei minus drei. Zwei Treppen tiefer, und ich friere schon beim Rechnen.',
    w('Eine Laterne für die Treppe unter null.', 2, 'lantern', 'Karl schreibt Schulden mit roter Kreide an die Wand. Wischt er eine weg, ist er reicher. „Minus minus“, sagt er und grinst.'),
    w('Eine Bank ganz oben, bei plus eins.', 2, 'bench', 'Auf der Bank rechnet Karl nach, wie viele Stufen es bis zum tiefsten Fass sind. Die Null zählt er nie mit, seine Knie schon.')),
  r('gr-berta', 1, 'Berta Hundert', 'Krämerin', 'Zehn Prozent mehr, zehn Prozent weniger, und schon fehlt mir ein Pfennig. Wo ist der nur geblieben?',
    w('Einen Wegweiser zu meinem Laden.', 3, 'signpost', 'Berta hat den Pfennig gefunden. Er steckte im zweiten Rabatt, der auf den höheren Preis ging.'),
    w('Ein Blumenbeet, genau ein Hundertstel vom Marktplatz.', 4, 'flowers', 'Das Beet ist winzig, aber Berta kennt seinen Anteil auswendig. Ein Prozent Rosen, neunundneunzig Prozent Pflaster.')),
  r('gr-theo', 2, 'Theo Dreisatz', 'Baumeister', 'Drei Maurer, acht Tage. Sechs Maurer, vier Tage. Hundert Maurer, keiner kommt mehr durchs Tor.',
    w('Eine Hecke, damit nicht jeder über die Baustelle läuft.', 4, 'hedge', 'Theo stellte einmal wirklich hundert Leute ein. Seitdem weiß er, wo der Dreisatz aufhört und das Gedränge anfängt.'),
    w('Einen Teich in der Größe von genau einem Ar.', 6, 'pond', 'Zehn Meter mal zehn Meter. Theos Lehrling hatte zehn Quadratmeter ausgehoben. Die Enten warteten sehr geduldig auf den Rest.')),
  r('sq-hanna', 0, 'Hanna Halbe', 'Winzerin', 'Von jeder Terrasse ernte ich halb so viel wie von der darunter. Trotzdem reicht es jedes Jahr für genau zwei Fässer.',
    w('Eine Bank ganz oben am Hang. Bis dahin brauche ich eine Pause.', 2, 'bench', 'Hanna trinkt jeden Abend die Hälfte aus ihrer Flasche. Seit sieben Jahren ist noch immer ein Schluck drin.'),
    w('Eine Hecke zwischen den Terrassen, damit die Ziegen unten bleiben.', 4, 'hedge', 'Die Ziegen springen trotzdem, aber jedes Mal nur noch halb so hoch. Hanna hat ausgerechnet, dass sie nie ganz oben ankommen.')),
  r('sq-zeno', 1, 'Zeno Schritt', 'Treppenläufer', 'Erst die halbe Strecke, dann die Hälfte vom Rest, dann wieder. Alle sagen, so käme ich nie an. Ich bin jeden Tag pünktlich.',
    w('Einen Wegweiser, auf dem steht, wie viel noch fehlt.', 3, 'signpost', 'Auf dem Wegweiser stehen jetzt unendlich viele Etappen. Zusammen sind es genau tausend Schritte, und die geht Zeno vor dem Frühstück.'),
    w('Laternen an der Treppe. Die letzten Stufen sind so furchtbar klein.', 5, 'lantern', 'Ein Philosoph bewies Zeno einmal, dass Bewegung unmöglich ist. Zeno hörte höflich zu und ging dann nach Hause.')),
  r('sq-sigrid', 2, 'Sigrid Summe', 'Kellermeisterin', 'Hundert Fässer zählen? Ich nehme das erste und das letzte, dann das zweite und das vorletzte. Nach einer Minute bin ich fertig.',
    w('Blumen in Reihen: eine, zwei, drei, bis zehn. Ich weiß, wie viele das sind.', 3, 'flowers', 'Es sind fünfundfünfzig. Der Gärtner zählte nach und kam auf vierundfünfzig. Er hatte die erste Reihe vergessen.'),
    w('Einen Brunnen, bei dem das Wasser von Schale zu Schale läuft.', 6, 'fountain', 'In jeder Schale bleibt ein Teil zurück. Sigrid sitzt davor und zählt im Kopf mit, bis nichts mehr ankommt. Fertig wird sie damit nicht, aber sie weiß, was herauskommt.')),
  r('df-gustl', 0, 'Gustl Gradient', 'Bergführer', 'Ich frage nie, wie hoch der Berg ist. Ich frage, wie steil es genau hier ist.',
    w('Eine Bank an der steilsten Stelle. Da setzen sich nämlich alle hin.', 2, 'bench', 'Gustl hat den Berg in hundert Schritten vermessen, dann in tausend, dann in zehntausend. „Beim nächsten Mal“, sagt er, „nehme ich einfach die Ableitung.“'),
    w('Einen Wegweiser: „Ab hier geht es bergab.“', 4, 'signpost', 'Das Schild steht genau dort, wo der Weg für einen Augenblick eben ist. Gustl nennt das den ehrlichsten Punkt des Berges.')),
  r('df-tessa', 1, 'Tessa Tangente', 'Seilbahnbauerin', 'Meine Seile berühren den Berg nur an einer einzigen Stelle. Mehr braucht es nicht, um zu wissen, wo es langgeht.',
    w('Eine Laterne an der Bergstation, man sieht die Hand vor Augen nicht.', 3, 'lantern', 'Tessas erstes Seil hing nach der Höhe des Gipfels statt nach seiner Neigung. Es zeigte sehr überzeugend in den Himmel.'),
    w('Ein paar Bäume, damit man das Tempo der Gondel sieht.', 5, 'tree', 'Seit die Bäume stehen, winken die Leute aus der Gondel. Tessa winkt zurück, immer genau senkrecht zum Hang.')),
  r('df-konrad', 2, 'Konrad Kette', 'Lokführer der Zahnradbahn', 'Dreht sich das kleine Rad dreimal und das große davon fünfmal, sind das fünfzehn. Wer das vergisst, bleibt am Hang stehen.',
    w('Eine Hecke an den Gleisen, damit die Ziegen nicht mitfahren.', 3, 'hedge', 'Die Ziegen steigen jetzt am Bahnhof ein. Konrad kontrolliert bei ihnen die Fahrkarten, bisher hatte keine eine.'),
    w('Einen Teich neben dem Lokschuppen. Dampf braucht Wasser.', 6, 'pond', 'Abends sitzt Konrad am Teich und wirft einen Stein hinein. Jeder Ring wird größer, und jeder schiebt den nächsten an. „Schau“, sagt er, „noch eine Kette.“')),
  r('it-ines', 0, 'Ines Integral', 'Wassermeisterin', 'Wie schnell es läuft, sieht jeder. Ich weiß, wie viel am Ende da ist.',
    w('Einen Brunnen vor dem Wasserwerk. Zum Vorführen.', 2, 'fountain', 'Ines hat ausgerechnet, wie viel Wasser der Brunnen im Jahr bewegt. Es ist immer dasselbe Wasser, aber die Zahl gefällt ihr trotzdem.'),
    w('Eine Bank am Becken. Zuschauen gehört zur Arbeit.', 4, 'bench', 'Auf der Bank kann man sehen, wie der Zufluss kleiner wird und das Wasser trotzdem weiter steigt. Daran haben schon viele herumgegrübelt.')),
  r('it-stanis', 1, 'Stanis Streifen', 'Fliesenleger im Badehaus', 'Krumme Ecken gibt es nicht. Es gibt nur zu breite Fliesen.',
    w('Ein Blumenbeet mit geschwungenem Rand. Als Übungsfläche.', 3, 'flowers', 'Stanis hat das Beet mit hundert schmalen Brettchen ausgelegt. Von Weitem sieht niemand mehr, dass der Rand aus Ecken besteht.'),
    w('Eine Laterne für die späten Fugen.', 5, 'lantern', 'Nachts zählt Stanis die Streifen noch einmal nach. Je schmaler sie werden, desto weniger ändert sich die Summe. Dann kann er schlafen.')),
  r('it-cora', 2, 'Cora Konstante', 'Schleusenwärterin', 'Bevor du fragst, wie viel dazugekommen ist: Wie viel war denn vorher schon drin?',
    w('Einen Teich als Reservebecken.', 4, 'pond', 'Im Teich war schon Wasser, bevor jemand welches hineingelassen hat. Cora hat ihm deshalb ein Schild gegeben. Darauf steht nur „+ C“.'),
    w('Ein paar Bäume am Kanal, gegen den Wind.', 6, 'tree', 'Ein Schiffer wollte ohne Anfangsstand durch die Schleuse. Cora ließ ihn warten, bis er den Pegel abgelesen hatte. Er kam mit trockenen Füßen an.')),
  r('dg-flora', 0, 'Flora Feld', 'Gärtnerin', 'Ich sage keinem Efeu, wo er hinwachsen soll. Ich zeige ihm an jeder Stelle nur die Richtung.',
    w('Ein Blumenbeet, das mir verrät, woher der Wind kommt.', 2, 'flowers', 'Die Blumen neigen sich alle ein bisschen. Wer an irgendeiner Stelle ein Blatt fallen lässt, kann seinen ganzen Weg vorhersagen.'),
    w('Einen Wegweiser an jeder Kreuzung. Einer reicht aber für den Anfang.', 4, 'signpost', 'Flora fragt Besucher nie, wohin sie wollen. Sie fragt, wo sie losgegangen sind. Der Rest ergibt sich.')),
  r('dg-theodor', 1, 'Theodor Tau', 'Teemeister im Pavillon', 'Nach einem Tau ist er trinkbar, nach fünf Tau ist er eine Beleidigung.',
    w('Eine Bank am Pavillon. Guter Tee braucht Geduld.', 3, 'bench', 'Theodor schenkt immer sechs Tassen gleichzeitig ein und trinkt sie nacheinander. So kennt er jeden Punkt der Abkühlkurve persönlich.'),
    w('Eine Laterne, damit ich abends das Thermometer ablesen kann.', 5, 'lantern', 'Ein Gast fragte, wann der Tee ganz abgekühlt sei. „Nie“, sagte Theodor. „Aber irgendwann merkt es keiner mehr.“')),
  r('dg-wilma', 2, 'Wilma Wechselwarm', 'Heizerin im Gewächshaus', 'Von allein wird es hier immer nur kälter. Was dagegen hilft, heißt bei uns Störglied und wiegt zwanzig Kilo der Sack.',
    w('Eine Hecke gegen den kalten Wind.', 4, 'hedge', 'Seit die Hecke steht, braucht Wilma halb so viele Kohlen für dieselbe Wärme. Die Orchideen haben nichts bemerkt, und genau so soll es sein.'),
    w('Einen kleinen Teich im Gewächshaus. Wasser hält die Wärme.', 6, 'pond', 'Fällt die Heizung aus, sinkt die Temperatur jetzt viel gemütlicher. Wilma nennt den Teich ihre Zeitkonstante. Die Frösche nennen ihn Zuhause.')),
  r('cx-irma', 0, 'Irma Imagin', 'Funkerin', 'Ob es mich wirklich gibt, fragen immer die, die mich gerade im Radio hören.',
    w('Eine Laterne an der Tür. Ich sende meistens nachts.', 2, 'lantern', 'Irma dreht die Antenne jeden Abend viermal um eine Vierteldrehung und steht danach genau wie vorher. Sie sagt, das beruhige.'),
    w('Einen Wegweiser, der nach oben zeigt.', 4, 'signpost', 'Alle anderen Schilder der Stadt zeigen nach links oder rechts. Seit Irmas Schild steht, fragen die Leute endlich auch nach der zweiten Richtung.')),
  r('cx-pit', 1, 'Pit Pendel', 'Uhrmacher und Schaukelbauer', 'Die Kinder glauben, dicke Leute schaukeln langsamer. Ich glaube an lange Seile.',
    w('Eine Bank zum Zuschauen, aber bitte nicht im Takt wippen.', 3, 'bench', 'Drei Leute haben doch im Takt gewippt. Pit hat die Bank neu verschraubt und einen Dämpfer eingebaut.'),
    w('Ein paar Bäume, an die ich Schaukeln hängen kann.', 5, 'tree', 'Jede Schaukel hat ihr eigenes Tempo. Pit hört mit geschlossenen Augen, welches Kind gerade auf welcher sitzt.')),
  r('cx-mona', 2, 'Mona Moment', 'Karussellbesitzerin', 'Von oben fahren alle im Kreis. Von der Seite gehen sie nur hin und her. Bezahlen müssen beide.',
    w('Ein Blumenbeet in der Mitte. Dort dreht sich nichts, dort wächst etwas.', 4, 'flowers', 'Die Blumen stehen genau auf dem Nullpunkt. Mona sagt, es sei der einzige Platz der Stadt ohne Richtung.'),
    w('Einen Teich daneben, wegen der Spiegelung.', 6, 'pond', 'Im Wasser fährt das Karussell verkehrt herum. Mona winkt beiden, dem echten und dem konjugierten.')),
  r('nu-ludwig', 0, 'Ludwig Ungefähr', 'Klavierstimmer', 'Ganz genau stimmt ein Klavier nie. Die Kunst ist, dass es keiner merkt.',
    w('Eine Bank vor der Werkstatt. Zum Hinhören braucht man Ruhe.', 2, 'bench', 'Ludwig misst jeden Ton dreimal und nimmt die Mitte. Beim vierten Mal, sagt er, werde man nur noch nervös.'),
    w('Eine Laterne, damit ich die Stimmgabel wiederfinde.', 4, 'lantern', 'Die Laterne brummt ganz leise, ungefähr ein A. Ludwig hat sie nachgestimmt.')),
  r('nu-carla', 1, 'Carla Spline', 'Geigenbauerin', 'Holz macht keine Ecken, wenn man es nett bittet.',
    w('Zwei Bäume für das nächste Instrument. In achtzig Jahren.', 3, 'tree', 'Sie hat eine dünne Latte zwischen die Stämme gebogen. Die Kinder rutschen darauf, und keiner bleibt an einer Kante hängen.'),
    w('Ein Beet mit geschwungenem Rand.', 5, 'flowers', 'Der Rand geht durch vier Holzpflöcke und hat keinen einzigen Knick. Carla fährt ihn abends mit dem Finger nach.')),
  r('nu-rolf', 2, 'Rolf Kutta', 'Bühnentechniker', 'Bevor ich einen Schritt mache, schicke ich vier Leute vor.',
    w('Einen Wegweiser. Meine vier kommen sonst nie zurück.', 4, 'signpost', 'Einer steht am Anfang, zwei in der Mitte, einer am Ende. Die in der Mitte haben immer recht, sagt Rolf, darum hört er ihnen doppelt zu.'),
    w('Einen Teich, damit der Schall schöner schwingt.', 6, 'pond', 'Beim Konzert hat Rolf die Wellen gezählt und das Licht danach eingestellt. Der Applaus kam genau im Takt.')),
  r('vg-hilde', 0, 'Hilde Haken', 'Kranführerin', 'Hundert Newton? Wohin denn bitte? Ohne Richtung hebe ich gar nichts.',
    w('Einen Wegweiser. Mit Pfeil, das ist das Wichtigste daran.', 2, 'signpost', 'Hilde hat die Länge des Pfeils nachgemessen und draufgeschrieben, wie weit es ist. Seitdem sagt sie, es sei das erste vollständige Schild der Stadt.'),
    w('Eine Bank genau unter dem Haken. Da ist es am sichersten.', 4, 'bench', 'Keiner glaubt ihr das. Aber Hilde hängt nie etwas auf, bevor nicht alle Kräfte zusammen null ergeben, und dann sitzt sie dort und isst ihr Brot.')),
  r('vg-egon', 1, 'Egon Quer', 'Seilspanner', 'Je gerader das Seil, desto mehr schimpft es.',
    w('Zwei Bäume, zwischen denen ich üben kann.', 3, 'tree', 'Egon wollte das Seil einmal ganz waagerecht spannen und nur eine Jacke daranhängen. Das Seil riss, die Jacke blieb ganz. Seitdem lässt er es immer ein wenig durchhängen.'),
    w('Eine Laterne, schräg, aber bitte mit Absicht.', 5, 'lantern', 'Die Laterne hat 30 Grad Neigung. Egon behauptet, so werfe sie genau die Hälfte ihres Lichts nach oben, und wartet darauf, dass es jemand nachrechnet.')),
  r('vg-vera', 2, 'Vera Windschief', 'Rohrlegerin', 'Meine Rohre treffen sich nie. Genau dafür werde ich bezahlt.',
    w('Einen Brunnen. Irgendwo müssen die Rohre ja hin.', 4, 'fountain', 'Unter dem Brunnen laufen elf Leitungen kreuz und quer. Vera kennt von jedem Paar den kleinsten Abstand auswendig. Der knappste ist ein Daumen breit.'),
    w('Einen Park ohne einen einzigen rechten Winkel.', 6, 'park', 'Die Kinder lieben ihn, der Gärtner verläuft sich. Vera sagt, man brauche nur zwei Richtungen, um überall hinzukommen, sie müssten nur verschieden sein.')),
  r('mx-lene', 0, 'Lene Webkante', 'Weberin', 'Erst die Reihe, dann der Platz. Wer das verwechselt, webt mir die Blumen auf den Ärmel.',
    w('Eine Bank, lang genug für ein ganzes Tuch.', 3, 'bench', 'Lene hat darauf ein Karomuster ausgelegt, 12 Reihen, 8 Spalten. Sie zählt es jeden Abend nach. Es sind immer noch 96 Felder, sagt sie, und wirkt beruhigt.'),
    w('Einen Brunnen zum Auswaschen der Farben.', 5, 'fountain', 'Seitdem ist das Wasser montags blau und dienstags rot. Am Mittwoch ist es lila, denn mittwochs, sagt Lene, mische sie.')),
  r('mx-kilian', 1, 'Kilian Karo', 'Musterzeichner', 'Dreh das Blatt, spiegel es, zieh es lang. Zwei Linien bleiben immer stehen, die mag ich am liebsten.',
    w('Eine Laterne, unter der ich nachts zeichnen kann.', 4, 'lantern', 'Ihr Schatten wird gegen Mitternacht lang und schmal. Kilian hat ausgemessen, in welche Richtung er sich nur streckt, und dort seine Staffelei hingestellt.'),
    w('Einen Park, in dem sich das Muster der Wege nie wiederholt.', 6, 'park', 'Er hat ihn fünfmal gezeichnet. Beim fünften Mal merkte er, dass es zweimal derselbe war, nur gespiegelt. Jetzt ist es ein Park mit vier Hälften.')),
  r('mx-ruth', 2, 'Ruth Rückwärts', 'Auftrennerin', 'Was man gewebt hat, kann man auch wieder auftrennen. Außer es ist verfilzt, dann ist die Determinante null.',
    w('Zwei Bäume zum Aufspannen der Wolle.', 4, 'tree', 'Ruth wickelt jeden Faden in umgekehrter Reihenfolge wieder ab: den letzten zuerst. Das gehe schneller als Knoten lösen, und außerdem sei es bewiesen.'),
    w('Einen Wegweiser, der auch den Rückweg zeigt.', 5, 'signpost', 'Auf der Vorderseite steht, wie man hinkommt, auf der Rückseite, wie man zurückkommt. Hintereinander gelesen bringen sie einen genau dorthin, wo man steht.')),
];

export const residentById = (id: string): Resident | undefined => RESIDENTS.find((x) => x.id === id);

/** So viele Häuser braucht das Viertel, bis dieser Bewohner einzieht. Bezug sind die aktiven Skills. */
export function housesFor(city: CityState, world: CityWorld, x: Resident): { readonly built: number; readonly need: number } {
  const active = world.skills.filter((s) => s.district === x.district && world.learning(s.id) && !isResting(city, world, s.id));
  return { built: active.filter((s) => city.houses[s.id]).length, need: Math.max(x.order + 1, Math.ceil(active.length * RESIDENT_SHARE[x.order]!)) };
}

/** Lässt alle einziehen, für die genug Häuser stehen. Wer einmal da ist, bleibt. */
export function moveIn(city: CityState, world: CityWorld, now: number): CityState {
  const fresh = RESIDENTS.filter((x) => {
    if (city.residents?.[x.id]) return false;
    const h = housesFor(city, world, x);
    return h.built >= h.need;
  });
  return fresh.length ? { ...city, residents: { ...city.residents, ...Object.fromEntries(fresh.map((x) => [x.id, { since: ms(now), wishes: 0 }])) } } : city;
}

export const nextWish = (city: CityState, x: Resident): Wish | undefined => x.wishes[city.residents?.[x.id]?.wishes ?? 2];
export const wishCost = (city: CityState, world: CityWorld, wish: Wish, now: number): number => Math.max(1, Math.round(wish.hours * cityHour(city, world, now)));

/** Erfüllt den nächsten Wunsch: Münzen weg, Schmuckteil ins Lager, Geschichte offen. */
export function grantWish(city: CityState, world: CityWorld, id: string, now: number): CityState {
  const x = residentById(id);
  const at = city.residents?.[id];
  const wish = x && at && nextWish(city, x);
  if (!x || !at || !wish) return city;
  const cost = wishCost(city, world, wish, now);
  if (city.coins < cost || !decorById(wish.gift)) return city;
  return { ...addStock(city, wish.gift, 1), coins: city.coins - cost, residents: { ...city.residents, [id]: { ...at, wishes: at.wishes + 1 } } };
}
