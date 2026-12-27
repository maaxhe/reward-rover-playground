# Designsprache

Gemeinsame Regeln für alle Werkzeuge auf coxilab.de. Dies ist eine Kopie, die Vorlage liegt im Repo coxilab. Änderungen gehören zuerst dorthin.

**Idee:** Alles ist ein Plan, mit dem man sich zurechtfindet. Zuerst klären, für wen es ist:

| | Schule: der Netzplan | Erwachsene: der Fahrplan |
| --- | --- | --- |
| Wofür | coxilab.de und alle Unterrichtswerkzeuge, auch dieses | Workshops für Erwachsene, Vorträge |
| Farbe | füllt die Fläche | nur als Linie und für das eine Stück, auf das es ankommt |
| Überschrift | Barlow Condensed 800 | Barlow 600, Zeilenhöhe 1.04 |
| Bilder | Papierschnitt mit Figuren | eigene Fotos und Skizzen, keine Figuren |
| Aufbau | Karten, geschnittene Papierkanten | weißer Grund, Zeilen mit Linien in Tinte (1,5 px), Uhrzeiten und Zahlen |

## Überall gleich

1. Schriften: Barlow und Barlow Condensed, vom eigenen Server.
2. Tinte `#132940` für Schrift und Kanten, dunkel `#e6f0fa`.
3. Eine Farbe je Linie: D `#e3b23c`, P `#9a86dc`, R `#5cb68e`, H `#ea425b`, B `#d977b0`, M `#ef8f6b`, C `#7fae52`, A `#5aaed6`, S `#2f8f83`. Nie als Schriftfarbe.
4. Kopf: Linienmarke mit Buchstabe, Name, Umsteigeleiste, Hell und Dunkel. In der Schule dazu die Klassenwahl an derselben Stelle.
5. Knöpfe: Kante 2 px in Tinte, Ecken 4 px. Der wichtigste ist mit Tinte gefüllt. Tippflächen mindestens 44 px.
6. Keine Verläufe, keine Schatten außer im Papierschnitt, keine Großbuchstaben-Zeilen, keine Archivbilder, keine KI-Bilder.
7. Texte: ein Ding, ein Ort oder eine Zahl je Absatz. Keine Pointe am Schluss, kein „nicht dies, sondern das“, keine Dreierreihen, keine Gedankenstriche.
8. Linie mit Stationen: Eine Überschrift ist ein Kopfbahnhof (kurzer Abzweig mit Prellbock), jeder Unterpunkt ein Halt mit Ring. Eine kleine Bahn fährt alles der Reihe nach ab. Das Gleis beginnt am ersten und endet am letzten sichtbaren Halt, nie im Leeren, auch im Schülermodus. Vorbild ist Dilemma, der Baustein liegt in `public/strecke.js` und `public/strecke.css` (Repo coxilab).

## Jedes Werkzeug hat frei

- die Szene und ihre Welt (Garten, Klinik, Küche, Marsfeld)
- den Seitengrund, hell getönt in der eigenen Linienfarbe
- den Aufbau der Arbeitsfläche, wenn die Aufgabe ihn braucht
- eine eigene Zugabe, die zum Thema passt

## In diesem Repo

Linie R, `#5cb68e`. Eigene Welt: das Marsfeld mit dem Rover. Beim Üben ist das Spielfeld das Größte auf dem Schirm, die Regler stehen direkt darunter.

Vor dem Fertigmelden neben drei andere Werkzeuge auf coxilab.de halten: Erkennt man die Familie, und erkennt man trotzdem dieses Werkzeug?

## Zwei Sprachen

Alles gibt es auf Deutsch und Englisch, neue Texte also immer in beiden: `tx("deutsch", "english")` aus `src/lib/sprache.ts` (oder `translate` aus `useLanguage`). Umgeschaltet wird mit dem Knopf in der Leiste oben oder mit `?lang=en`. Klassenlinks bleiben deutsch, solange nicht `&lang=en` dabeisteht. Englisch heißt hier US-Englisch, die Stufen heißen „10 to 12“, „12 to 16“, „16 and up“. Neue Tiernamen auch in `src/lib/competition/animals.ts` eintragen.
