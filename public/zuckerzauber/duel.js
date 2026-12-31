"use strict";
const keepers = [
  {
    art: "cake0",
    name: "Beerenhäubchen",
    place: "Erdbeerwiesen",
    hue: "#ff692c",
    bpm: 84,
    life: 64,
    words:
      "Ich bin Mila und das ist Kater Momo. In unserer fliegenden Backstube rühren wir den Teig mit Musik. Machst du mit?",
    tip: "Tippe links, in der Mitte oder rechts, sobald die Erdbeere im Kreis landet. Goldene Sterne zählen dreifach.",
    bars: ["0---1---2---B---", "2-1-0-1---2-A-C-", "01-2-10-B--A--C-", "2-0-112-A-C-B---"],
  },
  {
    art: "cake1",
    name: "Roskringel",
    place: "Erdbeerwiesen",
    hue: "#8fe7ed",
    bpm: 92,
    life: 88,
    words:
      "Momo hat einen rosa Schnurrbart! Hilfst du ihm, die restliche Glasur auf die Kringel zu streichen?",
    tip: "Blau ist ein Sahneband. Halte die Taste oder den Finger auf dem Kreis, bis die Spur erlischt.",
    bars: ["0-2-1---a---B-C-", "21-0-b---20-C-A-", "c---01-B-2-0-A--", "12-0-a--c--B-AC-"],
  },
  {
    art: "cake2",
    name: "Sahnewirbel",
    place: "Erdbeerwiesen",
    hue: "#e1d455",
    bpm: 101,
    life: 114,
    words:
      "Schau mal, eine Erdbeere kullert über den Tisch. Wer rollt schneller, die Beere oder unser Biskuit?",
    tip: "Achte auf den Doppelschlag. Zwei Zutaten treffen kurz hintereinander auf denselben Kreis.",
    bars: ["00-22-11--C-B-A-", "2-01-22-b---C-A-", "a--2-11-020-B-C-", "22-00-c--1-A-B-C"],
  },
  {
    art: "cake3",
    name: "Wiesenschnitte",
    place: "Erdbeerwiesen",
    hue: "#e0a4ff",
    bpm: 108,
    life: 136,
    words: "Die Grillen auf der Wiese zirpen schon. Wir setzen Schicht auf Schicht, genau im Takt.",
    tip: "Der Chor setzt zwischen den Schlägen ein. Lies die Abstände der Zutaten, auch wenn die Trommeln schweigen.",
    bars: ["0-12--10-C-B--A-", "1-a--2-b--20-AC-", "21-12-01-C--BA--", "b--02-10-a--C-AB"],
  },
  {
    art: "cake4",
    name: "Erdbeerfest",
    place: "Erdbeerwiesen",
    hue: "#ff3820",
    bpm: 116,
    life: 166,
    words: "Unser erster Festkuchen! Die Mäuse bringen einen Fingerhut voll Sahne für die letzte Spitze.",
    tip: "Alle Muster kehren wieder. Fünf perfekte Treffer lösen den Zuckerzauber aus.",
    bars: ["0-12-21-a--CB-A-", "11-02-c--01-B-AC", "b--20-11-c--ABA-", "01-21-02-11-CBA-"],
  },
  {
    art: "cake5",
    name: "Kakaolöckchen",
    place: "Schokofluss",
    hue: "#37e3c2",
    bpm: 88,
    life: 82,
    words: "Am Wasserfall duftet sogar der Nebel nach Kakao. Fang ein paar Tropfen für den Teig!",
    tip: "Lass violette Kreuze unberührt vorüberziehen. Tippe nur bei Zutaten.",
    bars: ["0---y---2---B---", "1-x-1-z-A---C---", "02-y--20-x--B-C-", "z-01-A--x-21-C--"],
  },
  {
    art: "cake6",
    name: "Schokoring",
    place: "Schokofluss",
    hue: "#ee536e",
    bpm: 96,
    life: 105,
    words: "Momo angelt am Schokofluss. An seiner Schnur hängt ein ganzer Kringel!",
    tip: "Blau halten, bei Violett stillhalten. Achte auf den Wechsel vom langen Ton zur Stille.",
    bars: ["a---y---c---A-B-", "1-b--z--2-10-A--", "x-2-c--0-y--B-A-", "b--a--z-12-C-B--"],
  },
  {
    art: "cake7",
    name: "Strudelrolle",
    place: "Schokofluss",
    hue: "#9ade44",
    bpm: 106,
    life: 119,
    words: "Unser Boot dreht sich im Kreis. Genauso kringelt sich die Füllung in der Rolle.",
    tip: "Die Flut treibt die Zutaten in kurzen Schüben. Die violetten Kreuze markieren die Atempausen.",
    bars: ["01-21-y-00-2-C--", "21-z--12-x--B-CA", "02-20-b--y--A-C-", "11-x-22-y-00-CB-"],
  },
  {
    art: "cake8",
    name: "Knusperecke",
    place: "Schokofluss",
    hue: "#ff9e38",
    bpm: 101,
    life: 142,
    words: "Die Biber bauen eine Brücke aus Keksen. Sie wünschen sich ein Stück für die Pause.",
    tip: "Die Strömung kreuzt die äußeren Flugbahnen. Der leuchtende Kreis zeigt immer das Ziel.",
    bars: ["0--2--1-A--C--B-", "a--2-y--c--0-A--", "2-0-20-x-1-C--AB", "01-z-21-b--02-CA"],
    cross: true,
  },
  {
    art: "cake9",
    name: "Schokokaskade",
    place: "Schokofluss",
    hue: "#92cafa",
    bpm: 113,
    life: 175,
    words: "Gieß die glänzende Schokolade von ganz oben über die Torte. Wie ein kleiner Wasserfall!",
    tip: "Gekreuzte Bahnen, lange Bänder und Pausenzeichen wechseln sich ab. Vertraue den Kreisen.",
    bars: ["a--2-z-01-C--BA-", "12-x-21-b--C-A-B", "y-22-00-c--1-AB-", "02-1-z-20-x-ACB-"],
    cross: true,
  },
  {
    art: "cake10",
    name: "Zimtsternchen",
    place: "Keksstadt",
    hue: "#ffd283",
    bpm: 92,
    life: 96,
    words: "In Keksstadt klingelt jede Backuhr zweimal. Hör mal, unsere klingelt mit!",
    tip: "Silber kommt zweimal. Tippe beim ersten Treffer und einen Schlag später beim Echo erneut auf denselben Kreis.",
    bars: ["L---R---M---B---", "0-M---2-L---A-C-", "R---1-2-M---01-B", "L---R---a--2-B-C"],
  },
  {
    art: "cake11",
    name: "Glasurklingel",
    place: "Keksstadt",
    hue: "#ff4953",
    bpm: 99,
    life: 117,
    words: "Die Uhrmacherin hat ihr Zifferblatt mit Zuckerguss gemalt. Wir probieren es auch.",
    tip: "Wechsle von silbernen Doppeltönen zu blauen Bändern. Silber zweimal tippen, Blau gedrückt halten.",
    bars: ["a---M---c---L---", "R---01-b--2-A-C-", "02-L---21-c--BA-", "M---a--R---1-CB-"],
  },
  {
    art: "cake12",
    name: "Schneckenpost",
    place: "Keksstadt",
    hue: "#d1acff",
    bpm: 104,
    life: 134,
    words: "Ein Posthörnchen bringt eine Einladung zum Stadtfest. Wir rollen die Antwort in den Teig.",
    tip: "Auch die Echos kreuzen den Spiegel. Der zweite Ton landet immer auf demselben Kreis wie der erste.",
    bars: ["L---2-0-R---1-B-", "20-02-M---12-CA-", "c--L---a--R---B-", "21-01-M---C-A-B-"],
    cross: true,
  },
  {
    art: "cake13",
    name: "Keksuhr",
    place: "Keksstadt",
    hue: "#ffb037",
    bpm: 112,
    life: 157,
    words: "Um vier gibt es Kuchen. Siehst du den kleinen Zeiger aus Zimt?",
    tip: "Zwischen den Silbertönen erscheinen wieder Pausenzeichen. Violette Kreuze lässt du passieren.",
    bars: ["R---x-1-L---B-C-", "10-y-02-M---A-C-", "z-a--12-x-20-CB-", "L---M---z-21-AB-"],
  },
  {
    art: "cake14",
    name: "Lebkuchenhaus",
    place: "Keksstadt",
    hue: "#9edaff",
    bpm: 119,
    life: 192,
    words: "Momo möchte einziehen. Aber wohin mit seinem Körbchen in einem so kleinen Lebkuchenhaus?",
    tip: "Höre auf das Pendel. Zweimal bei Silber, still bei Violett. Die leuchtenden Kreise führen durch die gekreuzten Bahnen.",
    bars: ["M---01-x-2-1-CB-", "02-y-R---a--1-AC", "L---c--21-z-B-A-", "11-x-02-M---CBA-"],
    cross: true,
  },
  {
    art: "cake15",
    name: "Schneemütze",
    place: "Eispalast",
    hue: "#9fe5ff",
    bpm: 86,
    life: 105,
    words: "Jede Schneeflocke hat ein eigenes Muster. Lass eine auf unserem Häubchen landen.",
    tip: "Eiskristalle halten. Lass nach einem Schlag los, wenn der Ring die Mitte erreicht.",
    bars: [
      "d---1---f---B---",
      "e----02-d---A-C-",
      "2---f---1-0-e---",
      "d---e---f---BA--",
      "01-0f---21--d---",
      "e---CA--d---1--2",
    ],
  },
  {
    art: "cake16",
    name: "Flockentanz",
    place: "Eispalast",
    hue: "#ffb25d",
    bpm: 97,
    life: 123,
    words: "Die Pinguine drehen Pirouetten. Ein Kringel dreht sich gleich mit!",
    tip: "Kristalle loslassen, blaue Bänder bis zum Erlöschen halten. Danach kommen zwei kurze Töne.",
    bars: [
      "00--d---2--2f---",
      "a---e---c---A---",
      "1--1f---0-0-AB--",
      "22-2e---01--d---",
      "d---b---f---C--C",
      "02--e---2--0BA-B",
    ],
  },
  {
    art: "cake17",
    name: "Gletscherrolle",
    place: "Eispalast",
    hue: "#c3c4ff",
    bpm: 93,
    life: 142,
    words: "Die Rolle saust über die Eisbahn. Momo wartet schon mit dem Teller.",
    tip: "Bei Kristallen einen Schlag halten und lösen. Silberne Echos im Abstand eines Schlags tippen.",
    bars: [
      "M---2---d---0-1-",
      "f---B---L---21--",
      "e---L---1---R---",
      "R---d---M---A--C",
      "e----12-M---f---",
      "d---R---21-2C-B-",
    ],
  },
  {
    art: "cake18",
    name: "Eiskristall",
    place: "Eispalast",
    hue: "#3efaff",
    bpm: 106,
    life: 164,
    words: "Wenn die Sonne durchs Eis blinzelt, glitzern die Schichten wie kleine Spiegel.",
    tip: "Kristalle lösen, violette Kreuze auslassen. Folge bei gekreuzten Bahnen dem leuchtenden Kreis.",
    bars: [
      "f---1-2-x---20--",
      "e---z---01--d---",
      "0-2-y---f---B--A",
      "d---x---2--1f---",
      "-20-e---z---C-A-",
      "f---11-1y---CB--",
    ],
    cross: true,
  },
  {
    art: "cake19",
    name: "Eisprinzessin",
    place: "Eispalast",
    hue: "#558aff",
    bpm: 111,
    life: 199,
    words: "Im Ballsaal spielen Eiszapfen ein Lied. Unsere Torte dreht sich auf einer Platte aus Eis.",
    tip: "Kristalle pünktlich lösen. Später wechseln sich Echos, Pausenzeichen und Frost ab.",
    bars: [
      "e---0-2-f----AC-",
      "M---d----12-R---",
      "x----20-e---B-A-",
      "d---L---y---f---",
      "R---f---0-1-CB--",
      "e---z---M----AC-",
    ],
  },
  {
    art: "cake20",
    name: "Minzspitze",
    place: "Pistazienwald",
    hue: "#a5fb48",
    bpm: 88,
    life: 109,
    words: "Drei kleine Minzblätter segeln vom Baumhaus herab. Kannst du sie zählen?",
    tip: "Grüne Blätter bilden Dreierfolgen. Tippe jedes Blatt einzeln im Takt der kurzen Trommelschläge.",
    bars: [
      "u---1---w---B---",
      "v----02-u---C---",
      "1---w---0---B-A-",
      "u---w---v---A---",
      "01-0v---21--w---",
      "w---10--u---C--A",
    ],
  },
  {
    art: "cake21",
    name: "Waldkringel",
    place: "Pistazienwald",
    hue: "#ffbd47",
    bpm: 98,
    life: 127,
    words: "Die Eichhörnchen hüpfen von Ast zu Ast. Jedes bringt eine Nuss mit.",
    tip: "Die Blätter wechseln die Richtung. Lass die violetten Pausenzeichen zwischen den Folgen aus.",
    bars: [
      "v---x---w---B---",
      "u---1---y---w---",
      "0--2z---v---CA--",
      "w---u---z----BA-",
      "x---v----20-u---",
      "v---y---w---AB-A",
    ],
  },
  {
    art: "cake22",
    name: "Moosröllchen",
    place: "Pistazienwald",
    hue: "#e9312c",
    bpm: 104,
    life: 147,
    words: "Momo hat sich im weichen Moos eingerollt. Unsere Rolle sieht fast genauso aus.",
    tip: "Die äußeren Bahnen kreuzen sich. Tippe die drei grünen Blätter von Kreis zu Kreis.",
    bars: [
      "w---1--2u---2-0-",
      "u---0-1-v---CA--",
      "2-1-w---01--v---",
      "v---u---w---A--C",
      "00--v---2--2u---",
      "u---2--1w---B-A-",
    ],
    cross: true,
  },
  {
    art: "cake23",
    name: "Wipfelschnitte",
    place: "Pistazienwald",
    hue: "#45ff89",
    bpm: 109,
    life: 168,
    words: "Zwischen den Zweigen hängt ein Tisch an bunten Bändern. Darauf fehlt nur noch unser Kuchen.",
    tip: "Nach einer blauen Spur folgen oft drei kurze Blatttöne. Warte, bis die Spur erlischt.",
    bars: [
      "a---u---b---A---",
      "w---c---10--v---",
      "v---b---w---C--A",
      "b---w---u---AB-A",
      "u---a---v---c---",
      "0--2v---c---BA--",
    ],
  },
  {
    art: "cake24",
    name: "Baumhaus-Torte",
    place: "Pistazienwald",
    hue: "#f9395a",
    bpm: 116,
    life: 213,
    words: "Fünf Etagen bis zum Baumhaus! Die Spechte klopfen uns den Takt dazu.",
    tip: "Blätter kurz hintereinander spielen. Silber erklingt langsamer, mit genau einem Schlag Abstand.",
    bars: [
      "u---R---w----BA-",
      "v---12--M---0--0",
      "21--u---c---w---",
      "w---M---u---C-A-",
      "v---w---R---AB--",
      "L---u---v----CB-",
    ],
  },
  {
    art: "cake25",
    name: "Lolli-Lulu",
    place: "Bonbonfest",
    hue: "#ff5652",
    bpm: 89,
    life: 115,
    words: "Lulu kann auf einem Bein hüpfen. Sogar ihr Lolli hüpft mit!",
    tip: "Rosa Bonbons wechseln die Spur. Warte auf die Drehung und tippe erst am leuchtenden Ziel.",
    bars: [
      "i---1---k---C---",
      "j----02-i---B---",
      "2---k---1-0-A-B-",
      "i---j---k---21--",
      "20-2i---1---k---",
      "j---12--i---C--A",
    ],
  },
  {
    art: "cake26",
    name: "Karussellring",
    place: "Bonbonfest",
    hue: "#d184ff",
    bpm: 99,
    life: 130,
    words: "Unser Kringel dreht sich wie das Karussell. Auf welchen Platz springt das nächste Bonbon?",
    tip: "Behalte die rosa Bonbons im Blick. Die zweite Hälfte setzt zwischen den Schlägen ein.",
    bars: [
      "j---0-i-2--1A---",
      "-12-k---0-1-j---",
      "i---A-B-0-2-k---",
      "1-j-2-i-01---BC-",
      "k---20--j---1--A",
      "01--i---2-j-AC-A",
    ],
    cross: true,
  },
  {
    art: "cake27",
    name: "Zuckerschleife",
    place: "Bonbonfest",
    hue: "#44ffd2",
    bpm: 105,
    life: 147,
    words: "Die Bänder der Tänzerinnen malen Spiralen in die Luft. Wir malen mit Sahne mit.",
    tip: "Bonbons springen. Kreuze bleiben Pausenzeichen. Lass sie unberührt, auch wenn sie vor dir auftauchen.",
    bars: [
      "k---x---i---A-C-",
      "z---1-2-j---0---",
      "i---y---k----CA-",
      "j---20--x---k---",
      "21--y---i---CB-C",
      "k---z---j---1-0-",
    ],
  },
  {
    art: "cake28",
    name: "Zirkuszelt",
    place: "Bonbonfest",
    hue: "#ffc164",
    bpm: 109,
    life: 173,
    words: "Unter der rosa Zeltspitze wartet das ganze Zirkusorchester auf deinen Einsatz.",
    tip: "Achte auf den letzten Sprung des Bonbons. Halte Blau aus und tippe Grün in Dreierfolgen.",
    bars: [
      "a---j---2-1-u---",
      "v---k---b---C---",
      "0-2-i---c---w---",
      "w---k---v---CA-C",
      "b---i---u---2-2-",
      "j---10-1w---BA--",
    ],
  },
  {
    art: "cake29",
    name: "Bonbonparade",
    place: "Bonbonfest",
    hue: "#ff3348",
    bpm: 118,
    life: 219,
    words: "Jetzt ziehen alle durch die Straßen. Unsere Torte fährt auf dem allerersten Wagen!",
    tip: "Bonbons drehen sich vor dem Aufprall. Silber wiederholt sich auf derselben Spur.",
    bars: [
      "R---i---12--B---",
      "k---M----20-A---",
      "i---z---j---C-B-",
      "k---L---j---R---",
      "2--1i---M---CA--",
      "j---1-k-0-i--AB-",
    ],
    cross: true,
  },
  {
    art: "cake30",
    name: "Bienchen",
    place: "Honigdünen",
    hue: "#f5bc50",
    bpm: 91,
    life: 119,
    words: "Eine kleine Biene summt in meinem Ohr. Sie zeigt uns, wo der Honig wohnt.",
    tip: "Bernsteinfarbene Sonnen sind freiwillig. Fange drei für ein Herz. Verpasste Sonnen kosten nichts.",
    bars: [
      "p---1---q---B---",
      "0---r---2---p---",
      "q---1--2r---A-C-",
      "2--1p---1-0-q---",
      "r---A---p----02-",
      "q---2B--r---A--A",
    ],
  },
  {
    art: "cake31",
    name: "Sonnenring",
    place: "Honigdünen",
    hue: "#2ff8bf",
    bpm: 102,
    life: 140,
    words: "Die Sonne hat einen goldenen Ring. Einen für dich und einen für Momo!",
    tip: "Sammle Sonnen, wenn du Luft hast. Die drei grünen Blätter danach haben Vorrang.",
    bars: [
      "p---u---1---w---",
      "-02-q---v---A-C-",
      "r---1-0-p---w---",
      "v---p---u----BA-",
      "2-1-r---w---u---",
      "p----12-q---CA-C",
    ],
  },
  {
    art: "cake32",
    name: "Honigwelle",
    place: "Honigdünen",
    hue: "#ff6033",
    bpm: 110,
    life: 161,
    words: "Im warmen Wind sehen die Dünen wie Wellen aus. Rollen wir eine davon ein?",
    tip: "Violett heißt Pause. Bernstein darfst du fangen, violette Kreuze nie.",
    bars: [
      "p---x---2-1-B---",
      "z---r---0---q---",
      "0-1-p---y----CA-",
      "q---y----22-r---",
      "10--z---p---21-2",
      "r---0--2x---B-A-",
    ],
  },
  {
    art: "cake33",
    name: "Wabengold",
    place: "Honigdünen",
    hue: "#ff982b",
    bpm: 107,
    life: 180,
    words: "Die Bienen bauen ihre Waben mit sechs Ecken. Wie viele hat unser Kuchenstück?",
    tip: "Kristalle nach einem Schlag loslassen. Die drei kleinen Punkte zählen die gefangenen Sonnen.",
    bars: [
      "d---q---f---B---",
      "2-0-p---e----AC-",
      "r---d----10-f---",
      "e---p---d---02-0",
      "q---2--1f---B-A-",
      "r---e---0-A-p---",
    ],
    cross: true,
  },
  {
    art: "cake34",
    name: "Summkonzert",
    place: "Honigdünen",
    hue: "#78bfff",
    bpm: 119,
    life: 229,
    words: "Alle Bienen summen zusammen. Die kleinste sitzt ganz oben auf der Torte und dirigiert.",
    tip: "Sonnen geben Herzen. Spiele zuerst die sicheren Töne. In der zweiten Phase springen die Bonbons.",
    bars: [
      "p---v---z----BA-",
      "0-1-r---M---A--C",
      "w---q---0--2C-A-",
      "k---p---21-2i---",
      "q---j---u---AC--",
      "i---1-0-r----CB-",
    ],
    cross: true,
  },
  {
    art: "cake35",
    name: "Lesemuffin",
    place: "Beerenbücherei",
    hue: "#81cacb",
    bpm: 84,
    life: 104,
    words: "Psst! Hier rascheln die Bücher von selbst. Zwischen den Seiten wachsen Blaubeeren.",
    tip: "Weiße Federn verblassen kurz vor dem Ziel. Merke dir den Kreis und tippe beim Ringschluss.",
    bars: [
      "G---1---I---B---",
      "H---2---G---1---",
      "0---I---1---A---",
      "G---H---0-2-B---",
      "21-2I---10--G---",
      "H---1---I---A--C",
    ],
  },
  {
    art: "cake36",
    name: "Zauberring",
    place: "Beerenbücherei",
    hue: "#ffd081",
    bpm: 92,
    life: 128,
    words: "Ein Rezept in Zaubertinte! Momo kann es nur lesen, solange er schnurrt.",
    tip: "Merke dir die Federspur. Der helle Ring auf allen Kreisen hält den Takt, wenn die Tinte verblasst.",
    bars: [
      "G---a---I---B---",
      "c---0--2H---A---",
      "H---M---0---I---",
      "I---b---G----AC-",
      "H---22--I---L---",
      "02--G---R---CB-C",
    ],
  },
  {
    art: "cake37",
    name: "Zauberrolle",
    place: "Beerenbücherei",
    hue: "#ff923a",
    bpm: 102,
    life: 148,
    words: "Die längste Geschichte der Welt passt in diese Rolle. Man muss sie nur fest genug wickeln.",
    tip: "Federn verblassen, Blätter bleiben sichtbar. Grüne Folgen in drei kurzen Schlägen spielen.",
    bars: [
      "v---H---w---A---",
      "I---1-0-u---B---",
      "w---G---21---AC-",
      "G---u---H---w---",
      "21--I---v---00-0",
      "H---0--1w---C-A-",
    ],
    cross: true,
  },
  {
    art: "cake38",
    name: "Bücherecke",
    place: "Beerenbücherei",
    hue: "#ff524c",
    bpm: 105,
    life: 170,
    words: "Ein Lesezeichen aus Biskuit? Da findet Momo seine Lieblingsseite sogar mit geschlossenen Augen.",
    tip: "Tinte aus dem Gedächtnis spielen. Violette Kreuze auch dann auslassen, wenn du dir unsicher bist.",
    bars: [
      "H---x---I---C---",
      "z---1-2-G---0---",
      "I---y----20-B---",
      "G----02-z---H---",
      "x---I---10-1C-B-",
      "H---22-2y---AC--",
    ],
  },
  {
    art: "cake39",
    name: "Märchentorte",
    place: "Beerenbücherei",
    hue: "#eeeeeb",
    bpm: 114,
    life: 202,
    words: "Wir schreiben ein eigenes Märchen. Es fängt mit einer Beere an und endet mit einem Fest.",
    tip: "Merke dir die Federn. Bonbons verraten ihr Ziel erst nach der Drehung. Achte auf den Unterschied.",
    bars: [
      "G---2-1-k---A---",
      "j---I----20-B---",
      "H---M---2--1C-A-",
      "k---H---i---C-B-",
      "G---j---I---10--",
      "i---0-2-H----BA-",
    ],
  },
  {
    art: "cake40",
    name: "Sternenhäubchen",
    place: "Wolkenschloss",
    hue: "#6bbcff",
    bpm: 98,
    life: 138,
    words: "Siehst du das Schloss über den Wolken? Heute backen wir dort für alle unsere Freunde.",
    tip: "Der Sturm vereint die alten Regeln. Kristalle nach einem Schlag lösen, grüne Blätter dreimal tippen.",
    bars: [
      "u---d----10-w---",
      "f----21-v---A-C-",
      "e---1--2w---C-B-",
      "d---v---f---BA--",
      "u---M---20--e---",
      "f---w---L---A--C",
    ],
    cross: true,
  },
  {
    art: "cake41",
    name: "Himmelsring",
    place: "Wolkenschloss",
    hue: "#ffe199",
    bpm: 108,
    life: 165,
    words: "Ein Regenbogen biegt sich rund um die Sonne. Male seine Farben auf den Ring!",
    tip: "Federn verblassen kurz vor dem Ziel. Drei eingefangene Sonnen schenken ein Herz.",
    bars: [
      "I---p---1--0H---",
      "v---G---q---C-A-",
      "r---0-2-I---u---",
      "G---2-1-r---M---",
      "q---H---w---B--A",
      "I----02-p---CB-C",
    ],
  },
  {
    art: "cake42",
    name: "Wolkenspirale",
    place: "Wolkenschloss",
    hue: "#ff7c37",
    bpm: 115,
    life: 190,
    words: "Die Wolkenmaschine pustet kleine Sahnewölkchen aus. Momo fängt sie mit der Pfote.",
    tip: "Tippe die Silberpaare im Puls. Kristalle lösen, rosa Bonbons erst nach dem Sprung treffen.",
    bars: [
      "M---k---d---B-A-",
      "i---f---1-0-R---",
      "e---L---j----AC-",
      "k---21--d---M---",
      "R---e---i---BA-B",
      "j---f---L---C-B-",
    ],
    cross: true,
  },
  {
    art: "cake43",
    name: "Farbenstück",
    place: "Wolkenschloss",
    hue: "#c4bfff",
    bpm: 118,
    life: 210,
    words: "Jede Schicht erinnert uns an eine Station der Reise. Welche Farbe kommt als Nächstes?",
    tip: "Erst Tinte und Frost, dann schnelle Blattfolgen und Bonbons. Folge beim Verblassen dem Ring.",
    bars: [
      "G---d---1-2-H---",
      "L---I---e----AC-",
      "f---21--G---R---",
      "w---k---H---BA-B",
      "i---2--0v---I---",
      "H---u---j---CB--",
    ],
    cross: true,
  },
  {
    art: "cake44",
    name: "Regenbogenfest",
    place: "Wolkenschloss",
    hue: "#ff5831",
    bpm: 122,
    life: 276,
    words: "Jetzt sind alle da! Hilf uns, den letzten Stern auf die große Regenbogentorte zu setzen.",
    tip: "Drei Phasen. Frost und Wurzeln, Bonbons und Tinte, dann alle Stimmen zusammen. Sonnen geben Herzen.",
    bars: [
      "d---u---p---R---",
      "w---e----02-q---",
      "f----21-v---A-C-",
      "i---G---10-1p---",
      "H---k---L---r---",
      "j---0-2-I----CA-",
      "w---d---M---B--A",
      "I---p---k---u---",
      "e---z---H---C-B-",
    ],
    cross: true,
  },
];
const boons = [
  ["Himbeerherz", "Zwei zusätzliche Herzen.", "M0 -21 Q-28 9 0 19 Q28 9 0 -21ZM-6 3 Q-7 10 0 12"],
  [
    "Backuhr",
    "Größeres Zeitfenster für Treffer.",
    "M-14 -18H14M-14 18H14M-11 -18Q-11 -6 0 0Q11 6 11 18H-11Q-11 6 0 0Q11 -6 11 -18ZM-7 -10L0 -4L7 -10Z",
  ],
  [
    "Sternkrone",
    "Goldene Sterne füllen den Balken schneller.",
    "M-16 10L-21 -12L-9 0L0 -18L9 0L21 -12L16 10ZM-15 15H15M0 -3L3 3L0 7L-3 3Z",
  ],
  [
    "Zuckerkristall",
    "Drei perfekte Treffer lösen den Zuckerzauber aus.",
    "M0 -22L11 -5L0 21L-11 -5ZM0 -22V21M-11 -5L0 0L11 -5",
  ],
  ["Zuckerdose", "Jeder Zauber schenkt ein Herz.", "M-5 -19H5V-6H17V3H5V19H-5V3H-17V-6H-5Z"],
];
// New relics use the same persistent indices in every chapter.
boons.push(
  [
    "Glückskeks",
    "Der erste Patzer pro Rezept ist frei.",
    "M0 -21L17 -13V1Q17 12 0 22Q-17 12 -17 1V-13ZM-8 0L-2 7L10 -7",
  ],
  [
    "Brausepulver",
    "Jeder zehnte Treffer in Folge zählt sechs Schritte extra.",
    "M5 -21L-15 3H-3L-6 21L15 -6H4Z",
  ],
  [
    "Zaubergabel",
    "Jeder Zauber zählt vier Schritte extra.",
    "M-13 -21V0Q-13 12 0 12Q13 12 13 0V-21M0 -18V22",
  ],
);
const modes = ["Gemütlich", "Flott", "Wirbelwind"];
class Duel {
  constructor(level, mode, items, callback, lesson = null) {
    this.level = level;
    this.mode = mode;
    this.items = items;
    this.emit = callback;
    this.lesson = lesson;
    const boss = lesson
      ? {
          ...keepers[level],
          name: lesson.title,
          life: 8,
          bpm: 84,
          bars: [lesson.bar],
          cross: false,
          tip: lesson.hint,
        }
      : keepers[level];
    this.boss = boss;
    this.beat = 60 / (boss.bpm * [0.84, 1, 1.12][mode]);
    this.max = [9, 6, 4][mode] + (items.includes(0) ? 2 : 0);
    this.hp = this.max;
    this.enemy = boss.life;
    this.notes = [];
    this.combo = this.best = this.hits = this.perfect = this.charge = this.score = this.failed = 0;
    this.guard = items.includes(5);
    this.suns = 0;
    this.phases = lesson || boss.bars.length === 4 ? 1 : boss.bars.length / 3;
    this.phase = 0;
    this.phaseBars = 0;
    this.cap = items.includes(3) ? 3 : 5;
    this.window = [0.245, 0.19, 0.143][mode] + (items.includes(1) ? 0.035 : 0);
    this.lead = Math.min(1.65, this.beat * 2.35);
    this.done = false;
    this.bars = 0;
    this.held = new Map();
    this.next();
  }
  next() {
    // Queue phase changes only between complete musical phrases.
    const phase = Math.min(this.phases - 1, Math.floor((1 - this.enemy / this.boss.life) * this.phases));
    if (phase !== this.phase) {
      this.phase = phase;
      this.phaseBars = 0;
      this.emit("phase");
    }
    const s = this.lesson
      ? this.lesson.bar
      : this.boss.bars[this.phases === 1 ? this.bars % 4 : 3 * phase + (this.phaseBars++ % 3)];
    for (let i = 0; i < s.length; i++) {
      let c = s[i];
      if (c === "-") continue;
      let lane = "012abcABCxyzLMRdefuvwijkpqrGHI".indexOf(c) % 3;
      if (this.bars % 8 >= 4) lane = 2 - lane;
      let time = (4 + this.bars * 8 + i * 0.5) * this.beat;
      const ice = /[def]/.test(c),
        run = /[uvw]/.test(c),
        mask = /[ijk]/.test(c),
        sun = /[pqr]/.test(c),
        ink = /[GHI]/.test(c);
      const hold = ice || /[abc]/.test(c),
        gold = /[ABC]/.test(c);
      const phantom = /[xyz]/.test(c),
        echo = /[LMR]/.test(c);
      const note = {
        lane,
        time,
        hold,
        gold,
        phantom,
        ice,
        run: run ? 1 : 0,
        sun,
        ink,
        mask,
        from: mask ? (lane + 1 + (this.bars % 2)) % 3 : lane,
        echo: echo ? 1 : 0,
        end: time + (ice ? this.beat : hold ? this.beat * 1.12 : 0),
        state: 0,
      };
      this.notes.push(note);
      if (run) {
        const direction = lane === 0 ? 1 : lane === 2 ? -1 : this.bars % 2 ? 1 : -1;
        for (let j = 1; j <= 2; j++) {
          const strike = time + (this.beat * j) / 2;
          this.notes.push({
            ...note,
            run: j + 1,
            lane: (lane + j * direction + 3) % 3,
            time: strike,
            end: strike,
          });
        }
      }
      if (echo) this.notes.push({ ...note, time: time + this.beat, end: time + this.beat, echo: 2 });
    }
    this.bars++;
  }
  mend(amount) {
    const before = this.hp;
    this.hp = Math.min(this.max, before + amount);
    return this.hp > before;
  }
  hit(n, perfect) {
    n.state = 2;
    this.hits++;
    this.combo++;
    this.best = Math.max(this.combo, this.best);
    if (perfect) {
      this.perfect++;
      this.charge++;
    }
    const bell = !this.lesson && this.charge >= this.cap;
    if (bell) {
      this.charge = 0;
      if (this.items.includes(4)) this.mend(1);
    }
    if (n.sun && ++this.suns === 3) {
      this.suns = 0;
      if (this.mend(1)) this.emit("heal", n);
    }
    let damage =
      (this.items.includes(6) && this.combo % 10 === 0 ? 6 : 0) +
      (n.ice ? 1 : 0) +
      (n.gold ? (this.items.includes(2) ? 5 : 3) : n.hold || n.echo === 2 ? 2 : 1) +
      (bell ? (this.items.includes(7) ? 9 : 5) : 0);
    if (this.strike) damage = this.strike(n, perfect, damage, bell);
    else this.enemy = Math.max(0, this.enemy - (this.lesson ? 1 : damage));
    this.score += (perfect ? 150 : 80) * damage + 10 * Math.min(30, this.combo);
    this.emit(bell ? "bell" : perfect ? "perfect" : "hit", n);
    if (this.enemy <= 0) this.finish(true);
  }
  miss(n, kind) {
    if (kind === "late") {
      this.lastMissLane = n.lane;
      this.lastMissTime = n.time + this.window;
    }
    n.state = 2;
    this.failed++;
    if (this.guard) {
      this.guard = false;
      kind = "guard";
    } else if (!this.lesson && !this.relaxed) this.hp--;
    this.combo = 0;
    this.emit(kind, n);
    if (this.hp <= 0) this.finish(false);
  }
  finish(win) {
    this.done = true;
    this.win = win;
    this.emit(win ? "win" : "loss");
  }
  get frostWindow() {
    return this.window + 0.04;
  }
  visibleAt(n, t) {
    if (n.state === 2 || n.time - t > this.lead) return false;
    if (n.state === 1) return !n.ice || t <= n.end + this.frostWindow;
    return t <= n.time + this.window;
  }
  update(t, pendingInput = 0) {
    if (this.done) return;
    // A frame can run before an already queued input. Only defer expiry on
    // frames. Press and release still settle the original event time immediately.
    const deadline = t - pendingInput;
    if (t > this.bars * 8 * this.beat) this.next();
    for (let n of this.notes) {
      if (n.state === 0 && n.phantom && t >= n.time + 0.12) {
        n.state = 2;
        this.score += 75;
        this.emit("dodge", n);
      } else if (n.state === 0 && n.sun && deadline > n.time + this.window) n.state = 2;
      else if (n.state === 0 && deadline > n.time + this.window) this.miss(n, "late");
      else if (n.state === 1 && n.ice) {
        if (deadline > n.end + this.frostWindow) {
          this.held.delete(n.lane);
          this.miss(n, "frozen");
        }
      } else if (n.state === 1 && t >= n.end) {
        this.held.delete(n.lane);
        this.hit(n, n.perfect);
      }
      if (this.done) return;
    }
    while (this.notes.length && this.notes[0].state === 2) this.notes.shift();
  }
  press(lane, t) {
    this.update(t);
    if (this.done) return;
    if (this.held.has(lane)) {
      if (this.held.get(lane).rebind) {
        this.held.get(lane).rebind = false;
        if (t >= this.held.get(lane).end - this.frostWindow) this.release(lane, t);
      }
      return;
    }
    // Do not turn a stray or late tap into a miss on the next, still distant beat.
    const first = this.notes.find((n) => n.state === 0);
    if (!first || first.time - t > this.window) return;
    let n = first;
    for (const candidate of this.notes) {
      if (candidate.time - t > this.window) break;
      // Preserve the first valid strike of fast repetitions on the same lane.
      if (n.lane === lane && !n.sun && !n.phantom) break;
      if (candidate.state || candidate.lane !== lane || candidate.phantom) continue;
      if (Math.abs(t - candidate.time) < Math.abs(t - n.time) || ((n.sun || n.phantom) && n.lane !== lane))
        n = candidate;
    }
    if (
      n === first &&
      n.lane !== lane &&
      this.lastMissLane === lane &&
      t - this.lastMissTime < 0.095 &&
      t < n.time
    )
      return;
    // A correctly timed tap can belong to the next beat while an optional
    // sun is still on the plate. Retire only notes whose beat has passed.
    if (n !== first)
      for (const prev of this.notes) {
        if (prev === n) break;
        if (prev.state || prev.time > t) continue;
        if (prev.sun) prev.state = 2;
        else if (prev.phantom) {
          prev.state = 2;
          this.score += 75;
          this.emit("dodge", prev);
        } else this.miss(prev, "late");
        if (this.done) return;
      }
    if (n.phantom) {
      this.miss(n, "trap");
      return;
    }
    if (n.lane !== lane) {
      // Suns are optional, so a stray tap beside one costs nothing.
      if (n.sun) return;
      this.miss(n, "wrong");
      return;
    }
    const delta = t - n.time;
    n.delta = delta;
    n.perfect = Math.abs(delta) < [0.115, 0.09, 0.07][this.mode];
    if (n.hold) {
      this.held.set(lane, n);
      n.state = 1;
      this.emit("hold", n);
    } else this.hit(n, n.perfect);
  }
  release(lane, t) {
    this.update(t);
    if (this.done) return;
    const n = this.held.get(lane);
    if (!n) return;
    this.held.delete(lane);
    if (n.ice && Math.abs(t - n.end) <= this.frostWindow)
      this.hit(n, n.perfect && Math.abs(t - n.end) < 0.138);
    else if (!n.ice && t >= n.end - 0.095) this.hit(n, n.perfect);
    else this.miss(n, "short");
  }
}
