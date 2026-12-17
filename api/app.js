import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import plantRoutes from "./routes/plants.js";
import reminderRoutes from "./routes/reminders.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "Greenify API" }));
app.use("/api/auth", authRoutes);
app.use("/api/plants", plantRoutes);
app.use("/api/reminders", reminderRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Something went wrong" });
});
export default app;