const MenuItem = require("../models/MenuItem");
function clean(body) {
  const { name, description, price, category, imageUrl, isAvailable } = body || {};
  return { name: name?.trim(), description: description?.trim() || "", price: Number(price),
    category: category?.trim(), imageUrl: imageUrl?.trim() || "", isAvailable: isAvailable !== false };
}
function validate(d) {
  if (!d.name) return "Dish name is required";
  if (!d.category) return "Category is required";
  if (!Number.isFinite(d.price) || d.price < 0) return "Price must be 0 or more";
  if (d.imageUrl && !/^https?:\/\//.test(d.imageUrl)) return "Image URL must start with http:// or https://";
  return null;
}
exports.getMenu = async (req, res, next) => {
  try { res.json({ items: await MenuItem.find().sort({ category: 1, name: 1 }) }); } catch (e) { next(e); }
};
exports.getCategories = async (req, res, next) => {
  try { res.json({ categories: (await MenuItem.distinct("category")).sort() }); } catch (e) { next(e); }
};
exports.createItem = async (req, res, next) => {
  try { const d = clean(req.body); const err = validate(d); if (err) return res.status(400).json({ message: err });
    res.status(201).json({ item: await MenuItem.create(d) }); } catch (e) { next(e); }
};
exports.updateItem = async (req, res, next) => {
  try { const d = clean(req.body); const err = validate(d); if (err) return res.status(400).json({ message: err });
    const item = await MenuItem.findByIdAndUpdate(req.params.id, d, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Dish not found" });
    res.json({ item }); } catch (e) { next(e); }
};
exports.deleteItem = async (req, res, next) => {
  try { const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Dish not found" });
    res.json({ message: "Dish deleted" }); } catch (e) { next(e); }
};
exports.uploadImage = async (req, res) => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET)
    return res.status(501).json({ message: "Cloudinary is not configured. Paste an image URL instead, or add Cloudinary keys to backend/.env" });
  if (!req.file) return res.status(400).json({ message: "Please choose an image file" });
  const cloudinary = require("cloudinary").v2;
  cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET });
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "restaurant-menu" }, (e, r) => e ? reject(e) : resolve(r));
    stream.end(req.file.buffer);
  });
  res.json({ imageUrl: result.secure_url }); // only the URL is stored in MongoDB
};
