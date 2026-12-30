const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { signup, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const authLimiter = rateLimit({ windowMs: 15*60*1000, max: 50, message: { message: "Too many attempts, please try later" } });
router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.get("/me", protect, me);
module.exports = router;
