const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function findUserByEmail(email) {
  const res = await pool.query("SELECT id, email FROM users WHERE email = $1", [email]);
  return res.rows[0] || null;
}

module.exports = { findUserByEmail };
