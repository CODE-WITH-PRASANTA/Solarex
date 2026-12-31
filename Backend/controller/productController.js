import Product from "../model/productModel.js";
import { uploadFileToR2, removeUploadedFile } from "../middleware/upload.js";

const toSlug = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const toNumber = (val, fallback = 0) => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  return Number.isNaN(n) ? fallback : n;
};

const calcFinalPrice = (price, discountPercentage) => {
  const p = Math.max(0, Number(price) || 0);
  const d = Math.min(100, Math.max(0, Number(discountPercentage) || 0));
  return Math.round(p - (p * d) / 100);
};

const parseExistingPhotos = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((u) => typeof u === "string" && u.trim());
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((u) => typeof u === "string" && u.trim())
      : [];
  } catch {
    return typeof raw === "string" && raw.trim() ? [raw.trim()] : [];
  }
};

// POST /api/products
export const createProduct = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const category = String(req.body.category || "").trim();
    const type = String(req.body.type || "").trim();
    const powerCapacity = String(req.body.powerCapacity || "").trim();
    const price = toNumber(req.body.price, -1);

    if (!title || !category || !type || !powerCapacity || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Title, price, category, type, and power/capacity are required.",
      });
    }

    const files = Array.isArray(req.files) ? req.files : [];
    const uploadedUrls = [];
    for (const file of files) {
      const url = await uploadFileToR2(file, "product");
      if (url) uploadedUrls.push(url);
    }

    const discountPercentage = Math.min(100, Math.max(0, toNumber(req.body.discountPercentage, 0)));
    const finalPrice = calcFinalPrice(price, discountPercentage);

    const product = await Product.create({
      title,
      slug: toSlug(title),
      description: req.body.description || "",
      price,
      discountPercentage,
      finalPrice,
      emiPerMonth: toNumber(req.body.emiPerMonth, 0),
      subsidyAmount: toNumber(req.body.subsidyAmount, 0),
      overview: req.body.overview || "",
      category,
      type,
      powerCapacity,
      areaRequired: String(req.body.areaRequired || "").trim(),
      installationSupport: String(req.body.installationSupport || "").trim(),
      warranty: String(req.body.warranty || "").trim(),
      netMeteringReady: String(req.body.netMeteringReady || "").trim(),
      installationDetails: req.body.installationDetails || "",
      warrantyDetails: req.body.warrantyDetails || "",
      photos: uploadedUrls,
      status: req.body.status === "Inactive" ? "Inactive" : "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully.",
      data: product,
    });
  } catch (error) {
    console.error("Create product error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to add product.",
    });
  }
};

// GET /api/products
export const getAllProducts = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") filter.status = "Active";
    if (req.query.category) filter.category = req.query.category;

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get products error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch products.",
    });
  }
};

// GET /api/products/:idOrSlug
export const getProductById = async (req, res) => {
  try {
    const key = req.params.id;
    let product = null;

    if (/^[0-9a-fA-F]{24}$/.test(key)) {
      product = await Product.findById(key);
    }
    if (!product) {
      product = await Product.findOne({ slug: toSlug(key) });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Get product error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch product.",
    });
  }
};

// PUT /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const title = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
    const category = req.body.category !== undefined ? String(req.body.category).trim() : existing.category;
    const type = req.body.type !== undefined ? String(req.body.type).trim() : existing.type;
    const powerCapacity =
      req.body.powerCapacity !== undefined
        ? String(req.body.powerCapacity).trim()
        : existing.powerCapacity;
    const price = req.body.price !== undefined ? toNumber(req.body.price, -1) : existing.price;

    if (!title || !category || !type || !powerCapacity || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Title, price, category, type, and power/capacity are required.",
      });
    }

    // Keep retained existing photos and delete removed ones from R2
    const keepPhotos =
      req.body.existingPhotos !== undefined
        ? parseExistingPhotos(req.body.existingPhotos)
        : existing.photos;

    const removedPhotos = (existing.photos || []).filter((url) => !keepPhotos.includes(url));
    for (const url of removedPhotos) {
      await removeUploadedFile(url);
    }

    // Upload newly added photos to Cloudflare R2
    const files = Array.isArray(req.files) ? req.files : [];
    const newUrls = [];
    for (const file of files) {
      const url = await uploadFileToR2(file, "product");
      if (url) newUrls.push(url);
    }

    existing.title = title;
    existing.slug = toSlug(title);
    existing.description = req.body.description !== undefined ? req.body.description : existing.description;
    existing.price = price;
    const nextDiscount =
      req.body.discountPercentage !== undefined
        ? Math.min(100, Math.max(0, toNumber(req.body.discountPercentage, 0)))
        : existing.discountPercentage;

    existing.discountPercentage = nextDiscount;
    existing.finalPrice = calcFinalPrice(price, nextDiscount);
    existing.emiPerMonth =
      req.body.emiPerMonth !== undefined ? toNumber(req.body.emiPerMonth, 0) : existing.emiPerMonth;
    existing.subsidyAmount =
      req.body.subsidyAmount !== undefined ? toNumber(req.body.subsidyAmount, 0) : existing.subsidyAmount;
    existing.overview = req.body.overview !== undefined ? req.body.overview : existing.overview;
    existing.category = category;
    existing.type = type;
    existing.powerCapacity = powerCapacity;
    existing.areaRequired =
      req.body.areaRequired !== undefined ? String(req.body.areaRequired).trim() : existing.areaRequired;
    existing.installationSupport =
      req.body.installationSupport !== undefined
        ? String(req.body.installationSupport).trim()
        : existing.installationSupport;
    existing.warranty =
      req.body.warranty !== undefined ? String(req.body.warranty).trim() : existing.warranty;
    existing.netMeteringReady =
      req.body.netMeteringReady !== undefined
        ? String(req.body.netMeteringReady).trim()
        : existing.netMeteringReady;
    existing.installationDetails =
      req.body.installationDetails !== undefined
        ? req.body.installationDetails
        : existing.installationDetails;
    existing.warrantyDetails =
      req.body.warrantyDetails !== undefined ? req.body.warrantyDetails : existing.warrantyDetails;
    existing.photos = [...keepPhotos, ...newUrls];
    if (req.body.status === "Active" || req.body.status === "Inactive") {
      existing.status = req.body.status;
    }

    await existing.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: existing,
    });
  } catch (error) {
    console.error("Update product error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update product.",
    });
  }
};

// PATCH /api/products/:id/status
export const updateProductStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive.",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    return res.status(200).json({
      success: true,
      message: `Product marked as ${status}.`,
      data: product,
    });
  } catch (error) {
    console.error("Update product status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update status.",
    });
  }
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    for (const url of product.photos || []) {
      await removeUploadedFile(url);
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete product.",
    });
  }
};
