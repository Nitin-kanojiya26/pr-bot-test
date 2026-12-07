const express = require("express");
const { findUserByEmail } = require("../db");
const { escapeHtml } = require("../utils/sanitize");

const router = express.Router();

router.get("/user", async (req, res) => {
  const email = String(req.query.email || "").trim();
  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(404).send(`<p>No user found for ${escapeHtml(email)}</p>`);
  }
  return res.json(user);
});

module.exports = router;
