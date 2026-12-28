import express from "express";
import multer from "multer";
import path from "path";
import {
  createGalleryItem,
  getGalleryItems,
  getGalleryItemById,
  updateGalleryItem,
  toggleGalleryStatus,
  deleteGalleryItem,
} from "../controller/galleryController.js";

const router = express.Router();

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".bmp",
  ".tif",
  ".tiff",
  ".svg",
  ".heic",
  ".heif",
  ".ico",
  ".jfif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (
      (file.mimetype && file.mimetype.startsWith("image/")) ||
      ALLOWED_EXTENSIONS.has(ext)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
  limits: { fileSize: 15 * 1024 * 1024, files: 20 },
});

const handleUpload = (req, res, next) => {
  upload.array("images", 20)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Each image must be less than 15 MB"
            : err.code === "LIMIT_FILE_COUNT"
            ? "You can upload up to 20 images at once"
            : err.message || "Invalid image upload",
      });
    }
    next();
  });
};

router.post("/", handleUpload, createGalleryItem);
router.get("/", getGalleryItems);
router.get("/:id", getGalleryItemById);
router.put("/:id", handleUpload, updateGalleryItem);
router.patch("/:id/status", toggleGalleryStatus);
router.delete("/:id", deleteGalleryItem);

export default router;
