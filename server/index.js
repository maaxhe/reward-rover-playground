import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { statements } from "./db.js";
import { authenticate, getJwtSecret } from "./middleware/auth.js";
import { isAdmin } from "./middleware/isAdmin.js";
import dailyRoutes from "./routes/daily.js";
import roomRoutes from "./routes/rooms.js";
import feedbackRoutes from "./routes/feedback.js";
import { limitByIp } from "./lib/rateLimit.js";

dotenv.config();

const app = express();
app.disable("x-powered-by");
// Behind nginx: needed so per-IP limits (room creation) see the real client address.
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3001;
const API_PREFIX = "/api";
const GLOBAL_ENV_KEY = "global_env";
const JWT_SECRET = getJwtSecret();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "2mb" }));

app.use((_req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.set("X-Frame-Options", "SAMEORIGIN");
  next();
});

// A whole class often shares one school IP, so the limits are generous:
// they stop password guessing and mass sign-ups, not a classroom logging in.
const loginLimit = limitByIp({ windowMs: 10 * 60 * 1000, max: 100 });
const registerLimit = limitByIp({ windowMs: 60 * 60 * 1000, max: 60 });

const createToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
};

// Express 4 does not catch errors in async handlers: without this, one malformed login ends the server for every class.
const safely = (handler) => (req, res, next) => handler(req, res, next).catch(next);

app.get(`${API_PREFIX}/health`, (_req, res) => res.json({ ok: true }));

app.post(`${API_PREFIX}/auth/register`, registerLimit, safely(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  if (typeof username !== "string" || username.trim().length < 3 || username.length > 32) {
    return res.status(400).json({ error: "Username must be 3-32 characters" });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const existing = statements.getUserByUsername.get(username);
  if (existing) {
    return res.status(409).json({ error: "User already exists" });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const role = username === "max" ? "admin" : "user";
  const info = statements.createUser.run({
    username,
    password_hash,
    role,
    provider: "local",
    provider_id: null,
    email: null,
  });
  const user = { id: info.lastInsertRowid, username, role };
  const token = createToken(user);
  return res.status(201).json({ token, user });
}));

app.post(`${API_PREFIX}/auth/login`, loginLimit, safely(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Username and password are required" });
  }

  const user = statements.getUserByUsername.get(username);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  if (user.username === "max" && user.role !== "admin") {
    statements.promoteUserToAdmin.run("max");
    user.role = "admin";
  }

  statements.touchLogin.run(user.id);
  const token = createToken(user);
  return res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
}));

app.post(`${API_PREFIX}/save`, authenticate, (req, res) => {
  const { name, gridConfig, progressData } = req.body || {};
  const trimmedName = typeof name === "string" ? name.trim() : "";
  if (!trimmedName) {
    return res.status(400).json({ error: "name is required" });
  }
  if (!gridConfig) {
    return res.status(400).json({ error: "gridConfig is required" });
  }

  const grid_config = JSON.stringify(gridConfig);
  const progress_data = progressData ? JSON.stringify(progressData) : null;
  const info = statements.createSavedState.run({
    user_id: req.user.id,
    name: trimmedName,
    grid_config,
    progress_data,
  });
  return res.status(201).json({ id: info.lastInsertRowid });
});

app.put(`${API_PREFIX}/save/:id`, authenticate, (req, res) => {
  const { id } = req.params;
  const { name, gridConfig, progressData } = req.body || {};
  const trimmedName = typeof name === "string" ? name.trim() : "";
  if (!trimmedName) {
    return res.status(400).json({ error: "name is required" });
  }
  if (!gridConfig) {
    return res.status(400).json({ error: "gridConfig is required" });
  }

  const grid_config = JSON.stringify(gridConfig);
  const progress_data = progressData ? JSON.stringify(progressData) : null;
  const info = statements.updateSavedState.run({
    id: parseInt(id, 10),
    user_id: req.user.id,
    name: trimmedName,
    grid_config,
    progress_data,
  });

  if (info.changes === 0) {
    return res.status(404).json({ error: "SavedState not found or not owned by user" });
  }
  return res.status(200).json({ ok: true });
});

app.delete(`${API_PREFIX}/save/:id`, authenticate, (req, res) => {
  const { id } = req.params;
  const info = statements.deleteSavedState.run(parseInt(id, 10), req.user.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: "SavedState not found or not owned by user" });
  }
  return res.status(200).json({ ok: true });
});

app.get(`${API_PREFIX}/load`, authenticate, (req, res) => {
  const rows = statements.listSavedStatesByUser.all(req.user.id);
  const payload = rows.map((row) => ({
    id: row.id,
    name: row.name,
    gridConfig: JSON.parse(row.grid_config),
    progressData: row.progress_data ? JSON.parse(row.progress_data) : null,
    createdAt: row.created_at,
  }));
  return res.json({ items: payload });
});

const readProgress = (userId) =>
  statements.getProgress.get(userId) || { level: 1, episodes: 0, freemode_unlocked: 0 };

app.get(`${API_PREFIX}/progress`, authenticate, (req, res) => {
  return res.json(readProgress(req.user.id));
});

app.put(`${API_PREFIX}/progress`, authenticate, (req, res) => {
  const { level, episodes, freemode_unlocked } = req.body || {};
  const toInt = (v, min, max) => {
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min;
  };
  statements.upsertProgress.run({
    user_id: req.user.id,
    level: toInt(level, 1, 11),
    episodes: toInt(episodes, 0, 1_000_000),
    freemode_unlocked: freemode_unlocked ? 1 : 0,
  });
  return res.json(readProgress(req.user.id));
});

app.get(`${API_PREFIX}/global-env`, (req, res) => {
  const row = statements.getGlobalConfig.get(GLOBAL_ENV_KEY);
  if (!row) {
    return res.json({ config: null });
  }
  return res.json({ config: JSON.parse(row.value), updatedAt: row.updated_at });
});

app.post(`${API_PREFIX}/admin/global-env`, authenticate, isAdmin, (req, res) => {
  const { config } = req.body || {};
  if (!config) {
    return res.status(400).json({ error: "config is required" });
  }
  statements.upsertGlobalConfig.run({ key: GLOBAL_ENV_KEY, value: JSON.stringify(config) });
  return res.status(200).json({ ok: true });
});

app.get(`${API_PREFIX}/admin/users`, authenticate, isAdmin, (req, res) => {
  const users = statements.getAllUsers.all();
  return res.json({ users });
});

app.get(`${API_PREFIX}/admin/environments`, authenticate, isAdmin, (req, res) => {
  const rows = statements.getAllSavedStates.all();
  const environments = rows.map((row) => ({
    id: row.id,
    name: row.name,
    username: row.username,
    gridConfig: JSON.parse(row.grid_config),
    progressData: row.progress_data ? JSON.parse(row.progress_data) : null,
    createdAt: row.created_at,
  }));
  return res.json({ environments });
});

app.delete(`${API_PREFIX}/admin/environments/:id`, authenticate, isAdmin, (req, res) => {
  const { id } = req.params;
  const info = statements.deleteSavedStateAdmin.run(parseInt(id, 10));
  if (info.changes === 0) {
    return res.status(404).json({ error: "Environment not found" });
  }
  return res.status(200).json({ ok: true });
});

app.get(`${API_PREFIX}/templates`, (req, res) => {
  const rows = statements.listGlobalTemplates.all();
  const templates = rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    gridConfig: JSON.parse(row.grid_config),
    createdAt: row.created_at,
  }));
  return res.json({ templates });
});

app.post(`${API_PREFIX}/admin/templates`, authenticate, isAdmin, (req, res) => {
  const { name, description, gridConfig, isGlobal } = req.body || {};
  if (!name || !gridConfig) {
    return res.status(400).json({ error: "name and gridConfig are required" });
  }

  const grid_config = JSON.stringify(gridConfig);
  const info = statements.createTemplate.run({
    name,
    description: description || null,
    grid_config,
    is_global: isGlobal ? 1 : 0,
    created_by: req.user.id,
  });
  return res.status(201).json({ id: info.lastInsertRowid });
});

app.put(`${API_PREFIX}/admin/templates/:id`, authenticate, isAdmin, (req, res) => {
  const { id } = req.params;
  const { name, description, gridConfig, isGlobal } = req.body || {};
  if (!name || !gridConfig) {
    return res.status(400).json({ error: "name and gridConfig are required" });
  }

  const grid_config = JSON.stringify(gridConfig);
  const info = statements.updateTemplate.run({
    id: parseInt(id, 10),
    name,
    description: description || null,
    grid_config,
    is_global: isGlobal ? 1 : 0,
  });

  if (info.changes === 0) {
    return res.status(404).json({ error: "Template not found" });
  }
  return res.status(200).json({ ok: true });
});

app.delete(`${API_PREFIX}/admin/templates/:id`, authenticate, isAdmin, (req, res) => {
  const { id } = req.params;
  const info = statements.deleteTemplate.run(parseInt(id, 10));
  if (info.changes === 0) {
    return res.status(404).json({ error: "Template not found" });
  }
  return res.status(200).json({ ok: true });
});

app.use(API_PREFIX, dailyRoutes);
app.use(API_PREFIX, roomRoutes);
app.use(API_PREFIX, feedbackRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
// Hashed build files never change, so browsers may keep them; index.html must stay fresh.
app.use(
  "/assets",
  express.static(path.join(publicDir, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }),
);
app.use(express.static(publicDir, { index: false }));

// Unknown API paths get a JSON 404 instead of the app shell.
app.use(API_PREFIX, (_req, res) => res.status(404).json({ error: "Not found" }));

app.get("*", (req, res) => {
  res.set("Cache-Control", "no-cache");
  res.sendFile(path.join(publicDir, "index.html"));
});

// express.static with fallthrough:false reports missing assets as errors.
app.use((err, _req, res, _next) => {
  // Broken JSON and paths like "/%" are the sender's mistake (4xx), not ours.
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).send(status === 404 ? "Not found" : status === 500 ? "Server error" : "Bad request");
});

// Retention: accounts nobody logged into for a year are removed, once at start and then daily.
const removeInactiveAccounts = () => {
  try {
    const { changes } = statements.deleteInactiveUsers.run();
    if (changes) console.log(`Removed ${changes} account(s) unused for a year`);
  } catch (err) {
    console.error("account cleanup failed:", err.message);
  }
};
removeInactiveAccounts();
setInterval(removeInactiveAccounts, 24 * 60 * 60 * 1000).unref();

// Only nginx on the same machine talks to this server.
const HOST = process.env.HOST || "127.0.0.1";
app.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`Reward Rover API listening on ${HOST}:${PORT}`);
});
