import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import AdminProfile from "../model/profileModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const UPLOADS_DIR = path.join(UPLOADS_ROOT, "profile");

const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const removeUploadedFile = (imagePath) => {
  if (!imagePath || !imagePath.startsWith("/uploads/")) return;
  const relative = imagePath.replace(/^\/uploads\//, "").replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(UPLOADS_ROOT, relative);
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // ignore cleanup error
    }
  }
};

const processAvatar = async (file) => {
  ensureUploadsDir();
  const baseName = `profile-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const ext = path.extname(file.originalname || "").toLowerCase().replace(/[^a-z0-9.]/g, "") || ".png";

  if (ext === ".svg" || ext === ".gif" || file.mimetype === "image/svg+xml" || file.mimetype === "image/gif") {
    const filename = `${baseName}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/profile/${filename}`;
  }

  try {
    const filename = `${baseName}.webp`;
    await sharp(file.buffer)
      .rotate()
      .resize(500, 500, { fit: "cover", position: "top" })
      .webp({ quality: 86 })
      .toFile(path.join(UPLOADS_DIR, filename));
    return `/uploads/profile/${filename}`;
  } catch {
    const filename = `${baseName}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/profile/${filename}`;
  }
};

const getOrCreateProfile = async () => {
  let profile = await AdminProfile.findOne();
  if (!profile) {
    profile = await AdminProfile.create({});
  }
  return profile;
};

export const getProfile = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to load profile",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const profile = await getOrCreateProfile();

    if (req.file && req.file.buffer) {
      const nextAvatar = await processAvatar(req.file);
      removeUploadedFile(profile.avatar);
      profile.avatar = nextAvatar;
    } else if (req.body.removeAvatar === "true") {
      removeUploadedFile(profile.avatar);
      profile.avatar = "";
    }

    const fields = ["fullName", "role", "email", "phone", "company", "location", "bio"];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        profile[field] = String(req.body[field]).trim();
      }
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update profile",
    });
  }
};
