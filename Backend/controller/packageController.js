import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import Package from "../model/packageModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const UPLOADS_DIR = path.join(UPLOADS_ROOT, "package");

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

const getSafeExt = (originalName = "") => {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, "");
  return ext && ext.length <= 6 ? ext : ".bin";
};

const processPackageImage = async (file) => {
  ensureUploadsDir();
  const baseName = `package-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const ext = getSafeExt(file.originalname);

  if (ext === ".svg" || ext === ".gif" || file.mimetype === "image/svg+xml" || file.mimetype === "image/gif") {
    const filename = `${baseName}${ext || ".svg"}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/package/${filename}`;
  }

  try {
    const filename = `${baseName}.webp`;
    const outputPath = path.join(UPLOADS_DIR, filename);
    await sharp(file.buffer)
      .rotate()
      .resize(1200, 900, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toFile(outputPath);
    return `/uploads/package/${filename}`;
  } catch {
    const filename = `${baseName}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/package/${filename}`;
  }
};

export const createPackage = async (req, res) => {
  try {
    const packageName = req.body.packageName?.trim();
    const capacity = req.body.capacity?.toString().trim();

    if (!packageName || !capacity) {
      return res.status(400).json({
        success: false,
        message: "Package name and capacity are required",
      });
    }

    let imagePath = req.body.image || "";
    if (req.file && req.file.buffer) {
      imagePath = await processPackageImage(req.file);
    }

    const newPackage = await Package.create({
      gridType: req.body.gridType || "On-Grid",
      packageName,
      capacity,
      subtitle: req.body.subtitle?.trim() || "",
      roofArea: req.body.roofArea?.toString().trim() || "",
      centralSubsidy: req.body.centralSubsidy?.toString().trim() || "0",
      stateSubsidy: req.body.stateSubsidy?.toString().trim() || "0",
      grossEpc: req.body.grossEpc?.toString().trim() || "0",
      netCost: req.body.netCost?.toString().trim() || "0",
      modelAvailability: req.body.modelAvailability?.trim() || "Available",
      companyName: req.body.companyName?.trim() || "Solarex Energy",
      additionalDetails: req.body.additionalDetails?.trim() || "",
      image: imagePath,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
    });

    res.status(201).json({
      success: true,
      message: "Package created successfully",
      data: newPackage,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create package",
    });
  }
};

export const getPackages = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") {
      filter.status = "Active";
    }
    if (req.query.gridType && req.query.gridType !== "All") {
      filter.gridType = req.query.gridType;
    }
    const packages = await Package.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: packages.length,
      data: packages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch packages",
    });
  }
};

export const getPackageById = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }
    res.status(200).json({ success: true, data: pkg });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch package",
    });
  }
};

export const updatePackage = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    if (req.file && req.file.buffer) {
      const nextImage = await processPackageImage(req.file);
      removeUploadedFile(pkg.image);
      pkg.image = nextImage;
    } else if (req.body.removeImage === "true") {
      removeUploadedFile(pkg.image);
      pkg.image = "";
    }

    const fields = [
      "gridType",
      "packageName",
      "capacity",
      "subtitle",
      "roofArea",
      "centralSubsidy",
      "stateSubsidy",
      "grossEpc",
      "netCost",
      "modelAvailability",
      "companyName",
      "additionalDetails",
    ];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        pkg[field] = String(req.body[field]).trim();
      }
    }

    if (req.body.status === "Active" || req.body.status === "Inactive") {
      pkg.status = req.body.status;
    }

    await pkg.save();

    res.status(200).json({
      success: true,
      message: "Package updated successfully",
      data: pkg,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update package",
    });
  }
};

export const togglePackageStatus = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    const requested = req.body?.status;
    pkg.status =
      requested === "Active" || requested === "Inactive"
        ? requested
        : pkg.status === "Active"
        ? "Inactive"
        : "Active";

    await pkg.save();

    res.status(200).json({
      success: true,
      message: `Package marked as ${pkg.status}`,
      data: pkg,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update package status",
    });
  }
};

export const deletePackage = async (req, res) => {
  try {
    const deletedPackage = await Package.findByIdAndDelete(req.params.id);
    if (!deletedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    removeUploadedFile(deletedPackage.image);

    res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete package",
    });
  }
};
