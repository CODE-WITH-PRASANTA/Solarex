import express from "express";
import multer from "multer";
import path from "path";
import {
  registerUser,
  loginUser,
  logoutUser,
  verifyUserToken,
  getMe,
  updateProfile,
  saveAddresses,
  resetPassword,
  getAllUsers,
  updateUserStatus,
  deleteUser,
} from "../controller/userController.js";

const router = express.Router();

const ALLOWED_EXTENSIONS = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif",
  ".bmp", ".tif", ".tiff", ".svg", ".heic", ".heif", ".ico", ".jfif",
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

const handleAvatarUpload = (req, res, next) => {
  upload.single("avatar")(req, res, (err) => {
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

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/me", verifyUserToken, getMe);
router.put("/profile", verifyUserToken, handleAvatarUpload, updateProfile);
router.put("/addresses", verifyUserToken, saveAddresses);
router.put("/reset-password", verifyUserToken, resetPassword);
router.get("/", getAllUsers);
router.patch("/:id/status", updateUserStatus);
router.delete("/:id", deleteUser);

export default router;
