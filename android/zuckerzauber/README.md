# Zuckerzauber

Mila und Kater Momo backen in neun Welten je fünf Rezepte. Die Welt über dem Startknopf auswählen. Jedes Fest hat zwei Ausgänge. Ein Ende in jeder Welt öffnet die Zugabe im Festalbum.

Im Browser `public/zuckerzauber/index.html` aufrufen. Das neunsekündige Intro startet automatisch, je nach Browser stumm. Es lässt sich jederzeit überspringen. Nach dem Intro startet die Spielmusik mit dem ersten Tastendruck oder Tippen. Links, Mitte und rechts im Takt antippen, am PC A, S, D oder die Pfeiltasten verwenden. Escape pausiert. In den Optionen lässt sich der Herzverlust für die Geschichten abschalten. Einzelrezepte und Zusatzmodi behalten ihre Regeln.

## Musik

Jede Welt hat ein eigenes Melodieinstrument, jedes Rezept eine eigene Harmoniefolge und Gegenmelodie in Dur. Auch jeder Spielmodus hat sein eigenes Lied. Titel, Spielmodi und alle neun Welten haben eigene Menümusik. Der Takt ist überall gleich: Trommel auf eins und drei, Klatschen auf zwei und vier, vier Schläge zum Einzählen. Die Melodie spielt genau die Töne, die zu treffen sind: links tief, Mitte höher, rechts am höchsten. Blaue Töne klingen so lange, wie gehalten wird. Beim Eis klingelt eine Triangel zum Loslassen. Bei violetten Kreuzen schweigt die Melodie.

## Noten

Erdbeeren antippen, Sterne zählen dreifach. Blaue Sahnebänder halten, Eis nach einem Schlag loslassen. Violette Kreuze auslassen. Silber ein zweites Mal spielen. Minzblätter in Dreierfolgen spielen, Bonbons beim Spurwechsel folgen, drei Sonnen für ein Herz sammeln und die Spur verblassender Federn merken. Sechs Übungen sind unter „So geht’s“ erreichbar.

## Zusatzmodi

| Modus | Aufgabe |
| --- | --- |
| Die Backreise | 18 Rezepte und neun Stationen auf verzweigten Wegen. Spielstand zwischen Stationen fortsetzen. |
| Endlos backen | Steigendes Tempo, alle fünf Rezepte ein Extra oder ein Gewürz. |
| Tagesrezept | Fünf täglich wechselnde Rezepte mit drei Herzen und ohne Nachschub. Jede siebte Zutat verblasst. |
| Das Backkonzert | Zehn Minuten mit sechs Sätzen und 824 Einsätzen. Die gespielten Noten bilden die Oberstimme. |
| Doppelbacken | Neun Paare. Durch Antippen der Namen oder mit 1 und 2 das aktive Rezept wechseln. |
| Lichterfest | Perfekte Töne verlängern die Zeit der Kerze. |
| Sing mit Momo | Neun Melodien nachspielen, spiegeln und umkehren. |
| Drei Schüsseln | Zuerst jede der drei Cremes fertig rühren, dann die Torte backen. |
| Momos Lied | Aus dem eigenen Rhythmus. Nach drei verschiedenen Rezepten und zwölf Treffern verfügbar. |

Im Menü der Spielmodi gibt es das Backbuch mit 45 Illustrationen, acht Auszeichnungen, sieben Backgeräte und fünf Zauberlieder. Beim vollen Zauberknopf darauf tippen oder Q drücken und die Dreitonfolge spielen. Das Tagesrezept, das Konzert und das Nachsingen haben feste Regeln für die Ausstattung.

Die Spielstände werden nur lokal gespeichert. Das gilt auch für die letzten 96 Töne und ihre gerundeten zeitlichen Abstände, die Fehlerzahl pro Spur und die letzten drei Zauberlieder. Browser und Android haben getrennte Speicher. Die Android-App hat keine Internetberechtigung.

## Lokaler Build

Im Stammverzeichnis der Spielesammlung mit den installierten Projektabhängigkeiten, PowerShell 7, JDK 21, Android SDK Platform 35 und Build Tools 34.0.0 ausführen.

```powershell
node --test tests/zuckerzauber*.test.mjs
node scripts/zuckerzauber-offline.mjs
./android/zuckerzauber/build.ps1 -Sdk $env:ANDROID_HOME
```

Die Ausgaben liegen unter `outputs/zuckerzauber`. Die HTML-Datei enthält alle Ressourcen. Die APK ist für lokale Tests signiert. Den Testschlüssel unter `work/zuckerzauber` lokal aufbewahren. Für Store-Veröffentlichungen einen eigenen Release-Schlüssel verwenden. Voraussetzung ist Android 9 oder neuer mit aktuellem Android System WebView.

Die Spielregeln, die Modi, ihre Menüs, die Eingabe und der Klangmotor liegen in `public/taktwerk` und gelten für Totenglocke und Zuckerzauber gemeinsam. Eine Korrektur dort wirkt in beiden Spielen. Eigene Inhalte stehen im Spielordner: `daten.js` mit Mustern und Stufen, `worte.js` mit allen Texten der Modi, `score.js` mit Instrumenten und Liedern, `world.js` und `nights.js` mit den Zeichnungen.

`score.js` enthält die Lieder. `scripts/zuckerzauber-klang.py` berechnet alle Instrumente ohne fremde Aufnahmen und schreibt `backstube.wav`. Die Klangbausteine teilt es sich mit der Totenglocke in `scripts/klangwerk.py`. Das Intro ist eine vorgerenderte 3D-Animation mit 270 Bildern und eigener Stereospur. Die Schrift Baloo 2 liegt mit ihrer OFL-Lizenz im Spielordner. Die Illustrationen und die verwendeten Prompts sind in Bildnachweis.md beschrieben.
