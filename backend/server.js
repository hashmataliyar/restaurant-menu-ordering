require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { seedDatabase } = require("./utils/seedData");
const { notFound, errorHandler } = require("./middleware/error");
const app = express();
const allowed = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(s => s.trim());
app.use(cors({ origin: (origin, cb) => (!origin || allowed.includes(origin)) ? cb(null, true) : cb(new Error("CORS: origin not allowed")) }));
app.use(express.json({ limit: "1mb" }));
app.get("/", (req, res) => res.json({ message: "Restaurant Menu and Ordering API is running" }));
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use(notFound); app.use(errorHandler);
const PORT = process.env.PORT || 5000;
connectDB()
  .then(async () => {
    // Optional first-deploy helper (e.g. on Render, where there is no local
    // terminal): AUTO_SEED=true fills the dummy menu + test accounts once,
    // only while the menu is empty. Remove it after the demo data is in.
    if (process.env.AUTO_SEED === "true") await seedDatabase({ onlyIfEmpty: true });
    app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  })
  .catch(err => { console.error("Database connection failed:", err.message); process.exit(1); });
