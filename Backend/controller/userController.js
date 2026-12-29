import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import jwt from "jsonwebtoken";
import User from "../model/User.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const USERS_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "users");

const ensureUploadDir = () => {
  if (!fs.existsSync(USERS_UPLOAD_DIR)) {
    fs.mkdirSync(USERS_UPLOAD_DIR, { recursive: true });
  }
};

const removeOldAvatar = (avatarUrl) => {
  if (!avatarUrl || !avatarUrl.startsWith("/uploads/users/")) return;
  const filePath = path.join(__dirname, "..", avatarUrl);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore unlink error
    }
  }
};

const saveUserAvatar = async (file) => {
  ensureUploadDir();
  const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
  const stamp = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

  if (ext === ".svg" || ext === ".gif") {
    const filename = `user-${stamp}${ext}`;
    fs.writeFileSync(path.join(USERS_UPLOAD_DIR, filename), file.buffer);
    return `/uploads/users/${filename}`;
  }

  const webpName = `user-${stamp}.webp`;
  const webpPath = path.join(USERS_UPLOAD_DIR, webpName);
  try {
    await sharp(file.buffer)
      .rotate()
      .resize(400, 400, { fit: "cover", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(webpPath);
    return `/uploads/users/${webpName}`;
  } catch {
    const fallbackName = `user-${stamp}${ext}`;
    fs.writeFileSync(path.join(USERS_UPLOAD_DIR, fallbackName), file.buffer);
    return `/uploads/users/${fallbackName}`;
  }
};

const JWT_SECRET = process.env.JWT_SECRET || "solarex_secret_key_2026";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
};

const verifyPassword = (password, stored) => {
  if (!stored || !stored.includes(":")) return false;
  const [salt, key] = stored.split(":");
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  if (hashBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  city: user.city || "",
  avatar: user.avatar || "",
  status: user.status || "Active",
  addresses: Array.isArray(user.addresses) ? user.addresses : [],
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const COOKIE_NAME = "solarex_token";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: COOKIE_MAX_AGE,
  path: "/",
});

const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
};

const parseCookies = (cookieHeader = "") => {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(";").forEach((pair) => {
    const idx = pair.indexOf("=");
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  });
  return cookies;
};

const signToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: "user" },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

// POST /api/users/register
export const registerUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").replace(/[\s-]/g, "");
    const city = String(req.body.city || "").trim();
    const password = String(req.body.password || "");

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, mobile number, and password are required.",
      });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }
    if (!/^(\+91)?[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit Indian mobile number.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "An account with this mobile number already exists.",
      });
    }

    const user = await User.create({
      name,
      email,
      phone,
      city,
      password: hashPassword(password),
      status: "Active",
    });

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Register user error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create account.",
    });
  }
};

// POST /api/users/login
export const loginUser = async (req, res) => {
  try {
    const identifier = String(req.body.user || req.body.email || req.body.phone || "").trim();
    const password = String(req.body.password || "");

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/mobile number and password are required.",
      });
    }

    const normalizedPhone = identifier.replace(/[\s-]/g, "");
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { phone: normalizedPhone },
      ],
    });

    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile number or password.",
      });
    }

    if (user.status === "Inactive") {
      return res.status(403).json({
        success: false,
        message: "Your account is currently inactive. Please contact support.",
      });
    }

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login user error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Login failed.",
    });
  }
};

// POST /api/users/logout
export const logoutUser = (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

// Middleware: verify customer JWT from HttpOnly cookie (or Bearer header fallback)
export const verifyUserToken = (req, res, next) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    let token = cookies[COOKIE_NAME] || "";

    if (!token) {
      const authHeader = req.headers.authorization || "";
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.slice(7).trim();
      }
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please log in.",
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    clearAuthCookie(res);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session. Please log in again.",
    });
  }
};

// GET /api/users/me (protected)
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists.",
      });
    }
    if (user.status === "Inactive") {
      return res.status(403).json({
        success: false,
        message: "Your account is currently inactive.",
      });
    }
    return res.status(200).json({
      success: true,
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Get current user error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify user session.",
    });
  }
};

// PUT /api/users/profile (protected, supports multipart avatar upload)
export const updateProfile = async (req, res) => {
  try {
    const existing = await User.findById(req.user.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const name = req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
    const phone =
      req.body.phone !== undefined
        ? String(req.body.phone).replace(/[\s-]/g, "")
        : existing.phone;
    const city = req.body.city !== undefined ? String(req.body.city).trim() : existing.city;

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid full name.",
      });
    }
    if (!/^(\+91)?[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
    }

    existing.name = name;
    existing.phone = phone;
    existing.city = city;

    if (req.file) {
      const nextAvatar = await saveUserAvatar(req.file);
      if (existing.avatar) removeOldAvatar(existing.avatar);
      existing.avatar = nextAvatar;
    }

    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: sanitizeUser(existing),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update profile.",
    });
  }
};

// PUT /api/users/addresses (protected)
export const saveAddresses = async (req, res) => {
  try {
    const list = Array.isArray(req.body.addresses) ? req.body.addresses : [];
    const cleaned = list.map((addr, i) => ({
      label: String(addr.label || "Home").trim(),
      fullName: String(addr.fullName || "").trim(),
      phone: String(addr.phone || "").trim(),
      street: String(addr.street || "").trim(),
      city: String(addr.city || "").trim(),
      state: String(addr.state || "Odisha").trim(),
      pincode: String(addr.pincode || "").trim(),
      isDefault: !!addr.isDefault,
    }));

    // Ensure at least one default if list is non-empty
    if (cleaned.length > 0 && !cleaned.some((a) => a.isDefault)) {
      cleaned[0].isDefault = true;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { addresses: cleaned },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Addresses updated successfully.",
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Save addresses error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save addresses.",
    });
  }
};

// PUT /api/users/reset-password (protected)
export const resetPassword = async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long.",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (!verifyPassword(currentPassword, user.password)) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    user.password = hashPassword(newPassword);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to reset password.",
    });
  }
};

// GET /api/users (Admin Panel)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch users.",
    });
  }
};

// PATCH /api/users/:id/status
export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }
    return res.status(200).json({
      success: true,
      message: `User status updated to ${status}.`,
      data: user,
    });
  } catch (error) {
    console.error("Update user status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update user status.",
    });
  }
};

// DELETE /api/users/:id
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete user.",
    });
  }
};
