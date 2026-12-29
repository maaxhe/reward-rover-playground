# Maßstab für gesunden Code

Gilt für alles auf coxilab.de und games.coxilab.de und für jedes neue Werkzeug. Das Aussehen regelt `DESIGNSPRACHE.md`.
Das Original dieser Datei liegt im Repo `coxilab`, die anderen Repos haben eine Kopie. Änderungen erst dort, dann überall.

## Jedes Werkzeug hat

1. **Ein Repo auf GitHub.** Kein Stand liegt nur auf dem Mac oder nur auf dem Server. Was online ist, steht auf `main`.
2. **Eine README**, die sagt: wofür, wie starten, wie testen, wie hochladen, wo die Daten liegen. Dazu eine kurze `CLAUDE.md`, die auf README, `DESIGNSPRACHE.md` und diese Datei zeigt.
3. **Tests mit einem Befehl** (`npm test`, in coxilab `node werkzeug/alle.mjs`). Jeder behobene Fehler bekommt einen Test, der ohne die Behebung scheitert. Tests hängen nicht vom Zufall ab und laufen auch in Ordnern mit Leerzeichen.
4. **Eine automatische Prüfung bei jedem Pull Request** (`.github/workflows/tests.yml`). In privaten Repos höchstens ein bis zwei Minuten, dort kostet die Zeit.
5. **Ein `deploy.sh`, das zuerst testet.** Schlägt ein Test fehl, geht nichts hoch. Daten auf dem Server fasst es nie an. Tests, Entwürfe und `.git` bleiben zu Hause.

## Jeder Server

- **Übersteht jede Anfrage.** Kaputte Adressen (`//`, `/%`), kaputtes JSON und falsche Typen (`{"name": {}}`) ergeben 4xx, nie einen Absturz. Sonst fliegt eine ganze Klasse aus dem Raum.
  `new URL()` erst nach `URL.canParse()`, asynchrone Funktionen immer mit `catch`, Schlüssel von außen mit `Object.hasOwn()` nachschlagen.
- **Verliert keine Daten.** Eine Datei, die sich nicht lesen lässt, wird als `NAME.kaputt-ZEIT` beiseitegelegt, nie überschrieben. Gespeichert wird in eine `.tmp`-Datei und dann umbenannt.
- **Wird jede Nacht gesichert**, wenn er etwas dauerhaft speichert: in `sicherung/sichern.mjs` (Repo `coxilab`) unter `QUELLEN` eintragen. Kopien bleiben 14 Tage, das steht dann auch in den Datenschutzhinweisen.
- **Hört nur auf 127.0.0.1.** Von außen führt der Weg über nginx.
- **Hat Grenzen**: Größe einer Anfrage, Zahl der Räume, Zahl der Leute, Anfragen pro Adresse. Räume verfallen.
- **Antwortet auf eine Adresse mit 200**, an der man sieht, dass er läuft (`…/health`).

`robust.mjs` prüft die ersten beiden Punkte. Original: `werkzeug/robust.mjs`, in anderen Repos unverändert unter `tests/`. Beispiel für den Aufruf: `werkzeug/robust-test.mjs`.

## Daten und Geheimnisse

- So wenig wie möglich speichern: keine Klarnamen, keine freien Texte von Schüler:innen, lieber Summen als einzelne Stimmen.
- Schriften, Bilder und Skripte liegen bei uns. Keine fremden Server im Browser, keine Zähler von Dritten.
- Passwörter und Schlüssel liegen nur auf dem Server, nie im Repo, auch nicht im Verlauf.

## Code

- So wenig Pakete wie möglich. `npm audit` zeigt nichts Kritisches oder Hohes, das in der laufenden Seite steckt. Genau eine Lockdatei.
- Neue Paketfassungen wirken erst, wenn sie auch auf dem Server installiert sind. `deploy.sh` macht das mit.
- Alle Texte auf Deutsch und Englisch, Folien nur auf Deutsch.
- Was niemand mehr benutzt, kommt weg. Dafür gibt es den Verlauf in git.
- **Schnell auf einem Handy im Mobilfunk.** Beim Öffnen lädt nur, was man sofort braucht, der Rest bei Bedarf. Wird etwas groß, steht ein Grenzwert in einem Test, damit es nicht unbemerkt wächst (Beispiel: `werkzeug/kart-laden-test.mjs`).
- Kommentare erklären das Warum, vor allem bei Stellen, die schon einmal schiefgingen.

## Neues Werkzeug anlegen

1. Repo anlegen (privat, solange nichts anderes entschieden ist), dann `MASSSTAB.md`, `DESIGNSPRACHE.md` und `CLAUDE.md` übernehmen. Gute Vorlage ohne Pakete: `ki-dilemma`.
2. `robust.mjs`, `robust.test.mjs` und `.github/workflows/tests.yml` mitnehmen und anpassen, bevor die erste Funktion fertig ist.
3. `deploy.sh` mit Tests davor.
4. Auf coxilab.de verlinken und in der README von `coxilab` eintragen.
