import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT r.*, p.name AS plant_name FROM reminders r JOIN plants p ON p.id=r.plant_id
       WHERE r.user_id=$1 ORDER BY r.is_done ASC, r.due_date ASC`, [req.user.id]);
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { plant_id, reminder_type, due_date, notes } = req.body;
    const owned = await pool.query("SELECT id FROM plants WHERE id=$1 AND user_id=$2", [plant_id, req.user.id]);
    if (!owned.rowCount) return res.status(404).json({ message: "Plant not found." });
    const result = await pool.query(
      `INSERT INTO reminders (user_id,plant_id,reminder_type,due_date,notes)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, plant_id, reminder_type || "Watering", due_date, notes || ""]);
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

router.patch("/:id/complete", async (req, res, next) => {
  try {
    const result = await pool.query(
      "UPDATE reminders SET is_done=NOT is_done, completed_at=CASE WHEN is_done=false THEN NOW() ELSE NULL END WHERE id=$1 AND user_id=$2 RETURNING *",
      [req.params.id, req.user.id]);
    if (!result.rowCount) return res.status(404).json({ message: "Reminder not found." });
    const reminder = result.rows[0];
    if (reminder.is_done && reminder.reminder_type === "Watering") {
      await pool.query("UPDATE plants SET last_watered=CURRENT_DATE, updated_at=NOW() WHERE id=$1 AND user_id=$2", [reminder.plant_id, req.user.id]);
    }
    res.json(reminder);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await pool.query("DELETE FROM reminders WHERE id=$1 AND user_id=$2", [req.params.id, req.user.id]);
    if (!result.rowCount) return res.status(404).json({ message: "Reminder not found." });
    res.json({ message: "Reminder deleted." });
  } catch (err) { next(err); }
});
export default router;