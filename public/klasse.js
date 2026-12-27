// Schülermodus: Wer mit einem geteilten Link oder QR-Code kommt, bleibt in diesem einen Werkzeug.
// Dieselbe Datei liegt in coxilab (public/), ki-dilemma (public/), ki-berufs-puzzle (public/), reward-rover-playground (public/)
// und ki-bias (public/). Änderungen immer in alle fünf übernehmen. Sie muss vor allen anderen Skripten im <head> laufen.
//
// Offen (Umsteigeleiste, Klassenwahl, Seiten für Lehrkräfte) ist ein Tab, der über coxilab.de, eine Suchmaschine oder
// maximilianherrmann.com gekommen ist. Alles andere ist der Schülermodus: QR-Code, Link aus dem Klassenchat, Lernplattform, Folie.
// Gemerkt wird das nur für diesen Tab (sessionStorage "coxilab-klasse"). Zurück geht es über coxilab.de.
//   html[data-schueler]  Schülermodus: keine Wege zu anderen Werkzeugen, nichts mit data-lehrkraft
//   html[data-fest]      dazu steht die Klassenstufe fest: keine Klassenwahl. Der Wert steht in window.coxStufe.
//   a[data-zu]           Link, der aus dem Werkzeug hinausführen würde: tot, in Menüs ganz weg
// ?stufe=unter|mittel|ober (alle alten Links und Folien) wird dabei zu ?k=f|w|s, damit die Adresse die Klasse nicht verrät.
// <script data-seite="offen"> öffnet den Tab (Startseite, Seiten für Lehrkräfte), data-seite="neutral" übernimmt nur, was schon gilt.
(function () {
  var d = document.documentElement, ICH = document.currentScript;
  var CODE = { f: "unter", w: "mittel", s: "ober" }, KURZ = { unter: "f", mittel: "w", ober: "s" };
  var LINIEN = ["dilemma", "jobs", "handzeichen", "bias", "maehwin", "medizin"];
  var FAMILIE = /(^|\.)(coxilab\.de|handzeichen\.com|maximilianherrmann\.com|biasnavigator\.com)$/;
  var seite = ICH && ICH.getAttribute("data-seite");

  function lies() { try { return sessionStorage.getItem("coxilab-klasse"); } catch (e) { return null; } }
  function merke(w) { try { sessionStorage.setItem("coxilab-klasse", w); } catch (e) { /* gesperrt: dann gilt nur die Adresse */ } }
  function linie(host, pfad) {
    if (host === "rover.coxilab.de") return "rover";
    var t = pfad.split("/")[1];
    return LINIEN.indexOf(t) >= 0 ? t : "";
  }
  /** Öffnet sich im Schülermodus ein neuer Tab, gilt dort die Klasse der Seite davor. */
  function vonNebenan() {
    try { var u = new URL(document.referrer); return u.origin === location.origin ? CODE[u.searchParams.get("k")] || "" : ""; } catch (e) { return ""; }
  }
  /** Kommt jemand von einer Seite, die Lehrkräfte benutzen? QR-Codes und Messenger schicken keine Herkunft mit. */
  function vertraut(von) {
    if (!von) return false;
    var u;
    try { u = new URL(von); } catch (e) { return false; }
    if (u.origin === location.origin) return location.hostname !== "rover.coxilab.de" && /^\/(klasse\/|schul-it\/|maehwin\/workshop\/)?$/.test(u.pathname);
    // Zwischen coxilab.de und rover.coxilab.de kommt nur die Adresse ohne Pfad an. Im Schülermodus gibt es dort keinen Link hinüber.
    return /(^|\.)(google|bing|duckduckgo|ecosia|startpage)\.[a-z.]+$|(^|\.)maximilianherrmann\.com$|^(www\.|rover\.)?coxilab\.de$/.test(u.hostname);
  }

  if (seite === "offen") { merke("offen"); return; }
  var p = new URLSearchParams(location.search), ausLink = CODE[p.get("k")] || "", stufe = KURZ[p.get("stufe")] ? p.get("stufe") : "", war = lies();
  if (seite === "neutral" && war === null) return;
  if (!ausLink && (war === null ? vertraut(document.referrer) : war === "offen")) { merke("offen"); return; }

  stufe = ausLink || stufe || (war && war !== "offen" ? war.slice(3) : vonNebenan());
  merke("zu:" + stufe);
  d.setAttribute("data-schueler", "");
  if (stufe) {
    window.coxStufe = stufe;
    d.setAttribute("data-fest", "");
    if (seite !== "neutral" && (p.has("stufe") || !ausLink)) {
      p.delete("stufe");
      p.set("k", KURZ[stufe]);
      try { history.replaceState(history.state, "", location.pathname + "?" + p + location.hash); } catch (e) { /* dann bleibt die Adresse */ }
    }
  }

  function fremd(a) {
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return false; }
    if (!/^https?:$/.test(u.protocol) || /^\/impressum\/?$/.test(u.pathname)) return false;
    var hier = linie(location.hostname, location.pathname), dort = linie(u.hostname, u.pathname);
    if (u.host === location.host) return hier ? hier !== dort : /(^|\.)coxilab\.de$/.test(location.hostname) && u.pathname !== location.pathname;
    if (hier === "handzeichen" && /(^|\.)handzeichen\.com$/.test(u.hostname)) return false;
    return FAMILIE.test(u.hostname);
  }
  function sperre() {
    var l = document.querySelectorAll("a[href]");
    for (var i = 0; i < l.length; i++) {
      var zu = fremd(l[i]);
      if (zu === l[i].hasAttribute("data-zu")) continue;
      if (zu) { l[i].setAttribute("data-zu", ""); l[i].setAttribute("tabindex", "-1"); }
      else { l[i].removeAttribute("data-zu"); l[i].removeAttribute("tabindex"); }
    }
  }
  function halt(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a && fremd(a)) { e.preventDefault(); e.stopPropagation(); }
  }
  document.addEventListener("click", halt, true);
  document.addEventListener("auxclick", halt, true);
  var wartet = false;
  new MutationObserver(function () {
    if (wartet) return;
    wartet = true;
    requestAnimationFrame(function () { wartet = false; sperre(); });
  }).observe(d, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
})();
