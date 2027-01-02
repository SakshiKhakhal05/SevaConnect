import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "./db.js";
import assistant from "./assistant.js";
import manage from "./manage.js";

const SLOTS = ["10:00", "11:00", "12:00", "14:00", "15:00"];

const app = express();
app.use(cors());
app.use(express.json());

// Check who is sending the request
function requireLogin(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please log in" });
  }
}

// Allow only operators
function requireOperator(req, res, next) {
  if (req.user.role !== "operator") {
    return res.status(403).json({ error: "Operators only" });
  }
  next();
}

app.use("/api/operator/services", requireLogin, requireOperator, manage);

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/services", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM services WHERE is_active ORDER BY id");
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

// Booked times for one date
app.get("/api/slots", async (req, res) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: "Choose a date" });
  }

  try {
    const result = await pool.query(
      `SELECT to_char(slot_time, 'HH24:MI') AS time
       FROM appointments
       WHERE slot_date = $1 AND status <> 'Cancelled'`,
      [date]
    );
    res.json(result.rows.map((row) => row.time));
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Could not load slots" });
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

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ error: "Enter email and password" });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email.toLowerCase(),
    ]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.json({ token, name: user.name, role: user.role });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Could not log in" });
  }
});

app.post("/api/appointments", requireLogin, async (req, res) => {
  const { serviceId, date, time } = req.body ?? {};

  if (!serviceId || !date || !SLOTS.includes(time)) {
    return res.status(400).json({ error: "Choose service, date and time" });
  }

  const slot = new Date(`${date}T${time}:00+05:30`);
  if (!(slot > new Date())) {
    return res.status(400).json({ error: "Choose a future date and time" });
  }

  try {
    // Books only if the service is not hidden
    const result = await pool.query(
      `INSERT INTO appointments (user_id, service_id, slot_date, slot_time)
       SELECT $1::int, id, $3::date, $4::time FROM services
       WHERE id = $2 AND is_active
       RETURNING id`,
      [req.user.id, serviceId, date, time]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: "Service not available" });
    }
    res.status(201).json({ reference: `SC-${result.rows[0].id}` });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Slot already taken" });
    }
    console.error(error.message);
    res.status(500).json({ error: "Could not book" });
  }
});

app.get("/api/appointments", requireLogin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, s.name, a.status,
              to_char(a.slot_date, 'DD Mon YYYY') AS date,
              to_char(a.slot_time, 'HH24:MI') AS time
       FROM appointments a
       JOIN services s ON s.id = a.service_id
       WHERE a.user_id = $1
       ORDER BY a.slot_date, a.slot_time`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Could not load requests" });
  }
});

app.get("/api/operator/appointments", requireLogin, requireOperator, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, u.name AS customer, s.name AS service, a.status,
              to_char(a.slot_date, 'DD Mon YYYY') AS date,
              to_char(a.slot_time, 'HH24:MI') AS time
       FROM appointments a
       JOIN users u ON u.id = a.user_id
       JOIN services s ON s.id = a.service_id
       ORDER BY a.slot_date, a.slot_time`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Could not load bookings" });
  }
});

app.patch("/api/operator/appointments/:id", requireLogin, requireOperator, async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE appointments SET status = $1 WHERE id = $2 RETURNING id",
      [req.body?.status, req.params.id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: "Booking not found" });
    }
    res.json({ message: "Updated" });
  } catch (error) {
    console.error(error.message);
    res.status(400).json({ error: "Could not update status" });
  }
});

app.post("/api/assistant", assistant);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});