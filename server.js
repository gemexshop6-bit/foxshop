"use strict";

const express = require("express");
const multer = require("multer");
const { Pool } = require("pg");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 10000;
const ADMIN_PIN = process.env.ADMIN_PIN || "";
const DB_URL = process.env.DATABASE_URL || "";

const pool = DB_URL
  ? new Pool({ connectionString: DB_URL, ssl: { rejectUnauthorized: false }, max: 4 })
  : null;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 6 * 1024 * 1024 }
});

app.set("trust proxy", 1);
app.use(express.json({ limit: "200kb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

/* ---------- db ---------- */
let ready = null;
function initDb() {
  if (!pool) return Promise.reject(new Error("no database configured"));
  if (!ready) {
    ready = pool
      .query(
        `create table if not exists orders (
          id            text primary key,
          created_at    timestamptz not null default now(),
          game_id       text not null,
          game_name     text not null,
          pkg_label     text not null,
          qty           int  not null default 1,
          unit          int  not null,
          total         int  not null,
          player_id     text not null,
          server        text,
          method        text,
          sender        text not null,
          contact       text,
          status        text not null default 'new',
          receipt_name  text,
          receipt_mime  text,
          receipt_size  int,
          receipt_data  bytea
        )`
      )
      .then(() =>
        pool.query(`create index if not exists orders_created_idx on orders (created_at desc)`)
      )
      .catch((e) => {
        ready = null;
        throw e;
      });
  }
  return ready;
}

function newOrderId() {
  // FX- + 6 chars (no confusing 0/O/1/I)
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let s = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) s += alphabet[bytes[i] % alphabet.length];
  return "FX-" + s;
}

const clean = (v, max = 120) => String(v == null ? "" : v).trim().slice(0, max);

/* ---------- api ---------- */
app.get("/api/health", async (req, res) => {
  try {
    if (!pool) return res.status(500).json({ ok: false, error: "no database configured" });
    await initDb();
    res.json({ ok: true, db: "up" });
  } catch (e) {
    res.status(500).json({ ok: false, error: "db error" });
  }
});

app.post("/api/orders", upload.single("receipt"), async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "الخدمة مش متاحة دلوقتي" });
    await initDb();

    const b = req.body || {};
    const gameId = clean(b.gameId, 40);
    const gameName = clean(b.gameName, 80);
    const pkgLabel = clean(b.pkgLabel, 80);
    const qty = Math.max(1, Math.min(99, parseInt(b.qty, 10) || 1));
    const unit = Math.max(1, parseInt(b.unit, 10) || 0);
    const total = Math.max(1, parseInt(b.total, 10) || 0);
    const playerId = clean(b.playerId, 80);
    const server = clean(b.server, 40);
    const method = clean(b.method, 40);
    const sender = clean(b.sender, 20);
    const contact = clean(b.contact, 20);

    if (!gameId || !gameName || !pkgLabel) return res.status(400).json({ error: "بيانات الطلب ناقصة" });
    if (!unit || !total) return res.status(400).json({ error: "سعر الطلب غير صحيح" });
    if (!playerId) return res.status(400).json({ error: "اكتب ايدي اللاعب" });
    if (!/^01\d{9}$/.test(sender)) return res.status(400).json({ error: "رقم التحويل غير صحيح" });
    if (!req.file) return res.status(400).json({ error: "ارفع صورة التحويل" });
    if (!/^image\//.test(req.file.mimetype || "")) return res.status(400).json({ error: "الملف لازم يكون صورة" });

    const id = newOrderId();
    await pool.query(
      `insert into orders (id, game_id, game_name, pkg_label, qty, unit, total, player_id, server, method, sender, contact, receipt_name, receipt_mime, receipt_size, receipt_data)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [
        id, gameId, gameName, pkgLabel, qty, unit, total, playerId,
        server || null, method || null, sender, contact || null,
        clean(req.file.originalname, 120) || "receipt",
        req.file.mimetype, req.file.size, req.file.buffer
      ]
    );

    res.status(201).json({ ok: true, id, status: "new" });
  } catch (e) {
    console.error("order failed", e.message);
    res.status(500).json({ error: "حصلت مشكلة في حفظ الطلب، جرب تاني" });
  }
});

app.get("/api/orders/:id", async (req, res) => {
  try {
    if (!pool) return res.status(503).json({ error: "unavailable" });
    await initDb();
    const id = clean(req.params.id, 20).toUpperCase();
    const { rows } = await pool.query(
      `select id, created_at, game_name, pkg_label, qty, total, player_id, status
       from orders where id = $1`,
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: "الطلب مش موجود" });
    const o = rows[0];
    res.json({
      id: o.id, createdAt: o.created_at, gameName: o.game_name, pkgLabel: o.pkg_label,
      qty: o.qty, total: o.total, playerId: o.player_id, status: o.status
    });
  } catch (e) {
    res.status(500).json({ error: "error" });
  }
});

/* ---------- admin ---------- */
function pinOk(req) {
  const pin = clean(req.get("x-admin-pin") || req.query.pin, 40);
  if (!ADMIN_PIN || !pin) return false;
  const a = Buffer.from(pin), b = Buffer.from(ADMIN_PIN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

app.get("/api/admin/orders", async (req, res) => {
  if (!pinOk(req)) return res.status(401).json({ error: "PIN غلط" });
  try {
    await initDb();
    const { rows } = await pool.query(
      `select id, created_at, game_name, pkg_label, qty, total, player_id, server, method, sender, contact, status,
              receipt_mime, receipt_size
       from orders order by created_at desc limit 200`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "error" });
  }
});

app.get("/api/admin/orders/:id/receipt", async (req, res) => {
  if (!pinOk(req)) return res.status(401).send("unauthorized");
  try {
    await initDb();
    const { rows } = await pool.query(
      `select receipt_mime, receipt_data from orders where id = $1`,
      [clean(req.params.id, 20).toUpperCase()]
    );
    if (!rows.length || !rows[0].receipt_data) return res.status(404).send("not found");
    res.set("Content-Type", rows[0].receipt_mime || "image/jpeg");
    res.set("Cache-Control", "private, max-age=600");
    res.send(rows[0].receipt_data);
  } catch (e) {
    res.status(500).send("error");
  }
});

app.post("/api/admin/orders/:id/status", express.json(), async (req, res) => {
  if (!pinOk(req)) return res.status(401).json({ error: "PIN غلط" });
  const status = clean((req.body || {}).status, 20);
  const allowed = ["new", "confirmed", "delivered", "cancelled"];
  if (!allowed.includes(status)) return res.status(400).json({ error: "status غير صحيح" });
  try {
    await initDb();
    const { rowCount } = await pool.query(
      `update orders set status = $1 where id = $2`,
      [status, clean(req.params.id, 20).toUpperCase()]
    );
    if (!rowCount) return res.status(404).json({ error: "not found" });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "error" });
  }
});

/* SPA fallback */
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log("foxs-shop listening on " + PORT));
