const mongoose = require("mongoose");
const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: [true, "Dish name is required"], trim: true, maxlength: 100 },
  description: { type: String, default: "", trim: true, maxlength: 500 },
  price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
  category: { type: String, required: [true, "Category is required"], trim: true, maxlength: 60, index: true },
  imageUrl: { type: String, default: "", trim: true },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("MenuItem", menuItemSchema);
