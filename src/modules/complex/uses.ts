/** „Wofür brauchst du das?“ je Skill. */
export const CX_USES: Readonly<Record<string, string>> = {
  'cx.arith': 'Grundlage für alles, was sich dreht oder schwingt. Eine einzige Zahl trägt dann zwei Angaben.',
  'cx.divide': 'Strom ist Spannung durch Widerstand, auch bei Wechselstrom. Dort steht im Nenner eine Zahl mit i.',
  'cx.plane': 'Aus einer Zahl werden Stärke und Verschiebung: genau das, was ein Messgerät bei Wechselstrom anzeigt.',
  'cx.polar': 'Die Schreibweise für alles, was sich dreht: Motoren, Funkwellen, Töne.',
  'cx.polar-power': 'Drehungen hintereinander ausführen, zum Beispiel bei Roboterarmen, und hohe Potenzen ohne langes Ausmultiplizieren.',
  'cx.roots': 'Teilt einen Kreis in gleiche Stücke: Schraubenlöcher auf einem Flansch, drei Phasen im Drehstrom.',
  'cx.quadratic': 'Ein Minus unter der Wurzel heißt in der Technik fast immer: Hier schwingt etwas.',
  'cx.phasor': 'Ohne Zeiger wird jede Motorleitung falsch ausgelegt, weil sich Spannungen bei Wechselstrom nicht einfach addieren.',
  'cx.second-order': 'Kraft ist Masse mal Beschleunigung, und Beschleunigung ist die zweite Ableitung. Alles, was sich bewegt, landet hier.',
  'cx.vibration': 'Stoßdämpfer, Türschließer, Messzeiger: Wie schnell kommt etwas zur Ruhe?',
  'cx.forced': 'Warum eine Waschmaschine bei einer bestimmten Drehzahl wandert und wie du das verhinderst.',
  'cx.system': 'Mehrere Dinge, die sich gegenseitig beeinflussen: Tanks, Räume mit einer Tür, Stockwerke im Erdbeben.',
};
