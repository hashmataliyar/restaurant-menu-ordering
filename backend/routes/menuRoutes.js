const router = require("express").Router();
const multer = require("multer");
const c = require("../controllers/menuController");
const { protect, staffOnly } = require("../middleware/auth");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3*1024*1024 },
  fileFilter: (req, file, cb) => file.mimetype.startsWith("image/") ? cb(null, true) : cb(new Error("Only image files are allowed")) });
router.get("/", c.getMenu);
router.get("/categories", c.getCategories);
router.post("/", protect, staffOnly, c.createItem);
router.put("/:id", protect, staffOnly, c.updateItem);
router.delete("/:id", protect, staffOnly, c.deleteItem);
router.post("/upload", protect, staffOnly, upload.single("image"), c.uploadImage);
module.exports = router;
