const jwt = require("jsonwebtoken");
const User = require("../models/User");
// User ID and role always come from the verified token + database, never from the request body.
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) return res.status(401).json({ message: "Please log in first" });
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = user;
    next();
  } catch { return res.status(401).json({ message: "Session expired or invalid. Please log in again" }); }
}
function staffOnly(req, res, next) {
  if (req.user.role !== "staff") return res.status(403).json({ message: "Staff access only" });
  next();
}
module.exports = { protect, staffOnly };
