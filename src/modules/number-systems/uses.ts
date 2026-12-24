/** „Wofür brauchst du das?“ je Skill. */
export const NS_USES: Readonly<Record<string, string>> = {
  'ns.place-value': 'Grundlage, um Zahlen in Steuerungen und Mikrocontrollern zu verstehen.',
  'ns.bin-to-dec': 'Signale einer SPS oder eines Sensors (Bits) als Zahl lesen.',
  'ns.dec-to-bin': 'Sollwerte und Bitmasken für Steuerungen festlegen.',
  'ns.hex': 'Speicheradressen, Fehlercodes und Registerwerte stehen meist in Hex.',
  'ns.octal': 'Ältere Steuerungen und Dateirechte arbeiten mit Oktalzahlen.',
  'ns.groups': 'Hex-Werte schnell in einzelne Bits zerlegen, z. B. Statusregister auswerten.',
  'ns.twos-complement': 'Negative Messwerte (Temperatur, Weg) im Mikrocontroller richtig deuten.',
  'ns.binary-add': 'So rechnet jeder Prozessor. Auch Überläufe in Zählern und Registern erklären sich damit.',
  'ns.binary-fraction': 'Festkommazahlen in Reglern und warum 0,1 im Computer nie ganz genau ist.',
};
