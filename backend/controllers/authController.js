const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { signToken, publicUser } = require("../utils/token");
const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || "");

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};
    if (!name?.trim()) return res.status(400).json({ message: "Name is required" });
    if (!emailOk(email)) return res.status(400).json({ message: "Please provide a valid email" });
    if (!password || password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: "Email is already registered" });
    const hashed = await bcrypt.hash(password, 10);
    // Role is forced to customer. Public signup can never create staff.
    const user = await User.create({ name: name.trim(), email: email.toLowerCase(), password: hashed, role: "customer" });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = email ? await User.findOne({ email: email.toLowerCase() }).select("+password") : null;
    // Same message for wrong email and wrong password (do not reveal which one failed).
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ message: "Invalid email or password" });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
};
exports.me = (req, res) => res.json({ user: publicUser(req.user) });
