// Kaputte Anfragen dürfen den Server nie beenden. Die Prüfung selbst steht in robust.mjs.
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { uebersteht } from "./robust.mjs";

const server = {
  skript: path.join(path.dirname(fileURLToPath(import.meta.url)), "../index.js"),
  gesund: "/api/health",
  env: (_, ordner) => ({ DB_PATH: path.join(ordner, "test.db"), JWT_SECRET: "nur-im-test-nur-im-test-nur-im-test", ROOM_CREATE_PASSWORD: "nur-im-test" }),
};
// Felder mit falschem Typ: Bei async-Handlern fängt Express 4 den Fehler nicht selbst ab
const anmeldung = [{ username: { a: 1 }, password: "x" }, { username: "anna", password: { a: 1 } }, { username: ["anna"], password: 1 }];

test("kaputte Anfragen beenden den Server nicht", () =>
  uebersteht(
    server,
    [{ weg: "/api/auth/register", koerper: anmeldung }, { weg: "/api/auth/login", koerper: anmeldung }, "/api/save", "/api/feedback", "/api/rooms"],
    async ({ port }) => {
      const post = (weg, body) => fetch(`http://127.0.0.1:${port}/api${weg}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
      await post("/auth/register", { username: "anna", password: "geheim1" });
      const { code } = await post("/rooms", { password: "nur-im-test" });
      return ["join", "submit", "start", "finish"].map((a) => `/api/rooms/${code}/${a}`);
    },
  ));
