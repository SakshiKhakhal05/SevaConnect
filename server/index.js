import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import bcrypt from "bcryptjs";
const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});
console.log("Database URL loaded:", Boolean(process.env.DATABASE_URL));
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Database not connected" });
  }
});
app.get("/api/services", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM services ORDER BY id");
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Could not load services" });
  }
});
app.get("/api/services/:id/documents", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM required_documents WHERE service_id = $1 ORDER BY id",
      [req.params.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Could not load documents" });
  }
});
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: "Fill all fields; password needs 8+ characters" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",
      [name, email.toLowerCase(), hash]
    );
    res.status(201).json({ message: "Account created" });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Email already registered" });
    }
    console.error(error.message);
    res.status(500).json({ error: "Could not register" });
  }
});
app.listen(5000, () => {
  console.log("Server running on port 5000");
});