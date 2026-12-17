import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT p.*, 
       (SELECT MIN(r.due_date) FROM reminders r WHERE r.plant_id=p.id AND r.user_id=p.user_id AND r.is_done=false) AS next_reminder
       FROM plants p WHERE p.user_id=$1 ORDER BY p.created_at DESC`, [req.user.id]);
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, species, location, watering_interval, last_watered, notes, image_url } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Plant name is required." });
    const interval = Math.min(90, Math.max(1, Number(watering_interval) || 7));
    const result = await pool.query(
      `INSERT INTO plants (user_id,name,species,location,watering_interval,last_watered,notes,image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [req.user.id, name.trim(), species || "", location || "Home", interval, last_watered || new Date().toISOString().slice(0,10), notes || "", image_url || null]);
    const plant = result.rows[0];
    await pool.query(
      `INSERT INTO reminders (user_id,plant_id,reminder_type,due_date) VALUES ($1,$2,'Watering',$3)`,
      [req.user.id, plant.id, new Date(Date.now() + interval * 86400000).toISOString().slice(0,10)]);
    res.status(201).json(plant);
  } catch (err) { next(err); }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const { name, species, location, watering_interval, last_watered, notes, image_url } = req.body;
    const result = await pool.query(
      `UPDATE plants SET name=COALESCE($1,name), species=COALESCE($2,species), location=COALESCE($3,location),
       watering_interval=COALESCE($4,watering_interval), last_watered=COALESCE($5,last_watered),
       notes=COALESCE($6,notes), image_url=COALESCE($7,image_url), updated_at=NOW()
       WHERE id=$8 AND user_id=$9 RETURNING *`,
      [name, species, location, watering_interval, last_watered, notes, image_url, req.params.id, req.user.id]);
    if (!result.rowCount) return res.status(404).json({ message: "Plant not found." });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM plants WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    if (!result.rowCount) return res.status(404).json({ message: "Plant not found." });
    res.json({ message: "Plant deleted." });
  } catch (err) { next(err); }
});
export default router;