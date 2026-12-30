import path from "path";
import multer from "multer";
import sharp from "sharp";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const getR2Config = () => {
  const accountId = (process.env.R2_ACCOUNT_ID || "").trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
  const bucket = (process.env.R2_BUCKET || "").trim();
  const publicUrl = (process.env.R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
    throw new Error(
      "Missing Cloudflare R2 environment variables (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL)"
    );
  }

  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
};

let cachedClient = null;
let cachedEndpoint = null;

export const getR2Client = () => {
  const cfg = getR2Config();
  const endpoint = `https://${cfg.accountId}.r2.cloudflarestorage.com`;

  if (!cachedClient || cachedEndpoint !== endpoint) {
    cachedEndpoint = endpoint;
    cachedClient = new S3Client({
      region: "auto",
      endpoint,
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
  }

  return { client: cachedClient, bucket: cfg.bucket, publicUrl: cfg.publicUrl };
};

const ALLOWED_IMAGE_EXTS = new Set([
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

export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mime = file.mimetype || "";
    if (
      mime.startsWith("image/") ||
      mime === "application/pdf" ||
      ALLOWED_IMAGE_EXTS.has(ext) ||
      ext === ".pdf"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only image files and PDF documents are allowed"), false);
    }
  },
  limits: { fileSize: 15 * 1024 * 1024 },
});

const sanitizeBaseName = (originalName = "file") => {
  const parsed = path.parse(originalName);
  const safe = (parsed.name || "file")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return safe || "file";
};

/**
 * Upload an image or PDF buffer directly to Cloudflare R2.
 * Returns the direct public R2 CDN URL: `${R2_PUBLIC_URL}/uploads/<module>/<filename>`
 */
export const uploadFileToR2 = async (file, moduleName = "general") => {
  if (!file || !file.buffer) return "";

  const { client, bucket, publicUrl } = getR2Client();
  const safeModule = String(moduleName || "general")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "");
  const safeName = sanitizeBaseName(file.originalname);
  const stamp = `${Date.now()}-${Math.round(Math.random() * 1e4)}`;
  const ext = path.extname(file.originalname || "").toLowerCase();
  const mime = file.mimetype || "";

  // PDF documents: upload raw buffer directly
  if (mime === "application/pdf" || ext === ".pdf") {
    const key = `uploads/${safeModule}/${stamp}-${safeName}.pdf`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file.buffer,
        ContentType: "application/pdf",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return `${publicUrl}/${key}`;
  }

  // Convert images (JPG, PNG, WebP, GIF, etc.) in memory via sharp to WebP
  const webpKey = `uploads/${safeModule}/${stamp}-${safeName}.webp`;
  try {
    const webpBuffer = await sharp(file.buffer)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: webpKey,
        Body: webpBuffer,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return `${publicUrl}/${webpKey}`;
  } catch (err) {
    // Graceful fallback if sharp cannot decode an exotic format (e.g., SVG/ICO)
    const fallbackExt = ext || ".bin";
    const fallbackKey = `uploads/${safeModule}/${stamp}-${safeName}${fallbackExt}`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: fallbackKey,
        Body: file.buffer,
        ContentType: mime || "application/octet-stream",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return `${publicUrl}/${fallbackKey}`;
  }
};

/**
 * Extract the `uploads/...` object key from an R2 URL, localhost URL, or relative path.
 */
export const extractUploadKey = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return "";
  const trimmed = fileUrl.trim();
  const publicUrl = (process.env.R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");

  if (publicUrl && trimmed.startsWith(publicUrl + "/")) {
    return trimmed.slice(publicUrl.length + 1).replace(/^\/+/, "");
  }

  const marker = "/uploads/";
  const idx = trimmed.indexOf(marker);
  if (idx !== -1) {
    return trimmed.slice(idx + 1).split("?")[0];
  }

  if (trimmed.startsWith("uploads/")) {
    return trimmed.split("?")[0];
  }

  return "";
};

/**
 * Delete an uploaded object from Cloudflare R2.
 */
export const removeUploadedFile = async (fileUrl) => {
  try {
    const key = extractUploadKey(fileUrl);
    if (!key) return false;

    const { client, bucket } = getR2Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
    return true;
  } catch (error) {
    console.error("Failed to delete R2 object:", fileUrl, error.message);
    return false;
  }
};
