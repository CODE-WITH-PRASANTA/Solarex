import express from "express";
import multer from "multer";
import path from "path";
import {
  createPackage,
  getPackages,
  getPackageById,
  updatePackage,
  togglePackageStatus,
  deletePackage,
} from "../controller/packageController.js";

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
  limits: { fileSize: 15 * 1024 * 1024 },
});

const handleUpload = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Image size must be less than 15 MB"
            : err.message || "Invalid image upload",
      });
    }
    next();
  });
};

router.post("/", handleUpload, createPackage);
router.get("/", getPackages);
router.get("/:id", getPackageById);
router.put("/:id", handleUpload, updatePackage);
router.patch("/:id/status", togglePackageStatus);
router.delete("/:id", deletePackage);

export default router;
