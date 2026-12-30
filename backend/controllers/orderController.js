const mongoose = require("mongoose");
const MenuItem = require("../models/MenuItem");
const Order = require("../models/Order");
const NEXT = { Pending: "Preparing", Preparing: "Ready", Ready: "Served", Served: null };

function makeOrderNumber() {
  const d = new Date(); const pad = n => String(n).padStart(2, "0");
  return `ORD-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${Math.floor(100000 + Math.random()*900000)}`;
}
exports.createOrder = async (req, res, next) => {
  try {
    const { tableNumber, items } = req.body || {};
    const table = Number(tableNumber);
    if (!Number.isInteger(table) || table < 1 || table > 50)
      return res.status(400).json({ message: "Table number must be between 1 and 50" });
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "Order cannot be empty" });
    // Merge duplicate dishes, validate quantities. Prices from React are ignored completely.
    const wanted = new Map();
    for (const it of items) {
      const qty = Number(it.quantity);
      if (!mongoose.isValidObjectId(it.menuItemId) || !Number.isInteger(qty) || qty < 1 || qty > 50)
        return res.status(400).json({ message: "Each item needs a valid dish and quantity 1-50" });
      wanted.set(it.menuItemId, (wanted.get(it.menuItemId) || 0) + qty);
    }
    const dishes = await MenuItem.find({ _id: { $in: [...wanted.keys()] } });
    if (dishes.length !== wanted.size) return res.status(400).json({ message: "One or more dishes do not exist" });
    const orderItems = []; let total = 0;
    for (const dish of dishes) {
      if (!dish.isAvailable) return res.status(400).json({ message: `${dish.name} is unavailable and cannot be ordered` });
      const quantity = wanted.get(dish._id.toString());
      orderItems.push({ menuItemId: dish._id, name: dish.name, price: dish.price, quantity }); // price snapshot
      total += dish.price * quantity;
    }
    let order;
    for (let attempt = 0; attempt < 5 && !order; attempt++) {
      try { order = await Order.create({ orderNumber: makeOrderNumber(), userId: req.user._id,
        tableNumber: table, items: orderItems, total: Math.round(total * 100) / 100, status: "Pending" }); }
      catch (e) { if (e.code !== 11000 || attempt === 4) throw e; } // retry only on order-number clash
    }
    res.status(201).json({ order });
  } catch (e) { next(e); }
};
exports.myOrders = async (req, res, next) => {
  try { res.json({ orders: await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50) }); }
  catch (e) { next(e); }
};
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("userId", "name email");
    if (!order) return res.status(404).json({ message: "Order not found" });
    const ownerId = order.userId._id.toString();
    if (req.user.role !== "staff" && ownerId !== req.user._id.toString())
      return res.status(403).json({ message: "You can only view your own orders" });
    res.json({ order });
  } catch (e) { next(e); }
};
exports.kitchenOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ status: { $ne: "Served" } })
      .populate("userId", "name").sort({ createdAt: 1 });
    res.json({ orders });
  } catch (e) { next(e); }
};
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (NEXT[order.status] !== status)
      return res.status(400).json({ message: `Invalid status change: ${order.status} can only move to ${NEXT[order.status] || "nothing (already Served)"}` });
    order.status = status; await order.save();
    res.json({ order });
  } catch (e) { next(e); }
};
exports.dailySales = async (req, res, next) => {
  try {
    const start = new Date(); start.setHours(0,0,0,0);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    const range = { createdAt: { $gte: start, $lt: end } };
    const [todayOrders, served] = await Promise.all([
      Order.countDocuments(range),
      Order.aggregate([{ $match: { ...range, status: "Served" } },
        { $group: { _id: null, count: { $sum: 1 }, sales: { $sum: "$total" } } }])
    ]);
    // Clear rule: order count = all orders placed today. Sales money = Served orders only.
    res.json({ date: start.toISOString().slice(0,10), todayOrders,
      servedOrders: served[0]?.count || 0, totalSales: served[0]?.sales || 0,
      note: "Sales include Served orders only" });
  } catch (e) { next(e); }
};
