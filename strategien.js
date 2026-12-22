/* Erzeugt von web_erstellen.py aus strategien.py - nicht von Hand ändern. */
"use strict";
const KAPITEL = [
 {
  "titel": "Grundlagen",
  "absaetze": [
   "Ziel ist, die Zahlen zeilenweise zu ordnen; die Lücke liegt am Ende rechts unten.",
   "Denke nicht in Steinen, sondern in der Lücke: Ein Stein kann nur dorthin, wo die Lücke ist. Die Frage lautet also immer: Wie bringe ich die Lücke auf die Seite des Steins, auf die er rutschen soll?",
   "Löse das Brett von außen nach innen. Was richtig liegt, bleibt möglichst liegen, und das restliche Feld wird immer kleiner.",
   "Die Hälfte aller denkbaren Anordnungen ist unlösbar. Sind am Ende nur zwei Steine vertauscht (etwa 14 und 15), hilft kein Verfahren. Dieses Programm mischt nur lösbare Stellungen."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    0
   ],
   "phasen": [
    {
     "text": "Das Ziel beim 4 × 4",
     "zuege": [],
     "aktiv": [],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Einen Stein gezielt bewegen",
  "absaetze": [
   "Soll ein Stein mehrere Felder in dieselbe Richtung wandern, führst du die Lücke nach jedem Schritt um ihn herum wieder nach vorne.",
   "- Geradeaus kostet jedes weitere Feld 5 Züge: 4 für die Lücke, 1 für den Stein.",
   "- Im Zickzack (abwechselnd waagrecht und senkrecht) sind es nur 3 Züge je Feld. Schräge Wege sind deshalb günstiger als lange gerade.",
   "- Führe die Lücke nicht über Steine, die schon richtig liegen."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    3,
    4,
    6,
    0,
    7,
    8,
    5,
    9,
    10,
    12,
    13,
    14,
    11,
    15
   ],
   "phasen": [
    {
     "text": "Die 6 rutscht nach rechts, die Lücke liegt jetzt hinter ihr.",
     "zuege": [
      6
     ],
     "aktiv": [
      6
     ],
     "fest": []
    },
    {
     "text": "Die Lücke wandert unten herum wieder vor die 6.",
     "zuege": [
      5,
      9,
      10,
      7
     ],
     "aktiv": [
      6
     ],
     "fest": []
    },
    {
     "text": "Die 6 rutscht ein Feld weiter.",
     "zuege": [
      6
     ],
     "aktiv": [
      6
     ],
     "fest": []
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Der Fahrplan",
  "absaetze": [
   "Zuerst löst du die Zeilen von oben, bis nur noch zwei übrig sind. Diese beiden löst du spaltenweise von links, bis ein 2 × 2-Feld bleibt.",
   "- 3 × 3: Zeile 1-2-3, dann das Paar 4/7, zuletzt 5, 6 und 8.",
   "- 4 × 4: Zeilen 1-4 und 5-8, dann die Paare 9/13 und 10/14, zuletzt 11, 12 und 15.",
   "- 5 × 5: Zeilen 1-5, 6-10 und 11-15, dann die Paare 16/21, 17/22 und 18/23, zuletzt 19, 20 und 24.",
   "Warum nicht alles zeilenweise? In der letzten Zeile fehlt der Platz zum Rangieren. Spaltenweise bleibt rechts immer genug frei."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    0
   ],
   "phasen": [
    {
     "text": "4 × 4: Die ersten zwei Zeilen sind fertig (dunkel), als Nächstes kommt das Paar 9/13.",
     "zuege": [],
     "aktiv": [
      9,
      13
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Der Eckentrick",
  "absaetze": [
   "Die ersten Steine einer Zeile setzt du einzeln. Die letzten beiden gehen nur gemeinsam: Liegt die 3 schon fest, kommt die 4 nicht mehr in die Ecke, ohne die 3 wieder zu bewegen.",
   "So geht es (Beispiel 3 und 4):",
   "- Bringe die 3 in die Ecke, also auf den Platz der 4.",
   "- Bringe die 4 direkt darunter.",
   "- Führe die Lücke auf den Platz der 3.",
   "- Jetzt die 3 nach links und die 4 nach oben schieben. Fertig.",
   "In jeder anderen Zeile und Größe funktioniert es genauso, beim 5 × 5 zum Beispiel mit 4 und 5."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    0,
    3,
    12,
    8,
    5,
    4,
    13,
    11,
    6,
    15,
    9,
    14,
    7,
    10
   ],
   "phasen": [
    {
     "text": "Vorbereitet: 3 in der Ecke, 4 darunter, Lücke links. Nun rutscht die 3.",
     "zuege": [
      3
     ],
     "aktiv": [
      3,
      4
     ],
     "fest": [
      1,
      2
     ]
    },
    {
     "text": "Die 4 rutscht nach oben, die Zeile ist fertig.",
     "zuege": [
      4
     ],
     "aktiv": [
      3,
      4
     ],
     "fest": [
      1,
      2
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Wenn sich zwei Steine blockieren",
  "absaetze": [
   "Der häufigste Stolperstein: Die 3 liegt schon richtig und die 4 direkt darunter, oder 3 und 4 sind vertauscht. Mit ein paar Zügen in der Ecke ist das nicht zu lösen.",
   "- Hole die 4 zuerst weg, am besten zwei Zeilen nach unten.",
   "- Bringe dann die 3 in die Ecke.",
   "- Führe die 4 darunter und wende den Eckentrick an.",
   "Das Beispiel zeigt die kürzeste Folge, bei der 1 und 2 liegen bleiben: 15 Züge. Dieselbe Folge passt immer, wenn 3, 4 und die Lücke so stehen, egal welche Steine sonst herumliegen."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    3,
    0,
    5,
    6,
    4,
    8,
    10,
    9,
    7,
    12,
    13,
    14,
    11,
    15
   ],
   "phasen": [
    {
     "text": "Die 4 ausparken, die 3 in die Ecke und die 4 darunter führen.",
     "zuege": [
      8,
      12,
      7,
      4,
      12,
      8,
      3,
      12,
      4,
      7,
      8,
      4,
      12
     ],
     "aktiv": [
      3,
      4
     ],
     "fest": [
      1,
      2
     ]
    },
    {
     "text": "Jetzt greift der Eckentrick: 3 nach links, 4 nach oben.",
     "zuege": [
      3,
      4
     ],
     "aktiv": [
      3,
      4
     ],
     "fest": [
      1,
      2
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Die letzten zwei Zeilen",
  "absaetze": [
   "Hier arbeitest du spaltenweise. Es ist derselbe Eckentrick, nur gedreht (Beispiel 9 und 13):",
   "- Bringe die 9 in die Ecke links unten, also auf den Platz der 13.",
   "- Bringe die 13 rechts daneben.",
   "- Führe die Lücke auf den Platz der 9.",
   "- Jetzt die 9 nach oben und die 13 nach links schieben.",
   "Danach folgt das Paar 10/14 auf dieselbe Weise. Blockieren sich die beiden, parkst du die 13 zuerst weiter rechts."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    12,
    13,
    11,
    0,
    9,
    14,
    10,
    15
   ],
   "phasen": [
    {
     "text": "Die 9 liegt schon in der Ecke. Die 13 kommt daneben, die Lücke darüber.",
     "zuege": [
      15,
      10,
      14,
      13,
      12
     ],
     "aktiv": [
      9,
      13
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
     ]
    },
    {
     "text": "Die 9 rutscht nach oben, die 13 nach links.",
     "zuege": [
      9,
      13
     ],
     "aktiv": [
      9,
      13
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Das letzte 2 × 2-Feld",
  "absaetze": [
   "Drei Steine und die Lücke bleiben übrig. Hier gibt es nichts mehr zu planen: Schiebe die Steine im Kreis, immer in dieselbe Richtung, bis sie richtig liegen.",
   "Nach zwölf Zügen steht wieder die Ausgangslage da. Kam die richtige Stellung bis dahin nicht vor, war die Stellung von Anfang an unlösbar. Das kommt in diesem Programm nicht vor."
  ],
  "beispiel": {
   "start": [
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    15,
    11,
    13,
    14,
    12,
    0
   ],
   "phasen": [
    {
     "text": "Alle drei Steine wandern gegen den Uhrzeigersinn.",
     "zuege": [
      12,
      15,
      11
     ],
     "aktiv": [
      11,
      12,
      15
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      13,
      14
     ]
    },
    {
     "text": "Ein letzter Zug, und das Rätsel ist gelöst.",
     "zuege": [
      12
     ],
     "aktiv": [
      11,
      12,
      15
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      13,
      14
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Ein komplettes Beispiel",
  "absaetze": [
   "Hier wird ein ganzes 4 × 4-Rätsel nach dem Fahrplan gelöst, Schritt für Schritt in 86 Zügen.",
   "Das ist nicht der kürzeste Weg: Die Funktion Lösen findet für diese Stellung einen mit 56 Zügen. Dafür kannst du den Fahrplan im Kopf anwenden."
  ],
  "beispiel": {
   "start": [
    12,
    3,
    5,
    6,
    2,
    0,
    15,
    1,
    13,
    8,
    11,
    10,
    9,
    14,
    4,
    7
   ],
   "phasen": [
    {
     "text": "1 und 2 setzen",
     "zuege": [
      15,
      1,
      6,
      5,
      1,
      15,
      3,
      1,
      15,
      3,
      2,
      12,
      1,
      2
     ],
     "aktiv": [
      1,
      2
     ],
     "fest": []
    },
    {
     "text": "3 in die Ecke, 4 darunter",
     "zuege": [
      8,
      11,
      4,
      7,
      10,
      6,
      3,
      15,
      5,
      3,
      15,
      4,
      6,
      15,
      4,
      5
     ],
     "aktiv": [
      3,
      4
     ],
     "fest": [
      1,
      2
     ]
    },
    {
     "text": "Eckentrick: Zeile 1 fertig",
     "zuege": [
      3,
      4
     ],
     "aktiv": [
      3,
      4
     ],
     "fest": [
      1,
      2
     ]
    },
    {
     "text": "5 setzen",
     "zuege": [
      15,
      6,
      11,
      8,
      5,
      11,
      8,
      13,
      12,
      5
     ],
     "aktiv": [
      5
     ],
     "fest": [
      1,
      2,
      3,
      4
     ]
    },
    {
     "text": "6 setzen",
     "zuege": [
      13,
      8,
      6,
      15,
      11,
      6,
      8,
      13,
      6
     ],
     "aktiv": [
      6
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5
     ]
    },
    {
     "text": "7 in die Ecke, 8 darunter",
     "zuege": [
      8,
      7,
      10,
      15,
      11,
      8,
      7,
      11,
      8,
      7
     ],
     "aktiv": [
      7,
      8
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6
     ]
    },
    {
     "text": "Eckentrick: Zeile 2 fertig",
     "zuege": [
      7,
      8
     ],
     "aktiv": [
      7,
      8
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6
     ]
    },
    {
     "text": "9 in die Ecke, 13 daneben",
     "zuege": [
      15,
      10,
      14,
      13,
      12
     ],
     "aktiv": [
      9,
      13
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
     ]
    },
    {
     "text": "Eckentrick: Spalte 1 fertig",
     "zuege": [
      9,
      13
     ],
     "aktiv": [
      9,
      13
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8
     ]
    },
    {
     "text": "10 nach unten, 14 daneben",
     "zuege": [
      14,
      11,
      12,
      14,
      11,
      10,
      15,
      12,
      14,
      11,
      10,
      14,
      11
     ],
     "aktiv": [
      10,
      14
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      13
     ]
    },
    {
     "text": "Eckentrick, dann noch die 15: gelöst",
     "zuege": [
      10,
      14,
      15
     ],
     "aktiv": [
      10,
      14,
      15
     ],
     "fest": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      13
     ]
    }
   ],
   "n": 4
  }
 },
 {
  "titel": "Schneller und mit weniger Zügen",
  "absaetze": [
   "- Verschiebe mehrere Steine auf einmal: Ein Klick auf einen entfernten Stein bewegt die ganze Reihe. Das spart Zeit, aber keine Züge.",
   "- Schau vor jedem Stein, wo der nächste liegt. Oft lässt er sich unterwegs mitnehmen.",
   "- Setze 1 und 2 nicht stur nacheinander. Wandern sie als Kette hintereinander, rutschen sie gemeinsam an ihren Platz.",
   "- Beginne mit der Seite, auf der schon mehr richtig liegt. Du darfst auch zuerst die linke Spalte statt der oberen Zeile lösen.",
   "- Wechsle beim 5 × 5 zwischen Zeile und Spalte ab. So wird das Restfeld schneller zum 4 × 4 und dann zum 3 × 3.",
   "- Übe mit 3 × 3. Dort zeigt Lösen immer den kürzesten Weg, und du kannst ihn mit deinem vergleichen.",
   "- Schalte in den Einstellungen die Markierung richtig liegender Steine ein, wenn du den Überblick verlierst."
  ],
  "beispiel": null
 }
];
