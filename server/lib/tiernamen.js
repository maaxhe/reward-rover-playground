import crypto from "crypto";

// Im Klassenraum vergibt der Server die Namen. So landet kein echter Name und kein Spitzname auf der Platte.
// Die Liste muss länger sein als MAX_PLAYERS in routes/rooms.js, damit jede Person ein eigenes Tier bekommt.
export const TIERNAMEN = `
  Adler Alpaka Ameisenbär Amsel Antilope Axolotl Bachstelze Biber Biene Bison Blaumeise Buntspecht Bussard
  Chamäleon Dachs Delfin Dingo Dohle Dromedar Eichelhäher Eichhörnchen Eidechse Eisbär Eisvogel Elch Elster
  Erdmännchen Eule Falke Feldhase Fennek Feuersalamander Fischotter Flamingo Fledermaus Fuchs Gämse Gazelle
  Gecko Gepard Giraffe Graureiher Grille Hamster Hermelin Hirsch Hirschkäfer Hummel Igel Iltis Jaguar Känguru
  Kauz Kiebitz Koala Kolibri Komodowaran Kormoran Kranich Krebs Lama Lachs Laubfrosch Leguan Leopard Libelle
  Luchs Marder Marienkäfer Maulwurf Möwe Mungo Murmeltier Nashorn Nymphensittich Ozelot Okapi Orca Oktopus
  Panda Papagei Pelikan Pinguin Polarfuchs Pottwal Puma Qualle Rabe Reh Rentier Robbe Rotkehlchen Schildkröte
  Schleiereule Schneehase Schwalbe Seehund Seepferdchen Seestern Siebenschläfer Specht Steinbock Storch Tapir
  Tiger Tukan Uhu Walross Waschbär Wiesel Wisent Wolf Wombat Zaunkönig Zebra Ziesel
`.trim().split(/\s+/);

/** Ein zufälliges Tier, das noch niemand hat. `vergeben` ist ein Set von Namen; null, wenn keines frei ist. */
export const freierTiername = (vergeben) => {
  const frei = TIERNAMEN.filter((name) => !vergeben.has(name));
  return frei.length ? frei[crypto.randomInt(frei.length)] : null;
};
