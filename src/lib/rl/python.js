// Kopie von public/maehwin/sprache.js aus coxilab. Anders ist nur der Import und das Merkmal `endlos` am Fehler. Typen in python.d.ts.
// Ein kleiner Python-Ausschnitt, der Zeile für Zeile läuft: Variablen, Rechnen, if, while, for in range, def, return.
// Selbst geschrieben, damit nichts nachgeladen wird, jede Zeile beim Laufen leuchten kann und Fehler auf Deutsch erklärt werden.
import { tx } from "@/lib/sprache";
export class Fehler extends Error {
  constructor(text, zeile) { super(text); this.zeile = zeile; }
}
const WORTE = new Set(["if", "elif", "else", "while", "for", "in", "def", "return", "pass", "break", "continue", "and", "or", "not", "True", "False", "None"]);
const ZEICHEN = /\s*(?:(\d+\.\d+|\.\d+|\d+)|([A-Za-z_ÄÖÜäöüß][\wÄÖÜäöüß]*)|("[^"\n]*"|'[^'\n]*')|(\*\*|\/\/|==|!=|<=|>=|\+=|-=|\*=|[-+*/%<>=(),:]))/y;

function zerlege(text, zeile) {
  const r = [];
  ZEICHEN.lastIndex = 0;
  let i = 0;
  while (i < text.length && text.slice(i).trim()) {
    ZEICHEN.lastIndex = i;
    const m = ZEICHEN.exec(text);
    if (!m) {
      const z = text.slice(i).trim()[0];
      throw new Fehler(/["'„“”‚‘’]/.test(z) ? tx("Hier stimmt ein Anführungszeichen nicht. Nimm die geraden: \"so\"", "There's something wrong with a quotation mark here. Use the straight ones: \"like this\"") : tx(`Das Zeichen ${z} verstehe ich nicht.`, `I don't understand the character ${z}.`), zeile);
    }
    i = ZEICHEN.lastIndex;
    if (m[1]) r.push({ art: "zahl", wert: Number(m[1]) });
    else if (m[2]) r.push({ art: WORTE.has(m[2]) ? "wort" : "name", wert: m[2] });
    else if (m[3]) r.push({ art: "text", wert: m[3].slice(1, -1) });
    else r.push({ art: "zeichen", wert: m[4] });
  }
  return r;
}
/** Kommentar abschneiden, aber nicht innerhalb von Anführungszeichen. */
function ohneKommentar(z) {
  let q = null;
  for (let i = 0; i < z.length; i += 1) {
    if (q) { if (z[i] === q) q = null; } else if (z[i] === '"' || z[i] === "'") q = z[i];
    else if (z[i] === "#") return z.slice(0, i);
  }
  return z;
}

export function lies(code) {
  const zeilen = code.replace(/\t/g, "    ").replace(/\u00a0/g, " ").split("\n")
    .map((z, i) => ({ nr: i + 1, roh: ohneKommentar(z) })).filter((z) => z.roh.trim())
    .map((z) => ({ nr: z.nr, tief: z.roh.length - z.roh.trimStart().length, teile: zerlege(z.roh, z.nr) }));
  let p = 0;
  const block = (tief) => {
    const r = [];
    while (p < zeilen.length && zeilen[p].tief >= tief) {
      if (zeilen[p].tief > tief) throw new Fehler(tx("Diese Zeile ist zu weit eingerückt.", "This line is indented too far."), zeilen[p].nr);
      r.push(anweisung(tief));
    }
    return r;
  };
  const koerper = (tief, nr) => {
    if (p >= zeilen.length || zeilen[p].tief <= tief) throw new Fehler(tx("Nach dem Doppelpunkt fehlt etwas. Die nächste Zeile muss mit vier Leerzeichen eingerückt sein.", "Something is missing after the colon. The next line has to be indented with four spaces."), nr);
    return block(zeilen[p].tief);
  };
  function anweisung(tief) {
    const { nr, teile } = zeilen[p];
    p += 1;
    let i = 0;
    const jetzt = () => teile[i];
    const ist = (w) => jetzt()?.wert === w && jetzt().art !== "text";
    const nimm = (w, sonst) => { if (!ist(w)) throw new Fehler(sonst || tx(`Hier fehlt ${w}`, `${w} is missing here`), nr); i += 1; };
    const kann = (w) => (ist(w) ? ((i += 1), true) : false);
    const name = (was) => { if (jetzt()?.art !== "name") throw new Fehler(tx(`Hier fehlt ${was}.`, `${was} is missing here.`), nr); return teile[i++].wert; };
    const doppel = () => { nimm(":", tx("Am Ende dieser Zeile fehlt ein Doppelpunkt.", "There's a colon missing at the end of this line.")); if (i < teile.length) throw new Fehler(tx("Nach dem Doppelpunkt geht es in einer neuen Zeile weiter.", "After the colon, carry on in a new line."), nr); };
    const schluss = () => { if (i < teile.length) throw new Fehler(ist("(") || ist(")") ? tx("Mit den Klammern stimmt etwas nicht.", "There's something wrong with the brackets.") : ist("=") ? tx("Zum Vergleichen brauchst du zwei Gleichzeichen: ==", "To compare you need two equals signs: ==") : tx(`Mit „${jetzt().wert}“ kann ich an dieser Stelle nichts anfangen.`, `I don't know what to do with “${jetzt().wert}” in this place.`), nr); };
    const oder = () => { let a = und(); while (kann("or")) a = { t: "oder", a, b: und() }; return a; };
    const und = () => { let a = nicht(); while (kann("and")) a = { t: "und", a, b: nicht() }; return a; };
    const nicht = () => (kann("not") ? { t: "nicht", a: nicht() } : vergleich());
    const vergleich = () => { const a = summe(); for (const o of ["==", "!=", "<=", ">=", "<", ">"]) if (kann(o)) return { t: "op", o, a, b: summe() }; return a; };
    const summe = () => { let a = mal(); for (;;) { if (kann("+")) a = { t: "op", o: "+", a, b: mal() }; else if (kann("-")) a = { t: "op", o: "-", a, b: mal() }; else return a; } };
    const mal = () => { let a = vorz(); for (;;) { const o = ["*", "//", "/", "%"].find(ist); if (!o) return a; i += 1; a = { t: "op", o, a, b: vorz() }; } };
    const vorz = () => (kann("-") ? { t: "op", o: "-", a: { t: "wert", w: 0 }, b: vorz() } : kern());
    const kern = () => {
      const x = jetzt();
      if (!x) throw new Fehler(tx("Die Zeile hört mittendrin auf.", "The line stops halfway through."), nr);
      if (kann("(")) { const a = oder(); nimm(")", tx("Eine Klammer ist noch offen.", "A bracket is still open.")); return a; }
      if (x.art === "zahl" || x.art === "text") { i += 1; return { t: "wert", w: x.wert }; }
      if (["True", "False", "None"].includes(x.wert)) { i += 1; return { t: "wert", w: { True: true, False: false, None: null }[x.wert] }; }
      if (x.art === "name") {
        i += 1;
        if (!kann("(")) return { t: "name", n: x.wert, nr };
        const arg = [];
        if (!kann(")")) { do arg.push(oder()); while (kann(",")); nimm(")", tx("Eine Klammer ist noch offen.", "A bracket is still open.")); }
        return { t: "ruf", n: x.wert, arg, nr };
      }
      throw new Fehler(tx(`Mit „${x.wert}“ kann ich an dieser Stelle nichts anfangen.`, `I don't know what to do with “${x.wert}” in this place.`), nr);
    };
    if (kann("if")) {
      const wenn = [[oder(), null]];
      doppel();
      wenn[0][1] = koerper(tief, nr);
      let sonst = [];
      while (p < zeilen.length && zeilen[p].tief === tief && ["elif", "else"].includes(zeilen[p].teile[0].wert)) {
        const z = zeilen[p];
        if (z.teile[0].wert === "else") {
          if (z.teile[1]?.wert !== ":" || z.teile.length > 2) throw new Fehler(tx("Nach else kommt nur ein Doppelpunkt.", "After else there's only a colon."), z.nr);
          p += 1;
          sonst = koerper(tief, z.nr);
          break;
        }
        z.teile[0] = { art: "wort", wert: "if" };
        sonst = [anweisung(tief)];
        break;
      }
      return { t: "wenn", nr, bed: wenn[0][0], dann: wenn[0][1], sonst };
    }
    if (ist("elif") || ist("else")) throw new Fehler(tx(`Zu diesem ${jetzt().wert} fehlt das if, oder es ist anders eingerückt.`, `The if for this ${jetzt().wert} is missing, or it's indented differently.`), nr);
    if (kann("while")) { const bed = oder(); doppel(); return { t: "solange", nr, bed, inhalt: koerper(tief, nr) }; }
    if (kann("for")) {
      const n = name(tx("ein Name, zum Beispiel i", "A name, for example i,"));
      nimm("in", tx("Hier fehlt das Wort in, zum Beispiel: for i in range(3):", "The word in is missing here, for example: for i in range(3):"));
      if (jetzt()?.wert !== "range") throw new Fehler(tx("Nach in kommt hier range, zum Beispiel: for i in range(3):", "After in you need range here, for example: for i in range(3):"), nr);
      const r = kern();
      if (r.t !== "ruf" || r.arg.length < 1 || r.arg.length > 2) throw new Fehler(tx("range braucht eine Zahl in Klammern, zum Beispiel range(3).", "range needs a number in brackets, for example range(3)."), nr);
      doppel();
      return { t: "fuer", nr, n, r, inhalt: koerper(tief, nr) };
    }
    if (kann("def")) {
      const n = name(tx("der Name für deinen neuen Befehl", "The name of your new command"));
      nimm("(", tx("Nach dem Namen kommen Klammern: def bahn():", "After the name you need brackets: def lane():"));
      const arg = [];
      if (!kann(")")) { do arg.push(name(tx("ein Name in der Klammer", "A name in the brackets"))); while (kann(",")); nimm(")", tx("Eine Klammer ist noch offen.", "A bracket is still open.")); }
      doppel();
      return { t: "def", nr, n, arg, inhalt: koerper(tief, nr) };
    }
    if (kann("return")) { const a = i < teile.length ? oder() : { t: "wert", w: null }; schluss(); return { t: "zurueck", nr, a }; }
    for (const w of ["pass", "break", "continue"]) if (kann(w)) { schluss(); return { t: w, nr }; }
    if (jetzt().art === "name" && ["=", "+=", "-=", "*="].includes(teile[1]?.wert)) {
      const n = teile[0].wert;
      const o = teile[1].wert;
      i = 2;
      const a = oder();
      schluss();
      return { t: "setz", nr, n, a: o === "=" ? a : { t: "op", o: o[0], a: { t: "name", n, nr }, b: a } };
    }
    const a = oder();
    schluss();
    if (a.t === "name") throw new Fehler(tx(`Nach ${a.n} fehlen die Klammern: ${a.n}()`, `There are brackets missing after ${a.n}: ${a.n}()`), nr);
    return { t: "ausdruck", nr, a };
  }
  const prog = zeilen.length ? (zeilen[0].tief ? (() => { throw new Fehler(tx("Die erste Zeile darf nicht eingerückt sein.", "The first line must not be indented."), zeilen[0].nr); })() : block(0)) : [];
  return prog;
}

const wahr = (x) => !(x === 0 || x === "" || x === false || x == null);
const aehnlich = (n, liste) => {
  const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j += 1) m[0][j] = j; for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1].toLowerCase() !== b[j - 1].toLowerCase())); return m[a.length][b.length]; };
  return liste.map((x) => [d(n, x), x]).filter(([k]) => k <= 2).sort((a, b) => a[0] - b[0])[0]?.[1];
};

/** Führt das Programm schrittweise aus. befehle: { name: (…zahlen) => wert }. Jeder Schritt liefert { zeile, befehl? }. */
export function* laufe(prog, befehle, { hoechstens = 3000 } = {}) {
  const welt = new Map();
  const eigene = new Map();
  let schritte = 0;
  function zaehle(nr) { if ((schritte += 1) > hoechstens) throw Object.assign(new Fehler(tx("Das Programm hört nicht auf. Prüfe, ob deine Schleife irgendwann endet.", "The program doesn't stop. Check whether your loop ever ends."), nr), { endlos: true }); }
  function* wert(e, raum) {
    switch (e.t) {
      case "wert": return e.w;
      case "name":
        if (raum.has(e.n)) return raum.get(e.n);
        if (welt.has(e.n)) return welt.get(e.n);
        if (befehle[e.n] || eigene.has(e.n)) throw new Fehler(tx(`Nach ${e.n} fehlen die Klammern: ${e.n}()`, `There are brackets missing after ${e.n}: ${e.n}()`), e.nr);
        throw new Fehler(tx(`${e.n} kenne ich nicht.`, `I don't know ${e.n}.`), e.nr);
      case "und": { const a = yield* wert(e.a, raum); return wahr(a) ? yield* wert(e.b, raum) : a; }
      case "oder": { const a = yield* wert(e.a, raum); return wahr(a) ? a : yield* wert(e.b, raum); }
      case "nicht": return !wahr(yield* wert(e.a, raum));
      case "op": {
        const a = yield* wert(e.a, raum);
        const b = yield* wert(e.b, raum);
        switch (e.o) {
          case "+": return a + b;
          case "-": return a - b;
          case "*": return a * b;
          case "/": return a / b;
          case "//": return Math.floor(a / b);
          case "%": return ((a % b) + b) % b;
          case "==": return a === b;
          case "!=": return a !== b;
          case "<": return a < b;
          case ">": return a > b;
          case "<=": return a <= b;
          default: return a >= b;
        }
      }
      default: {
        const arg = [];
        for (const x of e.arg) arg.push(yield* wert(x, raum));
        if (eigene.has(e.n)) {
          const f = eigene.get(e.n);
          if (f.arg.length !== arg.length) throw new Fehler(tx(`${e.n} braucht ${f.arg.length} Angaben in der Klammer.`, `${e.n} needs ${f.arg.length} values in the brackets.`), e.nr);
          zaehle(e.nr);
          const r = yield* block(f.inhalt, new Map(f.arg.map((n, i) => [n, arg[i]])));
          return r?.zurueck ?? null;
        }
        if (!Object.hasOwn(befehle, e.n)) {
          const w = aehnlich(e.n, [...Object.keys(befehle), ...eigene.keys()]);
          throw new Fehler(`${tx(`Den Befehl ${e.n}() kennt Mähwin nicht.${w ? ` Meinst du ${w}()?` : ""}`, `Mähwin doesn't know the command ${e.n}().${w ? ` Do you mean ${w}()?` : ""}`)}`, e.nr);
        }
        const r = befehle[e.n](...arg);
        if (r?.tat) { yield { zeile: e.nr, tat: r.tat }; return null; }
        return r;
      }
    }
  }
  function* block(liste, raum) {
    for (const s of liste) {
      zaehle(s.nr);
      if (s.t !== "def") yield { zeile: s.nr };
      switch (s.t) {
        case "ausdruck": yield* wert(s.a, raum); break;
        case "setz": raum.set(s.n, yield* wert(s.a, raum)); break;
        case "def": eigene.set(s.n, s); break;
        case "zurueck": return { zurueck: yield* wert(s.a, raum) };
        case "break": return { bruch: true };
        case "continue": return { weiter: true };
        case "wenn": { const r = yield* block(wahr(yield* wert(s.bed, raum)) ? s.dann : s.sonst, raum); if (r) return r; break; }
        case "solange":
          while (wahr(yield* wert(s.bed, raum))) { zaehle(s.nr); const r = yield* block(s.inhalt, raum); if (r?.bruch) break; if (r && "zurueck" in r) return r; yield { zeile: s.nr }; }
          break;
        case "fuer": {
          const g = [];
          for (const x of s.r.arg) g.push(yield* wert(x, raum));
          const [a, b] = g.length === 1 ? [0, g[0]] : g;
          for (let i = a; i < b; i += 1) { zaehle(s.nr); raum.set(s.n, i); const r = yield* block(s.inhalt, raum); if (r?.bruch) break; if (r && "zurueck" in r) return r; }
          break;
        }
        default: break;
      }
    }
    return null;
  }
  yield* block(prog, welt);
  return { welt, eigene, ruf: (n, ...arg) => { schritte = 0; const g = wert({ t: "ruf", n, arg: arg.map((w) => ({ t: "wert", w })), nr: eigene.get(n)?.nr }, new Map()); let r = g.next(); while (!r.done) r = g.next(); return r.value; } };
}
