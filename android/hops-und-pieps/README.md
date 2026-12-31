# Hops & Pieps 3.0.1

Ein Rätselspiel für Android ab Version 8 mit aktuellem Android System WebView.

Wische oder tippe in eine Richtung. Hops hüpft bis zum Rand, zum nächsten Stein, zu einer Blüte oder ins Nest. Blaue Bodenpfeile lenken ihn um. Sammle alle Küken ein und erreiche anschließend das Nest. Der kürzeste Weg bringt drei Sterne. Bis zu drei zusätzliche Züge bringen zwei Sterne. Jeder weitere Lösungsweg zählt einen Stern. Die Tipp-Taste zeigt den ersten Zug des kürzesten Wegs von deiner aktuellen Position an.

## 192 Inseln in zwölf Welten

Jede Welt enthält 16 Rätsel. In jeder Welt bleibt der kürzeste Weg von Insel zu Insel gleich lang oder wird länger. Bei den acht neuen Rätseln pro Welt kommt mit jeder Insel genau ein Zug hinzu. Tipp und Rückgängig stehen auch in den schwierigsten Rätseln zur Verfügung. 576 Sterne sind insgesamt erreichbar.

| Welt | Neue Inseln | Kürzeste Wege in Zügen |
|---|---|---|
| Kleewiesen | 9–16 | 8–15 |
| Blütenhain | 25–32 | 10–17 |
| Schneewolken | 41–48 | 12–19 |
| Mondtore | 57–64 | 11–18 |
| Honigburg | 73–80 | 11–18 |
| Seerosensee | 89–96 | 12–19 |
| Wirbelwind | 105–112 | 12–19 |
| Pilzwald | 121–128 | 12–19 |
| Sternenpfad | 137–144 | 13–20 |
| Abendrot | 153–160 | 14–21 |
| Dschungel | 169–176 | 15–22 |
| Wolkenkrone | 185–192 | 17–24 |

Installiere die mitgelieferte APK über die bisherige Originalversion. Eine Deinstallation löscht den lokalen Spielstand. Beim Update von Version 1 oder 2 werden Sterne, erreichte Inseln, Ton, Outfit und laufende Partie übernommen. Die Inselnummern ändern sich, weil die Welten länger sind. Für den Schwierigkeitsverlauf tauschen zudem die bisherigen Inseln 6 und 7 sowie 21 und 22 jeweils ihre Plätze. Die Spielfelder der früheren Versionen bleiben unverändert.

| Ab Insel | Neue Regel |
|---|---|
| 49 | Beim Betreten eines Portals erscheint Hops am anderen Portal. Dort endet der Zug. |
| 65 | Der goldene Schlüssel öffnet alle Tore der Insel. Rückgängig macht auch das Aufschließen rückgängig. |
| 81 | Brücken dürfen nur in Längsrichtung betreten und verlassen werden. |
| 97 | Drehscheiben drehen die aktuelle Richtung um 90 Grad nach rechts oder links. |
| 113 | Von einem Sprungpilz kann Hops direkt über einen benachbarten Stein springen, wenn der Landeplatz frei ist. |
| 129 | Die letzten vier Welten kombinieren die Regeln in immer anspruchsvolleren Rätseln. |

Die Schwierigkeit entspricht der Länge des kürzesten Wegs. Leicht umfasst bis zu sechs Züge, Mittel sieben bis neun, Knifflig zehn bis zwölf sowie Profi 13 bis 16. Meister reicht von 17 bis 20 Zügen. Legende beginnt bei 21. Es gibt keine Zeitbegrenzung.

## Browser und Android

Die Spielesammlung verlinkt [Hops & Pieps](../../public/hops-und-pieps/index.html) über die Startseite. Android und Browser verwenden dieselben Dateien, speichern ihre Fortschritte aber getrennt. Für einen lokalen Test im Browser genügt ein HTTP-Server im Ordner `public`.

## Lokaler Build

Im Stammverzeichnis der Spielesammlung unter Linux `bash android/hops-und-pieps/build.sh` ausführen. Benötigt werden Java 21, zip, OpenSSL, keytool und die folgenden drei Downloads. Das Skript sucht sie in `work/hops-und-pieps/sdk`. Die Umgebungsvariable `SDK` kann einen anderen Pfad angeben.

- [Android Build Tools 35](https://dl.google.com/android/repository/build-tools_r35_linux.zip) in den SDK-Ordner entpacken. Das Unterverzeichnis heißt android-15.
- [Android Platform 35](https://dl.google.com/android/repository/platform-35_r02.zip) in den SDK-Ordner entpacken. Das Unterverzeichnis heißt android-35.
- [Eclipse ECJ 3.39](https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.39.0/ecj-3.39.0.jar) als `ecj.jar` im SDK-Ordner speichern.

Die APK liegt unter `outputs/hops-und-pieps/HopsUndPieps.apk`. Beim ersten Build erstellt das Skript einen lokalen Testschlüssel unter `work/hops-und-pieps`. Beide Verzeichnisse sind von Git ausgenommen. Schlüssel und Passwortdatei privat sichern. Selbst erstellte APKs mit einem neuen Schlüssel können eine mit einem anderen Schlüssel installierte Version nicht aktualisieren.

## Dateien

- `android/hops-und-pieps/Hops.java` lädt die Dateien in Android WebView und regelt den Lebenszyklus. Das Manifest fordert keine Berechtigungen an.
- `public/hops-und-pieps/` enthält Spielregeln und Lösungssuche in `rules.js`, Spielablauf und Ton in `play.js`, Grafik in `paint.js` und `realms.js` sowie alle Rätsel in `levels.js`.
- Unter `scripts/hops-und-pieps/` erzeugen `puzzles.py`, `expand.js` und `double.js` der Reihe nach die Rätsel der drei Versionen. Die fertigen Inseln sind enthalten. Die Skripte werden aus dem Repository-Stamm mit Python 3 und Node.js ausgeführt.
- `scripts/hops-und-pieps/toys.py` und `expansion_art.py` bauen die Figuren und Landschaften mit Blender 4.3. Bereits vorhandene Renderings werden übersprungen.
- Die mit Sound erstellte Musik liegt als MP3 vor. Fredoka und Outfit stehen unter der SIL Open Font License. Die Lizenzen liegen bei den Schriften.

## Tests

`node --test tests/hops-und-pieps.test.mjs` prüft alle erreichbaren Zustände, die Lösungen, Sonderzüge, die steigende Zugzahl der neuen Rätsel und den Erhalt der Originallevel. `node --test tests/hops-und-pieps-ablauf.test.mjs` spielt alle Inseln mit den Tipps durch und prüft Berührungen, Tastatur und Tonstart.

`python android/hops-und-pieps/check.py android/hops-und-pieps/fulltest.py` testet die Dateien der gebauten APK mit Playwright und Chromium unter `/usr/bin/chromium`. Der Test simuliert die Übernahme von Spielständen aus Version 1 und 2, Touch-Eingaben, Rückgängig, Fortsetzen und den Abschluss aller zwölf Welten.
