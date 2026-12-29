import express from "express";
import multer from "multer";
import path from "path";
import {
  createMember,
  getMembers,
  getMemberById,
  updateMember,
  toggleMemberStatus,
  deleteMember,
} from "../controller/teamController.js";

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

router.post("/", handleUpload, createMember);
router.get("/", getMembers);
router.get("/:id", getMemberById);
router.put("/:id", handleUpload, updateMember);
router.patch("/:id/status", toggleMemberStatus);
router.delete("/:id", deleteMember);

export default router;
