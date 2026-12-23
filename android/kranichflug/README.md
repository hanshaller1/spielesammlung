# Kranichflug

Die neun Akte umfassen je vier Strecken. Pro Schwierigkeitsgrad können 108 Siegel gesammelt werden. Bestehende Spielstände mit zwölf abgeschlossenen Strecken setzen die Reise bei Strecke 13 fort.

## Winde und Wunder · 1.8

Im Flugbuch liegen die Spielregeln, sieben Gefieder, neun Erfolge, Tagesflug, Zen und Geisterflug. Die drei Federn je Strecke zählen über alle Schwierigkeiten hinweg. Sie schalten die sechs zusätzlichen Gefieder bei 3, 12, 27, 54, 81 und 108 Federn frei. Der Geist spielt die beste erfolgreiche Aufzeichnung je Strecke und Schwierigkeit ab. Die Punktzahl entscheidet, bei Gleichstand die kürzere Flugzeit.

Der Tagesflug wechselt um Mitternacht nach Ortszeit. Er verlangt 18 von 24 Ringen auf Normal. Der Zen-Flug wiederholt die gewählte Landschaft ohne Schaden und ohne Kampagnenfortschritt.

Türkise Ringe führen zu einem Wasserfall oder in die Kristallhöhle. Die Abzweigung bringt 250 Punkte und verengt die nächsten drei Ringe. Ein Sonnenring bringt 150 Zusatzpunkte und füllt den Windstoß. Für die Ringmitte gibt es 50 Punkte extra. Der Sturzflug erhöht das Tempo vorübergehend um 19 %. Der weiße Begleiter füllt im Windschatten Energie nach.

Im Endlosflug kommen alle zehn Ringe eine neue Stufe und alle zwanzig Ringe eine neue Landschaft. Ein verpasster Ring oder eine Kollision kostet ohne Windstoß ein Leben. Eine Serie bringt 100, 125, 150, 175 und ab dem fünften Ring je 200 Punkte. Pro Schwierigkeit wird der lokale Highscore schon während des Flugs gespeichert. Die Kampagne vergibt dafür keine Siegel.

Unter **Endlosflug → Top 10** gibt es für Leicht, Normal und Schwer jeweils eine eigene lokale Rangliste. Nach einem qualifizierten Flug kann man einen Namen mit bis zu 18 Zeichen eintragen. Groß- und Kleinschreibung werden beim Vergleich ignoriert. Pro Name zählt der beste Flug, bei Punktgleichheit hat der frühere Eintrag Vorrang. Der automatische Rekord bleibt unabhängig davon erhalten. Zwischen Browsern, Dateipfaden und Android-Installationen werden keine Namen oder Punkte abgeglichen.

Das Spiel läuft ohne Server aus `public/kranichflug/index.html`. Die Startseite der Spielesammlung verlinkt dieselbe Fassung. Der Spielstand und die Toneinstellung liegen im lokalen Speicher der jeweiligen App bzw. Browseradresse.

## Browser

Die folgenden Befehle im Stammverzeichnis der Spielesammlung ausführen. Die Einzeldatei enthält beide Schriften einschließlich ihrer OFL-Lizenzen sowie alle Grafiken, Stile und Skripte. Die Musik entsteht im Browser.

```powershell
node --test tests/kranichflug.test.mjs
node scripts/kranichflug-offline.mjs
```

Die fertige Einzeldatei liegt unter `outputs/kranichflug/Kranichflug.html`.

## Android

Vorausgesetzt sind die npm-Abhängigkeiten des Projekts, JDK 21, PowerShell 7, die Android-Plattform 35 und Build Tools 34.0.0. Über `-BuildTools` lässt sich eine andere installierte Version auswählen. Bei gesetztem `ANDROID_HOME` oder `ANDROID_SDK_ROOT` kann `-Sdk` entfallen.

```powershell
./android/kranichflug/build.ps1 -Sdk $env:ANDROID_HOME
```

Das Skript verpackt die Webdateien unverändert für Android ab Version 9 mit aktuellem System WebView. Die App hat keine Internetberechtigung. Der Wrapper behandelt Drehen, Pausieren und die Zurück-Taste. Die signierte Testversion liegt unter `outputs/kranichflug/Kranichflug-debug.apk`. Der lokale Testschlüssel liegt unter `work/kranichflug`. Dieser Ordner ist von Git ausgenommen. Für eine Veröffentlichung einen gesonderten Release-Schlüssel nutzen.
