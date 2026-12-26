// „Jetzt beenden“ lässt den Handys noch ein paar Sekunden: Was der Rover zuletzt gelernt hat, soll zählen.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import express from "express";

const ordner = fs.mkdtempSync(path.join(os.tmpdir(), "rover-ende-"));
process.env.DB_PATH = path.join(ordner, "test.db");
process.env.ROOM_CREATE_PASSWORD = "nur-im-test";
const { default: rooms } = await import("../routes/rooms.js");
const { db } = await import("../db.js");

test("nach „Jetzt beenden“ zählt die letzte Sendung noch, danach ist Schluss", async (t) => {
  const app = express().use(express.json()).use("/api", rooms);
  const server = await new Promise((ok) => {
    const s = app.listen(0, "127.0.0.1", () => ok(s));
  });
  t.after(() => {
    server.close();
    db.close();
    fs.rmSync(ordner, { recursive: true, force: true });
  });
  const url = `http://127.0.0.1:${server.address().port}/api/rooms`;
  const post = async (pfad, body, key = "") => {
    const r = await fetch(url + pfad, { method: "POST", headers: { "Content-Type": "application/json", "X-Host-Key": key }, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };
  const phase = async (code) => (await (await fetch(`${url}/${code}`)).json()).phase;

  const raum = (await post("", { password: "nur-im-test" })).body;
  const ich = (await post(`/${raum.code}/join`, {})).body;
  await post(`/${raum.code}/start`, {}, raum.hostKey);
  assert.equal((await post(`/${raum.code}/finish`, {}, raum.hostKey)).status, 200);
  assert.equal(await phase(raum.code), "training");
  const wertung = await post(`/${raum.code}/submit`, { playerId: ich.playerId, token: ich.token, qTable: {}, episodes: 3 });
  assert.equal(wertung.status, 200);

  const echt = Date.now;
  Date.now = () => echt() + 9000;
  t.after(() => (Date.now = echt));
  assert.equal(await phase(raum.code), "finished");
  assert.equal((await post(`/${raum.code}/submit`, { playerId: ich.playerId, token: ich.token, qTable: {}, episodes: 3 })).status, 409);
});
