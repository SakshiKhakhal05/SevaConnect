import { Router } from "express";
import pool from "./db.js";

const router = Router();

// Read and check the service form
function readService(body = {}) {
  const name = String(body.name || "").trim();
  const description = String(body.description || "").trim();
  const nameHi = String(body.nameHi || "").trim() || null;
  const category = String(body.category || "").trim() || "Other";
  const icon = String(body.icon || "").trim().slice(0, 8) || null;
  const empty = body.fee === "" || body.fee === null || body.fee === undefined;
  const fee = empty ? null : Number(body.fee);
  const badFee = fee !== null && (!Number.isInteger(fee) || fee < 0);
  if (!name || !description || badFee) return null;
  return [name, nameHi, description, category, fee, icon];
}

const formError = { error: "Enter a name, description and a valid fee" };

// All services, including hidden ones
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM services ORDER BY id");
  res.json(result.rows);
});

router.post("/", async (req, res) => {
  const values = readService(req.body);
  if (!values) return res.status(400).json(formError);
  const result = await pool.query(
    `INSERT INTO services (name, name_hi, description, category, fee, icon)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    values
  );
  res.status(201).json(result.rows[0]);
});

router.put("/:id", async (req, res) => {
  const values = readService(req.body);
  if (!values) return res.status(400).json(formError);
  const result = await pool.query(
    `UPDATE services
     SET name = $1, name_hi = $2, description = $3, category = $4, fee = $5, icon = $6
     WHERE id = $7 RETURNING *`,
    [...values, req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Service not found" });
  res.json(result.rows[0]);
});

// Show or hide
router.patch("/:id/active", async (req, res) => {
  const result = await pool.query(
    "UPDATE services SET is_active = $1 WHERE id = $2 RETURNING *",
    [req.body?.active === true, req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Service not found" });
  res.json(result.rows[0]);
});

router.post("/:id/documents", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  if (!name) return res.status(400).json({ error: "Enter the document name" });
  const result = await pool.query(
    `INSERT INTO required_documents (service_id, name, why, how_to_get)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [req.params.id, name, req.body.why || null, req.body.how || null]
  );
  res.status(201).json(result.rows[0]);
});

router.delete("/documents/:docId", async (req, res) => {
  await pool.query("DELETE FROM required_documents WHERE id = $1", [req.params.docId]);
  res.json({ message: "Removed" });
});

// Errors from any route above
router.use((error, req, res, next) => {
  if (error.code === "23505") {
    return res.status(409).json({ error: "A service with this name already exists" });
  }
  console.error("Manage:", error.message);
  res.status(500).json({ error: "Could not save" });
});

export default router;