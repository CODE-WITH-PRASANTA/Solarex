import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import Gallery from "../model/galleryModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const UPLOADS_DIR = path.join(UPLOADS_ROOT, "gallery");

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

const processGalleryImage = async (file) => {
  ensureUploadsDir();
  const baseName = `gallery-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const ext = getSafeExt(file.originalname);

  // Keep SVG / animated GIF untouched to preserve vector/animation
  if (ext === ".svg" || ext === ".gif" || file.mimetype === "image/svg+xml" || file.mimetype === "image/gif") {
    const filename = `${baseName}${ext || ".svg"}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/gallery/${filename}`;
  }

  // Try optimizing to WebP with Sharp; gracefully fall back to saving original format
  try {
    const filename = `${baseName}.webp`;
    const outputPath = path.join(UPLOADS_DIR, filename);
    await sharp(file.buffer)
      .rotate()
      .resize(1400, 960, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toFile(outputPath);
    return `/uploads/gallery/${filename}`;
  } catch {
    const filename = `${baseName}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/gallery/${filename}`;
  }
};

const collectUploadedFiles = (req) => {
  if (Array.isArray(req.files) && req.files.length > 0) return req.files;
  if (req.file) return [req.file];
  return [];
};

export const createGalleryItem = async (req, res) => {
  try {
    const { title, category, location, post, status } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project title is required",
      });
    }

    const files = collectUploadedFiles(req);
    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one project image",
      });
    }

    const savedImages = [];
    for (const file of files) {
      const url = await processGalleryImage(file);
      savedImages.push(url);
    }

    const normalizedStatus = status === "Draft" ? "Draft" : "Published";

    const item = await Gallery.create({
      title: title.trim(),
      category: category?.trim() || "Residential",
      location: location?.trim() || "",
      post: post?.trim() || "",
      image: savedImages[0],
      images: savedImages,
      status: normalizedStatus,
    });

    res.status(201).json({
      success: true,
      message: "Gallery project added successfully",
      data: item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add gallery project",
    });
  }
};

export const getGalleryItems = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All Projects") {
      filter.category = req.query.category;
    }
    if (req.query.published === "true") {
      filter.status = "Published";
    }
    const items = await Gallery.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch gallery items",
    });
  }
};

export const getGalleryItemById = async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Gallery item not found",
      });
    }
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch gallery item",
    });
  }
};

export const updateGalleryItem = async (req, res) => {
  try {
    const existing = await Gallery.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Gallery item not found",
      });
    }

    const { title, category, location, post, status, existingImages } = req.body;

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project title cannot be empty",
      });
    }

    const previousImages =
      Array.isArray(existing.images) && existing.images.length > 0
        ? existing.images
        : existing.image
        ? [existing.image]
        : [];

    let keptImages = previousImages;
    if (existingImages !== undefined) {
      try {
        const parsed = JSON.parse(existingImages);
        keptImages = Array.isArray(parsed)
          ? parsed.filter((url) => typeof url === "string" && previousImages.includes(url))
          : [];
      } catch {
        keptImages = previousImages;
      }
    }

    const files = collectUploadedFiles(req);
    const newlyUploaded = [];
    for (const file of files) {
      const url = await processGalleryImage(file);
      newlyUploaded.push(url);
    }

    const finalImages = [...keptImages, ...newlyUploaded];
    if (finalImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one project image is required",
      });
    }

    // Delete any previously stored images that were removed
    for (const oldUrl of previousImages) {
      if (!finalImages.includes(oldUrl)) {
        removeUploadedFile(oldUrl);
      }
    }

    existing.title = title !== undefined ? title.trim() : existing.title;
    existing.category =
      category !== undefined ? category.trim() || "Residential" : existing.category;
    existing.location =
      location !== undefined ? location.trim() : existing.location;
    existing.post = post !== undefined ? post.trim() : existing.post;
    existing.images = finalImages;
    existing.image = finalImages[0] || "";
    if (status === "Published" || status === "Draft") {
      existing.status = status;
    }

    const updatedItem = await existing.save();

    res.status(200).json({
      success: true,
      message: "Gallery project updated successfully",
      data: updatedItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update gallery item",
    });
  }
};

export const toggleGalleryStatus = async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Gallery item not found",
      });
    }

    const requested = req.body?.status;
    item.status =
      requested === "Published" || requested === "Draft"
        ? requested
        : item.status === "Published"
        ? "Draft"
        : "Published";

    await item.save();

    res.status(200).json({
      success: true,
      message: `Gallery project marked as ${item.status}`,
      data: item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update status",
    });
  }
};

export const deleteGalleryItem = async (req, res) => {
  try {
    const deletedItem = await Gallery.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: "Gallery item not found",
      });
    }

    const allImages = new Set([
      ...(Array.isArray(deletedItem.images) ? deletedItem.images : []),
      ...(deletedItem.image ? [deletedItem.image] : []),
    ]);
    for (const imgPath of allImages) {
      removeUploadedFile(imgPath);
    }

    res.status(200).json({
      success: true,
      message: "Gallery project deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete gallery item",
    });
  }
};
