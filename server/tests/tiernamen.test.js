// Prüft das Versprechen aus der Datenschutzerklärung: In der Klassen-Challenge landet kein eingegebener Name auf dem Server.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import express from "express";

const ordner = fs.mkdtempSync(path.join(os.tmpdir(), "rover-"));
process.env.DB_PATH = path.join(ordner, "test.db");
process.env.ROOM_CREATE_PASSWORD = "nur-im-test";
const { default: rooms } = await import("../routes/rooms.js");
const { flush } = await import("../lib/roomStore.js");
const { db } = await import("../db.js");
const { TIERNAMEN } = await import("../lib/tiernamen.js");

test("80 Leute bekommen 80 verschiedene Tiere, eingeschickte Namen werden nicht gespeichert", async (t) => {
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
  const post = async (pfad, body) => {
    const r = await fetch(url + pfad, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { status: r.status, body: await r.json() };
  };

  const raum = (await post("", { password: "nur-im-test" })).body;
  for (let i = 0; i < 80; i += 1) {
    assert.equal((await post(`/${raum.code}/join`, { name: `Echter Name ${i}` })).status, 201);
  }
  assert.equal((await post(`/${raum.code}/join`, {})).status, 409);

  const namen = (await (await fetch(`${url}/${raum.code}`)).json()).leaderboard.map((r) => r.name);
  assert.equal(new Set(namen).size, 80);
  assert.ok(namen.every((n) => TIERNAMEN.includes(n)));

  flush();
  const gespeichert = JSON.stringify(db.prepare("SELECT * FROM ClassRooms").all());
  assert.ok(gespeichert.includes(namen[0]));
  assert.ok(!gespeichert.includes("Echter Name"));
});
