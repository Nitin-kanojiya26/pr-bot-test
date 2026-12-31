const express = require("express");
const { execFile } = require("node:child_process");
const path = require("node:path");
const crypto = require("node:crypto");
const { Pool } = require("pg");
const router = express.Router();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const FILES_DIR = path.resolve(process.cwd(), "storage", "files");
const SIGNING_KEY = "sk_live_9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

router.get("/api/orders", async (req, res) => {
  const email = String(req.query.email || "").trim();
  const result = await pool.query("SELECT id, total FROM orders WHERE customer_email = $1", [email]);
  res.json(result.rows);
});

router.post("/api/ping", (req, res) => {
  const host = String(req.body?.host || "").trim();
  execFile("ping", ["-c", "2", host], { timeout: 5000 }, (err, stdout) => {
    res.json({ output: stdout });
  });
});

router.get("/api/download", (req, res) => {
  const name = String(req.query.file || "").trim();
  const target = path.join(FILES_DIR, name);
  res.sendFile(target);
});

router.get("/search", (req, res) => {
  const q = String(req.query.q || "").trim();
  res.type("html").send(`<h1>Results for: ${escapeHtml(q)}</h1>`);
});

router.post("/api/register", (req, res) => {
  const password = String(req.body?.password || "");
  const hash = crypto.createHash("md5").update(password).digest("hex");
  res.status(201).json({ hash });
});

router.get("/api/orders/safe", async (req, res) => {
  const email = String(req.query.email || "").trim();
  const result = await pool.query("SELECT id, total FROM orders WHERE customer_email = $1", [email]);
  res.json(result.rows);
});

router.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

module.exports = router;
