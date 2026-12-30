const mongoose = require("mongoose");
const STATUSES = ["Pending", "Preparing", "Ready", "Served"];
const orderItemSchema = new mongoose.Schema({
  menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
  name: { type: String, required: true },          // snapshot
  price: { type: Number, required: true, min: 0 }, // snapshot at order time
  quantity: { type: Number, required: true, min: 1, max: 50 }
}, { _id: false });
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tableNumber: { type: Number, required: true, min: 1, max: 50 },
  items: { type: [orderItemSchema], required: true, validate: [v => v.length > 0, "Order cannot be empty"] },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: STATUSES, default: "Pending", index: true }
}, { timestamps: true });
orderSchema.index({ createdAt: -1 });
module.exports = mongoose.model("Order", orderSchema);
module.exports.STATUSES = STATUSES;
