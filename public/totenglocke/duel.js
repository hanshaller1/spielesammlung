"use strict";
const keepers = [
  {
    art: "eisen",
    name: "Der Nagelvogt",
    place: "Das Brandtor",
    hue: "#ff692c",
    bpm: 84,
    life: 64,
    words:
      "„Ich ließ die Tore schließen, als das Feuer kam. Niemand sollte die Stadt verlassen. Nicht einmal die Toten.“",
    tip: "Rote Klingen parieren. Goldene Klingen schlagen zurück. Tippe, sobald die Spitze das Siegel erreicht.",
    bars: ["0---1---2---B---", "2-1-0-1---2-A-C-", "01-2-10-B--A--C-", "2-0-112-A-C-B---"],
  },
  {
    art: "klage",
    name: "Mutter der Tränen",
    place: "Der versunkene Chor",
    hue: "#8fe7ed",
    bpm: 92,
    life: 88,
    words:
      "„Ein Kind läutete um Hilfe. Seitdem ruft es jede Nacht. Du hast seine Stimme erkannt, nicht wahr?“",
    tip: "Blaue Klingen binden dich. Halte die Taste oder den Finger auf dem Siegel, bis die Spur erlischt.",
    bars: ["0-2-1---a---B-C-", "21-0-b---20-C-A-", "c---01-B-2-0-A--", "12-0-a--c--B-AC-"],
  },
  {
    art: "wild",
    name: "Der Dornhirsch",
    place: "Die Schädelau",
    hue: "#e1d455",
    bpm: 101,
    life: 114,
    words:
      "„Auf jedem Geweih ein Name. Deinen trage ich seit der Nacht, in der du aus der brennenden Stadt geflohen bist.“",
    tip: "Achte auf den Doppelschlag. Zwei Klingen treffen kurz hintereinander auf dasselbe Siegel.",
    bars: ["00-22-11--C-B-A-", "2-01-22-b---C-A-", "a--2-11-020-B-C-", "22-00-c--1-A-B-C"],
  },
  {
    art: "papst",
    name: "Sankt Asche",
    place: "Das Beinhaus",
    hue: "#e0a4ff",
    bpm: 108,
    life: 136,
    words:
      "„Ich versprach ihnen ewiges Leben. Und habe Wort gehalten. Jeder Schlag der Glocke schenkt uns dieselbe Nacht.“",
    tip: "Der Chor setzt zwischen den Schlägen ein. Lies die Abstände der Klingen, auch wenn die Trommeln schweigen.",
    bars: ["0-12--10-C-B--A-", "1-a--2-b--20-AC-", "21-12-01-C--BA--", "b--02-10-a--C-AB"],
  },
  {
    art: "engel",
    name: "Der erste Läuter",
    place: "Über der letzten Stunde",
    hue: "#ff3820",
    bpm: 116,
    life: 166,
    words:
      "„Ich bin das Kind am Seil. Du bist alt geworden, Bruder. Ich warte noch immer darauf, dass du mich ablöst.“",
    tip: "Alle Muster kehren wieder. Fünf perfekte Treffer laden den Glockenschlag auf und brechen die Rüstung.",
    bars: ["0-12-21-a--CB-A-", "11-02-c--01-B-AC", "b--20-11-c--ABA-", "01-21-02-11-CBA-"],
  },
  {
    art: "faehrmann",
    name: "Der Fährmann",
    place: "Am blinden Kai",
    hue: "#37e3c2",
    bpm: 88,
    life: 82,
    words:
      "„Dein Bruder hat die Überfahrt schon bezahlt. Mit der Münze unter seiner Zunge. Was gibst du mir?“",
    tip: "Lass violette Kreuze unberührt vorüberziehen. Tippe nur bei Klingen.",
    bars: ["0---y---2---B---", "1-x-1-z-A---C---", "02-y--20-x--B-C-", "z-01-A--x-21-C--"],
  },
  {
    art: "braut",
    name: "Die Salzbraut",
    place: "Die versunkene Kapelle",
    hue: "#ee536e",
    bpm: 96,
    life: 105,
    words:
      "„Ich stand noch am Altar, als die ersten Fische durch das Fenster kamen. In einem Maul glänzte sein Ring.“",
    tip: "Blau halten, bei Violett stillhalten. Achte auf den Wechsel vom langen Ton zur Stille.",
    bars: ["a---y---c---A-B-", "1-b--z--2-10-A--", "x-2-c--0-y--B-A-", "b--a--z-12-C-B--"],
  },
  {
    art: "aal",
    name: "Das Neunmaul",
    place: "Schwarzes Fahrwasser",
    hue: "#9ade44",
    bpm: 106,
    life: 119,
    words:
      "„Ich trug den Jungen durch den Schlund der Schleuse. Er sang, damit ich mich im Dunkeln nicht fürchte.“",
    tip: "Die Flut treibt die Klingen in kurzen Schüben. Die violetten Kreuze markieren die Atempausen.",
    bars: ["01-21-y-00-2-C--", "21-z--12-x--B-CA", "02-20-b--y--A-C-", "11-x-22-y-00-CB-"],
  },
  {
    art: "lotse",
    name: "Der Bleilotse",
    place: "Der eiserne Grund",
    hue: "#ff9e38",
    bpm: 101,
    life: 142,
    words:
      "„Wir haben die Glocke nicht gegossen. Wir haben sie hier unten gefunden. Auf ihrer Innenseite stand das Datum der Flut.“",
    tip: "Die Strömung kreuzt die äußeren Flugbahnen. Das leuchtende Siegel zeigt immer das Ziel.",
    bars: ["0--2--1-A--C--B-", "a--2-y--c--0-A--", "2-0-20-x-1-C--AB", "01-z-21-b--02-CA"],
    cross: true,
  },
  {
    art: "koenigin",
    name: "Die Tiefenkönigin",
    place: "Der Perlenthron",
    hue: "#92cafa",
    bpm: 113,
    life: 175,
    words:
      "„Ich hielt das Wasser hundert Jahre zurück. Nur einer von euch kam wieder, um nach dem anderen zu suchen.“",
    tip: "Gekreuzte Bahnen, lange Bindungen und Trugbilder wechseln sich ab. Vertraue den Siegeln.",
    bars: ["a--2-z-01-C--BA-", "12-x-21-b--C-A-B", "y-22-00-c--1-AB-", "02-1-z-20-x-ACB-"],
    cross: true,
  },
  {
    art: "uhrmacher",
    name: "Der Uhrmacher",
    place: "Die Federkammer",
    hue: "#ffd283",
    bpm: 92,
    life: 96,
    words:
      "„Der Junge bat um eine Minute. Ich gab sie ihm. Hast du je darüber nachgedacht, wem ich sie nahm?“",
    tip: "Silber kommt zweimal. Tippe beim ersten Treffer und einen Schlag später beim Echo erneut auf dasselbe Siegel.",
    bars: ["L---R---M---B---", "0-M---2-L---A-C-", "R---1-2-M---01-B", "L---R---a--2-B-C"],
  },
  {
    art: "spinne",
    name: "Die Seidenwitwe",
    place: "Das Räderwerk",
    hue: "#ff4953",
    bpm: 99,
    life: 117,
    words:
      "„Jede meiner Spindeln trägt einen Lebensfaden. Diese beiden hier sind seit eurer Geburt verknotet.“",
    tip: "Wechsle von silbernen Doppeltönen zu blauen Bindungen. Silber zweimal tippen, Blau gedrückt halten.",
    bars: ["a---M---c---L---", "R---01-b--2-A-C-", "02-L---21-c--BA-", "M---a--R---1-CB-"],
  },
  {
    art: "spiegel",
    name: "Der Glasnarr",
    place: "Das Spiegelkabinett",
    hue: "#d1acff",
    bpm: 104,
    life: 134,
    words:
      "„Du und dein Bruder. Einer läuft, einer bleibt. In diesem Spiegel bin ich nie sicher, wer von euch wer ist.“",
    tip: "Auch die Echos kreuzen den Spiegel. Der zweite Ton landet immer auf demselben Siegel wie der erste.",
    bars: ["L---2-0-R---1-B-", "20-02-M---12-CA-", "c--L---a--R---B-", "21-01-M---C-A-B-"],
    cross: true,
  },
  {
    art: "sonne",
    name: "Der Sonnenfresser",
    place: "Der Ofen der Stunden",
    hue: "#ffb037",
    bpm: 112,
    life: 157,
    words: "„Mit jedem Morgen, den ich verschlinge, halte ich das Werk eine weitere Nacht in Gang.“",
    tip: "Zwischen den Silbertönen erscheinen wieder Trugbilder. Violette Kreuze lässt du passieren.",
    bars: ["R---x-1-L---B-C-", "10-y-02-M---A-C-", "z-a--12-x-20-CB-", "L---M---z-21-AB-"],
  },
  {
    art: "zeit",
    name: "Vater der Zeit",
    place: "Die dreizehnte Stunde",
    hue: "#9edaff",
    bpm: 119,
    life: 192,
    words:
      "„Die Glocke war nur der Hammer. Du selbst bist das Pendel. Solange du zwischen Schuld und Hoffnung schwankst, geht meine Uhr.“",
    tip: "Höre auf das Pendel. Zweimal bei Silber, still bei Violett. Die leuchtenden Siegel führen durch die gekreuzten Bahnen.",
    bars: ["M---01-x-2-1-CB-", "02-y-R---a--1-AC", "L---c--21-z-B-A-", "11-x-02-M---CBA-"],
    cross: true,
  },
  {
    art: "reif",
    name: "Der Totengräber",
    place: "Der weiße Friedhof",
    hue: "#9fe5ff",
    bpm: 86,
    life: 105,
    words:
      "„Für deinen Bruder habe ich zweimal gegraben. Im ersten Grab war ein warmer Stein. Im zweiten klopft es noch.“",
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
    art: "bar",
    name: "Der Hunger",
    place: "Das Wrack im Eis",
    hue: "#ffb25d",
    bpm: 97,
    life: 123,
    words: "„Das Kind ließ mir sein Brot. Ich zeigte ihm, wo unter dem Schnee die Stadt weitergeht.“",
    tip: "Kristalle loslassen, blaue Klingen bis zum Erlöschen halten. Der Bär schlägt zweimal nach.",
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
    art: "schnee",
    name: "Die Winterstimme",
    place: "Das leere Parkett",
    hue: "#c3c4ff",
    bpm: 93,
    life: 142,
    words:
      "„Ich sang ihn in den Schlaf. Jetzt sitzt der ganze Saal seit hundert Wintern still, damit er nicht aufwacht.“",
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
    art: "mammut",
    name: "Der Eiswanderer",
    place: "Die versunkene Herde",
    hue: "#3efaff",
    bpm: 106,
    life: 164,
    words: "„Auf meinem Rücken stand einmal ein Haus. Darin wohnt noch immer der Geruch eurer Küche.“",
    tip: "Kristalle lösen, violette Kreuze auslassen. Folge bei gekreuzten Bahnen dem leuchtenden Siegel.",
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
    art: "gletscher",
    name: "Die Frostwacht",
    place: "Das Herz des Gletschers",
    hue: "#558aff",
    bpm: 111,
    life: 199,
    words:
      "„Sein letzter Atemzug liegt in meiner Brust. Nimm ihn, wenn du weißt, was du damit sagen willst.“",
    tip: "Kristalle pünktlich lösen. Nach dem Bruch wechseln sich Echos, Trugbilder und Frost ab.",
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
    art: "dorn",
    name: "Der Harzmann",
    place: "Die grüne Pforte",
    hue: "#a5fb48",
    bpm: 88,
    life: 109,
    words: "„Drei Kerben ritzte er in jede Buche. Was er nicht wusste, die Bäume wandern nachts.“",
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
    art: "motte",
    name: "Das Nachtauge",
    place: "Die Lichtung der Dochte",
    hue: "#ffbd47",
    bpm: 98,
    life: 127,
    words:
      "„Dein Bruder trug eine Laterne. Meine Kinder hielten sie für den Mond. Keines fand den Weg zurück.“",
    tip: "Die Blätter wechseln die Richtung. Lass die violetten Trugbilder zwischen den Folgen aus.",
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
    art: "jaeger",
    name: "Die Rotjägerin",
    place: "Der rote Wildwechsel",
    hue: "#e9312c",
    bpm: 104,
    life: 147,
    words: "„Ich zielte auf den Schatten hinter ihm. Als mein Pfeil traf, hast du in der Stadt geschrien.“",
    tip: "Die äußeren Bahnen kreuzen sich. Tippe die drei grünen Blätter von Siegel zu Siegel.",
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
    art: "wurzel",
    name: "Der Wurzelvater",
    place: "Unter dem Altar",
    hue: "#45ff89",
    bpm: 109,
    life: 168,
    words:
      "„Jedes Kind vergräbt hier etwas. Deines Bruders Schatz war eine Schachtel mit einem einzigen Zahn.“",
    tip: "Nach einer blauen Bindung folgen oft drei kurze Blatttöne. Warte, bis die Spur erlischt.",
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
    art: "rose",
    name: "Die Dornenbraut",
    place: "Der Rosenthron",
    hue: "#f9395a",
    bpm: 116,
    life: 213,
    words: "„Ich kann einen Weg bis zu seinem Fenster wachsen lassen. Eine Erinnerung für jede Stufe.“",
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
    art: "diener",
    name: "Der Kammerdiener",
    place: "Die rote Treppe",
    hue: "#ff5652",
    bpm: 89,
    life: 115,
    words:
      "„Zwei Brüder, eine Einladung. Eure Mutter hat die Namen so geschickt übereinandergeschrieben, dass niemand es merkte.“",
    tip: "Rosa Masken wechseln die Spur. Warte auf die Drehung und tippe erst am leuchtenden Ziel.",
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
    art: "violine",
    name: "Der Geiger",
    place: "Das Orchestergrab",
    hue: "#d184ff",
    bpm: 99,
    life: 130,
    words: "„Das Stück hat keinen letzten Takt. Wer aufhört zu tanzen, übernimmt meinen Platz.“",
    tip: "Behalte die rosa Masken im Blick. Die zweite Hälfte setzt zwischen den Schlägen ein.",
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
    art: "pfau",
    name: "Die Pfauenfrau",
    place: "Der Smaragdsaal",
    hue: "#44ffd2",
    bpm: 105,
    life: 147,
    words:
      "„Hundert Augen hat mein Kleid. Alle sahen ihn hinausgehen. Nur eines sah, wer seinen Mantel trug.“",
    tip: "Masken springen. Kreuze bleiben Trugbilder. Lass sie unberührt, auch wenn sie vor dir auftauchen.",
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
    art: "marionette",
    name: "Der Fadenprinz",
    place: "Das kleine Theater",
    hue: "#ffc164",
    bpm: 109,
    life: 173,
    words:
      "„Das Holz für meine Hände kam aus eurer Wiege. Manchmal klatschen sie von selbst, wenn du lachst.“",
    tip: "Achte auf den letzten Sprung der Maske. Halte Blau aus und tippe Grün in Dreierfolgen.",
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
    art: "herzog",
    name: "Der Blutvogt",
    place: "Mitternacht",
    hue: "#ff3348",
    bpm: 118,
    life: 219,
    words:
      "„Du hast den ganzen Abend mit deinem Bruder getanzt. Wie lange ist es her, dass du sein Gesicht gesehen hast?“",
    tip: "Masken drehen sich vor dem Aufprall. Silber wiederholt sich auf derselben Spur.",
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
    art: "salz",
    name: "Die Salzhüterin",
    place: "Der letzte Brunnen",
    hue: "#f5bc50",
    bpm: 91,
    life: 119,
    words: "„Hier kaufen die Leute Wasser mit ihren Tränen. Dein Bruder bezahlte für eine ganze Karawane.“",
    tip: "Bernsteinfarbene Sonnen sind freiwillig. Fange drei für ein Leben. Verpasste Sonnen kosten nichts.",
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
    art: "skarabaeus",
    name: "Der Goldkäfer",
    place: "Die wandernden Tempel",
    hue: "#2ff8bf",
    bpm: 102,
    life: 140,
    words:
      "„Was du für Sand hältst, sind die Reste von Glocken. Eines Tages wird euer Turm auch hier stehen.“",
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
    art: "schlange",
    name: "Das schwarze Gift",
    place: "Der Schlangenhals",
    hue: "#ff6033",
    bpm: 110,
    life: 161,
    words: "„Ich gab ihm von meiner Haut. Er wollte wissen, wie man aus einem alten Leben schlüpft.“",
    tip: "Die Schlange täuscht mit Violett. Bernstein darfst du fangen, violette Kreuze nie.",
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
    art: "glas",
    name: "Der Glasschmelzer",
    place: "Der brennende Hof",
    hue: "#ff982b",
    bpm: 107,
    life: 180,
    words:
      "„Dein Bruder brachte zwei Handvoll Sand. Daraus sollte ich ein Fenster machen, das nur nach gestern geht.“",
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
    art: "duene",
    name: "Der Dünenkönig",
    place: "Der schwarze Mittag",
    hue: "#78bfff",
    bpm: 119,
    life: 229,
    words: "„Hinter mir liegt ein Meer ohne Wasser. Jedes Korn kennt den Weg nach Hause. Du auch?“",
    tip: "Sonnen heilen. Gib dafür keine sichere Parade auf. In der zweiten Phase springen die Masken.",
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
    art: "tinte",
    name: "Der Schlüsselrabe",
    place: "Die verbotene Etage",
    hue: "#81cacb",
    bpm: 84,
    life: 104,
    words:
      "„Für jede Tür ein Schlüssel. Nur für das Zimmer, in dem ihr als Kinder schlieft, brauche ich deinen Namen.“",
    tip: "Tintenschwarze Federn verschwinden kurz vor dem Ziel. Merke dir das Siegel und tippe beim Ringschluss.",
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
    art: "wachs",
    name: "Das Wachsbild",
    place: "Der Lesesaal",
    hue: "#ffd081",
    bpm: 92,
    life: 128,
    words:
      "„Ich lese, solange meine Finger brennen. Auf der nächsten Seite steht, wer das Feuer gelegt hat.“",
    tip: "Merke dir die Federspur. Der helle Ring auf allen Siegeln hält den Takt, wenn die Tinte verblasst.",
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
    art: "buch",
    name: "Der Papierdrache",
    place: "Das lose Blatt",
    hue: "#ff923a",
    bpm: 102,
    life: 148,
    words:
      "„Dein Bruder faltete mich aus dem Haftbefehl. In meinem linken Flügel steht noch sein Verbrechen.“",
    tip: "Federn verschwinden, Blätter bleiben sichtbar. Grüne Folgen in drei kurzen Schlägen spielen.",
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
    art: "richter",
    name: "Der blinde Richter",
    place: "Die Waage",
    hue: "#ff524c",
    bpm: 105,
    life: 170,
    words:
      "„Man klagte ihn an, die Glocke zu früh geläutet zu haben. Hundert Menschen verdanken ihm ihr Leben.“",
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
    art: "leere",
    name: "Der Namenlose",
    place: "Der letzte Eintrag",
    hue: "#eeeeeb",
    bpm: 114,
    life: 202,
    words: "„In der Zeile für den Schuldigen ist noch Platz für einen Namen. Gib mir die Feder.“",
    tip: "Merke dir die Federn. Masken verraten ihr Ziel erst nach der Drehung. Achte auf den Unterschied.",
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
    art: "sturm",
    name: "Die Sturmbotin",
    place: "Die Wolkentreppe",
    hue: "#6bbcff",
    bpm: 98,
    life: 138,
    words:
      "„Ich habe euch gezählt, als ihr die Treppe hinaufgestiegen seid. Zwei Paar Schritte hinauf. Ein einziges hinab.“",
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
    art: "greif",
    name: "Der Himmelsgreif",
    place: "Der offene Käfig",
    hue: "#ffe199",
    bpm: 108,
    life: 165,
    words:
      "„Er öffnete meinen Käfig und bat um eine Feder. Wozu braucht ein Kind eine Feder, so hoch über den Dächern?“",
    tip: "Federn verblassen kurz vor dem Ziel. Drei eingefangene Sonnen heilen ein Leben.",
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
    art: "komet",
    name: "Der Sternenfall",
    place: "Der glühende Pfad",
    hue: "#ff7c37",
    bpm: 115,
    life: 190,
    words:
      "„Er schrieb eine Bitte auf die Feder und warf sie mir zu. Ich brannte tausend Jahre, um sie dir zu bringen.“",
    tip: "Tippe die Silberpaare im Puls. Kristalle lösen, rosa Masken erst nach dem Sprung treffen.",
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
    art: "mond",
    name: "Die Mondschwester",
    place: "Der Rand der Nacht",
    hue: "#c4bfff",
    bpm: 118,
    life: 210,
    words:
      "„Du hast den Brief die ganze Zeit in deiner Tasche getragen. Die Schrift erscheint erst bei Mondlicht.“",
    tip: "Erst Tinte und Frost, dann schnelle Blattfolgen und Masken. Folge beim Verblassen dem Ring.",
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
    art: "ursprung",
    name: "Der Urklang",
    place: "Über allen Türmen",
    hue: "#ff5831",
    bpm: 122,
    life: 276,
    words:
      "„Auf der Feder steht nur ein Satz in seiner krummen Schrift. Lass mich diesmal mit dir nach Hause gehen.“",
    tip: "Drei Phasen. Frost und Wurzeln, Masken und Tinte, dann alle Stimmen zusammen. Sonnen heilen dich.",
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
  ["Blutstein", "Zwei zusätzliche Leben.", "M0 -21 Q-28 9 0 19 Q28 9 0 -21ZM-6 3 Q-7 10 0 12"],
  [
    "Stundenglas",
    "Größeres Zeitfenster für Treffer.",
    "M-14 -18H14M-14 18H14M-11 -18Q-11 -6 0 0Q11 6 11 18H-11Q-11 6 0 0Q11 -6 11 -18ZM-7 -10L0 -4L7 -10Z",
  ],
  [
    "Dornenkrone",
    "Goldene Konter verursachen mehr Schaden.",
    "M-16 10L-21 -12L-9 0L0 -18L9 0L21 -12L16 10ZM-15 15H15M0 -3L3 3L0 7L-3 3Z",
  ],
  [
    "Totensplitter",
    "Drei perfekte Treffer lösen einen Glockenschlag aus.",
    "M0 -22L11 -5L0 21L-11 -5ZM0 -22V21M-11 -5L0 0L11 -5",
  ],
  ["Reliquie", "Jeder Glockenschlag heilt ein Leben.", "M-5 -19H5V-6H17V3H5V19H-5V3H-17V-6H-5Z"],
];
// New relics use the same persistent indices in every chapter.
boons.push(
  [
    "Schutzsiegel",
    "Verhindert den ersten Lebensverlust je Kampf.",
    "M0 -21L17 -13V1Q17 12 0 22Q-17 12 -17 1V-13ZM-8 0L-2 7L10 -7",
  ],
  [
    "Blitzglas",
    "Jeder zehnte Treffer in Folge verursacht sechs Extraschaden.",
    "M5 -21L-15 3H-3L-6 21L15 -6H4Z",
  ],
  [
    "Sturmgabel",
    "Jeder Glockenschlag verursacht vier Extraschaden.",
    "M-13 -21V0Q-13 12 0 12Q13 12 13 0V-21M0 -18V22",
  ],
);
const modes = ["Pilger", "Ritter", "Verdammt"];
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
    n.state = 2;
    this.failed++;
    if (this.guard) {
      this.guard = false;
      kind = "guard";
    } else if (!this.lesson) this.hp--;
    this.combo = 0;
    this.emit(kind, n);
    if (this.hp <= 0) this.finish(false);
  }
  finish(win) {
    this.done = true;
    this.win = win;
    this.emit(win ? "win" : "loss");
  }
  update(t, pendingInput = 0) {
    if (this.done) return;
    // Only rendering waits for queued events. Inputs settle deadlines immediately
    // against their original timestamp, even when dispatched after a frame.
    const deadline = t - pendingInput;
    if (t > this.bars * 8 * this.beat) this.next();
    for (let n of this.notes) {
      if (n.state === 0 && n.phantom && t >= n.time + 0.12) {
        n.state = 2;
        this.score += 75;
        this.emit("dodge", n);
      } else if (n.state === 0 && n.sun && deadline > n.time + this.window) n.state = 2;
      else if (n.state === 0 && deadline > n.time + this.window) {
        this.lastExpired = n;
        this.miss(n, "late");
      } else if (n.state === 1 && n.ice) {
        if (deadline > n.end + this.window + 0.04) {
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
        if (t >= this.held.get(lane).end - this.window - 0.04) this.release(lane, t);
      }
      return;
    }
    // Never consume an attack before its input window. A previous optional
    // sun or rest may still be visible when the next valid hit is due.
    const first = this.notes.find((n) => n.state === 0);
    if (!first || first.time - t > this.window + 1e-8) return;
    let n = first;
    for (const next of this.notes) {
      if (next.time - t > this.window + 1e-8) break;
      if (n.lane === lane && !n.sun && !n.phantom) break;
      if (next.state || next.lane !== lane || next.phantom) continue;
      if ((n.lane !== lane && (n.sun || n.phantom)) || Math.abs(next.time - t) < Math.abs(n.time - t))
        n = next;
    }
    // A tardy response on the previous lane has already been penalised.
    if (n.lane !== lane && this.lastExpired?.lane === lane && t - this.lastExpired.time - this.window < 0.095)
      return;
    if (n !== first) {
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
    }
    if (n.phantom) return this.miss(n, "trap");
    if (n.lane !== lane) {
      // Suns are optional, so a stray tap beside one costs nothing.
      if (n.sun) return;
      return this.miss(n, "wrong");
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
    if (n.ice && Math.abs(t - n.end) <= this.window + 0.04)
      this.hit(n, n.perfect && Math.abs(t - n.end) < 0.138);
    else if (!n.ice && t >= n.end - 0.095) this.hit(n, n.perfect);
    else this.miss(n, "short");
  }
}
