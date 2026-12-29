import jwt from "jsonwebtoken";
import crypto from "crypto";
import AuthLog from "../model/authModel.js";
import AdminProfile from "../model/profileModel.js";

const getJwtSecret = () =>
  process.env.JWT_SECRET || "solarex_dev_fallback_secret_2026";

const getJwtExpiresIn = () => process.env.JWT_EXPIRES_IN || "7d";

const safeEqual = (a = "", b = "") => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

export const login = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password || "";

    const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD || "";

    if (!envEmail || !envPassword) {
      return res.status(500).json({
        success: false,
        message: "Admin credentials are not configured in server .env",
      });
    }

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!safeEqual(email, envEmail) || !safeEqual(password, envPassword)) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Record login in MongoDB
    await AuthLog.create({
      email: envEmail,
      role: "Administrator",
      lastLoginAt: new Date(),
    });

    // Fetch current admin profile so avatar & display name are included
    let profile = await AdminProfile.findOne();
    if (!profile) {
      profile = await AdminProfile.create({ email: envEmail });
    }

    const token = jwt.sign(
      {
        email: envEmail,
        role: profile.role || "Administrator",
        profileId: profile._id,
      },
      getJwtSecret(),
      { expiresIn: getJwtExpiresIn() }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        email: envEmail,
        fullName: profile.fullName || "Solarex Admin",
        role: profile.role || "Administrator",
        avatar: profile.avatar || "",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Login failed",
    });
  }
};

export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session token. Please log in again.",
    });
  }
};

export const getMe = async (req, res) => {
  try {
    let profile = await AdminProfile.findOne();
    if (!profile) {
      profile = await AdminProfile.create({ email: req.admin.email });
    }

    res.status(200).json({
      success: true,
      user: {
        email: req.admin.email,
        fullName: profile.fullName || "Solarex Admin",
        role: profile.role || "Administrator",
        avatar: profile.avatar || "",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch session",
    });
  }
};
