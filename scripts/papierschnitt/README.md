# Bilder aus Papier

`npm run bilder` schneidet alle Bilder nach `src/assets/schnitt/`. Gezeichnet wird in `zeichnen.mjs`.
`feder.mjs` ist die gemeinsame Schere aller Unterrichtsseiten (Vorlage: coxilab, `public/maehwin/feder.js`), hier nichts ändern.

- Flächen statt Umrisse, runde Bögen mit einer Ecke ab und zu, kleiner Schatten nach rechts unten. Kein Wackelstrich, keine Schraffur, keine Verläufe.
- Der Rover ist überall derselbe: gelber Kasten, zwei Augen, drei Räder, geknickte Antenne mit rotem Knopf, Pflaster am Kopf.
- Zielfeld grün, Belohnung orange, Falle rot: Diese Farben stehen auf den Kursfolien.
- Kästen ohne Rand, Knöpfe mit klarer Kante.
- Höchstens ein bis zwei Stücke je Bild aus bedrucktem Papier (`muster()`). Nichts steht in gleichen Abständen.

`gaerten.mjs` zeichnet die Gärten für Mähwin mit seinen eigenen Werkzeugen aus coxilab (`maehwin/`, Kopien von `public/maehwin/schere.js` und `zeichnen.js`).
