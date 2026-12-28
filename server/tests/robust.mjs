// Prüft einen Server gegen den gemeinsamen Maßstab (MASSSTAB.md in coxilab), ohne Abhängigkeiten. Dieselbe Datei liegt in allen Werkzeugen mit eigenem Server.
//   uebersteht: Eine kaputte Anfrage darf den Server nie beenden, sonst fliegt eine ganze Klasse aus dem Raum.
//   behaeltDaten: Lässt sich eine Datendatei beim Start nicht lesen, muss ihr Inhalt erhalten bleiben, auch nach dem nächsten Speichern.
// server: { skript, env: (port, ordner) => ({…}), gesund: "/api/health" }
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const schlafen = (ms) => new Promise((r) => setTimeout(r, ms));
const freierPort = () =>
  new Promise((r) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => r(port));
    });
  });
// Rohe Anfrage, denn fetch() räumt kaputte Adressen vorher auf
const roh = (port, text) =>
  new Promise((r) => {
    let d = "";
    const c = net.connect(port, "127.0.0.1", () => c.write(text));
    c.setTimeout(1500, () => c.destroy());
    c.on("data", (x) => (d += x));
    c.on("error", () => {});
    c.on("close", () => r(d));
  });

export async function starte({ skript, env, gesund }, ordner = fs.mkdtempSync(path.join(os.tmpdir(), "robust-")), darfScheitern = false) {
  const port = await freierPort();
  const kind = spawn(process.execPath, [skript], { env: { ...process.env, PORT: String(port), ...env(port, ordner) }, stdio: ["ignore", "ignore", "pipe"] });
  const s = { port, ordner, fehler: "", aus: false, ende: () => (s.aus ? null : new Promise((r) => (kind.once("exit", r), kind.kill("SIGTERM")))) };
  kind.stderr.on("data", (x) => (s.fehler += x));
  kind.on("exit", () => (s.aus = true));
  for (let i = 0; i < 200 && !s.aus; i += 1) {
    if (await fetch(`http://127.0.0.1:${port}${gesund}`).then((r) => r.ok, () => false)) return s;
    await schlafen(50);
  }
  await s.ende();
  if (!darfScheitern) assert.fail(`Server startet nicht oder ${gesund} antwortet nicht mit 200: ${s.fehler}`);
  return s;
}

const ADRESSEN = ["//", "//:x/../api/", "http://[", "/%", "/%E0%A4%A", "/api/%", "/%00", "/../../../../etc/passwd", "/%2e%2e/%2e%2e/%2e%2e/etc/passwd"];
const KOERPER = ["null", "[]", '"x"', "1", '{"a":', '{"__proto__":{"x":1}}'];

// post: Adressen, die etwas annehmen, als Text oder { weg, kopf, koerper: [weitere] }. vorher(server) legt an, was sie brauchen, und darf solche Adressen zurückgeben
export async function uebersteht(server, post = [], vorher = null) {
  const s = await starte(server);
  try {
    const eins = async (methode, weg, koerper = "", kopf = {}) => {
      const k = Object.entries({ Host: "x", Connection: "close", "Content-Type": "application/json", "Content-Length": Buffer.byteLength(koerper), ...kopf });
      const antwort = await roh(s.port, `${methode} ${weg} HTTP/1.1\r\n${k.map(([a, b]) => `${a}: ${b}\r\n`).join("")}\r\n${koerper}`);
      await schlafen(10);
      assert.ok(!s.aus, `${methode} ${weg} ${koerper} beendet den Server:\n${s.fehler}`);
      assert.ok(!/root:.*:0:0:/.test(antwort), `${weg} liefert Dateien außerhalb des Ordners aus`);
    };
    for (const weg of ADRESSEN) await eins("GET", weg);
    for (const p of [...post, ...((await vorher?.(s)) || [])]) {
      const { weg, kopf, koerper = [] } = typeof p === "string" ? { weg: p } : p;
      for (const k of [...KOERPER, ...koerper.map((x) => JSON.stringify(x))]) await eins("POST", weg, k, kopf);
    }
    assert.ok(await fetch(`http://127.0.0.1:${s.port}${server.gesund}`).then((r) => r.ok), "antwortet danach noch");
  } finally {
    await s.ende();
    fs.rmSync(s.ordner, { recursive: true, force: true });
  }
}

export async function behaeltDaten(server, dateien) {
  for (const name of dateien) {
    const ordner = fs.mkdtempSync(path.join(os.tmpdir(), "robust-"));
    const inhalt = `{"${name}": {"abgebro`;
    fs.writeFileSync(path.join(ordner, name), inhalt);
    const s = await starte(server, ordner, true);
    await s.ende();
    assert.ok(fs.readdirSync(ordner).some((f) => fs.readFileSync(path.join(ordner, f), "utf8") === inhalt), `${name}: der alte Inhalt ist weg`);
    fs.rmSync(ordner, { recursive: true, force: true });
  }
}
