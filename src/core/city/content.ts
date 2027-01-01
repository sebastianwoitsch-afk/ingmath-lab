/** Texte der Rechenstadt: Zeitalter, Viertel, Figuren, Szenen, Auftragsnamen. */
import type { Age } from './prices';

export interface AgeInfo {
  readonly id: Age;
  readonly name: string;
  readonly fact: string;
  readonly townHall: string;
}

export const AGES: readonly AgeInfo[] = [
  { id: 0, name: 'Babylon', fact: 'rechnete zur Basis 60, daher unsere 60 Minuten', townHall: 'Tontafel-Palast' },
  { id: 1, name: 'Griechenland', fact: 'Beweise statt Rezepte, Satz des Pythagoras', townHall: 'Säulenhof' },
  { id: 2, name: 'Bagdad', fact: 'al-Chwarizmi; von „al-dschabr“ kommt „Algebra“', townHall: 'Kuppelbau' },
  { id: 3, name: 'Aufklärung', fact: 'Logarithmen, die Zahl e, erste Wahrscheinlichkeitsrechnung', townHall: 'Bürgerhaus mit Uhrturm' },
  { id: 4, name: 'Industriezeit', fact: 'Maschinen, Statik, Normalverteilung', townHall: 'Backsteinbau' },
  { id: 5, name: 'Computerzeit', fact: 'Zweiersystem, Näherungsverfahren', townHall: 'Glasbau' },
];

export interface District {
  /** Modul-ID der App. */
  readonly id: string;
  readonly name: string;
  /** Leitgebäude je Zeitalter. */
  readonly landmarks: readonly [string, string, string, string, string, string];
  /** Namen für Großprojekte. */
  readonly projects: readonly string[];
  /** Namen für Bauaufträge. */
  readonly orders: readonly string[];
}

export const DISTRICTS: readonly District[] = [
  {
    id: 'st',
    name: 'Marktviertel',
    landmarks: ['Kornspeicher', 'Agora', 'Basar', 'Kaffeehaus der Versicherer', 'Börse', 'Handelszentrum'],
    projects: ['Die neue Markthalle', 'Das Lagerhaus am Kai', 'Die Lotterie der Stadt'],
    orders: ['Der große Markttag', 'Die Schiffsversicherung', 'Das Losfest', 'Die Ernteschätzung', 'Der Vorrat für den Winter', 'Die Warenprüfung'],
  },
  {
    id: 'eq',
    name: 'Brückenviertel',
    landmarks: ['Schilfsteg', 'Steinbrücke', 'Schiffbrücke', 'Gewölbebrücke', 'Fachwerkbrücke', 'Schrägseilbrücke'],
    projects: ['Die große Hängebrücke', 'Das Aquädukt', 'Die Zugbrücke am Hafen'],
    orders: ['Die Kettenbrücke', 'Der Pfeiler im Fluss', 'Die Waage am Zoll', 'Das Schleusentor', 'Der Steg zum Nordufer', 'Die gleiche Last'],
  },
  {
    id: 'fn',
    name: 'Verkehrsviertel',
    landmarks: ['Eselskarawane', 'Ruderhafen', 'Karawanserei', 'Segelhafen', 'Bahnhof', 'Logistikzentrum'],
    projects: ['Die Bergbahn', 'Der Leuchtturm', 'Die Ringstraße'],
    orders: ['Der neue Fahrplan', 'Die Hafeneinfahrt', 'Die Steigung am Hang', 'Ebbe und Flut', 'Der Weg nach Osten', 'Die Kurve am Berg'],
  },
  {
    id: 'fr',
    name: 'Werkstattviertel',
    landmarks: ['Töpferei', 'Steinmetzhütte', 'Papiermühle', 'Uhrmacherei', 'Maschinenfabrik', '3D-Druck-Halle'],
    projects: ['Die Turmuhr', 'Die Gießerei', 'Das Haus der Zünfte'],
    orders: ['Das Zahnrad der Turmuhr', 'Der passende Zuschnitt', 'Die Mischung für den Mörtel', 'Das Maß des Meisters', 'Die Werkbank', 'Die Ersatzteile'],
  },
  {
    id: 'pr',
    name: 'Energieviertel',
    landmarks: ['Schöpfbrunnen', 'Wassermühle', 'Windmühle', 'Dampfmaschine', 'Kraftwerk', 'Solarpark'],
    projects: ['Der Staudamm', 'Das Heizhaus', 'Die Windkette am Hügel'],
    orders: ['Der höhere Damm', 'Das Mühlrad', 'Licht für die Gassen', 'Der Druck im Kessel', 'Der Vorratsspeicher', 'Der starke Wind'],
  },
  {
    id: 'ns',
    name: 'Botenviertel',
    landmarks: ['Feuerzeichen', 'Fackeltelegraf', 'Brieftaubenpost', 'Flügeltelegraf', 'Telegrafenamt', 'Glasfaserknoten'],
    projects: ['Das Hauptpostamt', 'Der Signalturm', 'Das Archiv der Zeichen'],
    orders: ['Die geheime Nachricht', 'Die Signalkette', 'Der eilige Bote', 'Das neue Zeichenbuch', 'Die Prüfziffer', 'Der Turm am Horizont'],
  },
  {
    id: 'gr',
    name: 'Altstadt',
    landmarks: ['Zählsteinhaus', 'Säulenhalle der Zahlen', 'Haus der Rechentafeln', 'Alte Rechenschule', 'Volksschule', 'Lernwerkstatt'],
    projects: ['Die neue Stadtmauer', 'Das Haus der Maße', 'Der große Kornkeller'],
    orders: ['Das Pflaster am Alten Markt', 'Die Waage im Torhaus', 'Der Brunnen der Handwerker', 'Das Maß aller Ellen', 'Der Keller unter null', 'Die Glocke im Zwölferschlag'],
  },
  {
    id: 'sq',
    name: 'Terrassenviertel',
    landmarks: ['Hängende Gärten', 'Stufentheater', 'Wassertreppe', 'Weinterrassen', 'Schrägaufzug', 'Terrassenhochhaus'],
    projects: ['Die große Freitreppe', 'Der Kaskadenbrunnen', 'Der Weinkeller im Hang'],
    orders: ['Die nächste Stufe', 'Der Ball auf der Treppe', 'Die halbe Reihe Reben', 'Das Wasser von Becken zu Becken', 'Die Dominomauer', 'Der Weg, der nie endet'],
  },
  {
    id: 'df',
    name: 'Bergviertel',
    landmarks: ['Bergwacht', 'Gipfeltempel', 'Sternwarte am Hang', 'Aussichtsturm', 'Zahnradbahn', 'Gondelstation'],
    projects: ['Die Passstraße', 'Der Tunnel durch den Grat', 'Die Wetterstation am Gipfel'],
    orders: ['Der Wegweiser am steilsten Stück', 'Die Rampe zum Steinbruch', 'Das Seil über die Schlucht', 'Die Kehren am Nordhang', 'Der gleichmäßige Aufstieg', 'Die Lawinenmauer'],
  },
  {
    id: 'it',
    name: 'Wasserviertel',
    landmarks: ['Zisterne', 'Aquädukt', 'Badehaus', 'Schleuse', 'Wasserwerk', 'Gezeitenkraftwerk'],
    projects: ['Das große Sammelbecken', 'Der Kanal zum Hafen', 'Die Leitung unter der Stadt'],
    orders: ['Der Tank für den Sommer', 'Die undichte Leitung', 'Das neue Wehr', 'Der Springbrunnen am Markt', 'Die Wasseruhren der Stadt', 'Der Deich vor dem Sturm'],
  },
  {
    id: 'dg',
    name: 'Gartenviertel',
    landmarks: ['Palmenoase', 'Philosophengarten', 'Orangenhof', 'Heckenlabyrinth', 'Palmenhaus', 'Klimakuppel'],
    projects: ['Der große Stadtpark', 'Das beheizte Gewächshaus', 'Die Allee zum Fluss'],
    orders: ['Der Teepavillon', 'Die Efeuwand', 'Der Seerosenteich', 'Das Eishaus im Schatten', 'Der Komposthaufen', 'Die Heizung für die Orchideen'],
  },
  {
    id: 'cx',
    name: 'Funkviertel',
    landmarks: ['Signalfeuer', 'Spiegeltelegraf', 'Funkmast', 'Radiostation', 'Sendeturm', 'Satellitenzentrum'],
    projects: ['Der große Senderturm', 'Das Karussell am Hafen', 'Das Radioteleskop'],
    orders: ['Die Antenne auf dem Schuldach', 'Der Plattenladen', 'Die Schwingtür der Eisdiele', 'Das Uhrenmuseum', 'Der Funkraum der Feuerwehr', 'Die Schaukel im Hof'],
  },
  {
    id: 'nu',
    name: 'Klangviertel',
    landmarks: ['Trommelplatz', 'Glockenhof', 'Orgelkapelle', 'Musikpavillon', 'Konzerthalle', 'Klangkuppel'],
    projects: ['Das große Glockenspiel', 'Die Freilichtbühne', 'Das schwebende Tonstudio'],
    orders: ['Die Werkstatt des Geigenbauers', 'Die Waage auf dem Markt', 'Der Probenraum im Keller', 'Das Klavier im Altersheim', 'Die Messstation am Fluss', 'Der Gleisbogen am Bahnhof'],
  },
  {
    id: 'vg',
    name: 'Kranviertel',
    landmarks: ['Flaschenzug', 'Steinbruchhof', 'Alter Holzkran', 'Turmdrehkran', 'Pylon der tausend Seile', 'Himmelsgondel'],
    projects: ['Das gespannte Zeltdach', 'Die Seilbahn zum Bergviertel', 'Der Turm ohne eine einzige senkrechte Wand'],
    orders: ['Das Vordach am Bahnhof', 'Die Hängelampe im Festsaal', 'Die Kletterhalle', 'Der Fahnenmast im Wind', 'Das Rohr im Rathauskeller', 'Die Sonnenuhr am Turm'],
  },
  {
    id: 'mx',
    name: 'Weberviertel',
    landmarks: ['Webstuhl im Hof', 'Färberhof', 'Alte Tuchhalle', 'Spinnerei mit Sägezahndach', 'Haus der Lochkarten', 'Seidenwolke'],
    projects: ['Das Segeldach über dem Markt', 'Der Wandteppich mit tausend Häusern', 'Das Kleid, das sich selbst webt'],
    orders: ['Die Vorhänge im Theater', 'Der Flickenteppich im Kindergarten', 'Die Fahnen zum Stadtfest', 'Das karierte Tischtuch', 'Das Sonnensegel am Brunnen', 'Das Musterbuch im Archiv'],
  },
];

export const districtById = (id: string): District | undefined => DISTRICTS.find((d) => d.id === id);

export type Speaker = 'balduin' | 'mira' | 'null' | 'story';

export const SPEAKERS: Readonly<Record<Speaker, { readonly name: string; readonly role: string }>> = {
  balduin: { name: 'Balduin Bruch', role: 'Polier' },
  mira: { name: 'Mira Winkel', role: 'Archivarin' },
  null: { name: 'Frau Null', role: 'Prüferin' },
  story: { name: 'Numera', role: '' },
};

export interface SceneLine {
  readonly who: Speaker;
  /** Höchstens drei Sätze. */
  readonly text: string;
}

export interface Scene {
  readonly id: string;
  readonly lines: readonly SceneLine[];
}

export const SCENES: readonly Scene[] = [
  {
    id: 'intro',
    lines: [
      { who: 'story', text: 'Früher wusste in {stadt} jeder, wie man Brücken berechnet und Vorräte teilt. Dann kam der Nebel, und mit ihm das Vergessen: Was niemand mehr übte, verschwand darin.' },
      { who: 'balduin', text: 'Na endlich, der neue Stadtbaumeister! Ich bin Balduin, der Polier. Jeder Skill, den du übst, ist hier ein Haus – und jedes Haus verdient Münzen.' },
      { who: 'mira', text: 'Ich bin Mira aus dem Archiv. Wird ein Skill fällig, zieht erst Dunst auf und am nächsten Tag dichter Nebel. Eine einzige Aufgabe vertreibt ihn.' },
      { who: 'null', text: 'Frau Null, Prüferin. Ich nehme die Bauten ab und prüfe, ob du für das nächste Zeitalter bereit bist. Ob es dir leichtfällt, interessiert mich nicht.' },
    ],
  },
  { id: 'fog', lines: [{ who: 'balduin', text: 'Siehst du den Nebel da vorn? Das Haus verdient jetzt nur die Hälfte. Lös eine Aufgabe dazu, dann ist die Luft wieder klar.' }] },
  { id: 'tent', lines: [{ who: 'balduin', text: 'Das Zelt bleibt stehen, so lange du willst. Schnuppern verpflichtet zu nichts. Erst wenn du „Aufnehmen“ sagst, wird daraus ein Bauplatz.' }] },
  {
    id: 'creatures',
    lines: [
      { who: 'mira', text: 'Siehst du das Ding auf dem Dach? Ein Nebelwesen. Jedes macht genau einen Rechenfehler, immer denselben.' },
      { who: 'mira', text: 'Tut dir nichts, kostet nichts. Aber durchschau seinen Fehler dreimal, dann kommt es in mein Bestiarium.' },
    ],
  },
  {
    id: 'site',
    lines: [
      { who: 'balduin', text: 'Eingestürzt? Willkommen im Klub. Mir ist schon ein ganzer Turm umgefallen, und der war aus meinem eigenen Kopf.' },
      { who: 'balduin', text: 'Wir fangen unten an: erst die Grundlage, dann der Rest. Kostet dich keine Münze, nur ein bisschen Schweiß.' },
    ],
  },
  {
    id: 'archive',
    lines: [{ who: 'mira', text: 'Willkommen im Archiv. Hier liegen Wege, die fast immer ans Ziel führen. Nicht die schnellsten, aber du kommst an.' }],
  },
  {
    id: 'landmark',
    lines: [
      { who: 'balduin', text: 'Ein Wahrzeichen! Acht Teile, und für jedes brauche ich eine Blaupause. Münzen allein machen noch keinen Turm.' },
      { who: 'null', text: 'Blaupausen stelle ich aus. Nur gegen Leistung: Prüfungen, fällige Gesetzeskarten oder eine Große Inspektion.' },
    ],
  },
  {
    id: 'trip',
    lines: [
      { who: 'mira', text: 'Draußen im Nebel stehen Reste der alten Stadt. Drei Stationen, an jeder drei Aufgaben. Du kannst jederzeit Pause machen.' },
      { who: 'mira', text: 'Was in den Truhen liegt, weiß ich vorher. Such dir die Ausrüstung also danach aus, was du brauchst.' },
    ],
  },
  { id: 'university', lines: [{ who: 'mira', text: 'Drei Wege, ein Zeitalter, eine Entscheidung. Umlernen geht, aber nur einmal pro Woche. Und wer unsere Labs ausprobiert, forscht billiger.' }] },
  { id: 'bank', lines: [{ who: 'null', text: 'Zwei Zinsarten, freie Laufzeit, ein Taschenrechner ist nicht vorgesehen. Welche wann besser ist, steht nirgends. Rechnen Sie es aus.' }] },
  {
    id: 'fair',
    lines: [
      { who: 'balduin', text: 'Jahrmarkt! Drei Buden, und an jeder hängt aus, wie die Chancen stehen. Mehr braucht man nicht, um sie zu durchschauen.' },
      { who: 'null', text: 'Bezahlt wird das richtige Urteil. Wer setzt, tut es aus Vergnügen, nicht aus Berechnung. Es sei denn, er hat gerechnet.' },
    ],
  },
  { id: 'ship', lines: [{ who: 'balduin', text: 'Das Handelsschiff liegt am Kontor. Drei Angebote, eins davon ist günstig, eins zu teuer. Der Kapitän sagt nicht, welches, also rechne nach.' }] },
  { id: 'people', lines: [{ who: 'mira', text: 'Mit jedem Haus kommen Leute. Alle haben kleine Wünsche und eine Geschichte dazu, und die schreibe ich auf.' }] },
  {
    id: 'games',
    lines: [
      { who: 'balduin', text: 'Feierabend auf der Bank vor dem Rathaus! Wahr oder falsch, Paare finden, je Runde ein kleiner Lohn.' },
      { who: 'null', text: 'Raten bringt nichts ein: Jede falsche Antwort hebt eine richtige auf. Und als Übung zählt es nicht, dafür ist es zu leicht.' },
    ],
  },
  {
    id: 'age-1',
    lines: [
      { who: 'null', text: 'Bestanden. Das ist die höchste Form des Lobes, die ich kenne.' },
      { who: 'mira', text: 'Die Griechen fragten als Erste nicht nur, ob etwas stimmt, sondern warum. Darum heißt es bis heute: Beweis es mir.' },
    ],
  },
  {
    id: 'age-2',
    lines: [
      { who: 'mira', text: 'In Bagdad schrieb al-Chwarizmi das Buch, von dem die Algebra ihren Namen hat. „Al-dschabr“ heißt: etwas Zerbrochenes wieder einrichten.' },
      { who: 'balduin', text: 'Zerbrochenes einrichten? Das mache ich jeden Tag. Nur ohne Kuppel.' },
    ],
  },
  {
    id: 'age-3',
    lines: [
      { who: 'mira', text: 'Mit den Logarithmen wurde aus Malnehmen plötzlich Zusammenzählen. Die Seefahrer sollen geweint haben vor Glück.' },
      { who: 'null', text: 'Und jemand kam auf die Idee, den Zufall auszurechnen. Endlich Ordnung im Glücksspiel.' },
    ],
  },
  {
    id: 'age-4',
    lines: [
      { who: 'balduin', text: 'Hörst du das? Dampf, Zahnräder, Nieten! Ab jetzt muss jede Rechnung halten, sonst fällt uns die Brücke in den Fluss.' },
      { who: 'null', text: 'Dafür gibt es Toleranzen, Herr Bruch. Und mich.' },
    ],
  },
  {
    id: 'age-5',
    lines: [
      { who: 'mira', text: 'Alles, was wir je aufgeschrieben haben, passt jetzt in Nullen und Einsen.' },
      { who: 'null', text: 'Ich habe immer gewusst, dass ich einmal wichtig werde.' },
      { who: 'balduin', text: 'Der Nebel ist noch da, Stadtbaumeister. Aber vor dir hat er inzwischen Respekt.' },
    ],
  },
];

export const sceneById = (id: string): Scene | undefined => SCENES.find((s) => s.id === id);
