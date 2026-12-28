import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import Blog from "../model/blogModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const UPLOADS_DIR = path.join(UPLOADS_ROOT, "blog");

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

const toSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const processBlogImage = async (file) => {
  ensureUploadsDir();
  const baseName = `blog-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const ext = getSafeExt(file.originalname);

  if (ext === ".svg" || ext === ".gif" || file.mimetype === "image/svg+xml" || file.mimetype === "image/gif") {
    const filename = `${baseName}${ext || ".svg"}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/blog/${filename}`;
  }

  try {
    const filename = `${baseName}.webp`;
    const outputPath = path.join(UPLOADS_DIR, filename);
    await sharp(file.buffer)
      .rotate()
      .resize(1400, 900, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toFile(outputPath);
    return `/uploads/blog/${filename}`;
  } catch {
    const filename = `${baseName}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), file.buffer);
    return `/uploads/blog/${filename}`;
  }
};

export const createBlog = async (req, res) => {
  try {
    const title = req.body.title?.trim();
    const content = req.body.content?.trim();

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Blog title is required",
      });
    }

    if (!content) {
      return res.status(400).json({
        success: false,
        message: "Blog content is required",
      });
    }

    let slug = toSlug(req.body.slug || title);
    const existingSlug = await Blog.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    let imagePath = req.body.featuredImage || "";
    if (req.file && req.file.buffer) {
      imagePath = await processBlogImage(req.file);
    }

    const blog = await Blog.create({
      title,
      slug,
      shortDescription: req.body.shortDescription?.trim() || "",
      featuredImage: imagePath,
      category: req.body.category?.trim() || "Solar Energy",
      author: req.body.author?.trim() || "Solarex Team",
      content,
      metaTitle: req.body.metaTitle?.trim() || "",
      metaDescription: req.body.metaDescription?.trim() || "",
      focusKeyword: req.body.focusKeyword?.trim() || "",
      tags: req.body.tags?.trim() || "",
      publishDate: req.body.publishDate || new Date().toISOString().slice(0, 10),
      status: req.body.status === "Draft" || req.body.status === "draft" ? "Draft" : "Published",
    });

    res.status(201).json({
      success: true,
      message: "Blog saved successfully",
      data: blog,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create blog",
    });
  }
};

export const getBlogs = async (req, res) => {
  try {
    const filter = {};
    if (req.query.published === "true") {
      filter.status = "Published";
    }
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    const blogs = await Blog.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch blogs",
    });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }
    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch blog",
    });
  }
};

export const getBlogBySlug = async (req, res) => {
  try {
    const rawSlug = decodeURIComponent(req.params.slug || "").trim().toLowerCase();
    let blog = await Blog.findOne({ slug: rawSlug });
    if (!blog && rawSlug.match(/^[0-9a-fA-F]{24}$/)) {
      blog = await Blog.findById(rawSlug);
    }
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog article not found",
      });
    }
    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch blog",
    });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (req.file && req.file.buffer) {
      const nextImage = await processBlogImage(req.file);
      removeUploadedFile(blog.featuredImage);
      blog.featuredImage = nextImage;
    } else if (req.body.removeImage === "true") {
      removeUploadedFile(blog.featuredImage);
      blog.featuredImage = "";
    }

    const fields = [
      "title",
      "shortDescription",
      "category",
      "author",
      "content",
      "metaTitle",
      "metaDescription",
      "focusKeyword",
      "tags",
      "publishDate",
    ];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        blog[field] = typeof req.body[field] === "string" ? req.body[field].trim() : req.body[field];
      }
    }

    if (req.body.slug) {
      blog.slug = toSlug(req.body.slug);
    }

    if (req.body.status === "Published" || req.body.status === "Draft") {
      blog.status = req.body.status;
    }

    await blog.save();

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      data: blog,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update blog",
    });
  }
};

export const toggleBlogStatus = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const requested = req.body?.status;
    blog.status =
      requested === "Published" || requested === "Draft"
        ? requested
        : blog.status === "Published"
        ? "Draft"
        : "Published";

    await blog.save();

    res.status(200).json({
      success: true,
      message: `Blog marked as ${blog.status}`,
      data: blog,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update blog status",
    });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
    if (!deletedBlog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    removeUploadedFile(deletedBlog.featuredImage);

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete blog",
    });
  }
};
